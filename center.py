"""Passive model health and bounded incident history. No prompts or raw errors."""

from __future__ import annotations

import csv
import hashlib
import io
import math
import time
import uuid
from datetime import datetime
from typing import Any
from .usage import SUCCESS_STATUSES, clean_label, normalize_rows

Record = dict[str, Any]
LIMIT = 250


LEVELS = ("normal", "important", "urgent")
DEFAULTS: Record = dict(
    model_on=True,
    model_notice=True,
    minutes=1,
    limit=3,
    slow=0,
    budget=0,
    keep=LIMIT,
    merge=0,
    probe="urgent",
    model="important",
    resource="important",
    guard="urgent",
    restart="normal",
    normal_channels=[],
    important_channels=[],
    urgent_channels=[],
)
RANGES = {
    "minutes": (1, 60),
    "limit": (2, 20),
    "slow": (0, 3600),
    "budget": (0, 10000000),
    "keep": (10, 1000),
    "merge": (0, 1440),
}
SOURCES = {
    "probe": "probe",
    "model": "model",
    "slow": "model",
    "budget": "model",
    "resource": "resource",
    "collector": "resource",
    "container": "guard",
    "assistant": "guard",
    "guard": "guard",
    "restart": "restart",
}


def settings(plugin: Any) -> Record:
    meta = plugin.store.get_meta()
    values = dict(DEFAULTS)
    values["model_on"] = (
        plugin._usage_enabled() if hasattr(plugin, "_usage_enabled") else True
    )
    values.update(meta.get("center_settings", {}))
    values["limit"] = meta.get("model_limit", 3)
    return values


def model_state(plugin: Any) -> Record:
    if plugin._usage_enabled():
        return plugin._usage_state()
    return getattr(plugin, "_independent_model_state", {})


def options(plugin: Any, patch: Any = None) -> Record:
    meta = plugin.store.get_meta()
    values = settings(plugin)
    labels = {}
    for day in model_state(plugin).get("models", {}).get("days", {}).values():
        for k, v in day.items():
            labels[k] = v["provider"] + " / " + v["model"]
    prices = dict(meta.get("model_prices", {}))
    channels = list(
        dict.fromkeys(str(x) for x in (plugin._cfg("channel_order", []) or []))
    )
    if patch is not None:
        if not isinstance(patch, dict):
            return dict(ok=False, error="invalid")
        for k, v in patch.items():
            if k == "prices" and isinstance(v, dict):
                for key, pair in v.items():
                    if key not in labels:
                        return dict(ok=False, error="prices")
                    if pair is None:
                        prices.pop(key, None)
                    elif (
                        isinstance(pair, list)
                        and len(pair) == 2
                        and all(type(x) in (int, float) and 0 <= x <= 1e7 for x in pair)
                    ):
                        prices[key] = pair
                    else:
                        return dict(ok=False, error="prices")
                continue
            if k not in DEFAULTS:
                return dict(ok=False, error="invalid")
            if k in RANGES:
                lo, hi = RANGES[k]
                if (
                    type(v) is not int and not (k == "budget" and type(v) is float)
                ) or not lo <= v <= hi:
                    return dict(ok=False, error="range")
            elif k.endswith("_channels"):
                if not isinstance(v, list) or any(c not in channels for c in v):
                    return dict(ok=False, error="channels")
            elif type(DEFAULTS[k]) is bool:
                if type(v) is not bool:
                    return dict(ok=False, error="invalid")
            elif v not in LEVELS:
                return dict(ok=False, error="invalid")
            values[k] = v
        meta["model_prices"] = prices
        meta["model_limit"] = values["limit"]
        meta["center_settings"] = {k: v for k, v in values.items() if k != "limit"}
        plugin.store.set_meta(meta)
        plugin.store.flush()
        plugin._models_checked = 0
    return dict(
        ok=True, options=values, prices=prices, labels=labels, channels=channels
    )


def route(plugin: Any, event: str, target: str) -> list[str] | None:
    group = None
    if event in ("offline", "recover", "flap", "repeat", "escalate"):
        group = "probe"
    elif event == "health":
        group = "resource"
    elif event == "assistant" and target == "models":
        group = "model"
    elif event == "assistant" and target == "watchdog":
        group = "guard"
    if not group:
        return None
    return channels_for(plugin, group)


def channels_for(plugin: Any, group: str) -> list[str] | None:
    values = settings(plugin)
    enabled = plugin._cfg("channel_order", []) or []
    return [c for c in values[values[group] + "_channels"] if c in enabled] or None


def history(plugin: Any) -> list[Record]:
    return plugin.store.get_meta().get("incidents", [])


def save(plugin: Any, rows: list[Record]) -> None:
    meta = plugin.store.get_meta()
    rows.sort(key=lambda r: (bool(r["end"]), -r["start"]))
    keep = meta.get("center_settings", {}).get("keep", LIMIT)
    meta["incidents"] = rows[: max(keep, sum(not r["end"] for r in rows))]
    plugin.store.set_meta(meta)


def incident(
    plugin: Any,
    key: str,
    title: str,
    level: str,
    active: bool,
    at: float,
    *,
    repeat: bool = False,
    count: int = 1,
) -> None:
    rows = history(plugin)
    row = next((x for x in rows if x["key"] == key and not x["end"]), None)
    if row is None:
        if not active:
            return
        opts = settings(plugin)
        level = opts.get(SOURCES.get(key.split(":")[0], ""), level)
        prior = next((x for x in rows if x["key"] == key and x["end"]), None)
        if prior and opts["merge"] and 0 <= at - prior["end"] <= opts["merge"] * 60:
            prior["occurrences"] = (
                prior.get("occurrences", [])
                + [dict(start=prior["start"], ack=prior["ack"], end=prior["end"])]
            )[-10:]
            prior.update(
                start=at,
                end=0,
                ack=0,
                sent=False,
                count=prior["count"] + count,
                level=level,
            )
            save(plugin, rows)
            return
        row = dict(
            id=uuid.uuid4().hex,
            key=key,
            title=title[:160],
            level=level,
            start=at,
            end=0,
            ack=0,
            count=count,
            notes=[],
        )
        rows.append(row)
    elif not active:
        row["end"] = max(at, row["start"])
    elif repeat:
        row["count"] += 1
    elif count > row["count"]:
        row["count"] = count
    else:
        return
    save(plugin, rows)


def acknowledge(plugin: Any, target: str) -> None:
    rows = history(plugin)
    for row in rows:
        if row["key"] == "probe:" + target and not row["end"] and not row["ack"]:
            row["ack"] = time.time()
            save(plugin, rows)
            return


def sync_health(plugin: Any, state: Record, stamp: float) -> None:
    for name, rec in state.get("flags", {}).items():
        incident(
            plugin,
            "resource:" + name,
            name.upper() + " 持续偏高",
            "important",
            bool(rec.get("active")),
            stamp,
        )
    incident(
        plugin,
        "collector",
        "宿主机采集异常",
        "important",
        bool(state.get("stale")),
        stamp,
    )
    for name, rec in state.get("containers", {}).items():
        incident(
            plugin,
            "container:" + name,
            name + " 容器未运行",
            "urgent",
            not rec.get("running"),
            stamp,
        )


GUARD = {
    "collector": "采集超时",
    "heartbeat": "看门狗心跳超时",
    "astrbot": "AstrBot 停止",
    "backup": "备份失败",
    "overdue": "日备份逾期",
    "loop_astrbot": "AstrBot 反复重启",
    "loop_napcat": "NapCat 反复重启",
}


def sync_guard(plugin: Any, guard: Record) -> None:
    if not guard:
        return
    meta = plugin.store.get_meta()
    cursor = meta.get("guard_cursor", 0)
    for event in guard.get("events", []):
        if event["ts"] <= cursor:
            continue
        for name, label in GUARD.items():
            incident(
                plugin,
                "guard:" + name,
                label,
                "urgent"
                if name in ("astrbot", "heartbeat", "loop_astrbot", "loop_napcat")
                else "important",
                name in event["active"],
                event["ts"],
            )
        cursor = event["ts"]
    meta = plugin.store.get_meta()
    meta["guard_cursor"] = cursor
    meta["guard"] = dict(
        active=guard.get("active", []),
        ts=guard.get("ts", 0),
        recover=guard.get("recover", False),
        mail=guard.get("mail", False),
    )
    plugin.store.set_meta(meta)


def summarize(rows: list[Record], now: float) -> Record:
    days: Record = {}
    health: Record = {}
    for row in sorted(
        (r for r in normalize_rows(rows) if r.get("is_request")),
        key=lambda r: r["created_at"],
    ):
        ts = row["created_at"].timestamp()
        if ts > now:
            continue
        day = datetime.fromtimestamp(ts).date().isoformat()
        model = clean_label(row.get("provider_model") or "未知模型", 100)
        provider = clean_label(row.get("provider_id") or "默认", 60)
        key = hashlib.sha256(
            (row.get("provider_id", "") + "\0" + row.get("provider_model", "")).encode()
        ).hexdigest()[:24]
        item = days.setdefault(day, {}).setdefault(
            key,
            dict(
                id=key,
                model=model,
                provider=provider,
                total=0,
                ok=0,
                aborted=0,
                timeout=0,
                limited=0,
                unknown=0,
                input=0,
                output=0,
                seconds=0.0,
                samples=0,
            ),
        )
        item["input"] += row["input_other"] + row["input_cached"]
        item["output"] += row["output"]
        status = row["status"]
        if status in ("aborted", "cancelled", "canceled", ""):
            item["aborted"] += 1
            continue
        item["total"] += 1
        latency = row.get("duration")
        if latency is not None and math.isfinite(latency) and latency > 0:
            item["seconds"] += latency
            item["samples"] += 1
        rec = health.setdefault(
            key,
            dict(title=provider + " / " + model, streak=0, ts=0, first=0, success=0),
        )
        rec["ts"] = ts
        rec["latency"] = latency if latency and math.isfinite(latency) else 0
        if status in SUCCESS_STATUSES:
            item["ok"] += 1
            rec.update(streak=0, success=ts)
        else:
            if status in ("timeout", "timed_out", "408", "504"):
                item["timeout"] += 1
            elif status in ("rate_limit", "rate_limited", "429", "too_many_requests"):
                item["limited"] += 1
            else:
                item["unknown"] += 1
            if not rec["streak"]:
                rec["first"] = ts
            rec["streak"] += 1
    return dict(days=days, health=health)


async def model_tick(plugin: Any) -> None:
    opts = settings(plugin)
    if not opts["model_on"]:
        return
    now = time.time()
    if (
        opts["minutes"] > 1
        and now - getattr(plugin, "_models_checked", 0) < opts["minutes"] * 60
    ):
        return
    if plugin._usage_enabled():
        await plugin._refresh_usage()
    elif now - getattr(plugin, "_models_checked", 0) >= 60:
        from .usage_mixin import fetch_usage_rows
        from .usage import local_day_bounds

        try:
            rows = await fetch_usage_rows(
                plugin.context.get_db(), local_day_bounds()["week_start"]
            )
            plugin._independent_model_state = dict(at=now, models=summarize(rows, now))
        except Exception:
            plugin._independent_model_state = dict(at=now, error=True)
    else:
        return
    plugin._models_checked = now
    state = model_state(plugin)
    if state.get("error"):
        return
    data = state.get("models", {}).get("health", {})
    limit = opts["limit"]
    notices = []
    can_notify = (
        opts["model_notice"]
        and not plugin._maintenance_active()
        and not plugin._quiet_now()
    )
    opened = {x["key"]: x for x in history(plugin) if not x["end"]}

    def evaluate(key: str, title: str, active: bool, at: float, detail: str) -> None:
        row = opened.get(key)
        if not active and not row:
            return
        incident(plugin, key, title, "important", active, at)
        if not can_notify:
            return
        if row and not active and row.get("sent"):
            notices.append(title + " · 已恢复")
        elif active and (not row or not (row["ack"] or row.get("sent"))):
            notices.append(detail)
            current = history(plugin)
            for item in current:
                if item["key"] == key and not item["end"]:
                    item["sent"] = True
            save(plugin, current)

    prices = plugin.store.get_meta().get("model_prices", {})
    today = datetime.fromtimestamp(now).date().isoformat()
    cost = sum(
        (v["input"] * prices[k][0] + v["output"] * prices[k][1]) / 1e6
        for k, v in state.get("models", {}).get("days", {}).get(today, {}).items()
        if k in prices
    )
    budget_key = "budget:" + today
    for k in opened:
        if k.startswith("budget:") and k != budget_key:
            evaluate(k, "昨日模型费用", False, now, "")
    evaluate(
        budget_key,
        "模型日费用预警",
        bool(opts["budget"] and cost >= opts["budget"]),
        now,
        f"已定价模型今日估算费用 ¥{cost:.2f}，达到 ¥{opts['budget']} 提醒线",
    )
    for ident, r in data.items():
        lag = r.get("latency", 0)
        evaluate(
            "slow:" + ident,
            r["title"] + " 响应过慢",
            bool(
                opts["slow"]
                and lag >= opts["slow"]
                and (now - r["ts"] <= 3600 or "slow:" + ident in opened)
            ),
            r["ts"],
            f"{r['title']} 最近请求耗时 {lag:.2f} 秒",
        )
        key = "model:" + ident
        row = opened.get(key)
        if row and r["success"] >= row["start"]:
            incident(plugin, key, "", "important", False, r["success"])
            if row.get("sent"):
                notices.append(r["title"] + " 已恢复")
            row = None
        if r["streak"] >= limit and now - r["ts"] <= 3600:
            incident(
                plugin,
                key,
                r["title"] + " 连续调用失败",
                "important",
                True,
                r["first"],
                count=r["streak"],
            )
            row = next(
                (x for x in history(plugin) if x["key"] == key and not x["end"]), None
            )
        if row and not row.get("sent") and not row["ack"] and can_notify:
            notices.append(f"{r['title']} 连续失败 {row['count']} 次")
            current = history(plugin)
            for entry in current:
                if entry["id"] == row["id"]:
                    entry["sent"] = True
            save(plugin, current)
    if notices and can_notify:
        await plugin._send_rendered(
            "assistant", "看门狗 · 模型健康", "\n".join(notices[:12]), "models"
        )


def export_csv(rows: list[Record]) -> str:
    def safe(v: str) -> str:
        return "'" + v if v.lstrip().startswith(("=", "+", "-", "@")) else v

    def date(ts: float) -> str:
        return datetime.fromtimestamp(ts).isoformat(timespec="seconds") if ts else ""

    out = io.StringIO(newline="")
    writer = csv.writer(out)
    writer.writerow(
        ["告警", "级别", "首次发现", "累计次数", "确认", "恢复", "处理秒数", "处理记录"]
    )
    for r in rows:
        writer.writerow(
            [
                safe(r["title"]),
                r["level"],
                date(r["start"]),
                r["count"],
                date(r["ack"]),
                date(r["end"]),
                int(r["end"] - r["start"]) if r["end"] else "",
                safe(" | ".join(date(n["ts"]) + " " + n["text"] for n in r["notes"])),
            ]
        )
    return out.getvalue()


def diagnose_models(health: Record) -> list[Record]:
    out = []
    for ident, row in health.items():
        latency = int(row.get("latency", 0) or 0)
        streak = int(row.get("streak", 0) or 0)
        title = str(row.get("title", ident))
        status = str(row.get("status", "unknown"))
        reasons = []
        if streak:
            reasons.append(f"连续失败 {streak} 次")
        if latency >= 30:
            reasons.append(f"最近响应耗时 {latency} 秒")
        if status not in ("ok", "healthy", "success", "unknown"):
            reasons.append(f"状态：{status[:80]}")
        if reasons:
            out.append(
                dict(
                    id=ident,
                    title=title,
                    reasons=reasons,
                    at=row.get("ts", 0),
                    suggestion="检查上游服务状态、模型名称和 API 凭据；若只是响应慢，先观察下一次请求。",
                )
            )
    return out[:50]


def filter_incidents(rows: list[Record], p: Record) -> list[Record]:
    query = p.get("query", "")
    level = p.get("level", "all")
    status = p.get("status", "all")
    start = p.get("start", "")
    end = p.get("end", "")
    if not all(isinstance(v, str) for v in (query, level, status, start, end)):
        return []
    query = query.strip().casefold()[:100]
    if level not in ("all", "urgent", "important", "normal") or status not in (
        "all",
        "open",
        "closed",
    ):
        return []

    def matches(row: Record) -> bool:
        stamp = datetime.fromtimestamp(row["start"]).date().isoformat()
        text = " ".join(
            (
                str(row.get("title", "")),
                str(row.get("key", "")),
                str(row.get("detail", "")),
            )
        )
        return (
            (not query or query in text.casefold())
            and (level == "all" or row.get("level") == level)
            and (status == "all" or (status == "open") == (not row.get("end")))
            and (not start or stamp >= start)
            and (not end or stamp <= end)
        )

    return [row for row in rows if matches(row)]


def dashboard(plugin: Any, p: Record, username: str | None) -> Record:
    op = p.get("operation", "status")
    if not username:
        return dict(ok=False, error="login")
    rows = history(plugin)
    meta = plugin.store.get_meta()
    if op == "csv":
        filtered = filter_incidents(rows, p)
        return dict(ok=True, csv=export_csv(filtered), exported=len(filtered))
    if op == "options":
        return options(plugin)
    if op == "configure" and p.get("confirm") == "configure":
        return options(plugin, p.get("patch"))
    opts = settings(plugin)
    state = model_state(plugin) if opts["model_on"] else {}
    models = state.get("models", {})
    days = models.get("days", {})
    day = p.get("day") or datetime.now().date().isoformat()
    if not isinstance(day, str):
        return dict(ok=False, error="day")
    selected = days.get(day, {})
    prices = meta.get("model_prices", {})
    if op != "status":
        if p.get("confirm") != op:
            return dict(ok=False, error="denied")
        if op in ("ack", "note"):
            item = next((x for x in rows if x["id"] == p.get("id")), None)
            if not item:
                return dict(ok=False, error="missing")
            if op == "ack":
                if item["end"] or item["ack"]:
                    return dict(ok=False, error="changed")
                if item["key"].startswith("probe:"):
                    target = item["key"][6:]
                    if target in plugin._targets:
                        sm = (
                            plugin.sm
                            if target == plugin._primary_target
                            else plugin._extra_sms[target]
                        )
                        sm.snapshot.acked = True
                        plugin._persist_target_state(target, sm)
                item["ack"] = time.time()
            else:
                note = p.get("text", "")
                if not isinstance(note, str) or not 1 <= len(note.strip()) <= 240:
                    return dict(ok=False, error="note")
                item["notes"] = (
                    item["notes"] + [dict(ts=time.time(), text=note.strip())]
                )[-10:]
            save(plugin, rows)
        elif op == "prices":
            ident = p.get("id")
            pair = p.get("prices")
            if (
                not isinstance(ident, str)
                or ident not in selected
                or not isinstance(pair, list)
                or len(pair) != 2
                or any(type(x) not in (float, int) or not 0 <= x <= 1e7 for x in pair)
            ):
                return dict(ok=False, error="prices")
            plugin._models_checked = 0
            prices[ident] = pair
            meta["model_prices"] = prices
            plugin.store.set_meta(meta)
        elif (
            op == "threshold" and type(p.get("limit")) is int and 2 <= p["limit"] <= 20
        ):
            plugin._models_checked = 0
            meta["model_limit"] = p["limit"]
            plugin.store.set_meta(meta)
        else:
            return dict(ok=False, error="invalid")
        plugin.store.flush()
    items: list[Record] = []
    for k, row in selected.items():
        price = prices.get(k)
        cost = (
            (row["input"] * price[0] + row["output"] * price[1]) / 1e6
            if price
            else None
        )
        items.append(dict(row, prices=price, cost=cost))
    items.sort(key=lambda r: r["input"] + r["output"], reverse=True)
    today = datetime.now().date().isoformat()
    return dict(
        ok=True,
        incidents=rows,
        models=items,
        model_diagnosis=diagnose_models(models.get("health", {})),
        day=day,
        days=sorted(set(days) | {today}, reverse=True),
        limit=meta.get("model_limit", 3),
        guard=meta.get("guard"),
        enabled=opts["model_on"],
        keep=opts["keep"],
        error=bool(state.get("error")),
        at=state.get("at", 0),
    )
