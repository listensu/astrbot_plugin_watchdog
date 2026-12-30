"""Read local host samples and derive debounced resource and container events."""

from __future__ import annotations

import json
import math
import time
from pathlib import Path
from datetime import datetime
from typing import Any

FEED = Path("/run/watchdog-metrics/health.json")
METRICS = ("cpu", "memory", "disk")
LABELS = {"cpu": "CPU", "memory": "内存", "disk": "磁盘"}
CONTAINERS = ("AstrBot", "NapCat")


def number(value: Any, limit: float = 100) -> float:
    if (
        type(value) not in (int, float)
        or not math.isfinite(value)
        or not 0 <= value <= limit
    ):
        raise ValueError("Invalid metric")
    return float(value)


def read_feed() -> dict[str, Any]:
    try:
        with FEED.open("rb") as stream:
            raw = json.loads(stream.read(16385))
        ts = number(raw["ts"], 1e11)
        if not -5 <= time.time() - ts <= 120:
            return {}
        rows = {}
        for name in CONTAINERS:
            c = raw["containers"][name]
            if type(c["running"]) is not bool:
                return {}
            rows[name] = dict(
                running=c["running"],
                cpu=None if c["cpu"] is None else number(c["cpu"], 1e6),
                memory=int(number(c["memory"], 1e16)),
                started=number(c["started"], ts + 5),
                restarts=int(number(c["restarts"], 1e9)),
                oom=c.get("oom") is True,
            )
        return dict(ts=ts, containers=rows, **{k: number(raw[k]) for k in METRICS})
    except (OSError, ValueError, TypeError, KeyError, OverflowError, RecursionError):
        return {}


def evaluate(
    state: dict[str, Any],
    sample: dict[str, Any],
    limits: dict[str, int],
    now: float,
    allow: bool,
    monitor_containers: bool,
    kinds: dict[str, str] | None = None,
) -> list[str]:
    """State is persisted in store.meta. Never count the same sample twice."""
    ts = sample.get("ts", 0)
    events: list[str] = []
    if monitor_containers and (not ts or not -5 <= now - ts <= 120):
        if allow and not state.get("stale"):
            events.append("容器采集数据缺失或超时，请检查宿主机采集服务。")
            state["stale"] = True
        return events
    if not ts:
        return events
    if state.get("stale") and allow:
        if monitor_containers:
            events.append("容器采集已恢复。")
        state.pop("stale", None)
    previous = state.get("ts", 0)
    if ts <= previous and previous - ts <= 120:
        return events
    state["ts"] = ts
    day = datetime.fromtimestamp(ts).date().isoformat()
    days = state.setdefault("days", {})
    for key in sorted(days)[:-2]:
        del days[key]
    row = days.setdefault(day, dict(count=0, restarts=0, first=ts))
    row["count"] += 1
    row["last"] = ts
    flags = state.setdefault("flags", {})
    for key in METRICS:
        val = sample[key]
        row[key] = max(val, row.get(key, 0))
        limit = limits.get(key, 0)
        if not limit:
            flags.pop(key, None)
            continue
        rec = flags.setdefault(key, {})
        if ts - previous > 120 or rec.get("limit") != limit:
            rec.update(count=0, limit=limit)
        active = rec.get("active", False)
        matched = val <= max(0, limit - 5) if active else val >= limit
        rec["count"] = min(3, rec.get("count", 0) + 1) if matched else 0
        if rec["count"] >= 3 and allow:
            rec.update(count=0, active=not active)
            events.append(
                f"{LABELS[key]} {'已恢复' if active else '持续偏高'}，当前 {val:.1f}%（阈值 {limit}%）"
            )
    if not monitor_containers:
        state.pop("containers", None)
        state.pop("pending_container", None)
        return events
    seen = state.setdefault("containers", {})
    pending = state.setdefault("pending_container", {})
    queued_kinds = state.setdefault("pending_kinds", {})
    if allow and pending:
        if kinds is not None:
            for name, text in pending.items():
                kinds[text] = queued_kinds.get(name, "guard")
        queued_kinds.clear()
        events.extend(pending.values())
        pending.clear()

    def notify(key: str, text: str, kind: str = "guard") -> None:
        if allow:
            events.append(text)
            if kinds is not None:
                kinds[text] = kind
        else:
            pending[key] = text
            queued_kinds[key] = kind

    for name, c in sample["containers"].items():
        old = seen.get(name)
        if old is None and c["running"]:
            seen[name] = c
            continue
        if not c["running"]:
            if old is None or old["running"]:
                notify(
                    name, name + (" 容器因内存不足退出" if c["oom"] else " 容器未运行")
                )
                seen[name] = c
            continue
        if old is None:
            continue
        if (
            not old["running"]
            or c["started"] != old["started"]
            or c["restarts"] > old["restarts"]
        ):
            delta = max(0, c["restarts"] - old["restarts"])
            row["restarts"] += max(1, delta)
            reason = (
                f"自动重启 {delta} 次"
                if delta
                else (
                    "已恢复运行"
                    if not old["running"]
                    else "启动时间变化，请核对是否为计划重启"
                )
            )
            notify(
                name, f"{name} 容器{reason}", "restart" if old["running"] else "guard"
            )
        seen[name] = c
    return events


def summary(state: dict[str, Any], day: str, en: bool) -> str:
    row = state.get("days", {}).get(day)
    if not row:
        return "Server health · no samples" if en else "服务器健康 · 暂无当日采样"
    period = "–".join(
        datetime.fromtimestamp(row[k]).strftime("%H:%M") for k in ("first", "last")
    )
    n = row["count"]
    values = " · ".join(
        f"{k.title() if en and k != 'cpu' else LABELS[k]} {row[k]:.1f}%"
        for k in METRICS
    )
    if en:
        return f"Server peaks ({period}, {n} samples)\n{values}\nContainer restarts observed: {row['restarts']}"
    return f"服务器峰值（{period}，{n} 次采样）\n{values}\n观测到容器重启 {row['restarts']} 次"
