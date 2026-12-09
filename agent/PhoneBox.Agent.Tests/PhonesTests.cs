using System.Text.Json;
using PhoneBox.Agent;
using Xunit;

public class PhonesTests
{
    private static AgentConfig Config(object phones)
    {
        var path = Path.Combine(Path.GetTempPath(), $"phonebox-phones-{Guid.NewGuid():N}.json");
        File.WriteAllText(path, JsonSerializer.Serialize(new
        {
            pages = new[]
            {
                new { id = "home", title = "Home", widgets = Array.Empty<object>() },
                new { id = "music", title = "Music", widgets = Array.Empty<object>() },
                new { id = "clock", title = "Clock", widgets = Array.Empty<object>() },
            },
            phones,
        }));
        try { return new ConfigStore(path).Get(); }
        finally { File.Delete(path); }
    }

    [Fact]
    public void EachPhoneGetsItsPagesInTheUsualOrder()
    {
        var c = Config(new[] { new { id = "desk", name = "Desk", pages = new[] { "clock", "home" } } });
        Assert.Equal(["home", "clock"], c.PagesFor("desk").Select(p => p.Id));
        Assert.Equal(["home", "music", "clock"], c.PagesFor("tablet").Select(p => p.Id)); // not configured: all
        Assert.Equal(["home", "music", "clock"], c.PagesFor(null).Select(p => p.Id));
    }

    [Fact]
    public void UnknownOrEmptySelectionsFallBackToAllPages()
    {
        var c = Config(new object[] { new { id = "a", name = "", pages = new[] { "gone" } }, new { id = "b", name = "", pages = Array.Empty<string>() } });
        Assert.Equal(3, c.PagesFor("a").Count());
        Assert.Equal(3, c.PagesFor("b").Count());
    }

    [Fact]
    public void APhoneKeepsItsOwnViewportBetweenRequests()
    {
        var first = Guid.NewGuid().ToString("N");
        var second = Guid.NewGuid().ToString("N");
        PhoneRegistry.Touch(first, "Tablet", "USB");
        PhoneRegistry.Touch(second, "Phone", "Wi-Fi");
        PhoneRegistry.SetViewport(first, 1138, 711);
        PhoneRegistry.SetViewport(second, 780, 360);
        PhoneRegistry.Touch(first, "Tablet", "USB");
        PhoneRegistry.SetViewport(first, -1, 9000);
        Assert.Equal(new PhoneViewport(1138, 711), PhoneRegistry.All().Single(p => p.Id == first).Viewport);
        Assert.Equal(new PhoneViewport(780, 360), PhoneRegistry.All().Single(p => p.Id == second).Viewport);
        PhoneRegistry.SetViewport(first, 711, 1138);
        Assert.Equal(new PhoneViewport(711, 1138), PhoneRegistry.All().Single(p => p.Id == first).Viewport);
    }

    [Fact]
    public void RegistryIgnoresMalformedIds()
    {
        PhoneRegistry.Touch("abc123", "Pixel 8", "USB");
        PhoneRegistry.Touch("../../etc", "x", "USB");
        PhoneRegistry.Touch(new string('a', 64), "x", "USB");
        Assert.Contains(PhoneRegistry.All(), p => p.Id == "abc123" && p.Model == "Pixel 8");
        Assert.DoesNotContain(PhoneRegistry.All(), p => p.Id.Contains('/') || p.Id.Length > 32);
    }

    [Fact]
    public void DisconnectBlocksPhoneAndRemovesFromRegistryAndConfig()
    {
        var path = Path.Combine(Path.GetTempPath(), $"phonebox-block-{Guid.NewGuid():N}.json");
        var id = "phone" + Guid.NewGuid().ToString("N")[..12];
        File.WriteAllText(path, JsonSerializer.Serialize(new
        {
            lan = new { enabled = true, token = "secret-lan-token" },
            phones = new[] { new { id, name = "Desk Phone", pages = new[] { "home" } } },
        }));
        try
        {
            var store = new ConfigStore(path);
            PhoneRegistry.Touch(id, "Pixel 8", "Wi-Fi");
            var gate = new RequestGate(8765, [], new UsbLink(8767, "unused"), 8766, store, _ => false,
                Microsoft.Extensions.Logging.Abstractions.NullLogger.Instance);

            Assert.True(gate.PhoneAllowed(8766, true, "GET", "/api/state", "", "Bearer secret-lan-token", id));

            var conflict = PhoneAccess.SetBlocked(store, id, blocked: true, expectedVersion: 1);
            Assert.Equal(409, conflict.Status);

            var bad = PhoneAccess.SetBlocked(store, "../bad", blocked: true);
            Assert.Equal(400, bad.Status);

            var disconnected = PhoneAccess.SetBlocked(store, id, blocked: true);
            Assert.Equal(200, disconnected.Status);
            Assert.Contains(id, store.Get().BlockedPhoneIds);
            Assert.DoesNotContain(store.Get().Phones, p => p.Id == id);
            Assert.DoesNotContain(PhoneRegistry.All(), p => p.Id == id);
            Assert.False(gate.PhoneAllowed(8766, true, "GET", "/api/state", "", "Bearer secret-lan-token", id));

            var allowed = PhoneAccess.SetBlocked(store, id, blocked: false);
            Assert.Equal(200, allowed.Status);
            Assert.DoesNotContain(id, store.Get().BlockedPhoneIds);
            Assert.True(gate.PhoneAllowed(8766, true, "GET", "/api/state", "", "Bearer secret-lan-token", id));
        }
        finally
        {
            PhoneRegistry.Remove(id);
            File.Delete(path);
        }
    }

    [Fact]
    public void DisconnectRejectsWhenMaxBlockedPhonesReachedWithoutDroppingPhone()
    {
        var path = Path.Combine(Path.GetTempPath(), $"phonebox-block-cap-{Guid.NewGuid():N}.json");
        var extraId = "extra" + Guid.NewGuid().ToString("N")[..10];
        var blocked = Enumerable.Range(1, AgentConfig.MaxBlockedPhones).Select(i => $"blocked{i}").ToArray();
        File.WriteAllText(path, JsonSerializer.Serialize(new
        {
            blockedPhoneIds = blocked,
            phones = new[] { new { id = extraId, name = "Keep Me", pages = new[] { "home" } } },
        }));
        try
        {
            var store = new ConfigStore(path);
            PhoneRegistry.Touch(extraId, "Pixel 8", "Wi-Fi");

            var rejected = PhoneAccess.SetBlocked(store, extraId, blocked: true);
            Assert.Equal(400, rejected.Status);
            Assert.Equal(AgentConfig.MaxBlockedPhones, store.Get().BlockedPhoneIds.Count);
            Assert.DoesNotContain(extraId, store.Get().BlockedPhoneIds);
            Assert.Contains(store.Get().Phones, p => p.Id == extraId);
            Assert.Contains(PhoneRegistry.All(), p => p.Id == extraId);

            // Re-blocking an already-blocked id still succeeds (removes phone config without exceeding the cap).
            var duplicate = PhoneAccess.SetBlocked(store, blocked[0], blocked: true);
            Assert.Equal(200, duplicate.Status);
            Assert.Equal(AgentConfig.MaxBlockedPhones, store.Get().BlockedPhoneIds.Count);
        }
        finally
        {
            PhoneRegistry.Remove(extraId);
            File.Delete(path);
        }
    }
}
