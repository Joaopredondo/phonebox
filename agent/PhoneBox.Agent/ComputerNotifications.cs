using System.Collections.Concurrent;
using System.Text.Json;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace PhoneBox.Agent;

/// <summary>
/// Forwards Linux system notifications to the panel. Text is held in memory only and never logged.
/// Only active when <see cref="ComputerNotificationsConfig.Enabled"/> is true and the config allows the app.
/// </summary>
public sealed class ComputerNotifications : IHostedService, IDisposable
{
    private const int MaxTitle = 200, MaxText = 2000, MaxApp = 100;
    private const int MaxQueued = 50;
    private const int BurstLimit = 10, BurstWindowMs = 10_000;
    private const int SwitchCheckMs = 5000;

    private readonly ConfigStore _config;
    private readonly PushStore _push;
    private readonly ILogger<ComputerNotifications> _log;
    private DesktopNotifications? _listener;
    private readonly Lock _gate = new();
    private readonly Dictionary<string, BurstWindow> _burstWindows = [];
    private readonly HashSet<string> _dedupKeys = [];
    private readonly Queue<PendingNotification> _queue = new();
    private readonly List<string> _lineBuffer = [];
    private CancellationTokenSource? _stop;
    private Task? _worker;
    private long _droppedCount;

    public ComputerNotifications(ConfigStore config, PushStore push, ILogger<ComputerNotifications> log)
    {
        _config = config;
        _push = push;
        _log = log;
        _listener = DesktopNotifications.TryCreate(OnDbusLine, OnListenerEnded);
    }

    public Task StartAsync(CancellationToken cancellationToken)
    {
        _stop = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        _worker = Task.Run(WorkerAsync);
        // Start listener only if enabled - respects privacy guarantee
        if (IsEnabled) EnsureListenerRunning();
        return Task.CompletedTask;
    }

    public async Task StopAsync(CancellationToken cancellationToken)
    {
        _stop?.Cancel();
        _listener?.Stop();
        if (_worker is not null) await _worker;
        _worker = null;
    }

    private async Task WorkerAsync()
    {
        var delay = TimeSpan.FromMilliseconds(SwitchCheckMs);
        try
        {
            while (!_stop?.Token.IsCancellationRequested == true)
            {
                if (IsEnabled)
                {
                    // Ensure listener is running only when enabled
                    EnsureListenerRunning();
                    // Process queued notifications
                    ProcessQueue();
                }
                else
                {
                    // Stop listener when disabled
                    _listener?.Stop();
                }

                await Task.Delay(delay, _stop?.Token ?? CancellationToken.None);
            }
        }
        catch (OperationCanceledException) { }
        catch (Exception ex)
        {
            _log.LogWarning("ComputerNotifications worker error: {Type}", ex.GetType().Name);
        }
    }

    private bool IsEnabled => _config.Get().ComputerNotifications.Enabled;

    private void EnsureListenerRunning()
    {
        if (_listener is null) return;
        if (!_listener.IsRunning) _listener.Start();
    }

    private void ProcessQueue()
    {
        // Collect items to process outside the lock
        PendingNotification[] toProcess;
        lock (_gate)
        {
            // Clean up old burst window entries
            var now = Environment.TickCount64;
            foreach (var app in _burstWindows.Keys.ToList())
            {
                var window = _burstWindows[app];
                window.Times.RemoveAll(t => now - t >= BurstWindowMs);
                if (window.Times.Count == 0) _burstWindows.Remove(app);
            }

            // Clean up old dedup keys (keep last MaxQueued)
            while (_dedupKeys.Count > MaxQueued) _dedupKeys.Remove(_dedupKeys.First());

            // Take a snapshot of queued notifications
            toProcess = _queue.ToArray();
            _queue.Clear();
        }

        // Process notifications outside the lock (especially important for icon reading)
        foreach (var pending in toProcess)
        {
            // Load icon if needed - do this OUTSIDE the lock and off the dbus reader thread
            byte[]? iconBytes = null;
            if (!string.IsNullOrEmpty(pending.AppIcon))
            {
                // The app was already allow-list checked at enqueue time
                iconBytes = TryReadIcon(pending.AppIcon);
            }

            // Apply dedup and burst limit checks, then emit
            lock (_gate)
            {
                if (!CanForwardInternal(pending.App, pending.Key, pending.ReplacesId)) continue;

                var summary = pending.Title; // Already capped at enqueue
                var body = pending.TitleOnly ? "" : pending.Text; // Already capped at enqueue
                var app = pending.App; // Already capped at enqueue

                // Build the notification payload
                var payloadObj = new
                {
                    title = summary,
                    text = body,
                    app,
                    source = "computer",
                    key = pending.Key,
                    icon = iconBytes is not null ? Convert.ToBase64String(iconBytes) : null
                };

                _push.Emit("notify", JsonSerializer.SerializeToElement(payloadObj));
            }
        }

        // Send burst summaries (still inside lock for consistency)
        lock (_gate)
        {
            var nowMs = Environment.TickCount64;
            foreach (var (app, window) in _burstWindows)
            {
                if (window.Held == 0) continue;
                if (nowMs - window.HeldSince >= BurstWindowMs)
                {
                    var summary = Cut(app, MaxApp);
                    var payload = new
                    {
                        title = $"{window.Held} more from {summary}",
                        text = "",
                        app = summary,
                        source = "computer",
                        key = $"burst-{app}-{window.HeldSince}"
                    };
                    _push.Emit("notify", JsonSerializer.SerializeToElement(payload));
                    window.Held = 0;
                }
            }
        }
    }

    private bool CanForwardInternal(string app, string key, uint replacesId)
    {
        // Check dedup
        if (replacesId != 0)
        {
            var dedupKey = $"{app}-{replacesId}";
            if (_dedupKeys.Contains(dedupKey)) return false;
            _dedupKeys.Add(dedupKey);
            while (_dedupKeys.Count > MaxQueued) _dedupKeys.Remove(_dedupKeys.First());
        }
        else if (_dedupKeys.Contains(key)) return false;
        _dedupKeys.Add(key);

        // Check burst limit
        var window = DictionaryExtensions.GetValueOrCreate(_burstWindows, app, _ => new BurstWindow());
        var now = Environment.TickCount64;
        window.Times.RemoveAll(t => now - t >= BurstWindowMs);
        if (window.Times.Count >= BurstLimit)
        {
            if (window.Held++ == 0) window.HeldSince = now;
            return false;
        }
        window.Times.Add(now);

        return true;
    }



    private static string Cut(string value, int max) => value.Length > max ? value[..max] : value;

    /// <summary>Called when a D-Bus line is received.</summary>
    public void OnDbusLine(string line)
    {
        try
        {
            lock (_gate)
            {
                // Check if this is a Notify call start or continuation
                if (line.Contains("member=Notify") && line.Contains("interface=org.freedesktop.Notifications"))
                {
                    // Start of a new Notify call - clear buffer and add header
                    _lineBuffer.Clear();
                    _lineBuffer.Add(line);
                }
                else if (_lineBuffer.Count > 0)
                {
                    // Continuation of a Notify call
                    _lineBuffer.Add(line);

                    // Only try to parse when we have enough lines for a complete Notify call (header + 8 args)
                    if (_lineBuffer.Count >= 9)
                    {
                        var data = DesktopNotifications.ParseNotifyCall(_lineBuffer);
                        if (data is not null)
                        {
                            ProcessNotification(data);
                            _lineBuffer.Clear();
                        }
                        // If we have too many lines without a complete call, clear buffer to avoid memory issues
                        else if (_lineBuffer.Count > 20)
                        {
                            _lineBuffer.Clear();
                        }
                    }
                }
            }
        }
        catch (Exception ex)
        {
            _log.LogWarning("Failed to process dbus line: {Type}", ex.GetType().Name);
            lock (_gate) { _lineBuffer.Clear(); }
        }
    }

    private void ProcessNotification(NotificationData data)
    {
        var config = _config.Get().ComputerNotifications;
        if (!config.Enabled) return;

        // Check allow-list BEFORE doing any file I/O (security: prevent path traversal)
        if (!config.AllApps && !config.Apps.Contains(data.AppName, StringComparer.OrdinalIgnoreCase))
            return;

        var key = data.ReplacesId != 0 ? $"{data.AppName}-{data.ReplacesId}" : Guid.NewGuid().ToString();

        // Apply caps at ENQUEUE time (defense in depth: prevent large strings in bounded queue)
        var title = Cut(data.Summary, MaxTitle);
        var body = Cut(data.Body, MaxText);
        var app = Cut(data.AppName, MaxApp);

        lock (_gate)
        {
            // Bounded queue - drop and count if full
            if (_queue.Count >= MaxQueued)
            {
                _droppedCount++;
                if (_droppedCount % 10 == 1)
                {
                    _log.LogWarning("ComputerNotifications queue full, dropped {Count} notifications", _droppedCount);
                }
                return;
            }
            
            // Queue the notification without icon (icon will be loaded later, off the dbus thread)
            _queue.Enqueue(new PendingNotification(app, title, body, key, data.ReplacesId, data.AppIcon, null, config.TitleOnly));
        }
    }

    /// <summary>
    /// Attempts to read and validate a notification icon from a file path.
    /// Only accepts existing regular PNG files that meet the size constraints.
    /// Theme icon names, file:// URIs, symlinks, FIFOs, devices, and image_data hints are skipped.
    /// </summary>
    private static byte[]? TryReadIcon(string path)
    {
        // Skip non-file paths: file:// URIs and theme icon names (e.g., "notification-message") are not rooted paths.
        // Path.IsPathRooted accepts both "/usr/share/..." (Linux) and "C:\..." (Windows), which a ":"-based check would misclassify.
        if (path.StartsWith("file://", StringComparison.OrdinalIgnoreCase))
            return null;
        if (!Path.IsPathRooted(path))
            return null; // Theme icon name, not a file path

        try
        {
            var fileInfo = new FileInfo(path);
            
            // Must be a regular file (not symlink, device, FIFO, etc.)
            if (!fileInfo.Exists || (fileInfo.Attributes & FileAttributes.ReparsePoint) != 0)
                return null;
            
            // Check size before opening: prevent OOM from huge files or /dev/zero
            if (fileInfo.Length > NotificationIcon.MaxBytes)
                return null;
            
            // Read with a size limit, outside any lock
            var maxRead = NotificationIcon.MaxBytes + 1;
            using (var stream = File.OpenRead(path))
            {
                var bytes = new byte[maxRead];
                var bytesRead = stream.Read(bytes, 0, maxRead);
                if (bytesRead < bytes.Length)
                {
                    var trimmed = new byte[bytesRead];
                    Array.Copy(bytes, trimmed, bytesRead);
                    bytes = trimmed;
                }
                
                // Validate it's a small PNG
                return NotificationIcon.IsSmallPng(bytes) ? bytes : null;
            }
        }
        catch
        {
            return null;
        }
    }

    /// <summary>Called when the listener ends.</summary>
    public void OnListenerEnded()
    {
        if (_listener is not null) _listener.OnWatcherEnded();
    }

    public void Dispose()
    {
        _stop?.Cancel();
        _stop?.Dispose();
        _listener?.Dispose();
    }

    private sealed class BurstWindow
    {
        public readonly List<long> Times = [];
        public int Held;
        public long HeldSince;
    }

    private sealed record PendingNotification(string App, string Title, string Text, string Key, uint ReplacesId, string AppIcon, byte[]? IconBytes, bool TitleOnly);
}

/// <summary>Extension method to get or create a value in a dictionary.</summary>
internal static class DictionaryExtensions
{
    public static TValue GetValueOrCreate<TKey, TValue>(this Dictionary<TKey, TValue> dict, TKey key, Func<TKey, TValue> creator)
        where TKey : notnull
    {
        if (dict.TryGetValue(key, out var value)) return value;
        value = creator(key);
        dict[key] = value;
        return value;
    }
}
