"""离线看板检查。用独立 Chrome 配置和模拟桥接验证中英文、设置和单条补发。"""

import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
VIEW = ROOT / "views/status/index.html"
MOCK = """
<script>
const dash = {
  now:1800000000,enabled:true,targets:[{target:"A",state:"ONLINE"}],
  system:{available:true,container_ts:1800000000,containers:{AstrBot:{running:true,started:1799999900,cpu:3.4,memory:503000000,restarts:1}},napcat:{available:true,count:2,cpu_percent:3,rss_bytes:2000000}},
  trend:{},channels:["email"],channel_details:[{key:"email",enabled:true,configured:true}],
  delivery_stats:{email:{sent:4,ok:3,total_ms:160,streak:1}},
  events:[{state:"ONLINE",duration:300,target:"A",ts:1799999999}],
  queue:[{id:"row1",event:"offline",target:"A",channels:["email"],ts:1799999000,attempts:1,next_try:1800000120,expires:1800050000}]
};
let retried = 0;
window.AstrBotPluginView={
  ready:async()=>{},
  apiGet:async (k,opts)=>k==="dashboard"?dash:SETTINGS[opts.locale],
  apiPost:async(k,p)=>{
    if (k==="dashboard" && p.action==="resend" && p.id==="row1") {
      retried++;dash.queue=[];return {ok:true,delivered:1};
    }
    throw Error("Unexpected action");
  }
};
window.onerror=(msg)=>document.documentElement.dataset.error=msg;
document.addEventListener("DOMContentLoaded",()=>setTimeout(async()=>{
  const find=(s)=>document.querySelector(s);
  const check=(v,msg)=>{if(!v)throw Error(msg)};
  try {
    if (document.documentElement.dataset.error) return;
    if(document.documentElement.lang!=="en") find("#language").click();
    check(find("#retryList").innerText.includes("Email"),"Retry list");
    check(find("#channelsContent").innerText.includes("75.0%"),"Metrics");
    check(find("#events").innerText.includes("5 min"),"Duration");
    check(find("#sysContent").innerText.includes("NapCat"),"Process");
    check(find("#sysContent").innerText.includes("Auto restarts 1"),"Container card");
    check(!/[一-龥]/.test(find("#viewDashboard").innerText),"Untranslated: "+find("#viewDashboard").innerText.split("\\n").filter(x=>/[一-龥]/.test(x)));
    find("[data-act=resend]").click();
    await new Promise(r=>setTimeout(r,60));
    check(retried===1 && !find("[data-act=resend]"),"Retry action");
    find("[data-tab=settings]").click();
    await new Promise(r=>setTimeout(r,60));
    check(find("#settingsContent").textContent.includes("NapCat process name"),"English settings");
    check(!/[一-龥]/.test(find("#viewSettings").innerText),"Untranslated settings: "+find("#viewSettings").innerText.split("\\n").filter(x=>/[一-龥]/.test(x)));
    find("#language").click();
    await new Promise(r=>setTimeout(r,60));
    check(find("#settingsContent").textContent.includes("NapCat 进程名称"),"Chinese settings");
    find("[data-tab=dashboard]").click();
    check(find("#retryTitle").textContent==="补发队列","Chinese dashboard");
    document.documentElement.dataset.smoke="passed";
  } catch(e) {document.documentElement.dataset.error=e.message}
},120));
</script>
"""


def main():
    html = VIEW.read_text("utf-8")
    js = VIEW.with_name("app.js").read_text("utf-8")
    subprocess.run(["node", "--check"], input=js.encode(), check=True)
    chrome = (
        shutil.which("google-chrome")
        or shutil.which("chromium")
        or os.environ.get("CHROME_BIN")
        or r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    )
    schema = json.loads((ROOT / "_conf_schema.json").read_text("utf-8"))
    settings = {}
    for lang in ("zh-CN", "en-US"):
        translations = json.loads(
            (ROOT / ".astrbot-plugin/i18n" / (lang + ".json")).read_text("utf-8")
        )["config"]
        settings[lang] = dict(
            schema={k: {**v, **translations[k]} for k, v in schema.items()},
            config={key: row.get("default") for key, row in schema.items()},
        )
    fixture = MOCK.replace("SETTINGS", json.dumps(settings).replace("</", "<\\/"))
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        for name in ("app.js", "app.css"):
            shutil.copyfile(VIEW.with_name(name), Path(tmp) / name)
        path = Path(tmp) / "smoke.html"
        path.write_text(
            html.replace('<script src="app.js">', fixture + '<script src="app.js">', 1),
            encoding="utf-8",
        )
        for width in (1280, 390):
            cmd = [
                chrome,
                "--headless",
                "--no-first-run",
                "--disable-background-networking",
                "--disable-gpu",
                "--disable-extensions",
                "--dump-dom",
                "--virtual-time-budget=1400",
                f"--window-size={width},960",
                f"--user-data-dir={tmp}/profile{width}",
                path.as_uri(),
            ]
            proc = subprocess.run(cmd, capture_output=True, timeout=35)
            result = proc.stdout.decode("utf-8", errors="replace").split("<head>", 1)[0]
            if 'data-smoke="passed"' not in result or "data-error=" in result:
                raise RuntimeError(
                    result[:500] or proc.stderr.decode(errors="replace")[-500:]
                )
            print(f"view {width}px passed")


if __name__ == "__main__":
    main()
