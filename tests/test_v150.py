"""v1.5 回归场景。只使用模拟渠道和隔离数据目录。"""

import asyncio
import time
from datetime import datetime
from unittest.mock import Mock
import pytest
from test_fourth_tier import make_plugin, FakeProbe, FakeInst
from astrbot_plugin_qq_watchdog.core.probe import PlatformProbe
from astrbot_plugin_qq_watchdog.core.store import WatchStore


class Channel:
    def __init__(self, name="email", ok=True):
        self.name = name
        self.ok = ok
        self.calls = []

    async def send(self, title, text):
        self.calls.append((title, text))
        return self.ok


@pytest.fixture
def p(tmp_path, monkeypatch):
    plugin = make_plugin(
        tmp_path,
        monkeypatch,
        dict(
            quiet_hours="",
            connectivity_check_enable=False,
            channel_retries=0,
            flap_hits=3,
            flap_window=300,
            watch_target="A",
            repeat_alert_interval=1800,
        ),
    )
    plugin.fake = Channel()
    plugin._build_notifiers = lambda: [plugin.fake]
    return plugin


def feed(p, seq):
    async def run():
        for val in seq:
            p.probe = FakeProbe(ok=val == "1")
            await p._run_probe_cycle()

    asyncio.run(run())


def test_continuous(p):
    feed(p, "00000")
    assert p.sm.snapshot.flap_count == 1
    feed(p, "11")
    assert len(p.fake.calls) == 2


def test_interrupted(p):
    feed(p, "000101")
    assert p.sm.state.value == "RECOVERING"
    feed(p, "1")
    assert p.sm.snapshot.offline_since == 0 and len(p.fake.calls) == 2


def test_heartbeat_offline():
    class Down(FakeInst):
        async def call_action(self, action):
            return dict(good=False, online=False)

    probe = PlatformProbe(Mock(get_platform_inst=lambda pid: Down()))
    probe.note_message()
    assert not asyncio.run(probe.probe()).ok


def test_switch(p):
    feed(p, "000")
    p.sm.snapshot.acked = True
    p.config["watch_target"] = "B"
    p._apply_runtime_config()
    assert p.sm.state.value == "ONLINE" and not p.sm.snapshot.acked
    p.config["watch_target"] = "A"
    p._apply_runtime_config()
    assert p.sm.snapshot.acked


def test_route_and_maintenance(p):
    other = Channel("platform")
    p.fake.ok = False
    p._build_notifiers = lambda: [other, p.fake]
    asyncio.run(p._send_rendered("escalate", "a", "b", "A", channels=["email"]))
    p.fake.ok = True
    p._maintenance_active = lambda: True
    items = p.store.pending_undelivered()
    items[0]["ts"] -= 400
    p.store.set_undelivered(items)
    asyncio.run(p._flush_undelivered())
    assert not other.calls and len(p.fake.calls) == 1
    p._maintenance_active = lambda: False
    asyncio.run(p._flush_undelivered())
    assert not other.calls and len(p.fake.calls) == 2


def test_inflight(p):
    async def send(title, text):
        p.store.add_undelivered(dict(event="B", ts=time.time()))
        return True

    p.fake.send = send
    p.store.add_undelivered(dict(event="A", ts=time.time()))
    asyncio.run(p._flush_undelivered(force=True))
    assert [i["event"] for i in p.store.pending_undelivered()] == ["B"]


def test_maintenance_exit(p):
    p._maintenance_active = lambda: True
    feed(p, "00000")
    assert not p.fake.calls
    p._maintenance_active = lambda: False
    feed(p, "000")
    assert len(p.fake.calls) == 1


def test_summary_no_route(p):
    p.config["daily_summary_enable"] = True
    p._build_notifiers = lambda: []
    now = datetime(2026, 12, 21, 9)
    assert not asyncio.run(p._maybe_daily_summary(now))
    assert not p.store.get_meta().get("daily_summary_date")
    p._build_notifiers = lambda: [p.fake]
    asyncio.run(p._maybe_daily_summary(now.replace(minute=6)))
    assert len(p.fake.calls) == 1


def test_recover_duration(p):
    p.config["recover_template"] = "elapsed={duration}"
    feed(p, "000")
    p.sm.snapshot.offline_since = time.time() - 300
    feed(p, "11")
    assert "5" in p.fake.calls[-1][1]


def test_single_write_and_retry(p, monkeypatch):
    store = p.store
    write = Mock(wraps=store._write_disk)
    monkeypatch.setattr(store, "_write_disk", write)
    feed(p, "1")
    assert write.call_count == 1
    with monkeypatch.context() as m:
        m.setattr(type(store.path), "replace", Mock(side_effect=OSError()))
        store.set_state({"pending": True})
    store.flush()
    assert WatchStore(store.data_dir).get_state() == {"pending": True}


def test_report_restart_catchup(p):
    p.config.update(daily_summary_enable=True, daily_summary_time="22:00")
    before = datetime(2026, 12, 20, 21)
    assert not asyncio.run(p._maybe_daily_summary(before))
    p.store.flush()
    p.store = WatchStore(p.store.data_dir)
    now = datetime(2026, 12, 21, 7)
    assert asyncio.run(p._maybe_daily_summary(now))
    assert p.store.get_meta()["daily_summary_date"] == "2026-12-20"
    assert "2026-12-19" in p.fake.calls[-1][0]
    assert not asyncio.run(p._maybe_daily_summary(now))
    assert asyncio.run(p._maybe_daily_summary(now.replace(hour=22)))


def test_disabled_catchup(p):
    p.config.update(daily_summary_enable=True, report_catchup_hours=0)
    assert not asyncio.run(p._maybe_daily_summary(datetime(2026, 12, 20, 7)))
    assert not asyncio.run(p._maybe_daily_summary(datetime(2026, 12, 21, 7)))
    assert not p.fake.calls


def test_report_queue_dedup_delivery(p):
    p.config.update(weekly_summary_enable=True)
    p.fake.ok = False
    now = datetime(2026, 12, 21, 10)
    for _ in range(2):
        assert not asyncio.run(p._maybe_weekly_summary(now))
    assert len(p.fake.calls) == 1 and len(p.store.pending_undelivered()) == 1
    assert "weekly_summary_date" not in p.store.get_meta()
    p.fake.ok = True
    asyncio.run(p._flush_undelivered(force=True))
    assert p.store.get_meta()["weekly_summary_date"] == "2026-12-21"
    assert not asyncio.run(p._maybe_weekly_summary(now))


def test_usage_catchup_uses_original_range(p, monkeypatch):
    from astrbot_plugin_qq_watchdog.core import usage_mixin

    p.config.update(usage_daily_enable=True, usage_daily_time="23:00")
    p.context.get_db = lambda: object()
    starts = []

    async def fetch(db, start):
        starts.append(start.astimezone().date().isoformat())
        return []

    monkeypatch.setattr(usage_mixin, "fetch_usage_rows", fetch)
    assert not asyncio.run(p._maybe_usage_push(datetime(2026, 12, 20, 22)))
    assert asyncio.run(p._maybe_usage_push(datetime(2026, 12, 21, 6)))
    assert starts == ["2026-12-13"]
    assert "2026-12-20" in p.fake.calls[0][0]
    assert not p._usage_state()["at"]


def test_selective_retry_and_stats(p):
    p.fake.ok = False
    for target in ("A", "B"):
        asyncio.run(p._send_rendered("offline", "hidden-title", "hidden-body", target))
    rows = p._queue_view()
    assert "hidden" not in str(rows)
    p.fake.ok = True
    result = asyncio.run(p._dashboard_action(dict(action="resend", id=rows[1]["id"])))
    assert result["delivered"] == 1
    assert [r["target"] for r in p._queue_view()] == ["A"]
    assert not asyncio.run(p._dashboard_action(dict(action="resend")))["ok"]
    stats = p.store.get_meta()["delivery_stats"]["email"]
    assert stats["sent"] == 3 and stats["ok"] == 1 and stats["streak"] == 0
    assert stats["total_ms"] >= 0


def test_concurrent_retry(p):
    async def send(title, text):
        await asyncio.sleep(0)
        p.fake.calls.append(title)
        return True

    p.fake.send = send
    p.store.add_undelivered(dict(ts=time.time() - 301, title="once"))

    async def run():
        await asyncio.gather(p._flush_undelivered(), p._flush_undelivered(force=True))

    asyncio.run(run())
    assert p.fake.calls == ["once"]


def test_legacy_escalation_isolated(p):
    p.store.add_undelivered(dict(ts=time.time() - 400, event="escalate"))
    asyncio.run(p._flush_undelivered(force=True))
    assert not p.fake.calls and p._queue_view()[0]["reason"] == "legacy"


def test_platform_route(p):
    other = Channel("platform:qq_official")
    p._build_notifiers = lambda: [p.fake, other]
    asyncio.run(p._send_rendered("escalate", "a", "b", "A", channels=["platform"]))
    assert not p.fake.calls and len(other.calls) == 1
    assert p.store.get_meta()["delivery_stats"]["platform"]["sent"] == 1


def test_no_cross_channel_test(tmp_path, monkeypatch):
    q = make_plugin(
        tmp_path,
        monkeypatch,
        dict(
            channel_order=["platform", "webhook"],
            webhook_enable=True,
            webhook_url="https://example.invalid",
            platform_enable=False,
        ),
    )
    assert q._build_notifiers("platform") == []
    assert len(q._build_notifiers("webhook")) == 1


def test_bound_and_isolate_probes(p):
    p.config["watch_targets"] = list("ABCDEF")
    p._apply_runtime_config()
    active = peak = 0

    class Busy(FakeProbe):
        async def probe(self):
            nonlocal active, peak
            active += 1
            peak = max(active, peak)
            await asyncio.sleep(0)
            active -= 1
            return await super().probe()

    p.probe = Busy()
    p._extra_probes = {key: Busy() for key in p._extra_sms}
    feed_probe = p.probe
    asyncio.run(p._run_probe_cycle())
    assert 1 < peak <= 4 and all(
        m.snapshot.ok_streak == 1 for m in p._extra_sms.values()
    )

    async def fail():
        raise RuntimeError("single target")

    feed_probe.probe = fail
    asyncio.run(p._run_probe_cycle())
    assert all(m.snapshot.ok_streak == 2 for m in p._extra_sms.values())


def test_napcat_sample(monkeypatch):
    from astrbot_plugin_qq_watchdog.core import sysinfo

    proc = Mock(pid=4, info={"name": "node.exe"})
    proc.cmdline.return_value = ["node", "NapCat.Shell/main.js"]
    proc.create_time.return_value = 1
    proc.cpu_times.side_effect = [Mock(user=1, system=0), Mock(user=2, system=0)]
    proc.memory_info.return_value = Mock(rss=512)
    other = Mock(pid=6, info={"name": "node.exe"})
    other.cmdline.return_value = ["node", "other"]
    monkeypatch.setattr(
        sysinfo, "psutil", Mock(process_iter=lambda cols: [proc, other])
    )
    clock = iter([1, 3])
    monkeypatch.setattr(sysinfo, "time", Mock(monotonic=lambda: next(clock)))
    sampler = sysinfo.NapCatSampler()
    assert sampler.sample("NapCat")["cpu_percent"] is None
    assert sampler.sample("NapCat") == dict(
        available=True, count=1, rss_bytes=512, cpu_percent=50.0
    )
    monkeypatch.setattr(sysinfo, "psutil", None)
    assert not sampler.sample("NapCat")["available"]


def test_maintenance_exit_recovered(p):
    p._maintenance_active = lambda: True
    feed(p, "00011")
    p._maintenance_active = lambda: False
    feed(p, "1")
    assert not p.fake.calls


def test_recovery_honors_retry_switch(p):
    p.config["undelivered_retry_interval"] = 0
    p.store.add_undelivered(dict(ts=time.time() - 900, event="offline"))
    asyncio.run(p._flush_undelivered(recovered=True))
    assert not p.fake.calls and len(p._queue_view()) == 1


def test_discord_explicit_offline():
    inst = FakeInst("x", "discord")
    inst.client = Mock(is_ready=lambda: False)
    probe = PlatformProbe(Mock(get_platform_inst=lambda pid: inst))
    probe.note_message()
    result = asyncio.run(probe.probe())
    assert result.confirmed_offline and not result.ok


def test_recovery_straddles_maintenance(p):
    p._maintenance_active = lambda: True
    feed(p, "0001")
    p._maintenance_active = lambda: False
    feed(p, "11")
    assert not p.fake.calls and not p.sm.snapshot.maintenance_pending
    feed(p, "000")
    assert len(p.fake.calls) == 1


def test_http_explicit_offline(monkeypatch):
    from astrbot_plugin_qq_watchdog.core import probe as mod
    from unittest.mock import AsyncMock, MagicMock

    client = MagicMock()
    client.__aenter__.return_value.get = AsyncMock(
        return_value=Mock(status_code=200, json=lambda: {"data": {"online": False}})
    )
    monkeypatch.setattr(mod.httpx, "AsyncClient", lambda **kwargs: client)
    probe = PlatformProbe(
        Mock(get_platform_inst=lambda pid: None),
        http_status_url="http://test.invalid/get_status",
    )
    probe.note_message()
    result = asyncio.run(probe.probe())
    assert not result.ok and result.confirmed_offline


def test_stage_delimiters(p):
    p.config["escalate_stages"] = "60:email，platform, 300:webhook"
    assert p._parse_escalate_stages() == (
        [(60, ["email", "platform"]), (300, ["webhook"])],
        [],
    )
