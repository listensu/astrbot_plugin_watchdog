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
let retried = 0, enhanced=false, opCount=0;
const newPrefs={model_on:true,model_notice:true,limit:3,minutes:1,slow:0,budget:0,keep:250,merge:0,probe:"urgent",resource:"important",model:"important",guard:"urgent",restart:"normal"};
const hostPrefs={heartbeat_sec:300,restart_count:3,restart_minutes:10,mail:false,has_recipient:false,auto_check:true,update_notice:true,recover:false,check_hours:12};
let testRates={};
window.AstrBotPluginView={
  ready:async()=>{},
  apiGet:async (k,opts)=>k==="dashboard"?dash:SETTINGS[opts.locale],
  apiPost:async(k,p)=>{
    if (k==="dashboard" && p.action==="resend" && p.id==="row1") {
      retried++;dash.queue=[];return {ok:true,delivered:1};
    }
    if(p.action==="center" && ["configure","options"].includes(p.operation)){
      if(p.operation==="configure"){
        if(p.patch.prices)testRates=p.patch.prices;
        Object.assign(newPrefs,p.patch);
      }
      return {ok:true,options:newPrefs,prices:testRates,channels:["platform","email"],labels:{a:"Example / Model A"}};
    }
    if(p.action==="center" && p.operation==="threshold")newPrefs.limit=p.limit;
    if(p.action==="assistant" && p.operation==="configure"){
      Object.assign(hostPrefs,JSON.parse(p.value));
      return {ok:true,preferences:hostPrefs};
    }
    if(k==="dashboard" && p.action==="center")return {ok:true,enabled:true,limit:newPrefs.limit,day:"2026-12-30",days:["2026-12-30"],incidents:[{id:"a",title:"Test outage",start:1798610000,level:"urgent",count:2,notes:[],ack:p.operation==="ack"?1798610120:0}],models:[{model:"Model A",provider:"Example",input:123,output:25,ok:3,total:4,samples:4,seconds:5,timeout:1,limited:0,unknown:0,aborted:0}]};
    if (k==="dashboard" && p.action==="assistant"){
      if (p.operation==="trend")return {ok:true,points:[{ts:1800000000,cpu:42,memory:68}]};
      if (p.operation==="status")return {ok:true,version:"1.6.2",local:[],plan:{times:[],keep:7},host:enhanced?{version:"1.7.0",terminal_cli:true,signed_stage:true,fetch_stage:true,preferences:hostPrefs,online:{version:"1.6.3",status:"available",size:24320},schedule:"04:00",times:["04:00"],weekdays:[0],keep:{daily:7,weekly:4,manual:3,full:3},backups:[],count:0,total:0,free:12345,collector:true,jobs:{},history:[]}:null};
      if (p.operation==="online_update" && p.value==="1.6.3" && p.confirm===p.operation){opCount++;return {ok:true};}
      if (p.operation==="local_schedule" && JSON.parse(p.value).times[0]==="03:30" && p.confirm===p.operation){ opCount++;enhanced=true;return {ok:true}; }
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
    const choose=k=>{const el=find("#settingsPicker");el.value=k;el.dispatchEvent(new Event("change"));};
    const change=(k,v)=>{const el=find(k);el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));};
    check(!find("[data-panel=basic]").hidden && find("[data-panel=monitor]").hidden,"Focused settings");
    choose("models");
    check(!find("[data-panel=models]").hidden && find("[data-pref=limit]").value==="3","Local model settings");
    change("[data-pref=limit]","5");
    change("[data-side='0']","0.8");
    change("[data-side='1']","2");
    choose("incidents");
    change("[data-pref=keep]","150");
    check(!find("[data-panel=incidents]").hidden,"Incident preferences");
    change("#settingsSearch","连续失败");
    check(!find("[data-panel=models]").hidden && find("[data-panel=incidents]").hidden,"Filter sections");
    change("#settingsSearch","");
    choose("updates");
    check(find("[data-panel=updates]").innerText.includes("未连接"),"No host");
    find(".save-settings-btn").click();
    await new Promise(r=>setTimeout(r,30));
    check(newPrefs.limit===5 && newPrefs.keep===150 && testRates.a[0]===0.8,"Save settings without assistant");
    find("[data-tab=dashboard]").click();
    check(find("#retryTitle").textContent==="补发队列","Chinese dashboard");
    find("[data-period='7']").click();
    await new Promise(r=>setTimeout(r,40));
    check(find("#trendUpdated").innerText.includes("42.0"),"History range");
    find("#opsTab").click();
    await new Promise(r=>setTimeout(r,50));
    check(find("#opsContent").innerText.includes("普通模式"),"Standalone");
    const localCount=find('[data-scope=local] select');
    localCount.value="1";
    localCount.dispatchEvent(new Event("input",{bubbles:true}));
    find('input[name=opsLocalTime]').value="03:30";
    find('[data-op=local_schedule]').click();
    check(find("#opsConfirm").open && !opCount,"Confirm first");
    find("#opsOK").click();
    await new Promise(r=>setTimeout(r,50));
    check(opCount===1 && find("#opsContent").innerText.includes("增强模式"),"Enhanced");
    check(find("input[name=opsTime]").value==="04:00","Schedule");
    find("[data-op=online_update]").click();
    check(find("#opsConfirm").open && find("#opsQuestion").innerText.includes("1.6.3") && find("#opsNote").innerText.includes("签名"),"Confirm assistant update");
    find("#opsCancel").click();
    check(opCount===1,"Cancel without installing");
    find("[data-op=online_update]").click();
    find("#opsOK").click();
    await new Promise(r=>setTimeout(r,50));
    check(opCount===2,"Install only after explicit approval");
    const hp=find('[data-scope=host]');
    hp.open=true;
    hp.querySelector("select").value="2";
    hp.querySelector("select").dispatchEvent(new Event("input",{bubbles:true}));
    const slots=hp.querySelectorAll("input[type=time]");
    check(slots.length===2 && slots[1].value==="16:00","Two slots");
    slots[1].value="04:00";
    find("[data-op=schedule]").click();
    check(!find("#opsConfirm").open,"Duplicate time");
    slots[1].value="16:00";
    hp.querySelector("[data-keep=daily]").value="14";
    hp.querySelectorAll("input[type=checkbox]")[3].click();
    find("[data-op=schedule]").click();
    check(find("#opsConfirm").open && find("#opsQuestion").innerText.includes("14") && find("#opsQuestion").innerText.includes("周四"),"Host schedule confirmation");
    find("#opsCancel").click();
    check(find("#viewOps").scrollWidth<=find("#viewOps").clientWidth+1,"Expanded schedule");
    check(find("[data-op=remove]").disabled,"Host approval");
    const commands=Array.from(document.querySelectorAll(".terminal-line code"));
    check(commands.map(el=>el.textContent).join("|")==="sudo wd-host fetch|sudo wd-host stage|sudo wd-host allow-remove","Terminal commands");
    commands.forEach(el=>el.closest("details").open=true);
    check(document.querySelectorAll("[data-copy-terminal]").length===3,"Copy buttons");
    find("#language").click();
    await new Promise(r=>setTimeout(r,40));
    check(find("#opsContent").innerText.includes("Server backups"),"Assistant English");
    check(find("#viewOps").scrollWidth<=find("#viewOps").clientWidth+1,"Services layout");
    find("#centerTab").click();
    await new Promise(r=>setTimeout(r,50));
    check(find("#viewCenter").innerText.includes("75.0%") && find("#viewCenter").innerText.includes("Test outage"),"Center");
    find("[data-center=ack]").click();
    await new Promise(r=>setTimeout(r,50));
    check(find("#viewCenter").innerText.includes("Acknowledged"),"Center ack");
    check(find("#viewCenter").scrollWidth<=find("#viewCenter").clientWidth+1,"Center layout");
    check(find("#centerContent").innerText.includes("5 failures") || find("#centerContent").textContent.includes("5 failures"),"Limit synced from settings");
    const threshold=find("[data-center=threshold]").closest("details");
    threshold.open=true;
    threshold.querySelector("input").value="7";
    find("[data-center=threshold]").click();
    await new Promise(r=>setTimeout(r,40));
    find("[data-pref-link=models]").click();
    await new Promise(r=>setTimeout(r,50));
    check(!find("[data-panel=models]").hidden && !find("#viewSettings").hidden,"Settings shortcut");
    check(find("[data-pref=limit]").value==="7","Quick settings synced");
    for(const key of ["basic","guard","updates","incidents","channels","models"]){
      choose(key);
      check(find("#viewSettings").scrollWidth<=find("#viewSettings").clientWidth+1,"Settings layout "+key);
    }
    choose("guard");
    change("[data-pref=heartbeat_sec]","420");
    choose("updates");
    change("[data-pref=check_hours]","24");
    find(".save-settings-btn").click();
    await new Promise(r=>setTimeout(r,50));
    check(hostPrefs.heartbeat_sec===420 && hostPrefs.check_hours===24,"Host settings saved");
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
                "--virtual-time-budget=2400",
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
