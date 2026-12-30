import asyncio
from datetime import datetime, UTC
import time
from unittest.mock import AsyncMock
import pytest
from test_fourth_tier import make_plugin
from astrbot_plugin_qq_watchdog.core import center


@pytest.fixture
def plugin(tmp_path, monkeypatch):
    p = make_plugin(tmp_path, monkeypatch, dict(quiet_hours="", usage_enable=True))
    p._send_rendered = AsyncMock(return_value="delivered")
    return p


def ask(p, op="status", user="operator", **kwargs):
    data = dict(action="center", operation=op, confirm=op)
    data.update(kwargs)
    return asyncio.run(p._dashboard_action(data, username=user))


def record(at, status, model="m1"):
    return dict(
        created_at=datetime.fromtimestamp(at, UTC),
        provider_id="p",
        provider_model=model,
        status=status,
        token_input_other=90,
        token_input_cached=10,
        token_output=10,
        duration=2,
        is_request=True,
    )


def test_stats(plugin):
    now = int(time.time())
    rows = [record(now, i) for i in ("429", "timeout", "error", "completed", "aborted")]
    rows.append(dict(record(now, "completed"), is_request=False))
    plugin._usage_cache = dict(at=now, models=center.summarize(rows, now))
    x = ask(plugin)["models"][0]
    assert x["total"] == 4 and x["ok"] == 1 and x["unknown"] == 1
    assert x["limited"] == x["timeout"] == x["aborted"] == 1
    assert x["cost"] is None and x["input"] == 500 and x["output"] == 50
    assert ask(plugin, "prices", id=x["id"], prices=[2, 4])["models"][0][
        "cost"
    ] == pytest.approx(0.0012)
    assert not ask(plugin, "prices", id=x["id"], prices=[-1, 1])["ok"]


def test_incident(plugin):
    t = plugin._primary_target

    def f():
        return ask(plugin)["incidents"][0]

    center.incident(plugin, "probe:" + t, "=unsafe", "urgent", True, 100)
    center.incident(plugin, "probe:" + t, "=unsafe", "urgent", True, 111, repeat=True)
    rid = f()["id"]
    assert f()["count"] == 2
    assert ask(plugin, "ack", id=rid)["ok"] and plugin.sm.snapshot.acked
    assert not ask(plugin, "ack", id=rid)["ok"]
    assert ask(plugin, "note", id=rid, text="handled")["ok"]
    assert not ask(plugin, "note", id=rid, text="x" * 241)["ok"]
    center.incident(plugin, "probe:" + t, "", "urgent", False, time.time())
    assert f()["end"] >= f()["ack"]
    assert (
        "'=unsafe" in ask(plugin, "csv")["csv"]
        and "handled" in ask(plugin, "csv")["csv"]
    )


@pytest.mark.parametrize("op", ["csv", "status", "note", "prices", "ack", "threshold"])
def test_access(plugin, op):
    assert not ask(plugin, op, user=None)["ok"]
    if op not in ("csv", "status"):
        assert not ask(plugin, op, confirm="x", limit=5)["ok"]


def test_models(plugin):
    now = int(time.time())
    assert not ask(plugin, "threshold", limit=True)["ok"]
    assert ask(plugin, "threshold", limit=3)["limit"] == 3
    data = [record(now - i, "error") for i in range(1, 4)]

    def tick():
        plugin._usage_cache = dict(at=now, models=center.summarize(data, now))
        asyncio.run(center.model_tick(plugin))

    tick()
    tick()
    plugin._send_rendered.assert_awaited_once()
    assert ask(plugin)["incidents"][0]["count"] == 3
    data.append(record(now, "completed"))
    tick()
    tick()
    assert len(ask(plugin)["incidents"]) == 1
    assert ask(plugin)["incidents"][0]["end"] > 0
    assert plugin._send_rendered.await_count == 2


def test_guard(plugin):
    g = dict(
        events=[
            dict(ts=100, active=["heartbeat", "loop_astrbot"]),
            dict(ts=200, active=[]),
        ],
        active=[],
        ts=210,
    )
    center.sync_guard(plugin, g)
    center.sync_guard(plugin, g)
    rows = ask(plugin)["incidents"]
    assert len(rows) == 2 and all(r["end"] == 200 for r in rows)
    center.sync_health(plugin, dict(flags=dict(cpu=dict(active=True))), 500)
    center.sync_health(plugin, dict(flags=dict(cpu=dict(active=False))), 600)
    assert ask(plugin)["incidents"][0]["end"] == 600


def test_preferences_shared(plugin):
    now = int(time.time())
    plugin._usage_cache = dict(
        at=now, models=center.summarize([record(now, "ok")], now)
    )
    ident = ask(plugin)["models"][0]["id"]
    assert ask(plugin, "configure", patch=dict(limit=6, prices={ident: [2, 3]}))["ok"]
    assert ask(plugin)["limit"] == 6
    assert ask(plugin)["models"][0]["prices"] == [2, 3]
    assert ask(plugin, "prices", id=ident, prices=[3, 4])["ok"]
    assert ask(plugin, "threshold", limit=5)["ok"]
    data = ask(plugin, "options")
    assert data["options"]["limit"] == 5 and data["prices"][ident] == [3, 4]
    assert ask(plugin, "configure", patch=dict(merge=20))["options"]["limit"] == 5
    assert ask(plugin, "configure", patch=dict(prices={ident: None}))["prices"] == {}


@pytest.mark.parametrize(
    "patch",
    [
        dict(model_on="false"),
        dict(limit=1),
        dict(keep=0),
        dict(merge=2000),
        dict(minutes=True),
        dict(budget=-1),
        dict(probe="critical"),
        dict(normal_channels=["other"]),
        dict(slow=1.5),
        dict(bad_key=True),
    ],
)
def test_options_invalid(plugin, patch):
    assert not ask(plugin, "configure", patch=patch)["ok"]
    assert not ask(plugin, "configure", user=None, patch={})["ok"]
    assert not ask(plugin, "configure", confirm="", patch={})["ok"]
    assert ask(plugin, "options")["options"]["keep"] == 250


def test_levels_history_and_merge(plugin):
    plugin.config["channel_order"] = ["platform", "email"]
    assert ask(
        plugin,
        "configure",
        patch=dict(merge=5, keep=10, probe="important", important_channels=["email"]),
    )["ok"]
    assert center.route(plugin, "offline", "A") == ["email"]
    assert center.route(plugin, "test", "A") is None
    center.incident(plugin, "probe:A", "A", "urgent", True, 100)
    center.incident(plugin, "probe:A", "A", "urgent", False, 120)
    center.incident(plugin, "probe:A", "A", "urgent", True, 130)
    row = ask(plugin)["incidents"][0]
    assert (
        row["level"] == "important"
        and row["count"] == 2
        and row["occurrences"][0]["end"] == 120
    )
    for i in range(12):
        center.incident(plugin, "event:" + str(i), "ok", "normal", True, 150 + i)
    assert len(ask(plugin)["incidents"]) == 13
    for i in range(12):
        center.incident(plugin, "event:" + str(i), "ok", "normal", False, 200 + i)
    assert len(ask(plugin)["incidents"]) == 10
    assert ask(plugin)["incidents"][0]["id"] == row["id"]


def test_alert_limits(plugin):
    now = int(time.time())
    plugin._usage_cache = dict(
        at=now, models=center.summarize([record(now, "ok")], now)
    )
    ident = ask(plugin)["models"][0]["id"]
    assert ask(
        plugin,
        "configure",
        patch=dict(slow=1, budget=1, prices={ident: [10000, 10000]}),
    )["ok"]
    for _ in range(3):
        asyncio.run(center.model_tick(plugin))
    plugin._send_rendered.assert_awaited_once()
    assert {x["key"].split(":")[0] for x in center.history(plugin)} == {
        "slow",
        "budget",
    }
    assert ask(plugin, "configure", patch=dict(slow=0, budget=0, model_notice=False))[
        "ok"
    ]
    asyncio.run(center.model_tick(plugin))
    assert all(x["end"] for x in center.history(plugin))
    plugin._send_rendered.assert_awaited_once()


def test_independent_monitor(plugin, monkeypatch):
    from astrbot_plugin_qq_watchdog.core import usage_mixin

    plugin.config["usage_enable"] = False
    plugin.context.get_db = lambda: None
    now = int(time.time())
    fetch = AsyncMock(return_value=[record(now, "completed")])
    monkeypatch.setattr(usage_mixin, "fetch_usage_rows", fetch)
    assert ask(plugin, "configure", patch=dict(model_on=True, minutes=5))["ok"]
    for _ in range(2):
        asyncio.run(center.model_tick(plugin))
    fetch.assert_awaited_once()
    assert ask(plugin)["models"][0]["ok"] == 1
    assert ask(plugin, "configure", patch=dict(model_on=False))["ok"]
    asyncio.run(center.model_tick(plugin))
    fetch.assert_awaited_once()
    assert not ask(plugin)["enabled"]


def test_incident_filter_and_model_diagnosis():
    from datetime import datetime

    stamp = datetime(2026, 12, 30, 12, 0).timestamp()
    rows = [
        dict(
            start=stamp,
            end=0,
            title="Model API timeout",
            key="model:api",
            level="urgent",
        ),
        dict(
            start=stamp - 86400,
            end=stamp,
            title="Host recovered",
            key="host",
            level="important",
        ),
    ]
    assert (
        len(
            center.filter_incidents(
                rows, dict(query="timeout", level="urgent", status="open")
            )
        )
        == 1
    )
    assert (
        len(center.filter_incidents(rows, dict(query="", level="all", status="closed")))
        == 1
    )
    diagnosed = center.diagnose_models(
        {"api": dict(title="API", latency=42, streak=3, ts=stamp, status="error")}
    )
    assert diagnosed and "连续失败 3 次" in diagnosed[0]["reasons"]
    assert diagnosed[0]["suggestion"]
