"""Integration behavior for the standalone and local-assistant paths."""

import asyncio
from datetime import datetime
from unittest.mock import AsyncMock, Mock
import time
import pytest
from test_fourth_tier import make_plugin
from astrbot_plugin_qq_watchdog.core import assistant, health, sysinfo
from astrbot_plugin_qq_watchdog.core.watch_mixin import _split_offline
from astrbot_plugin_qq_watchdog.core.utils import _day_key


@pytest.fixture
def plugin(tmp_path, monkeypatch):
    monkeypatch.setattr(assistant, "HOST", tmp_path / "run")
    assistant.HOST.mkdir()
    p = make_plugin(tmp_path, monkeypatch, dict(quiet_hours="", probe_interval=15))
    p._send_rendered = AsyncMock(return_value="delivered")
    return p


def request(p, op="status", value="", user="operator", confirm=None):
    return asyncio.run(
        p._dashboard_action(
            dict(
                action="assistant",
                operation=op,
                value=value,
                confirm=op if confirm is None else confirm,
            ),
            username=user,
        )
    )


@pytest.mark.parametrize(
    "op",
    [
        "backup",
        "remove",
        "update",
        "online_update",
        "check",
        "snapshot",
        "schedule",
        "restore_settings",
        "pause",
        "restart",
        "verify",
    ],
)
def test_mutation_guard(plugin, op):
    assert not request(plugin, op, user=None)["ok"]
    assert not request(plugin, op, confirm="mismatch")["ok"]


def test_no_helper(plugin):
    assert request(plugin)["reason"] == "absent"
    assert not request(plugin, "backup")["ok"]
    assert not request(plugin, "other")["ok"]
    assert request(plugin, "snapshot")["ok"]
    record = request(plugin)["local"][0]
    assert request(plugin, "check_local", record["id"])["ok"]
    plugin.config["probe_interval"] = 60
    assert request(plugin, "restore_settings", record["id"])["ok"]
    assert plugin.config["probe_interval"] == 15
    assert not request(plugin, "check_local", "wrong")["ok"]
    (plugin.store.data_dir / "snapshots" / (record["id"] + ".zip")).write_bytes(
        b"truncated"
    )
    assert not request(plugin, "restore_settings", record["id"])["ok"]


def test_portable_schedule(plugin):
    assert not request(plugin, "local_schedule", "25:15")["ok"]
    assert request(plugin, "local_schedule", "00:00")["ok"]
    for i in range(2):
        plugin._helper_tick = 0
        asyncio.run(assistant.tick(plugin))
    assert len(request(plugin)["local"]) == 1
    assert request(plugin, "local_schedule", "")["ok"]


def test_retention(plugin):
    for i in range(9):
        assert request(plugin, "snapshot")["ok"]
    assert len(request(plugin)["local"]) == 7


def test_deploy_once(plugin):
    plugin.sm.snapshot.last_probe_ok = True
    assistant.write(
        assistant.HOST / "deployment.json",
        dict(ts=time.time(), version=assistant.VERSION),
    )
    for i in range(2):
        plugin._helper_tick = 0
        asyncio.run(assistant.tick(plugin))
    plugin._send_rendered.assert_awaited_once()
    assert plugin._send_rendered.await_args.args[0] == "deployment"


def test_unavailable_and_recovered(plugin, monkeypatch):
    info = dict(jobs={}, latest=time.time(), backup_timer=True)
    monkeypatch.setattr(assistant, "call", lambda *a: dict(ok=True, host=info))
    for ts in (time.time(), 0, 0, time.time()):
        info["latest"] = ts
        plugin._helper_tick = plugin._helper_report = 0
        asyncio.run(assistant.tick(plugin))
    assert plugin._send_rendered.await_count == 2


def test_quiet_restart_counted_on_correct_day():
    state = {}

    def run(moment, starts, allow):
        t = datetime.fromisoformat(moment).timestamp()
        r = dict(running=True, started=100, restarts=starts, oom=False)
        s = dict(
            ts=t,
            cpu=1,
            memory=2,
            disk=3,
            containers=dict(AstrBot=dict(r, restarts=0), NapCat=r),
        )
        return health.evaluate(state, s, {}, t, allow, True)

    run("2026-10-10T22:00", 0, True)
    assert not run("2026-10-10T23:15", 1, False)
    assert not run("2026-10-11T02:00", 1, False)
    assert len(run("2026-10-11T07:01", 1, True)) == 1
    assert not run("2026-10-11T07:02", 1, True)
    assert state["days"]["2026-10-10"]["restarts"] == 1
    assert state["days"]["2026-10-11"]["restarts"] == 0


def test_ongoing_stats(plugin):
    now = time.time()
    plugin.store.set_stats(dict(targets={plugin._primary_target: dict(days={})}))
    plugin.sm.snapshot.offline_since = now - 240
    for _ in range(2):
        assert (
            240
            <= sum(
                v["offline_seconds"] for v in plugin._stats_bucket()["days"].values()
            )
            < 245
        )
    assert not plugin.store.get_stats()["targets"][plugin._primary_target]["days"]


def test_multiple_midnights():
    days = {}
    start = datetime(2026, 6, 8, 23, 50).timestamp()
    _split_offline(days, start, start + 88200)
    assert days[_day_key(start)]["offline_seconds"] == 600
    assert sorted(r["offline_seconds"] for r in days.values()) == [600, 1200, 86400]


def test_process_cpu_reuses_warmup(plugin, monkeypatch):
    if not sysinfo.psutil:
        pytest.skip("psutil unavailable")
    proc = Mock()
    proc.cpu_percent.side_effect = [0, 8, 4]
    proc.pid = 3
    proc.create_time.return_value = 1
    proc.memory_info.return_value.rss = 110
    proc.num_threads.return_value = 1
    monkeypatch.setattr(sysinfo.psutil, "Process", lambda: proc)
    monkeypatch.setattr(sysinfo.psutil, "cpu_count", lambda: 4)
    sampler = sysinfo.SystemSampler(plugin.store.data_dir)
    monkeypatch.setattr(
        sysinfo.psutil, "Process", lambda: pytest.fail("CPU baseline reset")
    )
    assert sampler._process_section(20)["cpu_percent"] == 2
    assert sampler._process_section(30)["cpu_percent"] == 1


def test_rollups_survive_restart(plugin, tmp_path):
    sampler = plugin._sys_sampler
    stamp = int(time.time() // 60) * 60
    for i, v in enumerate([60, 20, 90]):
        sampler._append_history(
            dict(
                available=True,
                collected_at=stamp + i,
                cpu=dict(percent=v),
                memory=dict(percent=70),
            )
        )
    sampler.flush_history()
    for days in ("1", "7", "30"):
        assert request(plugin, "trend", days)["points"][-1]["cpu"] == 90
    assert sysinfo.SystemSampler(tmp_path).peaks(30)[-1]["memory"] == 70
    assert not request(plugin, "trend", "100")["ok"]


def test_policy_save_and_prune(plugin):
    import json

    for i in range(3):
        assert request(plugin, "snapshot")["ok"]
    data = dict(times=["20:00", "06:00"], keep=2)
    assert request(plugin, "local_schedule", json.dumps(data))["ok"]
    status = request(plugin)
    assert len(status["local"]) == 3
    assert status["plan"] == dict(times=["06:00", "20:00"], keep=2)
    assert request(plugin, "snapshot")["ok"]
    assert len(request(plugin)["local"]) == 2
    assert request(plugin, "local_schedule", json.dumps(dict(times=[], keep=1)))["ok"]
    assert not request(plugin)["plan"]["times"]
    assert request(plugin, "snapshot")["ok"]
    assert len(request(plugin)["local"]) == 1


@pytest.mark.parametrize(
    "bad",
    [dict(keep=i) for i in (0, 91, -1, True, 1.5, "7", None)]
    + [
        dict(times=i)
        for i in (
            ["24:00"],
            ["09:00"] * 2,
            ["x"],
            "10:10",
            None,
            [f"{i:02d}:01" for i in range(13)],
        )
    ],
)
def test_invalid_local_plan(plugin, bad):
    import json

    data = dict(times=["02:20"], keep=7)
    data.update(bad)
    assert not request(plugin, "local_schedule", json.dumps(data))["ok"]
    assert request(plugin)["plan"] == dict(times=[], keep=7)


def test_multiple_times_and_legacy(plugin, monkeypatch):
    clock = Mock()
    monkeypatch.setattr(assistant, "datetime", clock)
    path = plugin.store.data_dir / "local_schedule.json"
    assistant.write(path, dict(time="04:00", date="2026-12-30"))

    def run(h):
        clock.now.return_value = datetime(2026, 12, 30, h)
        plugin._helper_tick = 0
        asyncio.run(assistant.tick(plugin))
        return len(request(plugin)["local"])

    assert run(6) == 0
    assert request(
        plugin, "local_schedule", '{"times":["04:00","08:00","12:00"],"keep":7}'
    )["ok"]
    assert run(6) == 0
    assert run(8) == run(11) == 1
    assert run(12) == run(23) == 2


def test_online_notices(plugin):
    info = dict(version="1.6.2", online=dict(status="available", version="1.6.3"))
    for i in range(2):
        asyncio.run(assistant.notify_update(plugin, info, 1000))
    plugin._send_rendered.assert_awaited_once()
    assert "1.6.3" in plugin._send_rendered.await_args.args[2]
    info["installation"] = dict(ts=1000, status="rolled_back", version="1.6.3")
    for i in range(2):
        asyncio.run(assistant.notify_update(plugin, info, 1100))
    assert plugin._send_rendered.await_count == 2
    assert "已恢复" in plugin._send_rendered.await_args.args[2]


def test_online_approval(plugin, monkeypatch):
    send = Mock(return_value=dict(ok=True))
    monkeypatch.setattr(assistant, "call", send)
    assert not request(plugin, "online_update", "1.6.3", confirm="check")["ok"]
    send.assert_not_called()
    assert request(plugin, "online_update", "1.6.3")["ok"]
    send.assert_called_once_with("online_update", "1.6.3")
