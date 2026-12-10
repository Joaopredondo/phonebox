using System.Globalization;
using System.Text.Json;

namespace PhoneBox.Agent;

/// <summary>
/// Disconnects and blocks a phone (by its X-PhoneBox-Device id) or allows it to reconnect.
/// </summary>
public static class PhoneAccess
{
    public sealed record Result(int Status, string? Error = null, string? Version = null,
        IReadOnlyList<string>? BlockedPhoneIds = null, IReadOnlyList<PhoneConfig>? Phones = null);

    public static Result SetBlocked(ConfigStore cfg, string id, bool blocked, long? expectedVersion = null, UsbLink? usb = null)
    {
        if (!PhoneRegistry.IsValidId(id)) return new(400, "invalid phone id");

        var version = expectedVersion ?? cfg.Version;
        var json = JsonSerializer.Serialize(cfg.Get(), ConfigStore.WriteOpts);
        var copy = JsonSerializer.Deserialize<AgentConfig>(json, ConfigStore.WriteOpts) ?? new AgentConfig();
        copy.BlockedPhoneIds ??= [];
        copy.Phones ??= [];
        copy.Lan ??= new();

        if (blocked)
        {
            if (!copy.BlockedPhoneIds.Contains(id, StringComparer.Ordinal))
            {
                if (copy.BlockedPhoneIds.Count >= AgentConfig.MaxBlockedPhones)
                    return new(400, $"too many blocked phones (max {AgentConfig.MaxBlockedPhones})");
                copy.BlockedPhoneIds.Add(id);
            }
            copy.Phones.RemoveAll(p => p.Id == id);
            // Rotate the shared Wi-Fi key so a disconnected phone cannot reconnect by dropping or changing X-PhoneBox-Device.
            copy.Lan.Token = ConfigStore.NewToken();
        }
        else
        {
            copy.BlockedPhoneIds.RemoveAll(x => x == id);
        }

        var err = cfg.Save(JsonSerializer.Serialize(copy, ConfigStore.WriteOpts), version, out var savedVersion);
        if (err == ConfigStore.Conflict) return new(409, err);
        if (err is not null) return new(400, err);

        if (blocked)
        {
            PhoneRegistry.Remove(id);
            usb?.ForgetDevice(id);
            StateSignal.Poke();
        }
        else
        {
            usb?.AllowDevice(id);
        }

        var current = cfg.Get();
        return new(200, null, savedVersion.ToString(CultureInfo.InvariantCulture), current.BlockedPhoneIds, current.Phones);
    }
}
