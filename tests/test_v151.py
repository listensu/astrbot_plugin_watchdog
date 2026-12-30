"""v1.5.1 · synthetic telemetry and offline notification tests."""

import asyncio
import json
import time
from datetime import datetime, timedelta
from unittest.mock import AsyncMock
import pytest
from test_fourth_tier import make_plugin, collect
from astrbot_plugin_qq_watchdog.core import health
from astrbot_plugin_qq_watchdog.core.store import WatchStore


@pytest.fixture
def p(tmp_path, monkeypatch):
    plugin = make_plugin(
        tmp_path,
        monkeypatch,
        dict(
            quiet_hours="",
            balance_alert_threshold=5,
            balance_recovery_enable=True,
            container_monitor_enable=True,
            health_daily_enable=True,
            health_cpu_threshold=90,
        ),
    )
    plugin._send_rendered = AsyncMock(return_value="delivered")
    return plugin


def sample(ts, **changes):
    c = dict(
        cpu=2.5,
        memory=15 * 1024**2,
        running=True,
        started=ts - 100,
        restarts=0,
        oom=False,
    )
    return dict(
        ts=ts,
        cpu=91,
        memory=55,
        disk=39,
        containers={"AstrBot": c, "NapCat": dict(c, **changes)},
    )


def check(state, s, allow=True):
    return health.evaluate(state, s, {"cpu": 90}, s.get("ts", 0), allow, True)


def test_debounce_hysteresis_and_dedup():
    state = {}
    s = sample(time.time() - 600)
    for i, cpu in enumerate([93, 94, 92, 96, 89, 84, 83, 82, 80]):
        s.update(ts=s["ts"] + 30, cpu=cpu)
        msgs = check(state, s)
        assert bool(msgs) == (i in [2, 7])
        if msgs:
            assert ("偏高" if i == 2 else "恢复") in msgs[0]
        assert not check(state, s)


def test_gaps_and_quiet():
    state = {}
    s = sample(time.time() - 600)
    for delta in [1, 30, 160, 30, 30]:
        s["ts"] += delta
        assert not check(state, s, delta != 30)
    s["ts"] += 30
    assert len(check(state, s)) == 1


def test_restarts_and_downtime():
    s = sample(time.time() - 300)
    state = {}
    assert not check(state, s)
    for i, (changes, expected) in enumerate(
        [
            ({"restarts": 2}, "自动重启 2"),
            ({}, None),
            ({"running": False, "oom": True}, "内存不足"),
            ({}, None),
            ({"running": True, "oom": False}, "已恢复"),
            ({"started": s["ts"]}, "启动时间变化"),
        ]
    ):
        s["ts"] += 30
        s["cpu"] = 50
        s["containers"]["NapCat"] = {**s["containers"]["NapCat"], **changes}
        msgs = check(state, s)
        assert (len(msgs) == 1 and expected in msgs[0]) if expected else not msgs


@pytest.mark.parametrize(
    "kind",
    ["stale", "future", "nan", "string", "damaged", "missing", "oversize", "negative"],
)
def test_bad_feed(tmp_path, monkeypatch, kind):
    f = tmp_path / "metrics"
    monkeypatch.setattr(health, "FEED", f)
    s = sample(time.time())
    if kind == "stale":
        s["ts"] -= 130
    if kind == "future":
        s["ts"] += 90
    if kind == "nan":
        s["memory"] = float("nan")
    if kind == "negative":
        s["cpu"] = -1
    if kind == "string":
        s["containers"]["AstrBot"]["running"] = "true"
    if kind != "missing":
        f.write_text(
            "{"
            if kind == "damaged"
            else (" " * 17000 if kind == "oversize" else json.dumps(s))
        )
    assert health.read_feed() == {}
    state = {}
    assert check(state, {})
    assert not check(state, {})
    assert "恢复" in check(state, sample(time.time()))[0]


def test_integrated_feed(p, monkeypatch, tmp_path):
    path = tmp_path / "feed"
    monkeypatch.setattr(health, "FEED", path)
    s = sample(time.time() - 100)
    for i in range(3):
        s["ts"] += 30
        path.write_text(json.dumps(s))
        asyncio.run(p._check_server_health())
    p._send_rendered.assert_awaited_once()
    assert "NapCat" in p._system_snapshot()["containers"]
    assert "NapCat" in str(collect(p, "cmd_sys"))
    today = datetime.fromtimestamp(s["ts"])
    _, body = asyncio.run(p._render_daily_summary(today + timedelta(days=1)))
    assert "91.0%" in body
    assert "91.0%" in health.summary(
        p.store.get_meta()["server_health"], today.date().isoformat(), True
    )


def test_local_health(p):
    p.config.update(container_monitor_enable=False)
    p._record_system_history()
    asyncio.run(p._check_server_health())
    assert p.store.get_meta()["server_health"]["days"]


def balance(p, amount, ok=True, extra=None):
    row = dict(
        id="x",
        name="fake",
        accounts=[dict(ok=ok, balances=[dict(total=amount)])] + (extra or []),
    )
    asyncio.run(p._maybe_alert_low_balance([row]))


@pytest.mark.parametrize("case", [None, "bad", float("nan"), float("inf"), -1, 5])
def test_balance_no_false_recover(p, case):
    balance(p, 1)
    balance(p, case)
    balance(p, 17, False)
    balance(p, 17, extra=[dict(ok=False)])
    assert p._send_rendered.await_count == 1
    balance(p, 7)
    balance(p, 8)
    assert p._send_rendered.await_count == 2
    assert p._send_rendered.await_args.args[0] == "balance_recover"


def test_restart_and_cooldown(p, tmp_path):
    balance(p, 1)
    p.store = WatchStore(tmp_path)
    p.config["alert_cooldown"] = 60
    state = p.store.get_meta()
    state["balance_alerts"]["x"] -= 3600
    p.store.set_meta(state)
    balance(p, 1)
    p._send_rendered.assert_awaited_once()
    p.config["balance_alert_cooldown"] = 1800
    balance(p, 1)
    assert p._send_rendered.await_count == 2
