"""Optional host integration and portable Watchdog snapshots."""

from __future__ import annotations
import asyncio
from datetime import datetime
import hashlib
import json
from pathlib import Path
import re
import socket
import time
from typing import Any
import zipfile

VERSION = "1.7.0"
HOST = Path("/run/watchdog-metrics")
VERBS = {
    "status",
    "backup",
    "full",
    "verify",
    "schedule",
    "pause",
    "resume",
    "restart",
    "configure",
    "check",
    "online_update",
    "update",
    "remove",
    "restore_check",
}
LOCAL = {"snapshot", "check_local", "restore_settings", "local_schedule"}


def read(p: Path) -> dict[str, Any]:
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            return data
    except (OSError, ValueError):
        pass
    return {}


def write(p: Path, obj: dict[str, Any]) -> None:
    temp = p.with_suffix(".part")
    temp.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")
    temp.chmod(0o600)
    temp.replace(p)


def call(action: str, value: str = "") -> dict[str, Any]:
    if action not in VERBS:
        return {"ok": False, "error": "denied"}
    sock = HOST / "manager.sock"
    if not sock.is_socket():
        return {"ok": False, "error": "absent"}
    try:
        with socket.socket(getattr(socket, "AF_UNIX"), socket.SOCK_STREAM) as client:
            client.settimeout(8 if action != "status" else 3)
            client.connect(str(sock))
            client.sendall(
                json.dumps(dict(action=action, value=value, confirm=action)).encode()
                + b"\n"
            )
            with client.makefile("rb") as reader:
                result = json.loads(reader.readline(65536))
            if isinstance(result, dict):
                return result
    except (OSError, ValueError, AttributeError):
        pass
    return {"ok": False, "error": "unreachable"}


def local_plan(cfg: dict[str, Any]) -> dict[str, Any]:
    legacy = cfg.get("time", "")
    times = cfg.get("times", [legacy] if legacy else [])
    keep = cfg.get("keep", 7)
    if (
        type(keep) is not int
        or not 1 <= keep <= 90
        or not isinstance(times, list)
        or len(times) > 12
        or any(
            not isinstance(t, str)
            or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", t)
            for t in times
        )
        or len(times) != len(set(times))
    ):
        raise ValueError("invalid plan")
    return dict(times=sorted(times), keep=keep)


def save_plan(config: Path, value: str) -> None:
    cfg = read(config)
    if value.startswith("{"):
        obj = json.loads(value)
        if set(obj) != {"times", "keep"}:
            raise ValueError()
        plan = local_plan(obj)
        last = cfg.get("last", cfg.get("date", "") + " " + cfg.get("time", ""))
        if plan["times"] != local_plan(cfg)["times"]:
            last = datetime.now().strftime("%Y-%m-%d %H:%M")
        plan["last"] = last
    else:
        plan = local_plan(dict(time=value, keep=cfg.get("keep", 7)))
    write(config, dict(plan, time=next(iter(plan["times"]), "")))


def local_list(folder: Path) -> list[dict[str, Any]]:
    return [
        dict(id=p.stem, ts=int(p.stat().st_mtime), size=p.stat().st_size)
        for p in sorted(folder.glob("wd-*.zip"), reverse=True)
        if re.fullmatch(r"wd-\d{19}\.zip", p.name)
        and p.is_file()
        and not p.is_symlink()
    ]


def snapshot(folder: Path, settings: dict[str, Any]) -> str:
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    if folder.is_symlink():
        raise ValueError()
    out = folder / f"wd-{time.time_ns()}.zip"
    source = Path(__file__).resolve().parents[1]
    tmp = out.with_suffix(".tmp")
    try:
        with zipfile.ZipFile(tmp, "x", compression=zipfile.ZIP_DEFLATED) as z:
            tmp.chmod(0o600)
            z.writestr("settings.json", json.dumps(settings, ensure_ascii=False))
            for name in ("state.json", "trend_history.json", "trend_peaks.json"):
                f = folder.parent / name
                if f.is_file() and not f.is_symlink():
                    z.writestr("data/" + name, f.read_bytes())
            for pattern in (
                "*.py",
                "metadata.yaml",
                "_conf_schema.json",
                "requirements.txt",
                "logo.png",
                "LICENSE",
                "README.md",
                "core/**/*.py",
                "views/status/*.html",
                "views/status/*.css",
                "views/status/*.js",
                ".astrbot-plugin/i18n/*.json",
            ):
                for f in source.glob(pattern):
                    if (
                        f.is_file()
                        and not f.is_symlink()
                        and f.resolve().is_relative_to(source.resolve())
                    ):
                        z.write(f, "plugin/" + f.relative_to(source).as_posix())
        with zipfile.ZipFile(tmp) as z:
            if z.testzip() or "plugin/main.py" not in z.namelist():
                raise ValueError()
        write(
            out.with_suffix(".json"),
            dict(sha256=hashlib.sha256(tmp.read_bytes()).hexdigest()),
        )
        tmp.replace(out)
    finally:
        tmp.unlink(missing_ok=True)
    keep = local_plan(read(folder.parent / "local_schedule.json"))["keep"]
    previous = [r for r in local_list(folder) if r["id"] != out.stem]
    for row in previous[keep - 1 :]:
        (folder / (row["id"] + ".zip")).unlink(missing_ok=True)
        (folder / (row["id"] + ".json")).unlink(missing_ok=True)
    return out.stem


def checked(folder: Path, name: str) -> dict[str, Any]:
    if not re.fullmatch(r"wd-\d{19}", name):
        raise ValueError()
    p = folder / (name + ".zip")
    if folder.is_symlink() or p.is_symlink() or p.stat().st_size > 64 * 1024**2:
        raise ValueError()
    if hashlib.sha256(p.read_bytes()).hexdigest() != read(p.with_suffix(".json")).get(
        "sha256"
    ):
        raise ValueError()
    with zipfile.ZipFile(p) as z:
        if sum(x.file_size for x in z.infolist()) > 128 * 1024**2 or z.testzip():
            raise ValueError()
        result = json.loads(z.read("settings.json"))
        if not isinstance(result, dict):
            raise ValueError()
        return result


async def manage(
    plugin: Any, payload: dict[str, Any], username: str | None, locale: str
) -> dict[str, Any]:
    action = payload.get("operation", "status")
    if action == "trend" and payload.get("value") in ("1", "7", "30"):
        return {"ok": True, "points": plugin._sys_sampler.peaks(int(payload["value"]))}
    if not isinstance(action, str) or action not in VERBS | LOCAL:
        return {"ok": False, "error": "denied"}
    if action != "status" and (not username or payload.get("confirm") != action):
        return {"ok": False, "error": "denied"}
    folder = plugin.store.data_dir / "snapshots"
    config = folder.parent / "local_schedule.json"
    value = str(payload.get("value", ""))
    try:
        if action in VERBS:
            response = await asyncio.to_thread(call, action, value)
            if action != "status":
                return response
            return dict(
                ok=True,
                host=response.get("host"),
                reason=response.get("error"),
                local=local_list(folder),
                plan=local_plan(read(config)),
                schedule=read(config).get("time", ""),
                version=VERSION,
            )
        if action == "local_schedule":
            save_plan(config, value)
        elif action == "snapshot":
            await asyncio.to_thread(snapshot, folder, plugin._export_settings_payload())
        else:
            result = await asyncio.to_thread(checked, folder, value)
            if action == "restore_settings":
                opts = plugin._extract_import_settings({"settings": result})
                if not opts:
                    raise ValueError()
                await asyncio.to_thread(
                    snapshot, folder, plugin._export_settings_payload()
                )
                status = await plugin._save_settings(
                    opts, username=username, locale=locale
                )
                return dict(ok=status.get("ok", False), error=status.get("error"))
        return {"ok": True}
    except (KeyError, ValueError, zipfile.BadZipFile, OSError, RuntimeError):
        return dict(ok=False, error="local")


async def tick(plugin: Any) -> None:
    now = time.time()
    if now - getattr(plugin, "_helper_tick", 0) < 30:
        return
    plugin._helper_tick = now
    data = plugin.store.data_dir
    (data / "watchdog.heartbeat").touch()
    marker = read(HOST / "deployment.json")
    meta = plugin.store.get_meta()
    if (
        marker.get("version") == VERSION
        and meta.get("deployment_notice") != VERSION
        and 0 <= now - float(marker.get("ts", 0)) < 300
        and plugin.sm.snapshot.last_probe_ok
    ):
        # Only a local operator can request the fixed, version-specific notice.
        meta["deployment_notice"] = VERSION
        plugin.store.set_meta(meta)
        plugin.store.flush()
        await plugin._send_rendered(
            "deployment",
            "看门狗 v" + VERSION + " · 升级完成",
            "主插件和宿主机助手已部署，在线探活与备份校验均已通过。可在看门狗状态看板的「服务与备份」查看运行状态和备份记录。本次未发布到 GitHub。",
            "watchdog",
        )
    config = data / "local_schedule.json"
    cfg = read(config)
    plan = local_plan(cfg)
    today = datetime.now()
    ready = [t for t in plan["times"] if t <= today.strftime("%H:%M")]
    if ready:
        slot = today.date().isoformat() + " " + ready[-1]
        last = cfg.get("last", cfg.get("date", "") + " " + cfg.get("time", ""))
        if slot > last:
            await asyncio.to_thread(
                snapshot, data / "snapshots", plugin._export_settings_payload()
            )
            if read(config) == cfg:
                write(config, dict(cfg, last=slot))
    if now - getattr(plugin, "_helper_report", 0) < 120:
        return
    plugin._helper_report = now
    response = await asyncio.to_thread(call, "status")
    info = response.get("host")
    if info and info.get("guard"):
        from .center import sync_guard

        sync_guard(plugin, info["guard"])
    meta = plugin.store.get_meta()
    previous = meta.get("assistant_issue", "")
    if not info:
        if response.get("error") == "absent" and not meta.get("assistant_seen"):
            return
        problem = "宿主机助手不可用"
    else:
        meta["assistant_seen"] = True
        failed = [k for k, v in info["jobs"].items() if v not in ("success", "running")]
        from .center import GUARD

        guard = info.get("guard", {}).get("active", [])
        if guard:
            problem = "独立守护 · " + "、".join(GUARD.get(x, x) for x in guard)
        elif failed:
            problem = "备份任务异常 " + "、".join(failed)
        elif not info["backup_timer"]:
            problem = "自动备份定时器未运行"
        elif not info["latest"] or now - info["latest"] > 26 * 3600:
            problem = "最近 26 小时没有成功的日备份"
        else:
            problem = ""
    from .center import incident

    incident(plugin, "assistant", "宿主机助手不可用", "important", not bool(info), now)
    meta = plugin.store.get_meta()
    if (
        problem != previous
        and not plugin._maintenance_active()
        and not plugin._quiet_now()
    ):
        await plugin._send_rendered(
            "assistant",
            "看门狗 · 运维提醒",
            problem or "宿主机助手和备份任务已恢复正常",
            "watchdog",
        )
        meta = plugin.store.get_meta()
        meta["assistant_seen"] = True
        meta["assistant_issue"] = problem
        plugin.store.set_meta(meta)
    elif not meta.get("assistant_seen") and info:
        meta["assistant_seen"] = True
        plugin.store.set_meta(meta)

    if info and not plugin._maintenance_active() and not plugin._quiet_now():
        await notify_update(plugin, info, now)


async def notify_update(plugin: Any, info: dict[str, Any], now: float) -> None:
    result = info.get("installation", {})
    online = info.get("online", {})
    labels = {
        "success": "安装成功",
        "rolled_back": "安装失败，已恢复上一版本",
        "failed": "安装失败，请在服务与备份中查看助手版本和运行状态",
    }
    meta = plugin.store.get_meta()
    status = result.get("status", "")
    stamp = result.get("ts", 0)
    if (
        status in labels
        and 0 <= now - stamp < 86400
        and meta.get("assistant_install_notice") != stamp
    ):
        key = "assistant_install_notice"
        token = stamp
        text = f"宿主机助手 v{result['version']} {labels[status]}。当前版本 v{info['version']}。"
    elif (
        info.get("preferences", {}).get("update_notice", True)
        and online.get("status") == "available"
        and meta.get("assistant_available_notice") != online.get("version")
    ):
        key = "assistant_available_notice"
        token = online["version"]
        text = f"宿主机助手 v{token} 可用，当前版本 v{info['version']}。请在「服务与备份」核对版本后点击「一键安装」。尚未安装。"
    else:
        return
    await plugin._send_rendered("assistant", "看门狗 · 助手更新", text, "watchdog")
    meta = plugin.store.get_meta()
    meta[key] = token
    plugin.store.set_meta(meta)
    plugin.store.flush()
