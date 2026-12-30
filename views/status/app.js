(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  // 看板文案英文词典：key 为源码中的中文原文/片段，英文模式由 T() 查表替换。
  // 修改或新增界面文案时同步维护此处（tests/test_view_i18n.py 会校验覆盖率）。
  const EN_TEXT = {
  "事件时间线":"Event timeline",
  "补发队列":"Retry queue",
  "在线": "Online",
  "离线": "Offline",
  "可疑": "Suspicious",
  "恢复中": "Recovering",
  "平台实例 get_status": "Platform instance get_status",
  "心跳兜底": "Heartbeat fallback",
  "账号登录态": "Login-state check",
  "群活跃度": "Group activity",
  "HTTP 健康检查": "HTTP health check",
  "TCP 端口探测": "TCP port probe",
  "无可用判定方式": "No detection method available",
  "监控与探活": "Monitoring & probing",
  "监控目标、探活周期、掉线/恢复判定阈值与登录态/群活跃度检查": "Targets, probe interval, offline/recovery thresholds, login-state / group-activity checks",
  "模型余额": "Model balance",
  "读取 AstrBot 已配置的模型提供商并查询账户余额；其他厂商可自定义余额接口": "Read configured model providers from AstrBot and query account balances; custom balance APIs are supported for other vendors",
  "Token 用量": "Token usage",
  "读取 AstrBot 模型请求账本统计 Token 用量；可设每日 / 每周定时推送": "Aggregate token usage from AstrBot's model request ledger; optional daily / weekly scheduled push",
  "告警渠道": "Alert channels",
  "邮件、Webhook、平台会话参数，以及企业微信 / 钉钉 / Bark / Server酱 / Telegram 推送渠道、降级顺序、重试与渠道熔断": "Email, webhook, platform-session and WeCom / DingTalk / Bark / ServerChan / Telegram settings, plus fallback order, retries and channel breaker",
  "先在「渠道优先级」勾选要用的渠道，下方只显示已勾选渠道的配置；取消勾选即隐藏并停用该渠道": "Check the channels you use in Channel priority; only checked channels show their settings below — unchecking hides and disables that channel",
  "告警策略": "Alert policy",
  "静默时段/维护窗口、ACK 与升级链、聚合、抖动抑制、每日摘要/周报与管理员限制": "Quiet hours / maintenance windows, ACK and escalation chain, aggregation, flap suppression, daily summary / weekly report and admin-only limit",
  "消息模板": "Message templates",
  "自定义各类通知正文；留空使用内置模板，支持占位符": "Customize notification bodies; leave blank for built-in templates. Placeholders are supported",
  "未知错误": "Unknown error",
  "当前 AstrBot 未提供数据库接口（需要 v4.30+）": "The AstrBot database API is not available (requires v4.30+)",
  "秒": "s",
  "分钟": "min",
  "天": "d",
  "小时": "h",
  "不可用": "Unavailable",
  "服务器状态不可用": "Server status unavailable",
  "<div class=\"sys-empty\">服务器状态不可用": "<div class=\"sys-empty\">Server status unavailable",
  "，不影响监控与告警功能</div>": ", monitoring and alerting are unaffected</div>",
  "采样于 ": "Sampled at ",
  "主机 CPU / 内存 / 磁盘 / 进程 / 网络": "Host CPU / memory / disk / processes / network",
  "CPU 使用率": "CPU usage",
  " 核": " cores",
  "系统负载": "Load average",
  "</span><span class=\"sys-unit\">1 分钟</span></div>": "</span><span class=\"sys-unit\">1 min</span></div>",
  "1 / 5 / 15 分钟 <b>": "1 / 5 / 15 min <b>",
  "</b> · 每核 <b>": "</b> · per core <b>",
  "<div class=\"sys-kv\"><span>仅 Linux / macOS 提供</span></div>": "<div class=\"sys-kv\"><span>Only available on Linux / macOS</span></div>",
  "内存": "Memory",
  "已用": "Used",
  "已用 <b>": "Used <b>",
  "</b> / 共 <b>": "</b> / total <b>",
  "交换分区": "Swap",
  "<div class=\"sys-kv\"><span>未启用 Swap</span></div>": "<div class=\"sys-kv\"><span>Swap disabled</span></div>",
  "磁盘（数据分区）": "Disk (data partition)",
  "</b> · 可用 ": "</b> · free ",
  "<div class=\"sys-kv\"><span>无法读取磁盘信息</span></div>": "<div class=\"sys-kv\"><span>Unable to read disk info</span></div>",
  "主进程": "Main process",
  "<span>内存 <b>": "<span>Memory <b>",
  "<span>线程 <b>": "<span>Threads <b>",
  "已运行 ": "Uptime ",
  "<div class=\"sys-kv\"><span>速率采样中，下次刷新可见…</span></div>": "<div class=\"sys-kv\"><span>Sampling rates, visible on next refresh…</span></div>",
  "网络吞吐": "Network throughput",
  "实时": "Live",
  "累计 ↑ <b>": "Total ↑ <b>",
  "主机运行": "Host uptime",
  "<div class=\"sys-kv\"><span>已开机 <b>": "<div class=\"sys-kv\"><span>Up for <b>",
  "趋势采样中（每轮探活会记录一个点）…": "Sampling trend (one point per probe cycle)…",
  "等待趋势采样": "Waiting for trend samples",
  "\" role=\"img\" aria-label=\"CPU 与内存使用率趋势\">": "\" role=\"img\" aria-label=\"CPU and memory usage trend\">",
  " 个采样点 · CPU ": " samples · CPU ",
  "% / 内存 ": "% / memory ",
  "暂无可用率数据": "No availability data",
  " 可用率 ": " availability ",
  "% · 掉线 ": "% · offline ",
  " 次": " times",
  "邮件": "Email",
  "平台会话": "Platform session",
  "企业微信": "WeCom",
  "钉钉": "DingTalk",
  "Server酱": "ServerChan",
  "平台会话(": "Platform session (",
  "未知渠道": "Unknown channel",
  "未知": "Unknown",
  "现金 ": "Cash ",
  "赠金 ": "Granted ",
  "冻结 ": "Frozen ",
  "可用授信 ": "Credit ",
  "总额 ": "Total ",
  " · 已用 ": " · used ",
  "未启用": "Disabled",
  "<div class=\"sys-empty\">模型余额查询未启用，可在「设置 → 模型余额」中开启</div>": "<div class=\"sys-empty\">Model balance query is disabled. Enable it under \"Settings → Model balance\".</div>",
  "<div class=\"sys-meta\">自定义余额源配置问题：": "<div class=\"sys-meta\">Custom balance source configuration issues: ",
  "查询中…": "Querying…",
  "<div class=\"sys-loading\">正在查询模型余额…</div>": "<div class=\"sys-loading\">Querying model balances…</div>",
  "更新于 ": "Updated ",
  " · 刷新中…": " · refreshing…",
  "<div class=\"sys-empty\">未在 AstrBot 中发现已配置的大模型提供商": "<div class=\"sys-empty\">No configured model providers found in AstrBot",
  "，也没有自定义余额源": ", and no custom balance sources either",
  "模型": "Model",
  "未适配": "Unsupported",
  "<div class=\"sys-kv\"><span class=\"balance-err\">暂不支持自动查询余额</span></div>": "<div class=\"sys-kv\"><span class=\"balance-err\">Automatic balance query is not supported yet</span></div>",
  "可在「设置 → 模型余额 → 自定义厂商余额接口」配置余额 URL": "Configure a balance URL under \"Settings → Model balance → Custom balance API\"",
  "<div class=\"sys-kv\"><span class=\"balance-err\">查询失败：": "<div class=\"sys-kv\"><span class=\"balance-err\">Query failed: ",
  " · <span class=\"balance-err\">低于阈值</span>": " · <span class=\"balance-err\">Below threshold</span>",
  "<div class=\"sys-meta\"><span class=\"balance-err\">低于阈值</span></div>": "<div class=\"sys-meta\"><span class=\"balance-err\">Below threshold</span></div>",
  "<div class=\"sys-kv\"><span>无可展示金额</span></div>": "<div class=\"sys-kv\"><span>No amount to display</span></div>",
  "<div class=\"sys-kv\"><span>调用 <b>": "<div class=\"sys-kv\"><span>Calls <b>",
  "</b> 次</span>": "</b> times</span>",
  "<span>成功 <b>": "<span>Succeeded <b>",
  "输入 ": "Input ",
  "（未缓存 ": " (uncached ",
  " / 缓存 ": " / cached ",
  "，命中 ": ", hit ",
  "）· 输出 ": ") · output ",
  "暂无记录": "No records",
  " 次</span></div>": " times</span></div>",
  "<div class=\"sys-kv\"><span>暂无记录</span></div>": "<div class=\"sys-kv\"><span>No records</span></div>",
  "近 7 天": "Last 7 days",
  "<div class=\"sys-empty\">Token 用量统计未启用，可在「设置 → Token 用量」中开启</div>": "<div class=\"sys-empty\">Token usage statistics are disabled. Enable them under \"Settings → Token usage\".</div>",
  "读取失败": "Failed to load",
  "统计中…": "Computing…",
  "<div class=\"sys-empty\">读取 Token 用量失败：": "<div class=\"sys-empty\">Failed to load token usage: ",
  "<div class=\"sys-loading\">正在统计 Token 用量…</div>": "<div class=\"sys-loading\">Computing token usage…</div>",
  "今日": "Today",
  "昨日": "Yesterday",
  "前 7 个完整自然日": "Previous 7 full calendar days",
  "按模型": "By model",
  "未知模型": "Unknown model",
  "按会话": "By session",
  "未知会话": "Unknown session",
  "按插件": "By plugin",
  "主流程": "Main pipeline",
  "\"></i>监控 <b>": "\"></i>Monitoring <b>",
  "已启用": "Enabled",
  "已停用": "Disabled",
  "<span class=\"chip\">目标 <b>": "<span class=\"chip\">Targets <b>",
  "\">渠道 <b>": "\">Channels <b>",
  "<span class=\"chip bad\">熔断 <b>": "<span class=\"chip bad\">Breaker <b>",
  "<span class=\"chip\" title=\"计划维护窗口内暂停所有告警\"><i class=\"dot\"></i>维护静默至 <b>": "<span class=\"chip\" title=\"All alerts paused during the maintenance window\"><i class=\"dot\"></i>Maintenance until <b>",
  "<span class=\"chip bad\">未送达 <b>": "<span class=\"chip bad\">Undelivered <b>",
  "<span class=\"chip\">更新于 <b>": "<span class=\"chip\">Updated <b>",
  "尚未配置监控目标": "No monitored targets configured",
  " 个目标需要关注": " target(s) need attention",
  "全部目标运行正常": "All targets are healthy",
  "等待第一轮探活数据": "Waiting for the first probe",
  "告警未送达，可在聊天中补发": "Alerts undelivered; resend them from chat",
  "没有待补发的告警": "No pending alerts to resend",
  "累计离线": "Offline for",
  "今日暂无离线记录": "No offline records today",
  " 个": " targets",
  "暂无监控目标，请在插件配置中设置 watch_target 或 watch_targets</div></div>": "No monitored targets. Set watch_target or watch_targets in the plugin configuration.</div></div>",
  "<span class=\"flag flag-blue\">已确认</span>": "<span class=\"flag flag-blue\">Acknowledged</span>",
  "<span class=\"flag flag-rose\">抖动中": "<span class=\"flag flag-rose\">Flapping",
  "<span class=\"flag flag-amber\">已升级": "<span class=\"flag flag-amber\">Escalated",
  "适配器异常": "Adapter error",
  "本机断网": "Host network down",
  "原因未判定": "Cause unknown",
  "<span class=\"flag flag-amber\" title=\"断网归因：外网连通性探测结果\">": "<span class=\"flag flag-amber\" title=\"Offline cause: external connectivity probe result\">",
  "运行正常": "Healthy",
  "等待状态确认": "Waiting for state",
  "\">最后错误：": "\">Last error: ",
  "<div class=\"t-metric\"><div class=\"m-label\">连续失败 / 成功</div><div class=\"m-value\">": "<div class=\"t-metric\"><div class=\"m-label\">Failed / succeeded</div><div class=\"m-value\">",
  "<div class=\"t-metric\"><div class=\"m-label\">最近探活</div><div class=\"m-value\">": "<div class=\"t-metric\"><div class=\"m-label\">Last probe</div><div class=\"m-value\">",
  "<div class=\"t-metric\"><div class=\"m-label\">今日掉线</div><div class=\"m-value\">": "<div class=\"t-metric\"><div class=\"m-label\">Offline today</div><div class=\"m-value\">",
  "<div class=\"t-metric\"><div class=\"m-label\">近 7 天</div><div class=\"m-value\">": "<div class=\"t-metric\"><div class=\"m-label\">Last 7 days</div><div class=\"m-value\">",
  " <span class=\"m-dim\">· 最长 ": " <span class=\"m-dim\">· longest ",
  "<div class=\"uptime\"><div class=\"uptime-row\"><span>今日可用率</span><span class=\"uptime-val\">": "<div class=\"uptime\"><div class=\"uptime-row\"><span>Today availability</span><span class=\"uptime-val\">",
  " 条": " entries",
  "暂无掉线或恢复事件</div>": "No offline or recovery events</div>",
  "<div class=\"ev-head\"><span>时间</span><span>目标</span><span>状态</span><span>判定方式</span><span>说明</span></div>": "<div class=\"ev-head\"><span>Time</span><span>Target</span><span>State</span><span>Method</span><span>Detail</span></div>",
  " 已启用": " enabled",
  "<div class=\"sys-empty\">未获取到渠道状态</div>": "<div class=\"sys-empty\">Failed to load channel status</div>",
  "配置不完整": "Incomplete config",
  "熔断中 ": "Breaker open ",
  "尚未测试": "Not tested yet",
  "可在设置中启用": "Enable in settings",
  "最近测试成功": "Last test succeeded",
  "最近测试失败": "Last test failed",
  " · 连续失败 ": " · consecutive failures: ",
  "\">测试</button>": "\">Test</button>",
  "其他设置": "Other settings",
  "未归类的配置项": "Uncategorized settings",
  "\" aria-label=\"移除 ": "\" aria-label=\"Remove ",
  "\" placeholder=\"输入后回车或点添加\">": "\" placeholder=\"Type and press Enter or click Add\">",
  "\">添加</button>": "\">Add</button>",
  "已开启": "On",
  "已关闭": "Off",
  "已设置，留空保持不变": "Set; leave blank to keep",
  "未设置": "Not set",
  "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">暂无可配置项</div></section>": "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">No settings available</div></section>",
  "加载中…": "Loading…",
  "有未保存的修改": "Unsaved changes",
  "已是最新": "Up to date",
  "正在加载设置…": "Loading settings…",
  "有未保存的修改，保存后立即生效": "Unsaved changes; they take effect after saving",
  "所有修改已保存": "All changes saved",
  "已填入 ": "Filled ",
  "，保存设置后生效": ", save settings to apply",
  "<div>检测到 ": "<div>Found ",
  " 个可用地址（点击可填入）：</div>": " candidate endpoints (click to fill):</div>",
  "（离线）": " (offline)",
  "（在线）": " (online)",
  "未检测到可用的 OneBot HTTP API": "No available OneBot HTTP API detected",
  "（已尝试端口：": " (tried ports: ",
  "（已尝试主机：": " (tried hosts: ",
  "；端口：": "; ports: ",
  "，请确认协议端已开启 HTTP 服务，或手动填写地址。": ", please confirm the OneBot HTTP server is enabled or fill in the URL manually.",
  "检测中…": "Detecting…",
  "接口返回异常": "Unexpected API response",
  "未检测到可用的 OneBot HTTP API，请确认协议端已开启 HTTP 服务": "No available OneBot HTTP API detected; please confirm the OneBot HTTP server is enabled",
  "检测失败：": "Detection failed: ",
  "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">正在加载设置…</div></section>": "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">Loading settings…</div></section>",
  "返回数据格式异常": "Unexpected response format",
  "设置已重新加载": "Settings reloaded",
  "导出设置": "Export settings",
  "导入设置": "Import settings",
  "导出设置（不含密钥）": "Export settings (no secrets)",
  "设置已导出": "Settings exported",
  "设置已导出（不含密钥，导入后请重新填写密钥）": "Settings exported (secrets excluded; re-enter secret fields after importing)",
  "导出失败：": "Export failed: ",
  "导入失败：": "Import failed: ",
  "导入失败：文件不是有效的 JSON": "Import failed: the file is not valid JSON",
  "选择要导入的设置文件": "Choose a settings file to import",
  "正在导入设置…": "Importing settings…",
  "设置已导入并保存，密钥字段保持原值": "Settings imported and saved; secret fields are unchanged",
  "设置已导入（已忽略不支持的选项 ": "Settings imported (ignored unsupported options: ",
  "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">加载设置失败：": "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">Failed to load settings: ",
  "加载设置失败：": "Failed to load settings: ",
  "没有需要保存的修改": "No changes to save",
  "请填写有效数字：": "Please enter a valid number: ",
  "视图桥接尚未就绪，无法保存设置": "View bridge is not ready; cannot save settings",
  "设置已保存（已忽略不支持的选项 ": "Settings saved (ignored unsupported options: ",
  "设置已保存并立即生效": "Settings saved and applied",
  "保存失败：": "Save failed: ",
  "· 插件设置": "· Plugin settings",
  "· 状态看板": "· Status Board",
  "加载看板数据失败：": "Failed to load dashboard data: ",
  "。请确认插件已启用并重载后再试。": ". Please confirm the plugin is enabled and reloaded, then try again.",
  "<div class=\"panel\" style=\"grid-column:1/-1;margin-top:0\"><div class=\"empty\">暂时无法读取看板数据</div></div>": "<div class=\"panel\" style=\"grid-column:1/-1;margin-top:0\"><div class=\"empty\">Unable to read dashboard data</div></div>",
  "刷新失败：": "Refresh failed: ",
  "，稍后会自动重试。": ", will retry automatically later.",
  "未检测到 AstrBot 视图桥接，请从 AstrBot WebUI 的「插件 → 看门狗 → 状态看板」打开此页面。": "AstrBot view bridge not detected. Open this page from AstrBot WebUI → \"Plugins → Watchdog → Status Board\".",
  "<span class=\"chip\">等待 AstrBot WebUI 连接</span>": "<span class=\"chip\">Waiting for AstrBot WebUI connection</span>",
  "等待连接": "Waiting for connection",
  "<div class=\"sys-empty\">等待从 AstrBot WebUI 打开此视图</div>": "<div class=\"sys-empty\">Open this view from AstrBot WebUI</div>",
  "请从 AstrBot WebUI 中打开此视图</div></div>": "Open this view from AstrBot WebUI</div></div>",
  "<div class=\"empty\">等待视图桥接就绪</div>": "<div class=\"empty\">Waiting for the view bridge</div>",
  "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">请从 AstrBot WebUI 中打开此视图</div></section>": "<section class=\"panel\" style=\"margin-top:16px\"><div class=\"empty\">Open this view from AstrBot WebUI</div></section>",
  "探测 ": "Probe ",
  "已确认告警：": "Acknowledged alerts: ",
  "当前没有离线目标需要确认": "No offline targets to acknowledge",
  "已静默 ": "Muted ",
  " 分钟": " min",
  "（全部目标）": " (all targets)",
  "测试告警已发送": "Test alert sent",
  "渠道「": "Channel \"",
  "」测试发送成功": "\" test sent successfully",
  "已完成一轮探活": "Completed one probe cycle",
  "模型余额已刷新": "Model balances refreshed",
  "Token 用量已刷新": "Token usage refreshed",
  "操作完成": "Done",
  "视图桥接尚未就绪，无法执行操作": "View bridge is not ready; cannot run the action",
  "」测试失败，请检查配置与网络": "\" test failed; check configuration and network",
  "操作失败：": "Action failed: ",
  " ms）": " ms)",
  "：": ": ",
  "（": " (",
  "）": ")",
  "，": ", ",
  "、": ", ",
  "；": "; ",
  "「": "\"",
  "」": "\"",
  "看门狗 · 状态看板": "Watchdog · Status Board",
  "看门狗": "Watchdog",
  "状态看板": "Status Board",
  "设置": "Settings",
  "刷新": "Refresh",
  "立即探活一轮": "Run probe now",
  "重新加载": "Reload",
  "保存设置": "Save settings",
  "服务器状态": "Server status",
  "正在采集服务器状态…": "Collecting server status…",
  "运行趋势": "Trends",
  "服务器资源历史与近 7 天可用率": "Server resource history and 7-day availability",
  "CPU / 内存使用率": "CPU / memory usage",
  "趋势采样中…": "Sampling trend…",
  "近 7 天可用率": "7-day availability",
  "每日可用率": "Daily availability",
  "AstrBot 已配置大模型的账户余额": "Model account balances configured in AstrBot",
  "刷新余额": "Refresh balance",
  "正在读取模型余额…": "Reading model balances…",
  "来自 AstrBot 模型请求账本（含历史记录）": "From the AstrBot model request ledger (including history)",
  "刷新用量": "Refresh usage",
  "正在统计 Token 用量…": "Computing token usage…",
  "运行总览": "Overview",
  "全天候守护你的 QQ 机器人": "Always-on guard for your QQ bot",
  "实时监控协议端在线状态，出现异常时通过邮件、Webhook、平台会话及更多推送渠道第一时间通知你。": "Monitors the protocol endpoint in real time and notifies you immediately via email, webhook, platform sessions and more channels when something goes wrong.",
  "监控目标": "Monitored targets",
  "平台与服务目标": "Platform and service targets",
  "在线目标": "Online targets",
  "未送达告警": "Undelivered alerts",
  "待补发队列": "Retry queue",
  "今日掉线": "Offline today",
  "所有目标合计": "All targets combined",
  "0 个": "0",
  "自动刷新 10s": "Auto refresh 10s",
  "发送测试告警": "Send test alert",
  "全部静默 1h": "Mute all 1h",
  "通知渠道": "Notification channels",
  "各渠道启用 / 配置状态与单渠道测试": "Channel status / configuration and per-channel tests",
  "最近事件": "Recent events",
  "最近的状态切换记录": "Recent state transitions",
  "0 条": "0",
  "正在加载事件记录…": "Loading events…",
  "插件设置": "Plugin settings",
  "修改监控目标、告警渠道与通知策略。保存后立即生效，无需重载插件；授权码与 Webhook 密钥等敏感字段不会回显，留空表示保持原值。": "Edit monitored targets, alert channels and notification policies. Changes take effect immediately without reloading the plugin; sensitive fields such as auth codes and webhook secrets are never echoed back — leave them blank to keep the current value.",
  "保存后立即生效": "Takes effect immediately on save",
  "敏感字段不回显": "Sensitive fields are not echoed",
  "页面切换": "Switch page",
  "运行统计": "Runtime statistics",
  "\"><button type=\"button\" class=\"btn btn-ghost detect-btn\" data-detect-http>自动检测</button></div>": "\"><button type=\"button\" class=\"btn btn-ghost detect-btn\" data-detect-http>Detect</button></div>",
  "\" aria-label=\"显示或隐藏\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z\"/><circle cx=\"12\" cy=\"12\" r=\"2.8\"/></svg></button></div>": "\" aria-label=\"Show or hide\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z\"/><circle cx=\"12\" cy=\"12\" r=\"2.8\"/></svg></button></div>",
  "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4v4M12 16v4M4 12h4M16 12h4\"/></svg>立即探测</button>": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 4v4M12 16v4M4 12h4M16 12h4\"/></svg>Probe now</button>",
  "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.2 4.2L19 7\"/></svg>确认告警</button>": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.2 4.2L19 7\"/></svg>Acknowledge</button>",
  "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 11v2a7 7 0 0 0 14 0v-2\"/><path d=\"M12 3v9\"/><path d=\"M8 21h8\"/></svg>静默 1h</button>": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 11v2a7 7 0 0 0 14 0v-2\"/><path d=\"M12 3v9\"/><path d=\"M8 21h8\"/></svg>Mute 1h</button>",
  "异常": "Abnormal"
};
  let currentLocale = "zh-CN";
  let langEn = false;
  const tr = (zh, en) => langEn ? en : zh;
  let preferredLocale = "";
  try { preferredLocale = localStorage.getItem("watchdog.view.locale") || ""; } catch (_) {}
  $("language").addEventListener("click", () => {
    if (settingsState.busy || settingsState.loading) return;
    if (settingsState.loaded && isSettingsDirty()) {
      showToast(tr("请先保存修改再切换语言","Save your changes before switching language."),"error");
      return;
    }
    preferredLocale = langEn ? "zh-CN" : "en-US";
    try { localStorage.setItem("watchdog.view.locale", preferredLocale); } catch (_) {}
    applyLocale(preferredLocale);
    refresh(false);
  });
  const T = (text) => (langEn && text != null && Object.prototype.hasOwnProperty.call(EN_TEXT, text)) ? EN_TEXT[text] : text;

  const STATE_LABELS = {
    ONLINE: "在线", OFFLINE: "离线", SUSPECT: "可疑", RECOVERING: "恢复中"
  };
  const METHOD_LABELS = {
    instance: "平台实例 get_status",
    http: "HTTP /get_status",
    heartbeat: "心跳兜底",
    login: "账号登录态",
    group: "群活跃度",
    http_check: "HTTP 健康检查",
    tcp_check: "TCP 端口探测",
    none: "无可用判定方式"
  };
  const STATE_PATHS = {
    ONLINE: '<path d="M12 3.2l6.6 2.7v5.2c0 4.1-2.8 7-6.6 8.5-3.8-1.5-6.6-4.4-6.6-8.5V5.9L12 3.2z"/><path d="M9 12l2.2 2.2 4-4.2"/>',
    OFFLINE: '<path d="M12 4l8.5 15h-17L12 4z"/><path d="M12 9.5v4"/><circle cx="12" cy="16.4" r=".9" fill="currentColor" stroke="none"/>',
    SUSPECT: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.2a2.5 2.5 0 1 1 4 2c-.9.7-1.6 1.2-1.6 2.3"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/>',
    RECOVERING: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4.5V10h-5.5"/>',
    UNKNOWN: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>'
  };

  const state = { data: null, loaded: false, busy: false, booted: false };
  const SETTINGS_GROUPS = [
    {
      id: "monitor",
      title: "监控与探活",
      desc: "监控目标、探活周期、掉线/恢复判定阈值与登录态/群活跃度检查",
      open: true,
      keys: [
        "enabled", "watch_target", "watch_targets", "service_targets",
        "napcat_process", "container_monitor_enable", "health_cpu_threshold", "health_memory_threshold", "health_disk_threshold", "probe_interval", "offline_threshold", "online_threshold",
        "alert_cooldown", "repeat_alert_interval", "undelivered_retry_interval",
        "heartbeat_timeout", "probe_timeout", "http_status_url", "http_token",
        "connectivity_check_enable", "connectivity_check_urls", "connectivity_timeout",
        "check_login_info", "watch_groups", "group_idle_timeout", "check_group_events"
      ]
    },
    {
      id: "balance",
      title: "模型余额",
      desc: "读取 AstrBot 已配置的模型提供商并查询账户余额；其他厂商可自定义余额接口",
      open: false,
      keys: ["balance_enable", "balance_refresh_interval", "balance_alert_threshold", "balance_alert_cooldown", "balance_recovery_enable", "balance_custom"]
    },
    {
      id: "usage",
      title: "Token 用量",
      desc: "读取 AstrBot 模型请求账本统计 Token 用量；可设每日 / 每周定时推送",
      open: false,
      keys: [
        "usage_enable", "usage_daily_enable", "usage_daily_time",
        "usage_weekly_enable", "usage_weekly_weekday", "usage_weekly_time"
      ]
    },
    {
      id: "channels",
      title: "告警渠道",
      desc: "先在「渠道优先级」勾选要用的渠道，下方只显示已勾选渠道的配置；取消勾选即隐藏并停用该渠道",
      open: true,
      keys: [
        "channel_order",
        "email_enable", "email_smtp_host", "email_smtp_port", "email_use_ssl",
        "email_username", "email_password", "email_sender", "email_recipients",
        "webhook_enable", "webhook_url", "webhook_secret", "webhook_type",
        "webhook_template", "webhook_sign_enable",
        "platform_enable", "platform_channel", "platform_umo",
        "wecom_enable", "wecom_url",
        "dingtalk_enable", "dingtalk_url", "dingtalk_secret",
        "bark_enable", "bark_server", "bark_key",
        "serverchan_enable", "serverchan_sendkey",
        "telegram_enable", "telegram_bot_token", "telegram_chat_id", "telegram_api_base",
        "dispatch_mode", "channel_retries",
        "channel_breaker_threshold", "channel_breaker_cooldown"
      ]
    },
    {
      id: "policy",
      title: "告警策略",
      desc: "静默时段/维护窗口、ACK 与升级链、聚合、抖动抑制、每日摘要/周报与管理员限制",
      open: true,
      keys: [
        "quiet_hours", "quiet_urgent_exception", "quiet_weekdays", "quiet_dates",
        "maintenance_windows",
        "escalate_after", "escalate_channels", "escalate_stages",
        "aggregate_alerts", "flap_window", "flap_hits",
        "report_catchup_hours", "daily_summary_enable", "daily_summary_time", "health_daily_enable",
        "weekly_summary_enable", "weekly_summary_weekday", "weekly_summary_time",
        "admins_only"
      ]
    },
    {
      id: "templates",
      title: "消息模板",
      desc: "自定义各类通知正文；留空使用内置模板，支持占位符",
      open: false,
      keys: [
        "alert_template", "recover_template", "repeat_template",
        "escalate_template", "flap_template", "aggregate_template"
      ]
    }
  ];
  // 渠道优先级勾选值 → 该渠道在设置页展示/收起的字段（首项为启用开关）。
  const CHANNEL_FIELDS = {
    email: ["email_enable", "email_smtp_host", "email_smtp_port", "email_use_ssl",
      "email_username", "email_password", "email_sender", "email_recipients"],
    webhook: ["webhook_enable", "webhook_url", "webhook_secret", "webhook_type",
      "webhook_template", "webhook_sign_enable"],
    platform: ["platform_enable", "platform_channel", "platform_umo"],
    wecom: ["wecom_enable", "wecom_url"],
    dingtalk: ["dingtalk_enable", "dingtalk_url", "dingtalk_secret"],
    bark: ["bark_enable", "bark_server", "bark_key"],
    serverchan: ["serverchan_enable", "serverchan_sendkey"],
    telegram: ["telegram_enable", "telegram_bot_token", "telegram_chat_id", "telegram_api_base"]
  };
  const FIELD_CHANNEL = {};
  Object.keys(CHANNEL_FIELDS).forEach((channel) => {
    CHANNEL_FIELDS[channel].forEach((key) => { FIELD_CHANNEL[key] = channel; });
  });
  const settingsState = {
    loaded: false,
    loading: false,
    busy: false,
    schema: null,
    config: {},
    original: {},
    secretSet: {},
    view: "dashboard"
  };
  let refreshTimer = 0;
  let refreshing = false;
  let toastTimer = 0;

  const getBridge = () => window.AstrBotPluginView || window.AstrBotPluginPage || null;

  function errorMessage(err) {
    if (!err) return T("未知错误");
    if (typeof err === "string") return err;
    return err.message || err.error || String(err);
  }

  function fmtClock(ts) {
    if (!ts) return "—";
    const date = new Date(Number(ts) * 1000);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleTimeString(currentLocale, { hour12: false });
  }

  function fmtEventTime(ts) {
    if (!ts) return "—";
    const date = new Date(Number(ts) * 1000);
    if (Number.isNaN(date.getTime())) return "—";
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function fmtDuration(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    if (total < 60) return `${total} ${T("秒")}`;
    const minutes = Math.floor(total / 60);
    if (minutes < 60) return `${minutes} ${T("分钟")}`;
    const hours = Math.floor(minutes / 60);
    const rem = minutes % 60;
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remHours = hours % 24;
      return `${days} ${T("天")} ${remHours} ${T("小时")}`;
    }
    return rem ? `${hours} ${T("小时")} ${rem} ${T("分钟")}` : `${hours} ${T("小时")}`;
  }

  function fmtBytes(value) {
    let n = Number(value);
    if (!Number.isFinite(n) || n < 0) return "—";
    const units = ["B", "KB", "MB", "GB", "TB"];
    let i = 0;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i += 1; }
    const text = i === 0 ? String(Math.round(n)) : (n >= 100 ? n.toFixed(0) : n.toFixed(1));
    return text + " " + units[i];
  }

  function fmtRate(value) {
    if (value == null || !Number.isFinite(Number(value))) return null;
    return fmtBytes(Number(value)) + "/s";
  }

  function sysBarClass(percent) {
    const p = Number(percent) || 0;
    return p >= 90 ? " bad" : p >= 75 ? " warn" : "";
  }

  function sysBar(percent) {
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    return '<div class="bar' + sysBarClass(p) + '"><span style="width:' + p.toFixed(1) + '%"></span></div>';
  }

  function sysCard(title, right, body, meta) {
    return '<div class="sys-card">' +
      '<div class="sys-card-head"><span class="sys-label">' + esc(title) + "</span>" +
      (right ? '<span class="sys-label">' + esc(right) + "</span>" : "") + "</div>" +
      body +
      (meta ? '<div class="sys-meta">' + meta + "</div>" : "") +
      "</div>";
  }

  function renderSystem(d) {
    const box = $("sysContent");
    if (!box) return;
    const s = d && d.system && typeof d.system === "object" ? d.system : null;
    const updated = $("sysUpdated");
    if (!s || !s.available) {
      if (updated) updated.textContent = T("不可用");
      const reason = s && s.reason ? T("（") + s.reason + T("）") : "";
      box.innerHTML = T('<div class="sys-empty">服务器状态不可用') + esc(reason) + T("，不影响监控与告警功能</div>");
      return;
    }
    const cpu = s.cpu || {};
    const mem = s.memory || {};
    const disk = s.disk || null;
    const proc = s.process || {};
    const host = s.system || {};
    const net = s.net || {};
    if (updated) updated.textContent = T("采样于 ") + fmtClock(s.collected_at);
    const hostSub = $("sysHostSub");
    if (hostSub) {
      const parts = [host.hostname, host.platform, host.python ? "Python " + host.python : ""].filter(Boolean);
      hostSub.textContent = parts.length ? parts.join(" · ") : T("主机 CPU / 内存 / 磁盘 / 进程 / 网络");
    }

    const cards = [];
    const cores = Math.max(1, Number(cpu.count) || 1);
    // CPU
    const cpuPct = Number(cpu.percent || 0);
    cards.push(sysCard(
      T("CPU 使用率"),
      (Number(cpu.count) || 0) + T(" 核"),
      '<div class="sys-main"><span class="sys-value">' + cpuPct.toFixed(1) + '%</span></div>' + sysBar(cpuPct),
      ""
    ));
    // Load average（Linux / macOS；进度条按「每核负载」折算）
    const load = Array.isArray(cpu.load_avg) && cpu.load_avg.length >= 3
      ? cpu.load_avg.slice(0, 3).map((x) => Number(x))
      : null;
    if (load && load.every((x) => Number.isFinite(x))) {
      const perCore = load[0] / cores;
      cards.push(sysCard(
        T("系统负载"),
        cores + T(" 核"),
        '<div class="sys-main"><span class="sys-value">' + load[0].toFixed(2) +
          T('</span><span class="sys-unit">1 分钟</span></div>') + sysBar(perCore * 100),
        T("1 / 5 / 15 分钟 <b>") + load.map((x) => x.toFixed(2)).join(" / ") +
          T("</b> · 每核 <b>") + perCore.toFixed(2) + "</b>"
      ));
    } else {
      cards.push(sysCard(
        T("系统负载"),
        "",
        T('<div class="sys-kv"><span>仅 Linux / macOS 提供</span></div>'),
        ""
      ));
    }
    // Memory
    const memPct = Number(mem.percent || 0);
    cards.push(sysCard(
      T("内存"),
      T("已用"),
      '<div class="sys-main"><span class="sys-value">' + memPct.toFixed(1) + '%</span></div>' + sysBar(memPct),
      T("已用 <b>") + fmtBytes(mem.used_bytes) + T("</b> / 共 <b>") + fmtBytes(mem.total_bytes) + "</b>"
    ));
    // Swap
    const swapTotal = Number(mem.swap_total_bytes || 0);
    if (swapTotal > 0) {
      const swapPct = Number(mem.swap_percent || 0);
      cards.push(sysCard(
        T("交换分区"),
        "Swap",
        '<div class="sys-main"><span class="sys-value">' + swapPct.toFixed(1) + '%</span></div>' + sysBar(swapPct),
        T("已用 <b>") + fmtBytes(mem.swap_used_bytes) + T("</b> / 共 <b>") + fmtBytes(swapTotal) + "</b>"
      ));
    } else {
      cards.push(sysCard(
        T("交换分区"),
        "Swap",
        T('<div class="sys-kv"><span>未启用 Swap</span></div>'),
        ""
      ));
    }
    // Disk
    if (disk) {
      const diskPct = Number(disk.percent || 0);
      cards.push(sysCard(
        T("磁盘（数据分区）"),
        T("已用"),
        '<div class="sys-main"><span class="sys-value">' + diskPct.toFixed(1) + '%</span></div>' + sysBar(diskPct),
        T("已用 <b>") + fmtBytes(disk.used_bytes) + T("</b> / 共 <b>") + fmtBytes(disk.total_bytes) + T("</b> · 可用 ") + fmtBytes(disk.free_bytes)
      ));
    } else {
      cards.push(sysCard(T("磁盘（数据分区）"), "", T('<div class="sys-kv"><span>无法读取磁盘信息</span></div>'), ""));
    }
    // Main process
    cards.push(sysCard(
      T("主进程"),
      proc.pid ? "PID " + proc.pid : "",
      '<div class="sys-kv">' +
        T("<span>内存 <b>") + fmtBytes(proc.rss_bytes) + "</b></span>" +
        "<span>CPU <b>" + Number(proc.cpu_percent || 0).toFixed(1) + "%</b></span>" +
        T("<span>线程 <b>") + Number(proc.threads || 0) + "</b></span>" +
      "</div>",
      T("已运行 ") + fmtDuration(proc.uptime_seconds)
    ));
    // Network
    const sentRate = fmtRate(net.sent_rate_bps);
    const recvRate = fmtRate(net.recv_rate_bps);
    const netBody = (sentRate == null && recvRate == null)
      ? T('<div class="sys-kv"><span>速率采样中，下次刷新可见…</span></div>')
      : '<div class="sys-kv">' +
          "<span>↑ <b>" + esc(sentRate || "—") + "</b></span>" +
          "<span>↓ <b>" + esc(recvRate || "—") + "</b></span>" +
        "</div>";
    cards.push(sysCard(
      T("网络吞吐"),
      T("实时"),
      netBody,
      T("累计 ↑ <b>") + fmtBytes(net.sent_bytes) + "</b> · ↓ <b>" + fmtBytes(net.recv_bytes) + "</b>"
    ));
    // Host
    cards.push(sysCard(
      T("主机运行"),
      host.hostname || "",
      T('<div class="sys-kv"><span>已开机 <b>') + fmtDuration(host.uptime_seconds) + "</b></span></div>",
      esc([host.platform, host.python ? "Python " + host.python : ""].filter(Boolean).join(" · "))
    ));
    box.innerHTML = '<div class="sys-grid sys-grid-server">' + cards.join("") + "</div>";
    if (s.containers) {
      const rows = Object.entries(s.containers);
      if (!rows.length) box.insertAdjacentHTML("beforeend", '<div class="napcat-row">'+tr("容器采集数据缺失或超时","Container data missing or stale")+"</div>");
      rows.forEach(([name, c]) => {
        const status = c.running ? tr("运行 ","Up ") + fmtDuration(Math.max(0,s.container_ts-c.started)) : tr("已停止","Stopped");
        const cpu = c.cpu == null ? "—" : Number(c.cpu).toFixed(1)+"%";
        const info = status+" · CPU "+cpu+" · "+fmtBytes(c.memory)+tr(" · 自动重启 "," · Auto restarts ")+c.restarts;
        box.insertAdjacentHTML("beforeend", '<div class="napcat-row"><strong>'+esc(name)+'</strong>'+esc(info)+'</div>');
      });
    }
    const nap = s.napcat;
    if (nap) {
      const summary = nap.available
        ? "× " + nap.count + " · CPU " + (nap.cpu_percent == null ? "—" : nap.cpu_percent + "%") + " · RSS " + fmtBytes(nap.rss_bytes)
        : tr("未检测到可见进程，请检查进程名和容器隔离", "No matching process visible. Check the process name and container isolation.");
      box.insertAdjacentHTML("beforeend", '<div class="napcat-row"><strong>NapCat</strong>' + esc(summary) + '</div>');
    }
  }

  let trendPeriod="0",trendLoadedAt=0,trendCache=[],trendBusy=false;
  async function drawTrend() {
    const period=trendPeriod;
    $("trendExplanation").textContent=period==="0"?tr("实时采样","Recent samples"):tr("区间峰值 · ","Interval peaks · ")+({"1":"1 min","7":"5 min","30":"30 min"})[period];
    if(period==="0") {
      renderSystemTrend((state.data?.trend?.system||[]).filter(p=>p.ts>=(state.data.now||Date.now()/1000)-3600));
      return;
    }
    if(!trendBusy && Date.now()-trendLoadedAt>60000){
      trendBusy=true;
      try{
        const res=await getBridge().apiPost("dashboard",{action:"assistant",operation:"trend",value:period});
        if(trendPeriod===period && res?.ok){trendCache=res.points;trendLoadedAt=Date.now();}
      }catch(e){showToast(tr("趋势读取失败","Could not load history"),"error");}
      finally {trendBusy=false;}
      if(trendPeriod!==period){drawTrend();return;}
    }
    renderSystemTrend(trendCache);
  }
  $("trendRanges").addEventListener("click",e=>{
    const b=e.target.closest("[data-period]");
    if(!b || trendPeriod===b.dataset.period)return;
    trendPeriod=b.dataset.period;trendLoadedAt=0;trendCache=[];
    $("trendRanges").querySelectorAll("button").forEach(x=>x.className="btn "+(x===b?"btn-primary":"btn-ghost"));
    drawTrend();
  });
  function trendClock(ts) {
    const date = new Date(Number(ts) * 1000);
    if (Number.isNaN(date.getTime())) return "—";
    const pad = (n) => String(n).padStart(2, "0");
    if(trendPeriod!=="0")return fmtEventTime(ts).slice(0,-3);
    return pad(date.getHours()) + ":" + pad(date.getMinutes());
  }

  function renderSystemTrend(points) {
    const box = $("trendSystemChart");
    if (!box) return;
    const rows = (Array.isArray(points) ? points : []).filter((p) => p && Number.isFinite(Number(p.ts)));
    if (!rows.length) {
      box.className = "trend-empty";
      box.innerHTML = T("趋势采样中（每轮探活会记录一个点）…");
      const updated = $("trendUpdated");
      if (updated) updated.textContent = T("等待趋势采样");
      return;
    }
    const width = 520, height = 154, left = 34, right = 10, top = 10, bottom = 22;
    const plotW = width - left - right, plotH = height - top - bottom;
    const minTs = Math.min(...rows.map((p) => Number(p.ts)));
    const maxTs = Math.max(...rows.map((p) => Number(p.ts)));
    const xOf = (ts) => left + (maxTs === minTs ? plotW / 2 : ((Number(ts) - minTs) / (maxTs - minTs)) * plotW);
    const yOf = (v) => top + (1 - Math.max(0, Math.min(100, Number(v) || 0)) / 100) * plotH;
    const pathOf = (key) => rows.map((p, i) =>
      (i ? "L" : "M") + xOf(p.ts).toFixed(1) + " " + yOf(p[key]).toFixed(1)
    ).join(" ");
    const grid = [0, 25, 50, 75, 100].map((v) =>
      '<line x1="' + left + '" y1="' + yOf(v).toFixed(1) + '" x2="' + (width - right) + '" y2="' + yOf(v).toFixed(1) +
      '" stroke="rgba(148,163,184,0.14)" stroke-width="1"/>' +
      '<text x="' + (left - 6) + '" y="' + (yOf(v) + 3).toFixed(1) +
      '" text-anchor="end" font-size="9" fill="#64748b">' + v + "</text>"
    ).join("");
    const last = rows[rows.length - 1] || {};
    const dots = ["cpu", "memory"].map((key) => {
      const p = rows[rows.length - 1];
      if (!p) return "";
      const color = key === "cpu" ? "#60a5fa" : "#34d399";
      return '<circle cx="' + xOf(p.ts).toFixed(1) + '" cy="' + yOf(p[key]).toFixed(1) +
        '" r="3" fill="' + color + '"/>';
    }).join("");
    const xLabels =
      '<text x="' + left + '" y="' + (height - 5) + '" font-size="9" fill="#64748b">' + esc(trendClock(minTs)) + "</text>" +
      (maxTs !== minTs
        ? '<text x="' + (width - right) + '" y="' + (height - 5) + '" text-anchor="end" font-size="9" fill="#64748b">' + esc(trendClock(maxTs)) + "</text>"
        : "");
    box.className = "";
    box.innerHTML =
      '<svg class="trend-chart" viewBox="0 0 ' + width + " " + height + T('" role="img" aria-label="CPU 与内存使用率趋势">') +
        grid +
        '<path d="' + pathOf("cpu") + '" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="' + pathOf("memory") + '" fill="none" stroke="#34d399" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
        dots + xLabels +
      "</svg>";
    const updated = $("trendUpdated");
    if (updated) {
      updated.textContent = rows.length + T(" 个采样点 · CPU ") + Number(last.cpu || 0).toFixed(1) +
        T("% / 内存 ") + Number(last.memory || 0).toFixed(1) + "%";
    }
  }

  function renderAvailabilityTrend(rows) {
    const box = $("trendAvailChart");
    if (!box) return;
    const list = (Array.isArray(rows) ? rows : []).filter((r) => r && typeof r === "object");
    if (!list.length) {
      box.className = "trend-empty";
      box.innerHTML = T("暂无可用率数据");
      return;
    }
    box.className = "";
    box.innerHTML = '<div class="trend-bars">' + list.map((r) => {
      const up = Math.max(0, Math.min(100, Number(r.uptime) || 0));
      const cls = up >= 99 ? "" : up >= 95 ? "warn" : "bad";
      const label = String(r.label || r.date || "");
      const title = label + T(" 可用率 ") + up.toFixed(2) + T("% · 掉线 ") + Number(r.offline_count || 0) + T(" 次");
      return '<div class="trend-bar-col" title="' + esc(title) + '">' +
        '<span class="trend-bar-val">' + up.toFixed(1) + "%</span>" +
        '<div class="trend-bar-track"><div class="trend-bar-fill ' + cls + '" style="height:' + Math.max(2, up).toFixed(1) + '%"></div></div>' +
        '<span class="trend-bar-label">' + esc(label) + "</span>" +
        "</div>";
    }).join("") + "</div>";
  }

  function renderTrend(d) {
    const trend = d && d.trend && typeof d.trend === "object" ? d.trend : {};
    drawTrend();
    renderAvailabilityTrend(trend.availability);
  }

  function channelLabel(name) {
    const raw = String(name || "");
    if (raw === "email") return T("邮件");
    if (raw === "webhook") return "Webhook";
    if (raw === "platform") return T("平台会话");
    if (raw === "wecom") return T("企业微信");
    if (raw === "dingtalk") return T("钉钉");
    if (raw === "bark") return "Bark";
    if (raw === "serverchan") return T("Server酱");
    if (raw === "telegram") return "Telegram";
    if (raw.startsWith("platform:")) return T("平台会话(") + raw.slice(9) + ")";
    return raw || T("未知渠道");
  }

  function stateLower(value) {
    const s = String(value || "UNKNOWN").toUpperCase();
    return ["ONLINE", "OFFLINE", "SUSPECT", "RECOVERING"].includes(s) ? s.toLowerCase() : "unknown";
  }

  function stateLabel(value) {
    const s = String(value || "").toUpperCase();
    const label = STATE_LABELS[s];
    if (label) return T(label);
    return value ? String(value) : T("未知");
  }

  function showToast(message, kind) {
    const el = $("toast");
    el.textContent = message;
    el.className = "toast show " + (kind === "error" ? "error" : "ok");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 3400);
  }

  function showNotice(message, info) {
    const box = $("notice");
    $("noticeText").textContent = message;
    box.className = "notice" + (info ? " info" : "");
    box.hidden = false;
  }

  function hideNotice() {
    $("notice").hidden = true;
  }

  // ------------------------------------------------------------------
  // 视图本地化：静态 HTML 文案（精确文本/属性）+ 动态文案（T()）
  // ------------------------------------------------------------------
  const STATIC_TEXT_ORIG = new WeakMap();
  const STATIC_ATTR_ORIG = new WeakMap();
  const I18N_ATTRS = ["placeholder", "title", "aria-label"];
  let localeApplied = false;

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function normalizeLocale(locale) {
    return String(locale || "").toLowerCase().indexOf("en") === 0 ? "en-US" : "zh-CN";
  }

  function applyStaticLang() {
    document.documentElement.lang = langEn ? "en" : "zh-CN";
    document.title = T("看门狗 · 状态看板");
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || (parent.closest && parent.closest("script,style"))) continue;
      let original = STATIC_TEXT_ORIG.get(node);
      if (original === undefined) {
        original = node.nodeValue;
        STATIC_TEXT_ORIG.set(node, original);
      }
      const key = String(original || "").trim();
      if (!langEn || !key || !hasOwn(EN_TEXT, key)) {
        if (node.nodeValue !== original) node.nodeValue = original;
        continue;
      }
      const idx = original.indexOf(key);
      const next = original.slice(0, idx) + EN_TEXT[key] + original.slice(idx + key.length);
      if (node.nodeValue !== next) node.nodeValue = next;
    }
    document.querySelectorAll("[placeholder],[title],[aria-label]").forEach((el) => {
      let store = STATIC_ATTR_ORIG.get(el);
      if (!store) {
        store = {};
        STATIC_ATTR_ORIG.set(el, store);
      }
      I18N_ATTRS.forEach((attr) => {
        if (!el.hasAttribute(attr)) return;
        if (!(attr in store)) store[attr] = el.getAttribute(attr);
        const raw = store[attr];
        const key = String(raw || "").trim();
        const next = langEn && key && hasOwn(EN_TEXT, key)
          ? raw.replace(key, EN_TEXT[key])
          : raw;
        if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
      });
    });
  }

  function applyLocale(locale) {
    const next = normalizeLocale(preferredLocale || locale);
    const changed = !localeApplied || next !== currentLocale;
    currentLocale = next;
    langEn = next === "en-US";
    localeApplied = true;
    applyStaticLang();
    $("language").textContent = tr("English","中文");
    const subTitle = $("pageSubTitle");
    if (subTitle) {
      subTitle.textContent = settingsState.view === "settings" ? T("· 插件设置") : T("· 状态看板");
    }
    $("centerTab").textContent=tr("监控中心","Monitoring");
    if(settingsState.view==="center"){
      if(subTitle)subTitle.textContent=tr("· 监控中心","· Monitoring");
      if(centerData&&changed)drawCenter(centerData);
    }
    $("opsTab").textContent=tr("服务与备份","Services & backups");
    if(settingsState.view==="ops" && subTitle)subTitle.textContent=tr("· 服务与备份","· Services & backups");
    if (!changed) return;
    if(settingsState.view==="ops" && opsLast)opsDraw(opsLast);
    if (state.loaded && state.data) render(state.data);
    if (settingsState.loaded) {
      renderSettings();
      updateSaveState();
      // 设置项文案由后端按 locale 提供，切换语言后重新拉取。
      loadSettings(false);
    }
  }

  function fmtMoney(amount, currency) {
    const n = Number(amount);
    if (!Number.isFinite(n)) return "—";
    const code = String(currency || "CNY").toUpperCase();
    const sym = { CNY: "¥", RMB: "¥", USD: "$", EUR: "€", GBP: "£", JPY: "JP¥", HKD: "HK$" }[code];
    const text = Math.abs(n).toLocaleString(currentLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? "-" : "") + (sym ? sym + text : text + " " + code);
  }

  function renderBalanceEntry(entry, threshold) {
    const cur = entry.currency || "CNY";
    const total = Number(entry.total);
    const low = threshold > 0 && Number.isFinite(total) && total <= threshold;
    const main = '<div class="sys-main"><span class="sys-value' + (low ? " balance-low" : "") + '">' +
      esc(fmtMoney(entry.total, cur)) + "</span></div>";
    const meta = [];
    if (entry.cash != null) meta.push(T("现金 ") + fmtMoney(entry.cash, cur));
    if (entry.gifted != null) meta.push(T("赠金 ") + fmtMoney(entry.gifted, cur));
    if (entry.frozen != null && Number(entry.frozen) > 0) meta.push(T("冻结 ") + fmtMoney(entry.frozen, cur));
    if (entry.credit != null) meta.push(T("可用授信 ") + fmtMoney(entry.credit, cur));
    if (entry.spent != null && entry.limit != null) {
      meta.push(T("总额 ") + fmtMoney(entry.limit, cur) + T(" · 已用 ") + fmtMoney(entry.spent, cur));
    }
    return { main, meta: meta.join(" · "), low };
  }

  function renderBalance(d) {
    const box = $("balanceContent");
    if (!box) return;
    const updated = $("balanceUpdated");
    const b = d && d.balance && typeof d.balance === "object" ? d.balance : null;
    if (!b || !b.enabled) {
      if (updated) updated.textContent = T("未启用");
      box.innerHTML = T('<div class="sys-empty">模型余额查询未启用，可在「设置 → 模型余额」中开启</div>');
      return;
    }
    const providers = Array.isArray(b.providers) ? b.providers : [];
    const errors = Array.isArray(b.errors) ? b.errors : [];
    const threshold = Number(b.threshold || 0);
    const errHtml = errors.length
      ? T('<div class="sys-meta">自定义余额源配置问题：') + errors.map((e) => esc(e)).join(T("；")) + "</div>"
      : "";
    if (!b.updated_at) {
      if (updated) updated.textContent = T("查询中…");
      box.innerHTML = T('<div class="sys-loading">正在查询模型余额…</div>') + errHtml;
      return;
    }
    if (updated) updated.textContent = T("更新于 ") + fmtClock(b.updated_at) + (b.stale ? T(" · 刷新中…") : "");
    if (!providers.length) {
      box.innerHTML = T('<div class="sys-empty">未在 AstrBot 中发现已配置的大模型提供商') +
        (errors.length ? "" : T("，也没有自定义余额源")) + "</div>" + errHtml;
      return;
    }
    const cards = providers.map((item) => {
      const name = item.name || item.id || T("模型");
      if (item.supported === false) {
        return sysCard(
          name,
          T("未适配"),
          T('<div class="sys-kv"><span class="balance-err">暂不支持自动查询余额</span></div>'),
          T("可在「设置 → 模型余额 → 自定义厂商余额接口」配置余额 URL")
        );
      }
      const accounts = Array.isArray(item.accounts) ? item.accounts : [];
      const right = item.vendor_label || "";
      if (!accounts.length) {
        return sysCard(
          name,
          right,
          T('<div class="sys-kv"><span class="balance-err">查询失败：') + esc(item.error || T("未知错误")) + "</span></div>",
          ""
        );
      }
      const chunks = [];
      accounts.forEach((acc) => {
        if (!acc || typeof acc !== "object") return;
        const prefix = accounts.length > 1
          ? '<div class="sys-meta">Key ' + esc(acc.hint || "") + "</div>"
          : "";
        if (acc.ok) {
          const entries = Array.isArray(acc.balances) ? acc.balances : [];
          const html = entries.map((entry) => {
            const rendered = renderBalanceEntry(entry || {}, threshold);
            const metaHtml = rendered.meta
              ? '<div class="sys-meta">' + esc(rendered.meta) + (rendered.low ? T(' · <span class="balance-err">低于阈值</span>') : "") + "</div>"
              : (rendered.low ? T('<div class="sys-meta"><span class="balance-err">低于阈值</span></div>') : "");
            return rendered.main + metaHtml;
          }).join("");
          chunks.push(prefix + (html || T('<div class="sys-kv"><span>无可展示金额</span></div>')));
        } else {
          chunks.push(prefix + T('<div class="sys-kv"><span class="balance-err">查询失败：') +
            esc(acc.error || T("未知错误")) + "</span></div>");
        }
      });
      return sysCard(name, right, chunks.join(""), "");
    });
    box.innerHTML = '<div class="sys-grid">' + cards.join("") + "</div>" + errHtml;
  }

  function fmtTokens(value) {
    const n = Number(value || 0);
    return Number.isFinite(n) ? n.toLocaleString(currentLocale) : "0";
  }

  function fmtHitRate(rate) {
    if (rate === null || rate === undefined) return "—";
    const n = Number(rate);
    return Number.isFinite(n) ? (n * 100).toFixed(1) + "%" : "—";
  }

  function usageSummaryCard(label, summary, sub) {
    const data = summary && typeof summary === "object" ? summary : {};
    const calls = Number(data.calls || 0);
    const body = '<div class="sys-main"><span class="sys-value">' + esc(fmtTokens(data.total)) +
      '</span><span class="sys-unit">tokens</span></div>' +
      T('<div class="sys-kv"><span>调用 <b>') + esc(fmtTokens(calls)) + T("</b> 次</span>") +
      T("<span>成功 <b>") + esc(fmtTokens(data.success)) + "</b></span></div>";
    const meta = calls
      ? T("输入 ") + esc(fmtTokens(data.input)) + T("（未缓存 ") + esc(fmtTokens(data.input_other)) +
        T(" / 缓存 ") + esc(fmtTokens(data.input_cached)) + T("，命中 ") + esc(fmtHitRate(data.cache_hit_rate)) +
        T("）· 输出 ") + esc(fmtTokens(data.output))
      : T("暂无记录");
    return sysCard(label, sub || "", body, meta);
  }

  function usageListCard(title, items, unknownText) {
    const list = Array.isArray(items) ? items : [];
    const rows = list.map((item) => {
      const raw = item && item.name ? String(item.name) : "";
      const name = raw || unknownText;
      return '<div class="usage-row"><span class="usage-row-name" title="' + esc(name) + '">' +
        esc(name) + '</span><span class="usage-row-val">' + esc(fmtTokens(item && item.total)) +
        " · " + esc(fmtTokens(item && item.calls)) + T(" 次</span></div>");
    }).join("");
    const body = rows
      ? '<div class="usage-list">' + rows + "</div>"
      : T('<div class="sys-kv"><span>暂无记录</span></div>');
    return sysCard(title, T("近 7 天"), body, "");
  }

  function renderUsage(d) {
    const box = $("usageContent");
    if (!box) return;
    const updated = $("usageUpdated");
    const u = d && d.usage && typeof d.usage === "object" ? d.usage : null;
    if (!u || !u.enabled) {
      if (updated) updated.textContent = T("未启用");
      box.innerHTML = T('<div class="sys-empty">Token 用量统计未启用，可在「设置 → Token 用量」中开启</div>');
      return;
    }
    if (!u.updated_at) {
      if (updated) updated.textContent = u.error ? T("读取失败") : T("统计中…");
      box.innerHTML = u.error
        ? T('<div class="sys-empty">读取 Token 用量失败：') + esc(T(u.error)) + "</div>"
        : T('<div class="sys-loading">正在统计 Token 用量…</div>');
      return;
    }
    if (updated) updated.textContent = T("更新于 ") + fmtClock(u.updated_at) + (u.stale ? T(" · 刷新中…") : "");
    const week = u.week || {};
    const summary = '<div class="sys-grid">' +
      usageSummaryCard(T("今日"), u.today, T("今日")) +
      usageSummaryCard(T("昨日"), u.yesterday, T("昨日")) +
      usageSummaryCard(T("近 7 天"), week, T("前 7 个完整自然日")) +
      "</div>";
    const detail = '<div class="sys-grid" style="margin-top:10px">' +
      usageListCard(T("按模型"), week.models, T("未知模型")) +
      usageListCard(T("按会话"), week.sessions, T("未知会话")) +
      usageListCard(T("按插件"), week.plugins, T("主流程")) +
      "</div>";
    box.innerHTML = summary + detail +
      (u.error ? '<div class="sys-meta">' + esc(T(u.error)) + "</div>" : "");
  }

  function renderHero(d) {
    const targets = Array.isArray(d.targets) ? d.targets : [];
    const channels = Array.isArray(d.channels) ? d.channels : [];
    const breaker = Object.values(d.breaker || {}).filter(x => x.open_until > d.now);
    const undelivered = Number(d.undelivered || 0);
    const updated = fmtClock(d.now || Date.now() / 1000);
    const parts = [];
    parts.push(
      '<span class="chip"><i class="dot ' + (d.enabled ? "green" : "rose") + T('"></i>监控 <b>') +
      (d.enabled ? T("已启用") : T("已停用")) + "</b></span>"
    );
    parts.push(T('<span class="chip">目标 <b>') + targets.length + "</b></span>");
    parts.push('<span class="chip" title="' + esc(channels.map(channelLabel).join(T("、"))) + T('">渠道 <b>') + channels.length + "</b></span>");
    if (breaker.length) {
      parts.push(T('<span class="chip bad">熔断 <b>') + breaker.length + "</b></span>");
    }
    const maint = d.trend && d.trend.maintenance;
    if (maint && maint.active) {
      parts.push(T('<span class="chip" title="计划维护窗口内暂停所有告警"><i class="dot"></i>维护静默至 <b>') + esc(fmtClock(maint.until)) + "</b></span>");
    }
    if (undelivered > 0) {
      parts.push(T('<span class="chip bad">未送达 <b>') + undelivered + "</b></span>");
    }
    if (channels.length) {
      parts.push('<span class="chip">' + esc(channels.map(channelLabel).join(" · ")) + "</span>");
    }
    parts.push(T('<span class="chip">更新于 <b>') + esc(updated) + "</b></span>");
    $("heroChips").innerHTML = parts.join("");
  }

  function renderStats(d) {
    const targets = Array.isArray(d.targets) ? d.targets : [];
    const online = targets.filter((t) => String(t.state || "").toUpperCase() === "ONLINE").length;
    const abnormal = targets.length - online;
    const undelivered = Number(d.undelivered || 0);
    let todayCount = 0;
    let todaySeconds = 0;
    targets.forEach((t) => {
      todayCount += Number(t.today_offline || 0);
      todaySeconds += Number(t.today_offline_seconds || 0);
    });

    $("statTargets").textContent = String(targets.length);
    $("statTargetsSub").textContent = targets.length
      ? `${T("在线")} ${online} · ${T("异常")} ${abnormal}`
      : T("尚未配置监控目标");
    $("statOnline").textContent = String(online);
    $("statOnlineSub").textContent = targets.length
      ? (abnormal ? `${abnormal}${T(" 个目标需要关注")}` : T("全部目标运行正常"))
      : T("等待第一轮探活数据");
    $("statUndelivered").textContent = String(undelivered);
    $("statUndeliveredSub").textContent = undelivered > 0 ? T("告警未送达，可在聊天中补发") : T("没有待补发的告警");
    $("statOffline").textContent = String(todayCount);
    $("statOfflineSub").textContent = todaySeconds > 0
      ? `${T("累计离线")} ${fmtDuration(todaySeconds)}`
      : T("今日暂无离线记录");
    $("targetCount").textContent = targets.length + T(" 个");
  }

  function renderTargets(d) {
    const targets = Array.isArray(d.targets) ? d.targets : [];
    const box = $("targets");
    if (!targets.length) {
      box.innerHTML = '<div class="panel" style="grid-column:1/-1;margin-top:0"><div class="empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 1.8v3.2M12 19v3.2M1.8 12h3.2M19 12h3.2"/></svg>' +
        T("暂无监控目标，请在插件配置中设置 watch_target 或 watch_targets</div></div>");
      return;
    }
    box.innerHTML = targets.map((t) => {
      const rawState = String(t.state || "UNKNOWN").toUpperCase();
      const sl = stateLower(rawState);
      const label = stateLabel(rawState);
      const fail = Number(t.fail_streak || 0);
      const ok = Number(t.ok_streak || 0);
      const todayCount = Number(t.today_offline || 0);
      const todaySeconds = Number(t.today_offline_seconds || 0);
      const weekCount = Number(t.week_offline || 0);
      const weekMax = Number(t.week_max_offline_seconds || 0);
      const uptime = Math.max(0, Math.min(100, 100 * (1 - todaySeconds / 86400)));
      const barClass = uptime >= 99 ? "" : uptime >= 95 ? "warn" : "bad";
      const flags = [];
      if (t.acked) flags.push(T('<span class="flag flag-blue">已确认</span>'));
      if (t.flapping) {
        flags.push(T('<span class="flag flag-rose">抖动中') + (Number(t.flap_count) > 0 ? " ×" + Number(t.flap_count) : "") + "</span>");
      }
      if (t.escalated) {
        flags.push(T('<span class="flag flag-amber">已升级') + (Number(t.escalate_level) > 0 ? " L" + Number(t.escalate_level) : "") + "</span>");
      }
      const causeMap = { target_only: T("适配器异常"), host_network: T("本机断网"), unknown: T("原因未判定") };
      if (rawState === "OFFLINE" && t.offline_cause) {
        flags.push(T('<span class="flag flag-amber" title="断网归因：外网连通性探测结果">') + esc(causeMap[String(t.offline_cause)] || T("原因未判定")) + "</span>");
      }
      const flagHtml = flags.length
        ? flags.join("")
        : '<span class="t-hint">' + (rawState === "ONLINE" ? T("运行正常") : T("等待状态确认")) + "</span>";

      const actions = [];
      actions.push(
        '<button type="button" class="btn btn-soft btn-sm" data-act="probe" data-target="' + esc(t.target) + '">' +
        T('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v4M12 16v4M4 12h4M16 12h4"/></svg>立即探测</button>')
      );
      if (rawState === "OFFLINE") {
        actions.push(
          '<button type="button" class="btn btn-primary btn-sm" data-act="ack" data-target="' + esc(t.target) + '">' +
          T('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>确认告警</button>')
        );
      }
      actions.push(
        '<button type="button" class="btn btn-ghost btn-sm" data-act="mute" data-minutes="60" data-target="' + esc(t.target) + '">' +
        T('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11v2a7 7 0 0 0 14 0v-2"/><path d="M12 3v9"/><path d="M8 21h8"/></svg>静默 1h</button>')
      );

      const errorHtml = t.last_error
        ? '<div class="t-error" title="' + esc(t.last_error) + T('">最后错误：') + esc(t.last_error) + "</div>"
        : "";

      return '<article class="target" data-state="' + esc(rawState) + '">' +
        '<div class="t-head">' +
          '<div class="t-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
            (STATE_PATHS[rawState] || STATE_PATHS.UNKNOWN) + "</svg></div>" +
          '<div class="t-info"><div class="t-name">' + esc(t.target) + '</div><div class="t-flags">' + flagHtml + "</div></div>" +
          '<span class="badge st-' + sl + '"><i class="dot"></i>' + esc(label) + "</span>" +
        "</div>" +
        '<div class="t-grid">' +
          T('<div class="t-metric"><div class="m-label">连续失败 / 成功</div><div class="m-value">') + fail + " / " + ok + "</div></div>" +
          T('<div class="t-metric"><div class="m-label">最近探活</div><div class="m-value">') + esc(fmtClock(t.last_probe_ts)) + "</div></div>" +
          T('<div class="t-metric"><div class="m-label">今日掉线</div><div class="m-value">') + todayCount + T(" 次") +
            (todaySeconds > 0 ? ' <span class="m-dim">· ' + esc(fmtDuration(todaySeconds)) + "</span>" : "") + "</div></div>" +
          T('<div class="t-metric"><div class="m-label">近 7 天</div><div class="m-value">') + weekCount + T(" 次") +
            (weekMax > 0 ? T(' <span class="m-dim">· 最长 ') + esc(fmtDuration(weekMax)) + "</span>" : "") + "</div></div>" +
        "</div>" +
        T('<div class="uptime"><div class="uptime-row"><span>今日可用率</span><span class="uptime-val">') +
          uptime.toFixed(2) + '%</span></div><div class="bar ' + barClass + '"><span style="width:' +
          uptime.toFixed(2) + '%"></span></div></div>' +
        errorHtml +
        '<div class="t-actions">' + actions.join("") + "</div>" +
        "</article>";
    }).join("");
  }

  function renderEvents(d) {
    const events = Array.isArray(d.events) ? d.events : [];
    $("eventCount").textContent = events.length + T(" 条");
    if (!events.length) {
      $("events").innerHTML = '<div class="empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/></svg>' +
        T("暂无掉线或恢复事件</div>");
      return;
    }
    const head = T('<div class="ev-head"><span>时间</span><span>目标</span><span>状态</span><span>判定方式</span><span>说明</span></div>');
    const rows = events.map((e) => {
      const rawState = String(e.state || "").toUpperCase();
      const methodLabel = T(METHOD_LABELS[String(e.method || "")] || (e.method || "—"));
      const causes = {target_only:T("适配器异常"),host_network:T("本机断网"),unknown:T("原因未判定")};
      const details = [e.duration > 0 ? tr("离线时长 ","Offline for ") + fmtDuration(e.duration) : "", causes[e.cause], e.reason].filter(Boolean).join(" · ");
      return '<div class="ev-row" data-state="' + esc(rawState) + '">' +
        '<span class="ev-time">' + esc(fmtEventTime(e.ts)) + "</span>" +
        '<span class="ev-target">' + esc(e.target || "—") + "</span>" +
        '<span class="ev-state-cell"><span class="badge badge-sm st-' + stateLower(rawState) + '"><i class="dot"></i>' + esc(stateLabel(rawState)) + "</span></span>" +
        '<span class="ev-method">' + esc(methodLabel) + "</span>" +
        '<span class="ev-reason" title="' + esc(e.reason || "") + '">' + esc(details || "—") + "</span>" +
        "</div>";
    }).join("");
    $("events").innerHTML = head + rows;
  }

  function renderQueue(d) {
    const queue = d.queue || [];
    $("retryCount").textContent = queue.length;
    const box = $("retryList");
    if (!queue.length) {
      box.innerHTML = '<p class="q-clear">' + T("没有待补发的告警") + '</p>';
      return;
    }
    const reasons = {
      legacy: tr("旧升级告警缺少渠道记录，暂停补发", "Legacy escalation has no route. Retry paused."),
      failed: tr("渠道发送失败","Delivery failed"),
      unavailable: tr("没有可用渠道","No eligible channel"),
      breaker: tr("渠道熔断","Circuit open")
    };
    const events = {offline:"掉线",recover:"恢复",escalate:"升级",flap:"抖动",repeat:"持续离线",daily:"每日摘要",weekly:"周报",usage_daily:"用量日报",usage_weekly:"用量周报"};
    box.innerHTML = queue.map((row) => {
      const channels = (row.channels || []).map(channelLabel).join(" / ") || tr("按当前顺序","Configured order");
      const blocked = row.reason === "legacy";
      const paused = d.trend?.maintenance?.active;
      const when = blocked || !row.next_try ? tr("自动补发暂停","Paused")
        : paused ? tr("等待维护结束","After maintenance")
        : row.next_try >= row.expires ? tr("将在下次重试前过期","Expires before next retry")
        : row.next_try <= d.now ? tr("下轮巡检","Next check") : fmtEventTime(row.next_try);
      const event = langEn ? row.event : (events[row.event] || row.event);
      const failed = [...(row.failed || []), ...(row.skipped || [])].map(channelLabel).join(" / ");
      const reason = (reasons[row.reason] || tr("待补发","Queued")) + (failed ? " · " + failed : "");
      return '<div class="retry-row"><div><strong>' + esc(event + " · " + (row.target || "—")) + '</strong><small>' +
        esc(fmtEventTime(row.ts) + " · " + channels) + '</small></div><div><small>' + esc(reason) +
        '</small><small>' + tr("已尝试补发 ","Retries ") + Number(row.attempts || 0) + ' · <span class="retry-next">' +
        esc(tr("下次 ","Next ") + when) + '</span></small></div><button type="button" class="btn btn-ghost btn-sm" data-act="resend" data-id="' +
        esc(row.id) + '"' + (blocked ? " disabled" : "") + '>' + tr("立即补发","Retry now") + '</button></div>';
    }).join("");
  }

  function deliveryHtml(row) {
    if (!row?.sent) return "";
    const metric = (value, name) => "<span><b>" + esc(value) + "</b>" + name + "</span>";
    return '<div class="delivery">' +
      metric((row.ok * 100 / row.sent).toFixed(1) + "%", tr("送达率","Delivered") + " · " + Number(row.sent)) +
      metric(Math.round(row.total_ms / row.sent) + " ms",tr("平均耗时","Avg time")) +
      metric(Number(row.streak),tr("连续失败","Failure streak")) + "</div>";
  }

  function renderChannels(d) {
    const box = $("channelsContent");
    if (!box) return;
    const details = Array.isArray(d && d.channel_details) ? d.channel_details : [];
    const enabled = details.filter((c) => c && c.enabled);
    const countEl = $("channelCount");
    if (countEl) countEl.textContent = enabled.length + " / " + details.length + T(" 已启用");
    if (!details.length) {
      box.innerHTML = T('<div class="sys-empty">未获取到渠道状态</div>');
      return;
    }
    box.innerHTML = details.map((c) => {
      const key = String(c.key || "");
      const label = channelLabel(key);
      const isEnabled = Boolean(c.enabled);
      const configured = Boolean(c.configured);
      const issues = Array.isArray(c.issues) ? c.issues : [];
      const breaker = c.breaker && typeof c.breaker === "object" ? c.breaker : {};
      let badgeCls = "ch-off";
      let badgeText = T("未启用");
      if (isEnabled && configured) {
        badgeCls = "ch-ok";
        badgeText = T("已启用");
      } else if (isEnabled) {
        badgeCls = "ch-warn";
        badgeText = T("配置不完整");
      }
      if (breaker.open) {
        badgeCls = "ch-fail";
        badgeText = T("熔断中 ") + fmtDuration(Number(breaker.remaining || 0));
      }
      const last = isEnabled && c.last_test && typeof c.last_test === "object" ? c.last_test : null;
      let metaText = isEnabled ? T("尚未测试") : T("可在设置中启用");
      if (last) metaText = (last.ok ? T("最近测试成功") : T("最近测试失败")) + " · " + fmtClock(last.ts);
      if (Number(breaker.failures || 0) > 0) {
        metaText += T(" · 连续失败 ") + Number(breaker.failures) + T(" 次");
      }
      const issueHtml = issues.length
        ? '<div class="ch-issues">' + issues.map((item) => esc(item)).join("<br>") + "</div>"
        : "";
      const testBtn = isEnabled && configured
        ? '<button type="button" class="btn btn-ghost btn-sm" data-act="test_channel" data-channel="' +
          esc(key) + T('">测试</button>')
        : "";
      return '<div class="ch-card' + (isEnabled ? "" : " is-off") + '">' +
        '<div class="ch-head"><span class="ch-name">' + esc(label) +
        '</span><span class="ch-badge ' + badgeCls + '">' + esc(badgeText) + "</span></div>" +
        '<div class="ch-meta">' + esc(metaText) + "</div>" +
        deliveryHtml(d.delivery_stats?.[key]) + issueHtml +
        '<div class="ch-actions">' + testBtn + "</div></div>";
    }).join("");
  }

  function render(d) {
    state.data = d;
    state.loaded = true;
    renderSystem(d);
    renderTrend(d);
    renderBalance(d);
    renderUsage(d);
    renderHero(d);
    renderStats(d);
    renderChannels(d);
    renderQueue(d);
    renderTargets(d);
    renderEvents(d);
  }

  function deepCopy(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (err) {
      return value;
    }
  }

  function normalizeConfig(schema, config) {
    const out = {};
    const src = config && typeof config === "object" ? config : {};
    Object.keys(schema || {}).forEach((key) => {
      const meta = schema[key] || {};
      const value = Object.prototype.hasOwnProperty.call(src, key) ? src[key] : meta.default;
      if (meta.secret) {
        out[key] = "";
        return;
      }
      if (meta.type === "bool") {
        out[key] = Boolean(value);
      } else if (meta.type === "list") {
        let list = Array.isArray(value) ? value.map((item) => String(item)) : [];
        // 只保留合法选项，避免历史污染值（如 qq_official/webchat 误存进渠道优先级）持续报错。
        if (Array.isArray(meta.options) && meta.options.length) {
          const allowed = meta.options.map((item) => String(item));
          list = list.filter((item) => allowed.indexOf(item) >= 0);
        }
        out[key] = list;
      } else if (meta.type === "int" || meta.type === "float") {
        out[key] = value === "" || value == null ? "" : Number(value);
      } else {
        out[key] = value == null ? "" : String(value);
      }
    });
    return out;
  }

  function settingsGroups() {
    const schema = settingsState.schema || {};
    const known = new Set();
    const groups = SETTINGS_GROUPS.map((group) => {
      const keys = group.keys.filter((key) => Object.prototype.hasOwnProperty.call(schema, key));
      keys.forEach((key) => known.add(key));
      return { ...group, title: T(group.title), desc: T(group.desc || ""), keys };
    }).filter((group) => group.keys.length);
    const extra = Object.keys(schema).filter((key) => !known.has(key));
    if (extra.length) {
      groups.push({ id: "other", title: T("其他设置"), desc: T("未归类的配置项"), open: true, keys: extra });
    }
    return groups;
  }

  function tagsInnerHtml(key) {
    const items = Array.isArray(settingsState.config[key]) ? settingsState.config[key] : [];
    const chips = items.map((item, index) =>
      '<span class="tag-chip"><span title="' + esc(item) + '">' + esc(item) + "</span>" +
      '<button type="button" class="tag-remove" data-tag-remove="' + esc(key) + '" data-tag-index="' + index + T('" aria-label="移除 ') + esc(item) + '">×</button></span>'
    ).join("");
    return chips +
      '<input type="text" class="tags-input" data-tags-input="' + esc(key) + T('" placeholder="输入后回车或点添加">') +
      '<button type="button" class="tags-add" data-tags-add="' + esc(key) + T('">添加</button>');
  }

  function renderSettingControl(key, meta, value) {
    if (meta.type === "bool") {
      return '<label class="switch"><input type="checkbox" data-bool="' + esc(key) + '"' + (value ? " checked" : "") +
        '><span class="switch-track"><span class="switch-thumb"></span></span><span class="switch-state" data-switch-state="' +
        esc(key) + '">' + (value ? T("已开启") : T("已关闭")) + "</span></label>";
    }
    if (meta.type === "list" && Array.isArray(meta.options) && meta.options.length) {
      const current = Array.isArray(value) ? value : [];
      const labels = Array.isArray(meta.labels) ? meta.labels : [];
      return '<div class="check-group">' + meta.options.map((option, index) => {
        const label = labels[index] != null ? labels[index] : option;
        return '<label class="check-item"><input type="checkbox" data-list-option="' + esc(key) + '" value="' +
          esc(option) + '"' + (current.indexOf(String(option)) >= 0 ? " checked" : "") + "><span>" + esc(label) + "</span></label>";
      }).join("") + "</div>";
    }
    if (meta.type === "list") {
      return '<div class="tags-box" data-tags="' + esc(key) + '">' + tagsInnerHtml(key) + "</div>";
    }
    if (meta.type === "int" || meta.type === "float") {
      let attrs = "";
      if (meta.min != null) attrs += ' min="' + esc(meta.min) + '"';
      if (meta.max != null) attrs += ' max="' + esc(meta.max) + '"';
      attrs += ' step="' + (meta.type === "float" ? "0.1" : "1") + '"';
      return '<input type="number" class="inp" data-number="' + esc(key) + '" value="' +
        esc(value === "" || value == null ? "" : value) + '"' + attrs + ">";
    }
    if (meta.secret) {
      const isSet = Boolean(settingsState.secretSet[key]);
      return '<div class="secret-wrap"><input type="password" class="inp" data-text="' + esc(key) +
        '" value="" placeholder="' + (isSet ? T("已设置，留空保持不变") : T("未设置")) +
        '" autocomplete="new-password"><button type="button" class="secret-toggle" data-secret-toggle="' +
        esc(key) + T('" aria-label="显示或隐藏"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg></button></div>');
    }
    if (Array.isArray(meta.options) && meta.options.length) {
      const labels = Array.isArray(meta.labels) ? meta.labels : [];
      return '<div class="select-wrap"><select class="inp" data-select="' + esc(key) + '">' + meta.options.map((option, index) => {
        const label = labels[index] != null ? labels[index] : option;
        return '<option value="' + esc(option) + '"' + (String(value) === String(option) ? " selected" : "") + ">" + esc(label) + "</option>";
      }).join("") + "</select></div>";
    }
    if (key === "http_status_url") {
      const text = value == null ? "" : String(value);
      return '<div class="detect-wrap"><input type="text" class="inp" data-text="' + esc(key) + '" value="' + esc(text) +
        '" placeholder="' + esc(meta.placeholder || "") + T('"><button type="button" class="btn btn-ghost detect-btn" data-detect-http>自动检测</button></div>') +
        '<div class="detect-result" data-detect-result hidden></div>';
    }
    const text = value == null ? "" : String(value);
    if (/_template$/.test(key) || text.indexOf("\n") >= 0) {
      return '<textarea class="inp" rows="4" data-text="' + esc(key) + '" placeholder="' + esc(meta.placeholder || "") + '">' + esc(text) + "</textarea>";
    }
    return '<input type="text" class="inp" data-text="' + esc(key) + '" value="' + esc(text) + '" placeholder="' + esc(meta.placeholder || "") + '">';
  }

  function renderSettingField(key) {
    const meta = (settingsState.schema || {})[key];
    if (!meta) return "";
    const help=meta.hint?'<div class="setting-hint">'+esc(meta.hint)+'</div>':"";
    return '<div class="setting-row" data-setting-row="' + esc(key) + '">' +
      '<div class="setting-info"><div class="setting-label">' + esc(meta.description || key) + "</div>" +
      (meta.hint?.length>75?'<details class="field-help"><summary>'+tr("查看说明","Details")+'</summary>'+help+'</details>':help) + "</div>" +
      '<div class="setting-control">' + renderSettingControl(key, meta, settingsState.config[key]) + "</div></div>";
  }

  let currentSection="basic", searchText="", prefs={}, savedPrefs={}, prefChannels=[], modelLabels={}, prefLoaded=false, hostReady=false, prefPending=false;
  const prefTitles=()=>({
    models:tr("模型监控","Model monitoring"),incidents:tr("告警中心","Incidents"),
    guard:tr("宿主机守护","Host watchdog"),updates:tr("更新管理","Updates")
  });
  const hostKeys=["heartbeat_sec","restart_minutes","restart_count","recover","mail","recipient","auto_check","check_hours","update_notice"];
  const basicKeys=["enabled","watch_target","probe_interval","offline_threshold","online_threshold","quiet_hours"];
  function organizedGroups(){
    const source=settingsGroups(),all=source.flatMap(g=>g.keys);
    const split=[
      {id:"basic",title:tr("常用设置","Essentials"),desc:tr("设置主要监控目标、检查频率与静默时段。","Choose the primary target, probe frequency and quiet hours."),keys:basicKeys},
      {id:"machine",title:tr("服务器资源","Server resources"),keys:["napcat_process","container_monitor_enable","health_cpu_threshold","health_memory_threshold","health_disk_threshold"]},
      {id:"reports",title:tr("定时报告","Reports"),keys:["report_catchup_hours","daily_summary_enable","daily_summary_time","health_daily_enable","weekly_summary_enable","weekly_summary_weekday","weekly_summary_time"]}
    ];
    const taken=new Set(split.flatMap(g=>g.keys));
    const native=source.map(g=>({...g,keys:g.keys.filter(k=>!taken.has(k))}));
    const [basic,machine,reports]=split.map(g=>({...g,keys:g.keys.filter(k=>all.includes(k))}));
    const extra=Object.entries(prefTitles()).map(([id,title])=>({id,title,pref:true}));
    const groups=[basic,...native,machine,reports,...extra].filter(g=>g.pref||g.keys.length);
    const order=["basic","channels","models","incidents","guard","updates","monitor","machine","policy","reports","usage","balance","templates","other"];
    return order.map(id=>groups.find(g=>g.id===id)).filter(Boolean);
  }
  function filterSettings(){
    const term=searchText.trim().toLowerCase();
    let count=0;
    document.querySelectorAll("#viewSettings [data-panel]").forEach(section=>{
      const active=section.dataset.panel===currentSection;
      if(term&&section.querySelector(".price-details")&&section.querySelector(".price-details").textContent.toLowerCase().includes(term))section.querySelector(".price-details").open=true;
      const matchTitle=section.querySelector("h3").textContent.toLowerCase().includes(term);
      let any=false;
      section.querySelectorAll(".setting-row").forEach(row=>{
        const text=(row.querySelector(".setting-info")?.textContent||"")+" "+(row.dataset.settingRow||row.dataset.option||"");
        row.hidden=!!term&&!matchTitle&&!text.toLowerCase().includes(term);
        if(!row.hidden&&!row.classList.contains("is-hidden"))any=true;
      });
      section.hidden=term?!any:!active;
      if(!section.hidden)count++;
    });
    $("settingsEmpty").hidden=!!count;
    $("settingsEmpty").textContent=tr("没有匹配项。部分设置需先开启对应功能或渠道。","No matches. Some fields require an enabled feature or channel.");
    $("settingsMenu").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(!term&&currentSection===b.dataset.section)));
    $("settingsPicker").value=currentSection;
  }
  function selectSection(id){
    currentSection=id;
    $("settingsSearch").value=searchText="";
    filterSettings();
  }
  $("settingsMenu").addEventListener("click",e=>{const b=e.target.closest("[data-section]");if(b)selectSection(b.dataset.section);});
  $("settingsPicker").onchange=e=>selectSection(e.target.value);
  $("settingsSearch").oninput=e=>{searchText=e.target.value;filterSettings();};
  function renderSettings(){
    const groups=organizedGroups();
    const search=tr("搜索设置或关键词","Search settings");
    $("settingsSearch").placeholder=search;
    $("settingsSearch").setAttribute("aria-label",search);
    $("settingsPicker").setAttribute("aria-label",T("插件设置"));
    $("settingsMenu").innerHTML=groups.map((g,i)=>(i===0||i===2||i===6?'<small>'+[tr("开始使用","Start"),tr("监控管理","Monitoring"),tr("更多选项","More")][i===0?0:i===2?1:2]+'</small>':"")+
      '<button type="button" data-section="'+g.id+'">'+esc(g.title)+'</button>').join("");
    $("settingsPicker").innerHTML=groups.map(g=>'<option value="'+g.id+'">'+esc(g.title)+'</option>').join("");
    $("settingsContent").innerHTML=groups.filter(g=>!g.pref).map(g=>'<section class="settings-section" data-panel="'+g.id+'"><header><h3>'+esc(g.title)+'</h3>'+
      (g.desc?'<p>'+esc(g.desc)+'</p>':"")+'</header><div class="settings-section-body">'+g.keys.map(renderSettingField).join("")+'</div></section>').join("");
    renderPrefs();
    updateFieldVisibility();
  }
  function renderPrefs(){
    const val=k=>prefs[k];
    const row=(k,title,control,hint="")=>'<div class="setting-row" data-option="'+k+'"><div class="setting-info"><div class="setting-label">'+esc(title)+'</div>'+(hint?'<div class="setting-hint">'+esc(hint)+'</div>':"")+'</div><div class="setting-control">'+control+'</div></div>';
    const toggle=(k,title,hint="")=>row(k,title,'<label class="switch"><input type="checkbox" data-pref="'+k+'" aria-label="'+esc(title)+'" '+(val(k)?"checked":"")+'><span class="switch-track"><span class="switch-thumb"></span></span><span class="switch-state">'+(val(k)?T("已开启"):T("已关闭"))+'</span></label>',hint);
    const num=(k,title,min,max,hint="",step=1)=>row(k,title,'<input class="pref-input" aria-label="'+esc(title)+'" data-pref="'+k+'" type="number" required min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(val(k)??"")+'">',hint);
    const levels={normal:tr("普通","Normal"),important:tr("重要","Important"),urgent:tr("紧急","Urgent")};
    const level=(k,title)=>row(k,title,'<select class="pref-input" aria-label="'+esc(title)+'" data-pref="'+k+'">'+Object.entries(levels).map(([v,t])=>'<option value="'+v+'" '+(v===val(k)?"selected":"")+'>'+t+'</option>').join("")+'</select>');
    const routes=Object.entries(levels).map(([v,t])=>{
      const k=v+"_channels";
      return row(k,t+tr("推送渠道"," channels"),'<div class="check-group">'+prefChannels.map(c=>'<label class="check-item"><input type="checkbox" data-route="'+k+'" value="'+esc(c)+'" '+((val(k)||[]).includes(c)?"checked":"")+'><span>'+esc(channelLabel(c))+'</span></label>').join("")+'</div>',tr("留空沿用已启用的渠道","Leave empty to use the enabled channels"));
    }).join("");
    const priceRows=Object.entries(modelLabels).map(([k,t])=>row("prices",t,'<div class="rates">'+[tr("输入","Input"),tr("输出","Output")].map((text,i)=>'<label>'+text+'<input class="pref-input" type="number" min="0" max="10000000" step="any" data-price="'+esc(k)+'" data-side="'+i+'" value="'+esc(prefs.prices?.[k]?.[i]??"")+'"></label>').join("")+'</div>',tr("元 / 百万 Token · 两项留空取消定价","CNY per million tokens · Clear both to remove"))).join("");
    const titles=prefTitles();
    const panel=(id,desc,body)=>{
      const missing=(id==="guard"||id==="updates")&&!hostReady;
      return '<section class="settings-section" data-panel="'+id+'"><header><h3>'+titles[id]+'</h3><p>'+esc(desc)+'</p></header><div class="settings-section-body">'+
        (!prefLoaded?'<p>'+tr("未读取到扩展设置，请重新加载。","Reload to retrieve additional settings.")+'</p>':missing?'<p>'+tr("未连接支持这些选项的宿主机助手。","Connect an assistant with settings support.")+'</p>':body)+'</div></section>';
    };
    $("prefsContent").innerHTML=panel("models",tr("仅分析已有请求，不额外调用模型。","Uses logged requests only."),toggle("model_on",tr("启用模型健康监控","Monitor model health"))+toggle("model_notice",tr("推送模型告警与恢复","Send incident and recovery alerts"))+
      num("minutes",tr("检查周期（分钟）","Check interval (min)"),1,60)+num("limit",tr("连续失败次数","Consecutive failures"),2,20,tr("与监控中心同步，范围 2–20 次","Shared with Monitoring · 2–20"))+
      num("slow",tr("响应耗时提醒（秒）","Slow response (s)"),0,3600,tr("最近一次请求达到阈值时提醒，0 关闭。不会中断请求。","Latest request duration. Zero disables. Requests are never interrupted."))+
      num("budget",tr("每日费用预警（元）","Daily spend alert (CNY)"),0,10000000,tr("仅统计已定价模型，0 关闭。","Priced models only. Zero disables."),"any")+
      '<details class="price-details"><summary>'+tr("模型单价","Model prices")+' · '+Object.keys(modelLabels).length+'</summary>'+(priceRows||'<p>'+tr("近 8 天暂无可定价的模型记录。","No recent models to price.")+'</p>')+'</details>')+
      panel("incidents",tr("级别适用于新告警。专门指定的升级渠道优先。","Levels apply to new incidents. Explicit escalation channels take priority."),
      num("merge",tr("同类告警合并窗口（分钟）","Merge window (min)"),0,1440,tr("恢复后在窗口内复发，沿用同一记录。0 表示仅合并未恢复的告警。","Reopen a matching incident within this window. Zero merges only active incidents."))+
      num("keep",tr("保留告警记录（条）","Records to keep"),10,1000,tr("超限时优先保留未恢复记录。","Active incidents are always retained."))+
      level("probe",tr("目标离线","Target offline"))+level("model",tr("模型异常","Model issues"))+level("resource",tr("资源异常","Resource issues"))+level("guard",tr("守护与容器异常","Watchdog and container issues"))+level("restart",tr("容器重启","Container restart"))+routes)+
      panel("guard",tr("助手独立运行。修改收件人不会更改插件的邮件渠道。","Runs independently. This address does not change plugin email."),num("heartbeat_sec",tr("心跳超时（秒）","Heartbeat timeout (s)"),120,3600)+num("restart_minutes",tr("重启统计窗口（分钟）","Restart window (min)"),2,120)+num("restart_count",tr("重启次数阈值","Restart threshold"),2,30)+
      toggle("recover",tr("异常退出后自动拉起 AstrBot","Start AstrBot after a crash"),tr("仅处理特定异常退出，每小时最多一次。维护前请关闭。","Only selected crash exits, at most once an hour. Disable before maintenance."))+
      toggle("mail",tr("独立邮件通知","Independent email"),tr("需宿主机邮件服务可用。","Requires working host mail delivery."))+
      row("recipient",tr("收件邮箱","Recipient"),'<input type="email" class="pref-input" data-pref="recipient" maxlength="180" autocomplete="off" aria-label="'+tr("收件邮箱","Recipient")+'" placeholder="'+(prefs.has_recipient?tr("已设置，留空不变","Saved, leave blank to keep"):tr("请输入邮箱","Enter email"))+'" value="'+esc(val("recipient")||"")+'">'))+
      panel("updates",tr("检查只读取版本信息，安装始终需要手动确认。","Checks metadata only. Installation always requires confirmation."),toggle("auto_check",tr("自动检查助手更新","Check automatically"))+num("check_hours",tr("检查周期（小时）","Check interval (hours)"),1,168)+toggle("update_notice",tr("推送新版本提醒","Notify when available"),tr("不影响安装结果通知。","Installation results are still sent."))+
      '<p>'+tr("在「服务与备份」可随时手动检查与安装。","Manual checks and installation are in Services & backups.")+'</p>');
    filterSettings();
  }
  const samePref=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function prefChanges(){
    const local={}, host={};
    for(const [k,v] of Object.entries(prefs)){
      if(k==="has_recipient"||samePref(v,savedPrefs[k]))continue;
      if(k==="prices"){
        const delta={};
        for(const [id,pair] of Object.entries(v)){
          if(!samePref(pair,savedPrefs.prices?.[id]))delta[id]=pair.every(n=>n==="")?null:pair;
        }
        if(Object.keys(delta).length)local.prices=delta;
      }else (hostKeys.includes(k)?host:local)[k]=v;
    }
    return {local,host};
  }
  function prefDirty(){return prefLoaded&&!samePref(prefs,savedPrefs);}
  async function readPrefs(reset=false){
    const bridge=getBridge();
    if(prefPending||!bridge||!bridge.apiPost)return;
    prefPending=true;
    try{
      const [local,remote]=await Promise.all([
        bridge.apiPost("dashboard",{action:"center",operation:"options"}),
        bridge.apiPost("dashboard",{action:"assistant",operation:"status"}).catch(()=>null)
      ]);
      if(!local?.ok||!local.options)throw Error();
      const changes=reset?{host:{},local:{}}:prefChanges();
      hostReady=!!remote?.host?.preferences;
      savedPrefs={...local.options,prices:local.prices||{},...(remote?.host?.preferences||{}),recipient:""};
      prefs={...deepCopy(savedPrefs),...changes.local,...changes.host};
      if(changes.local.prices){
        prefs.prices=deepCopy(savedPrefs.prices);
        for(const [id,pair] of Object.entries(changes.local.prices))prefs.prices[id]=pair??["",""];
      }
      prefChannels=local.channels||[];modelLabels=local.labels||{};
      prefLoaded=true;
      renderPrefs();
    }catch(e){if(!prefLoaded)renderPrefs();}
    finally{prefPending=false;updateSaveState();}
  }
  $("prefsContent").addEventListener("input",e=>{
    const el=e.target, k=el.dataset.pref;
    if(k){
      prefs[k]=el.type==="checkbox"?el.checked:el.type==="number"&&el.value!==""?Number(el.value):el.value;
      if(el.type==="checkbox")el.closest("label").querySelector(".switch-state").textContent=el.checked?T("已开启"):T("已关闭");
    }
    if(el.dataset.route){
      const route=el.dataset.route;
      prefs[route]=Array.from($("prefsContent").querySelectorAll("[data-route]")).filter(x=>x.dataset.route===route&&x.checked).map(x=>x.value);
    }
    if(el.dataset.price){
      const key=el.dataset.price;
      const pair=prefs.prices[key]||["",""];
      pair[Number(el.dataset.side)]=el.value===""?"":Number(el.value);
      prefs.prices[key]=pair;
    }
    updateSaveState();
  });
  async function savePrefs(bridge){
    const {local,host}=prefChanges();
    for(const el of $("prefsContent").querySelectorAll("input")){
      if(!el.checkValidity()){
        el.closest("details")?.setAttribute("open","");
        selectSection(el.closest("[data-panel]").dataset.panel);el.reportValidity();return false;
      }
    }
    if(Object.values(local.prices||{}).some(pair=>pair&&pair.includes(""))){
      selectSection("models");showToast(tr("请同时填写输入和输出单价","Enter both rates"),"error");return false;
    }
    if(prefs.mail&&!prefs.recipient&&!prefs.has_recipient){
      selectSection("guard");showToast(tr("请填写独立邮件收件人","Enter a recipient"),"error");return false;
    }
    if(host.recover===true&&!window.confirm(tr("启用异常退出自动拉起？助手可能启动已异常退出的 AstrBot，每小时最多一次。","Allow the assistant to start a crashed AstrBot once per hour at most?")))return false;
    if(Object.keys(local).length){
      const r=await bridge.apiPost("dashboard",{action:"center",operation:"configure",confirm:"configure",patch:local});
      if(!r?.ok)throw Error(tr("监控设置未保存，请检查范围和渠道","Check monitoring settings and channels"));
      Object.assign(savedPrefs,r.options,{prices:r.prices||{}});
      Object.assign(prefs,deepCopy(r.options),{prices:deepCopy(r.prices||{})});
      centerData=null;
    }
    if(Object.keys(host).length){
      const res=await bridge.apiPost("dashboard",{action:"assistant",operation:"configure",confirm:"configure",value:JSON.stringify(host)});
      if(!res?.ok)throw Error(tr("宿主机设置未保存，请检查连接和邮箱后重试。","Host settings not saved. Check connection and address."));
      Object.assign(savedPrefs,res.preferences,{recipient:""});
      Object.assign(prefs,res.preferences,{recipient:""});
    }
    renderPrefs();
    return true;
  }
  function updateFieldVisibility() {
    const schema = settingsState.schema || {};
    const order = (Array.isArray(settingsState.config.channel_order) ? settingsState.config.channel_order : []).map(String);
    document.querySelectorAll("#settingsContent [data-setting-row]").forEach((row) => {
      const key = row.getAttribute("data-setting-row");
      const meta = schema[key] || {};
      const condition = meta.condition;
      const channel = FIELD_CHANNEL[key];
      let visible = true;
      if (channel) {
        // 渠道配置只在「渠道优先级」勾选该渠道时显示；勾选后不再受启用开关的 condition 遮挡。
        visible = order.indexOf(channel) >= 0;
      } else if (condition && typeof condition === "object") {
        visible = Object.keys(condition).every((dep) => settingsState.config[dep] === condition[dep]);
      }
      row.classList.toggle("is-hidden", !visible);
    });
    filterSettings();
  }

  function syncChannelEnableStates() {
    const order = (Array.isArray(settingsState.config.channel_order) ? settingsState.config.channel_order : []).map(String);
    Object.keys(CHANNEL_FIELDS).forEach((channel) => {
      const enableKey = CHANNEL_FIELDS[channel][0];
      if (!enableKey.endsWith("_enable")) return;
      const on = order.indexOf(channel) >= 0;
      settingsState.config[enableKey] = on;
      const input = document.querySelector('#settingsContent [data-bool="' + enableKey + '"]');
      if (input) input.checked = on;
      const label = document.querySelector('#settingsContent [data-switch-state="' + enableKey + '"]');
      if (label) label.textContent = on ? T("已开启") : T("已关闭");
    });
  }

  function isSettingsDirty() {return prefDirty()||nativeDirty();}
  function nativeDirty() {
    const schema = settingsState.schema || {};
    for (const key of Object.keys(schema)) {
      const meta = schema[key] || {};
      if (meta.secret) {
        if (typeof settingsState.config[key] === "string" && settingsState.config[key] !== "") return true;
        continue;
      }
      if (JSON.stringify(settingsState.config[key]) !== JSON.stringify(settingsState.original[key])) return true;
    }
    return false;
  }

  function updateSaveState() {
    const dirty = settingsState.loaded && isSettingsDirty();
    $("viewSettings").classList.toggle("is-edited",dirty);
    document.querySelectorAll(".save-settings-btn").forEach((btn) => {
      btn.disabled = !dirty || settingsState.busy;
    });
    const chip = $("settingsDirtyChip");
    if (chip) chip.textContent = !settingsState.loaded ? T("加载中…") : dirty ? T("有未保存的修改") : T("已是最新");
    const footer = $("settingsFooterText");
    if (footer) {
      footer.textContent = !settingsState.loaded ? T("正在加载设置…") : dirty ? T("有未保存的修改，保存后立即生效") : T("所有修改已保存");
      footer.classList.toggle("dirty", dirty);
    }
  }

  function refreshTagsBox(key) {
    const box = document.querySelector('#settingsContent .tags-box[data-tags="' + key + '"]');
    if (box) box.innerHTML = tagsInnerHtml(key);
  }

  function afterSettingsChange() {
    updateFieldVisibility();
    updateSaveState();
  }

  function addTagValue(key, inputEl) {
    const value = String(inputEl && inputEl.value != null ? inputEl.value : "").trim();
    if (!value) return;
    const list = Array.isArray(settingsState.config[key]) ? settingsState.config[key].slice() : [];
    if (list.indexOf(value) < 0) list.push(value);
    settingsState.config[key] = list;
    refreshTagsBox(key);
    const nextInput = document.querySelector('#settingsContent .tags-box[data-tags="' + key + '"] [data-tags-input]');
    if (nextInput) nextInput.focus();
    afterSettingsChange();
  }

  function collectSettingsPayload() {
    const schema = settingsState.schema || {};
    const out = {};
    Object.keys(schema).forEach((key) => {
      const meta = schema[key] || {};
      const value = settingsState.config[key];
      if (meta.secret) {
        if (typeof value === "string" && value !== "") out[key] = value;
        return;
      }
      if (meta.type === "list") {
        let list = Array.isArray(value) ? value.slice() : [];
        if (Array.isArray(meta.options) && meta.options.length) {
          const allowed = meta.options.map((item) => String(item));
          list = list.filter((item) => allowed.indexOf(String(item)) >= 0);
        }
        out[key] = list;
      }
      else if (meta.type === "int" || meta.type === "float") out[key] = value === "" || value == null ? "" : Number(value);
      else out[key] = value == null ? "" : value;
    });
    return out;
  }

  let httpDetecting = false;

  function applyHttpStatusUrl(url) {
    const value = String(url || "").trim();
    if (!value) return;
    settingsState.config.http_status_url = value;
    const input = document.querySelector('#settingsContent [data-text="http_status_url"]');
    if (input) input.value = value;
    afterSettingsChange();
    showToast(T("已填入 ") + value + T("，保存设置后生效"), "ok");
  }

  function renderHttpDetectResult(box, candidates) {
    if (!box) return;
    const list = Array.isArray(candidates) ? candidates : [];
    const found = list.filter((item) => item && item.ok);
    box.hidden = false;
    if (found.length) {
      box.className = "detect-result ok";
      box.innerHTML = T("<div>检测到 ") + found.length + T(" 个可用地址（点击可填入）：</div>") +
        found.map((item) => {
          const url = String(item.url || "");
          const state = item.online === false ? T("（离线）") : T("（在线）");
          const suffix = typeof item.latency_ms === "number" ? " · " + Math.round(item.latency_ms) + " ms" : "";
          return '<button type="button" class="detect-link" data-use-http-url="' + esc(url) + '">' +
            esc(url + state + suffix) + "</button>";
        }).join("");
      return;
    }
    box.className = "detect-result error";
    const triedHosts = [];
    const tried = [];
    list.forEach((item) => {
      if (!item) return;
      if (item.host && triedHosts.indexOf(String(item.host)) < 0) triedHosts.push(String(item.host));
      const port = item.port ? String(item.port) : "";
      if (port && tried.indexOf(port) < 0) tried.push(port);
    });
    const detail = tried.length
      ? (triedHosts.length ? T("（已尝试主机：") + triedHosts.join(T("、")) + T("；端口：") + tried.join(T("、")) + T("）")
        : T("（已尝试端口：") + tried.join(T("、")) + T("）"))
      : "";
    box.textContent = T("未检测到可用的 OneBot HTTP API") + detail +
      T("，请确认协议端已开启 HTTP 服务，或手动填写地址。");
  }

  async function detectOneBotHttp(btn) {
    if (httpDetecting) return;
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiPost !== "function") {
      showBridgeMissing();
      return;
    }
    const control = btn.closest(".setting-control");
    const box = control ? control.querySelector("[data-detect-result]") : null;
    httpDetecting = true;
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = T("检测中…");
    if (box) { box.hidden = true; box.textContent = ""; }
    try {
      const res = await bridge.apiPost("dashboard", {
        action: "detect_http",
        token: settingsState.config.http_token || "",
        locale: currentLocale
      });
      if (!res || !res.ok) throw new Error((res && res.error) || T("接口返回异常"));
      const candidates = Array.isArray(res.candidates) ? res.candidates : [];
      const found = candidates.filter((item) => item && item.ok);
      renderHttpDetectResult(box, candidates);
      if (found.length) applyHttpStatusUrl(found[0].url);
      else showToast(T("未检测到可用的 OneBot HTTP API，请确认协议端已开启 HTTP 服务"), "error");
    } catch (err) {
      if (box) {
        box.hidden = false;
        box.className = "detect-result error";
        box.textContent = T("检测失败：") + errorMessage(err);
      }
      showToast(T("检测失败：") + errorMessage(err), "error");
    } finally {
      httpDetecting = false;
      btn.disabled = false;
      btn.textContent = original;
    }
  }

  async function loadSettings(manual) {
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiGet !== "function") {
      showBridgeMissing();
      return;
    }
    if (settingsState.loading) return;
    settingsState.loading = true;
    const reloadBtn = $("btnReloadSettings");
    if (manual && reloadBtn) reloadBtn.disabled = true;
    if (!settingsState.loaded) {
      $("settingsContent").innerHTML = T('<section class="panel" style="margin-top:16px"><div class="empty">正在加载设置…</div></section>');
    }
    try {
      const data = await bridge.apiGet("settings", { locale: currentLocale });
      if (!data || typeof data !== "object" || !data.schema || typeof data.schema !== "object") {
        throw new Error(T("返回数据格式异常"));
      }
      settingsState.schema = data.schema;
      settingsState.config = normalizeConfig(data.schema, data.config || {});
      settingsState.original = deepCopy(settingsState.config);
      settingsState.secretSet = data.secret_set && typeof data.secret_set === "object" ? data.secret_set : {};
      settingsState.loaded = true;
      renderSettings();
      updateSaveState();
      await readPrefs(manual);
      if (manual) showToast(T("设置已重新加载"), "ok");
    } catch (err) {
      settingsState.loaded = false;
      $("settingsContent").innerHTML = T('<section class="panel" style="margin-top:16px"><div class="empty">加载设置失败：') + esc(errorMessage(err)) + "</div></section>";
      updateSaveState();
      showToast(T("加载设置失败：") + errorMessage(err), "error");
    } finally {
      settingsState.loading = false;
      if (reloadBtn) reloadBtn.disabled = false;
    }
  }

  async function saveSettings() {
    if (settingsState.busy || !settingsState.loaded) return;
    if (!isSettingsDirty()) {
      showToast(T("没有需要保存的修改"));
      return;
    }
    const schema = settingsState.schema || {};
    for (const key of Object.keys(schema)) {
      const meta = schema[key] || {};
      if (meta.type === "int" || meta.type === "float") {
        const value = settingsState.config[key];
        if (value === "" || value == null || Number.isNaN(Number(value))) {
          showToast(T("请填写有效数字：") + (meta.description || key), "error");
          return;
        }
      }
    }
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiPost !== "function") {
      showBridgeMissing();
      showToast(T("视图桥接尚未就绪，无法保存设置"), "error");
      return;
    }
    settingsState.busy = true;
    updateSaveState();
    try {
      if(prefDirty()){
        if(!await savePrefs(bridge))return;
        if(!nativeDirty()){
          showToast(tr("设置已保存","Settings saved"),"ok");
          return;
        }
      }
      const res = await bridge.apiPost("settings", { settings: collectSettingsPayload(), locale: currentLocale });
      if (res && res.ok) {
        if (res.settings && typeof res.settings === "object" && res.settings.schema) {
          settingsState.schema = res.settings.schema;
          settingsState.config = normalizeConfig(res.settings.schema, res.settings.config || {});
          settingsState.original = deepCopy(settingsState.config);
          settingsState.secretSet = res.settings.secret_set && typeof res.settings.secret_set === "object" ? res.settings.secret_set : {};
          settingsState.loaded = true;
          renderSettings();
        } else {
          settingsState.loaded = false;
          await loadSettings(false);
        }
        if (res.dashboard && typeof res.dashboard === "object") {
          state.data = res.dashboard;
          state.loaded = true;
          render(res.dashboard);
        } else {
          refresh(false);
        }
        await readPrefs();
        const dropped = res.dropped && typeof res.dropped === "object" ? res.dropped : {};
        const droppedKeys = Object.keys(dropped);
        if (droppedKeys.length) {
          const detail = droppedKeys.map((k) => k + T("：") + dropped[k].join(T("、"))).join(T("；"));
          showToast(T("设置已保存（已忽略不支持的选项 ") + detail + T("）"), "ok");
        } else {
          showToast(T("设置已保存并立即生效"), "ok");
        }
      } else {
        showToast(T("保存失败：") + ((res && res.error) || T("未知错误")), "error");
      }
    } catch (err) {
      showToast(T("保存失败：") + errorMessage(err), "error");
    } finally {
      settingsState.busy = false;
      updateSaveState();
    }
  }

  async function exportSettings() {
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiPost !== "function") {
      showBridgeMissing();
      showToast(T("视图桥接尚未就绪，无法保存设置"), "error");
      return;
    }
    try {
      const res = await bridge.apiPost("dashboard", { action: "export_settings", locale: currentLocale });
      if (!res || !res.ok) throw new Error((res && res.error) || T("接口返回异常"));
      const data = res.export && typeof res.export === "object" ? res.export : null;
      if (!data) throw new Error(T("接口返回异常"));
      const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+$/, "");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "watchdog-settings-" + stamp + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      const secrets = Array.isArray(res.excluded_secret_keys) ? res.excluded_secret_keys.length : 0;
      showToast(T(secrets > 0 ? "设置已导出（不含密钥，导入后请重新填写密钥）" : "设置已导出"), "ok");
    } catch (err) {
      showToast(T("导出失败：") + errorMessage(err), "error");
    }
  }

  async function importSettingsFile(file) {
    if (!file) return;
    let parsed;
    try {
      parsed = JSON.parse(await file.text());
    } catch (err) {
      showToast(T("导入失败：文件不是有效的 JSON"), "error");
      return;
    }
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiPost !== "function") {
      showBridgeMissing();
      showToast(T("视图桥接尚未就绪，无法保存设置"), "error");
      return;
    }
    if (settingsState.busy) return;
    settingsState.busy = true;
    updateSaveState();
    showToast(T("正在导入设置…"), "ok");
    try {
      const res = await bridge.apiPost("dashboard", { action: "import_settings", settings: parsed, locale: currentLocale });
      if (!res || !res.ok) {
        showToast(T("导入失败：") + ((res && res.error) || T("接口返回异常")), "error");
        return;
      }
      if (res.settings && typeof res.settings === "object" && res.settings.schema) {
        settingsState.schema = res.settings.schema;
        settingsState.config = normalizeConfig(res.settings.schema, res.settings.config || {});
        settingsState.original = deepCopy(settingsState.config);
        settingsState.secretSet = res.settings.secret_set && typeof res.settings.secret_set === "object" ? res.settings.secret_set : {};
        settingsState.loaded = true;
        renderSettings();
      } else {
        settingsState.loaded = false;
        await loadSettings(false);
      }
      if (res.dashboard && typeof res.dashboard === "object") {
        state.data = res.dashboard;
        state.loaded = true;
        render(res.dashboard);
      } else {
        refresh(false);
      }
      const dropped = res.dropped && typeof res.dropped === "object" ? res.dropped : {};
      const droppedKeys = Object.keys(dropped);
      if (droppedKeys.length) {
        const detail = droppedKeys.map((k) => k + T("：") + dropped[k].join(T("、"))).join(T("；"));
        showToast(T("设置已导入（已忽略不支持的选项 ") + detail + T("）"), "ok");
      } else {
        showToast(T("设置已导入并保存，密钥字段保持原值"), "ok");
      }
    } catch (err) {
      showToast(T("导入失败：") + errorMessage(err), "error");
    } finally {
      settingsState.busy = false;
      updateSaveState();
    }
  }

  let opsBusy=false, opsLast=null;
  const opLabels = () => ({
    status:tr("刷新状态","Refresh"),snapshot:tr("备份看门狗","Back up plugin"),check_local:tr("校验","Verify"),
    restore_settings:tr("恢复设置","Restore settings"),local_schedule:tr("保存计划","Save schedule"),
    backup:tr("立即备份数据","Back up data"),full:tr("完整环境备份","Full backup"),
    verify:tr("校验最新备份","Verify latest"),schedule:tr("保存备份计划","Save plan"),
    restart:tr("重启采集","Restart collector"),pause:tr("暂停采集","Pause collector"),
    resume:tr("恢复采集","Resume collector"),update:tr("安装已暂存更新","Apply staged update"),
    online_update:tr("一键安装","Install update"),remove:tr("卸载助手","Remove assistant"),check:tr("检查更新","Check updates")
  });
  function opsButton(key,value="",primary=false,disabled=false) {
    return '<button type="button" class="btn '+(primary?'btn-primary':'btn-ghost')+'" data-op="'+key+'" data-val="'+esc(value)+'" '+(disabled?'disabled':'')+'>'+esc(opLabels()[key])+'</button>';
  }
  function opsSection(title,info,content) {
    return '<section class="ops-card"><h3>'+esc(title)+'</h3><p>'+esc(info)+'</p>'+content+'</section>';
  }
  function opsRow(a,b,after="") {
    return '<div class="ops-row"><div><b>'+esc(a)+'</b><small>'+esc(b)+'</small></div><div class="ops-buttons">'+after+'</div></div>';
  }
  const backupKinds=()=>({daily:tr("每日数据","Daily data"),weekly:tr("每周环境","Weekly environment"),manual:tr("手动数据","Manual data"),full:tr("手动完整","Manual full")});
  const dayNames=()=>tr("周一 周二 周三 周四 周五 周六 周日","Mon Tue Wed Thu Fri Sat Sun").split(" ");
  function planSummary(p,host) {
    const at=p.times.length?p.times.join(" · "):tr("已关闭","Off");
    if(!host)return tr("自动快照 ","Auto snapshots ")+at+tr("，保留 ",", keep ")+p.keep+tr(" 份"," copies");
    const k=p.keep;
    return tr("每日 ","Daily ")+at+tr("，保留 ",", keep ")+k.daily+tr(" 份。"," copies. ")+
      p.weekdays.map(i=>dayNames()[i]).join(" / ")+tr(" 备份环境，保留 "," environment, keep ")+k.weekly+tr(" 份。手动数据 "," copies. Manual data ")+k.manual+tr(" 份，手动完整 ",", manual full ")+k.full+tr(" 份。"," copies.");
  }
  function slotInputs(host,times) {
    return times.map((t,i)=>'<label>'+tr("时间 ","Time ")+(i+1)+'<input required type="time" name="'+(host?'opsTime':'opsLocalTime')+'" value="'+esc(t)+'"></label>').join("");
  }
  function planEditor(host,p) {
    const num=(k,label,v)=>'<label>'+esc(label)+'<input type="number" min="1" max="90" required data-keep="'+k+'" value="'+Number(v)+'"></label>';
    const counts=Array.from({length:host?12:13},(_,i)=>i+(host?1:0)).map(i=>'<option value="'+i+'" '+(i===p.times.length?'selected':'')+'>'+(i||tr("关闭","Off"))+'</option>').join("");
    return '<details class="ops-plan" data-scope="'+(host?'host':'local')+'"><summary>'+tr("设置备份次数与保留份数","Schedule & retention")+'</summary>'+
      '<label class="ops-row">'+tr("每天备份次数","Backups per day")+'<select data-frequency>'+counts+'</select></label>'+
      '<div class="ops-fields" data-slots>'+slotInputs(host,p.times)+'</div>'+
      (host?'<p>'+tr("每周环境备份 · 所选日期的首个备份时段执行","Environment backup on the first run of each selected day")+'</p><div class="ops-days">'+dayNames().map((d,i)=>'<label><input type="checkbox" value="'+i+'" '+(p.weekdays.includes(i)?'checked':'')+'>'+d+'</label>').join("")+'</div>':'')+
      '<p>'+tr("保留份数（每类 1–90 份）","Copies to keep (1–90 per type)")+'</p><div class="ops-fields">'+
      (host?Object.entries(backupKinds()).map(([k,v])=>num(k,v,p.keep[k])).join(""):num("local",tr("看门狗快照","Snapshots"),p.keep))+'</div>'+
      '<p data-coverage></p><p>'+tr("按服务器时间执行。保存不会删除备份，同类新备份成功后才清理超额旧份。","Uses server time. Older copies are trimmed only after a new backup of that type succeeds.")+'</p>'+
      opsButton(host?"schedule":"local_schedule","",true)+'</details>';
  }
  function coverage(box) {
    const count=Number(box.querySelector("select").value);
    const keep=box.querySelector("[data-keep]");
    const days=Math.round(10*Number(keep.value)/count)/10;
    box.querySelector("[data-coverage]").textContent=count&&keep.validity.valid?
      tr("每天 ","Daily runs ")+count+tr(" 次，保留 ",", keep ")+keep.value+tr(" 份，约覆盖 ",", covering about ")+days+tr(" 天。"," days."):"";
  }
  function readPlan(box,host) {
    for(const e of box.querySelectorAll("input"))if(!e.reportValidity())return;
    const times=Array.from(box.querySelectorAll('input[type=time]'),e=>e.value).sort();
    const keep=Object.fromEntries(Array.from(box.querySelectorAll("[data-keep]"),e=>[e.dataset.keep,Number(e.value)]));
    const weekdays=Array.from(box.querySelectorAll("input:checked"),e=>Number(e.value));
    if(new Set(times).size!==times.length || (host&&!weekdays.length)){
      box.querySelector("[data-coverage]").textContent=tr("时间不能重复，环境备份至少选择一天。","Use distinct times and select at least one weekday.");
      return;
    }
    return host?{times,keep,weekdays}:{times,keep:keep.local};
  }
  function backupList(rows,render,empty){
    if(!rows.length)return empty;
    return rows.slice(0,5).map(render).join("")+(rows.length>5?'<details><summary>'+tr("查看其余 ","Show remaining ")+(rows.length-5)+tr(" 份"," backups")+'</summary>'+rows.slice(5).map(render).join("")+'</details>':"");
  }
  function prefLink(id,label=tr("设置","Settings")){
    return '<button type="button" class="btn btn-ghost btn-sm" data-pref-link="'+id+'">'+esc(label)+'</button>';
  }
  function terminalLine(h,verb){
    const cmd=(h.terminal_cli?"sudo wd-host ":"sudo python3 -B /usr/local/lib/wd-ops/install.py ")+verb;
    return '<div class="terminal-line"><code>'+esc(cmd)+'</code><button type="button" class="btn btn-ghost btn-sm" data-copy-terminal>'+tr("复制","Copy")+'</button></div>';
  }
  $("opsContent").addEventListener("click",async e=>{
    const btn=e.target.closest("[data-copy-terminal]");
    if(!btn)return;
    const code=btn.previousElementSibling;
    try{
      await navigator.clipboard.writeText(code.textContent);
    }catch{
      const selection=window.getSelection();
      const range=document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      let ok=false;
      try{ok=document.execCommand("copy");}catch{}
      if(!ok){showToast(tr("命令已选中，请手动复制","Command selected. Copy it manually."));return;}
      selection.removeAllRanges();
    }
    btn.textContent=tr("已复制","Copied");
    setTimeout(()=>{btn.textContent=tr("复制","Copy");},1800);
  });
  function updateRows(h){
    const o=h.online, result=h.installation||{};
    let view="";
    if(o){
      const words={
        current:tr("没有更高版本","No newer version"),available:tr("发现新版","Update available"),
        incomplete:tr("新版缺少助手包或签名，暂不能安装","Missing bundle or signature"),
        checking:tr("正在检查 GitHub…","Checking GitHub…"),error:tr("检查失败，稍后自动重试","Check failed. Will retry."),
        expired:tr("请重新检查更新","Check again before installing")
      };
      const stages={verify:tr("校验签名包","Verifying signature"),backup:tr("保存回滚副本","Saving rollback copy"),install:tr("写入文件","Writing files"),restart:tr("重启服务","Restarting services"),ready:tr("确认服务","Confirming health")};
      const statuses={installing:tr("正在校验并安装…","Checking and installing…"),success:tr("安装成功","Installed"),rolled_back:tr("安装失败，已回滚","Rolled back"),failed:tr("安装失败，请检查助手状态","Failed. Check assistant status.")};
      const available=o.status==="available";
      const summary=(words[o.status]||tr("等待首次检查","Pending first check"))+
        (o.version?" · GitHub v"+o.version:"")+(available?" · "+fmtBytes(o.size):"");
      const release=o.version?'<a class="ops-release" target="_blank" rel="noopener noreferrer" href="https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v'+encodeURIComponent(o.version)+'">'+tr("更新日志","Release notes")+'</a>':"";
      view+=opsRow(tr("助手在线更新","Assistant updates"),summary,
        prefLink("updates")+release+opsButton("online_update",o.version||"",available,!available||result.status==="installing"));
      view+='<p>'+esc((h.preferences?.auto_check===false?tr("自动检查已关闭，可手动检查。","Automatic checks off. Check manually."):tr("每 ","Every ")+Number(h.preferences?.check_hours||12)+tr(" 小时检查，确认后才安装。"," hours. Installation requires confirmation.")))+
        (o.ts&&o.status!=="checking"?esc(tr(" 上次检查 "," Last check ")+fmtEventTime(o.ts)):"")+'</p>';
      if(statuses[result.status]){view+=opsRow(tr("最近安装","Last installation"),"v"+result.version+" · "+statuses[result.status]+(result.stage?" · "+(stages[result.stage]||result.stage):"")+" · "+fmtEventTime(result.ts));if(result.status==="installing")setTimeout(()=>opsCall("status"),2000); }
    }else view+='<p>'+tr("在线更新需要先将助手升级至 v1.6.2。","Online updates require assistant v1.6.2 or later.")+'</p>';
    if(h.candidate)view+=opsRow(tr("本机暂存版本","Staged version"),"v"+h.candidate,opsButton("update",h.candidate));
    if(h.fetch_stage)view+='<details><summary>'+tr("一条命令获取新版助手","Fetch in one command")+'</summary><p>'+tr("在宿主机任意目录执行，自动下载 GitHub 新版和签名并验签暂存。无需上传或解压。刷新本页后确认安装。","Run anywhere on the host to download, verify and stage a newer GitHub release. Refresh to confirm installation.")+'</p>'+terminalLine(h,"fetch")+'</details>';
    const offline=h.signed_stage
      ?'<p>'+tr("将新版助手 ZIP 和同名 .zip.sig 签名文件上传到宿主机 /root，只放一份新版。无需解压，在任意目录执行","Upload one newer assistant ZIP and its matching .zip.sig to /root on the host. No extraction needed. Run from any directory.")+'</p>'+terminalLine(h,"stage")
      :'<p>'+tr("旧版助手请先核对来源并解压，进入新版 watchdog-host 目录执行","With older assistants, verify and extract the bundle and run in the new watchdog-host directory.")+'</p><pre>sudo python3 -B install.py stage</pre>';
    const hd=h.health_details;
    if(hd){
      const containers=Object.entries(hd.containers||{}).map(([name,c])=>name+": "+(c.running?tr("运行中","running"):tr("已停止","stopped"))+" · "+Number(c.restarts||0)+tr(" 次重启"," restarts")).join(" / ");
      const jobs=Object.entries(hd.jobs||{}).map(([name,state])=>name+": "+state).join(" / ");
      view+=opsSection(tr("守护健康明细","Guard health details"),tr("心跳、容器和备份任务的当前观测","Current heartbeat, containers and backup jobs"),
        opsRow(tr("采集心跳","Collector heartbeat"),hd.heartbeat_age===null?tr("暂无数据","No data"):Number(hd.heartbeat_age)+tr(" 秒前"," seconds ago"))+
        opsRow(tr("最近备份","Latest backup"),hd.latest_backup?fmtEventTime(hd.latest_backup):tr("暂无","None"))+
        opsRow(tr("宿主机可用空间","Host free space"),fmtBytes(hd.disk_free||0))+
        opsRow(tr("容器状态","Containers"),containers||tr("暂无数据","No data"))+
        opsRow(tr("任务状态","Jobs"),jobs||tr("暂无数据","No data")));
    }
    return view+'<details><summary>'+tr("离线更新助手","Offline update")+'</summary>'+offline+'<p>'+tr("暂存成功后刷新本页，核对版本并安装。主插件通过 AstrBot 单独更新。","Refresh to review and install the staged version. Update the plugin separately in AstrBot.")+'</p></details>';
  }
  function opsDraw(data) {
    opsLast=data;
    const h=data.host, connected=!!h, title=tr("服务与备份","Services & backups");
    const wrap=(s)=>'<div class="ops-buttons">'+s+'</div>';
    const input=(id,t)=>'<input type="time" name="'+id+'" aria-label="'+esc(tr("备份时间","Backup time"))+'" value="'+esc(t||"")+'">';
    const mode=connected?tr("增强模式","Enhanced"):tr("普通模式","Standalone");
    let content='<section class="ops-banner"><div><span class="ops-badge">'+esc(mode)+'</span><h2>'+title+'</h2><small>'+tr("看门狗","Watchdog")+' v'+esc(data.version)+' · '+(connected?tr("助手已连接","Assistant connected")+' v'+esc(h.version):tr("仅插件功能","Plugin only"))+'</small></div>'+wrap(opsButton("status")+(connected?opsButton("check"):""))+'</section>';
    const empty='<small>'+tr("还没有备份","No snapshots yet")+'</small>';
    const saved=backupList(data.local||[],r=>opsRow(fmtEventTime(r.ts),fmtBytes(r.size),opsButton("check_local",r.id)+opsButton("restore_settings",r.id)),empty);
    const lp=data.plan||{times:data.schedule?[data.schedule]:[],keep:7};
    const local=opsSection(tr("看门狗快照","Plugin snapshots"),planSummary(lp,false),wrap(opsButton("snapshot","",true))+
      '<p>'+tr("含插件文件、非密钥设置和状态。恢复只覆盖设置，保留现有密钥。","Includes files, non-secret settings and state. Restoring changes settings only.")+'</p>'+planEditor(false,lp)+saved);
    if(!h) {
      const hint=data.reason==="unreachable"?tr("助手未响应，请检查服务和挂载权限。","Check the service and mount permissions."):tr("无需安装助手即可使用插件快照。增强模式需要 Docker、Linux cgroup v2、Python 3.11+ 及 systemd。","Snapshots work without the assistant. Enhanced mode needs Docker, Linux cgroup v2, Python 3.11+ and systemd.");
      content+='<div class="ops-grid">'+local+opsSection(tr("接入宿主机助手","Connect an assistant"),hint,'<ol><li>'+tr("在宿主机解压独立助手包，进入 watchdog-host 目录。","Extract the separate bundle on the host and open watchdog-host.")+'</li><li>'+tr("将示例容器名替换为实际名称，在宿主机终端执行。","Replace the example container names, then run on the host.")+'</li></ol><pre>sudo python3 -B install.py install --astrbot astrbot --napcat napcat</pre><p>'+tr("给 AstrBot 追加只读挂载并重建容器，然后刷新状态。","Add this read-only mount, recreate AstrBot and refresh.")+'</p><pre>/run/watchdog-metrics:/run/watchdog-metrics:ro</pre>')+'</div>';
    } else {
      const jobs=Object.entries(h.jobs||{}).filter(([,v])=>v!=="success");
      const jobStatus=jobs.map(([k,v])=>k+" · "+v).join(" / ");
      const hist=(h.history||[]).slice().reverse().map(r=>opsRow(fmtEventTime(r.ts),r.event+' · '+(r.ok?tr("正常","OK"):tr("异常","Error")))).join("");
      const kinds={daily:tr("每日","Daily"),weekly:tr("每周","Weekly"),manual:tr("手动","Manual"),full:tr("完整","Full")};
      const items=backupList(h.backups||[],r=>opsRow(kinds[r.kind]+" · "+fmtEventTime(r.ts),fmtBytes(r.size),h.verified?.id===r.id&&h.verified?.kind===r.kind?esc(h.verified.ok?tr("校验通过","Verified"):tr("校验失败","Invalid")):""),empty);
      const controls=opsSection(tr("宿主机助手","Host assistant"),tr("仅本机通信，插件不访问 Docker 接口。","Local connection only. The plugin has no Docker access."),
        opsRow(tr("资源采集","Collector"),h.collector?tr("运行中","Active")+" · "+(h.age??"—")+"s":tr("已暂停","Paused"),opsButton(h.collector?"pause":"resume")+opsButton("restart"))+
        opsRow(tr("独立邮件提醒","Independent email"),h.offline_mail?tr("已配置","Configured"):tr("未配置，仅记录独立巡检事件","Not configured. Local event log only."),prefLink("guard"))+
        updateRows(h)+
        '<details><summary>'+tr("卸载助手","Remove assistant")+'</summary><p>'+tr("在宿主机任意目录执行。命令仅授权，请在 10 分钟内刷新本页并确认卸载，备份会保留。","Run in any host directory. This only authorizes removal. Refresh and confirm within 10 minutes. Backups are retained.")+'</p>'+terminalLine(h,'allow-remove')+opsButton("remove","",false,!h.remove_ready)+'</details>');
      const backups=opsSection(tr("服务器备份","Server backups"),h.keep?planSummary(h,true):tr("更新助手后可设置备份次数与保留份数。","Update the assistant for more scheduling options."),
        '<div class="ops-total">'+esc(fmtBytes(h.total))+' <small>· '+Number(h.count)+tr(" 份 · 剩余 "," snapshots · free ")+esc(fmtBytes(h.free))+'</small></div>'+
        (jobs.length?'<p class="ops-warn">'+esc(jobStatus)+'</p>':'')+
        wrap(opsButton("backup","",true)+opsButton("full")+opsButton("verify","",false,!h.count))+
        (h.keep?opsRow(tr("下次备份","Next backup"),h.backup_timer?(h.next||h.schedule):tr("已关闭","Inactive"))+planEditor(true,h):
        opsRow(tr("每日备份时间","Daily backup time"),h.next||h.schedule,input("opsTime",h.schedule)+opsButton("schedule")))+items);
      content+='<div class="ops-grid"><div>'+controls+opsSection(tr("最近操作","Recent events"),tr("记录请求和任务结果","Requests and job results"),hist||empty)+'</div><div>'+backups+local+'</div></div>';
    }
    $("opsContent").innerHTML=content;
    $("opsContent").querySelectorAll(".ops-plan").forEach(coverage);
  }
  async function opsCall(key="status", value="") {
    if(opsBusy)return;
    const bridge=getBridge();
    if(!bridge)return;
    opsBusy=true;
    $("opsHint").textContent=tr("正在读取…","Checking…");
    async function post(k,v) {
      const r=await bridge.apiPost("dashboard",{action:"assistant",operation:k,confirm:k,value:v,locale:currentLocale});
      if(!r?.ok)throw Error(r?.error||"request");
      return r;
    }
    try {
      if(key!=="status" && (key!=="check"||opsLast?.host?.online))await post(key,value);
      const data=await post("status","");
      opsDraw(data);
      if(key==="restore_settings"){settingsState.loaded=false;loadSettings(false);}
      $("opsHint").textContent=key==="check"&&data.host?.online?tr("已请求检查，请查看助手在线更新。","Check requested. See Assistant updates."):
        key==="check"?(data.host?.candidate?tr("已发现暂存版本 ","Staged ")+data.host.candidate:tr("宿主机没有已暂存的新版。","No newer staged version.")):
        key==="check_local"?tr("快照校验通过","Snapshot verified"):
        ["backup","verify","full","update","online_update","remove"].includes(key)?tr("任务已提交，稍后刷新查看结果。","Queued. Refresh to check the result."):tr("已刷新 ","Updated ")+new Date().toLocaleTimeString();
    } catch(e){
      const errors={refresh:tr("版本已变化，请重新检查","Version changed. Check again."),space:tr("磁盘空间不足","Low disk space"),busy:tr("已有备份任务，请稍后再试","Backup busy"),cooldown:tr("操作频繁，请稍后再试","Please wait before retrying"),denied:tr("需要登录管理面板","Sign into the admin UI"),local:tr("快照不可用或校验失败","Snapshot unavailable or invalid"),locked:tr("需宿主机授权","Host approval required")};
      $("opsHint").textContent=errors[e.message]||tr("操作失败，请检查助手连接和时间设置。","Check the connection and time settings.");
    } finally {opsBusy=false;}
  }
  $("opsContent").addEventListener("input",e=>{
    e.target.dataset.dirty="1";
    const box=e.target.closest(".ops-plan");
    if(!box)return;
    if(e.target.matches("[data-frequency]")){
      const slots=box.querySelector("[data-slots]");
      const times=Array.from(slots.querySelectorAll("input"),el=>el.value);
      const n=Number(e.target.value);
      const start=(times[0]||"04:00").split(":").map(Number);
      while(times.length<n){
        let m=(start[0]*60+start[1]+Math.floor(1440*times.length/n))%1440;
        const fmt=()=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
        while(times.includes(fmt()))m=(m+1)%1440;
        times.push(fmt());
      }
      slots.innerHTML=slotInputs(box.dataset.scope==="host",times.slice(0,n));
    }
    coverage(box);
  });
  $("opsContent").addEventListener("click",e=>{
    const btn=e.target.closest("[data-op]");
    if(!btn||opsBusy)return;
    const key=btn.dataset.op;
    let value=btn.dataset.val||"";
    let summary="";
    const box=btn.closest(".ops-plan");
    if(box){
      const host=key==="schedule",p=readPlan(box,host);
      if(!p)return;
      summary=planSummary(p,host);
      value=JSON.stringify(p);
    }else if(key==="schedule")value=$("opsContent").querySelector('input[name="opsTime"]').value;
    else if(key==="restore_check")value=$("opsContent").querySelector('#opsRestoreId')?.value||"";
    if(["status","check","check_local"].includes(key)){opsCall(key,value);return;}
    const dlg=$("opsConfirm");
    $("opsQuestion").textContent=tr("确认操作","Confirm action")+" · "+opLabels()[key]+" "+(summary||value);
    $("opsNote").textContent=key==="online_update"?tr("确认后将从 GitHub 下载指定版本，验证签名，备份旧版并重启助手。主插件与备份计划保持不变。","Download this version from GitHub, verify its signature, back up the current version and restart the assistant. The plugin and schedule stay unchanged."):box?tr("保存不删除现有备份。下次同类备份成功后，超出保留份数的旧备份将被删除。","Old copies beyond the limit are deleted after the next successful backup of that type."):key==="restore_settings"?tr("将先保存当前快照，再恢复所选设置。未保存的修改会丢失。","Save a snapshot first and restore settings. Unsaved edits will be lost."):tr("此操作会改变服务状态或写入备份、设置。","This can change service state, settings or backups.");
    $("opsCancel").textContent=tr("取消","Cancel");
    $("opsOK").textContent=tr("确认","Confirm");
    $("opsOK").onclick=()=>{dlg.close();opsCall(key,value);};
    dlg.showModal();
  });
  $("opsCancel").onclick=()=>$("opsConfirm").close();

  let centerData=null, centerBusy=false, centerFilter="all", centerMax=12, centerDay="";
  function centerBtn(op,label,primary=false){
    return '<button type="button" class="btn '+(primary?'btn-primary':'btn-ghost')+'" data-center="'+op+'">'+esc(label)+'</button>';
  }
  function incidentCard(r){
    const severity={normal:tr("普通","Normal"),important:tr("重要","Important"),urgent:tr("紧急","Urgent")};
    const status=r.end?tr("已恢复","Resolved"):r.ack?tr("已确认","Acknowledged"):tr("待确认","Open");
    const duration=Math.max(0,Math.round((r.end||Date.now()/1000)-r.start));
    const span=duration<60?duration+" s":duration<3600?Math.floor(duration/60)+" min":(duration/3600).toFixed(1)+" h";
    const line=(a,b)=>'<small>'+esc(a)+' · '+esc(b)+'</small>';
    return '<article class="center-entry" data-record="'+esc(r.id)+'"><div class="ops-buttons"><span class="center-tag '+(r.end?"resolved":esc(r.level))+'">'+esc(severity[r.level])+'</span><b>'+esc(r.title)+'</b></div>'+
      '<p>'+status+' · '+span+' · '+Number(r.count)+tr(" 次"," events")+'</p>'+line(tr("首次发现","Detected"),fmtEventTime(r.start))+
      (r.ack?line(tr("确认","Acknowledged"),fmtEventTime(r.ack)):"")+(r.end?line(tr("恢复","Recovered"),fmtEventTime(r.end)):"")+
      (r.occurrences||[]).map(n=>line(tr("上次故障","Prior incident"),fmtEventTime(n.start)+" – "+fmtEventTime(n.end))).join("")+
      (r.notes||[]).map(n=>line(fmtEventTime(n.ts),n.text)).join("")+
      '<div class="ops-buttons">'+(!r.end&&!r.ack?centerBtn("ack",tr("确认告警","Acknowledge"),true):"")+
      '<details><summary>'+tr("添加备注","Add note")+'</summary><input type="text" maxlength="240" required aria-label="'+tr("处理备注","Note")+'">'+centerBtn("note",tr("保存","Save"))+'</details></div></article>';
  }
  function modelCard(r,i){
    const rate=r.total?(100*r.ok/r.total).toFixed(1)+"%":"—";
    const latency=r.samples?(r.seconds/r.samples).toFixed(2)+" s":"—";
    const field=(name,k)=>'<label>'+name+'<input required type="number" min="0" max="10000000" step="any" value="'+(r.prices?Number(r.prices[k]):"")+'"></label>';
    return '<article class="center-entry" data-record="'+esc(r.id)+'"><small>'+esc(r.provider)+'</small><div class="ops-row"><b>'+(i+1)+'. '+esc(r.model)+'</b><b>'+Number(r.input+r.output).toLocaleString()+' Token</b></div><div class="center-stat">'+
      [[tr("成功率","Success"),rate],[tr("请求数","Requests"),r.total],[tr("平均耗时","Mean latency"),latency]].map(([a,b])=>'<div><small>'+a+'</small><strong>'+esc(b)+'</strong></div>').join("")+'</div>'+
      '<p>'+tr("失败 ","Failed ")+(r.total-r.ok)+tr(" · 超时 "," · Timeout ")+r.timeout+tr(" · 限流 "," · Limited ")+r.limited+tr(" · 原因未细分 "," · Unspecified ")+r.unknown+tr(" · 中止 "," · Aborted ")+r.aborted+'</p>'+
      '<details><summary>'+tr("预估费用 ","Estimated cost ")+(r.cost==null?tr("未定价","Set prices"):"¥"+Number(r.cost).toFixed(5))+'</summary><p>'+tr("每百万 Token 单价（元），缓存输入按输入单价计。","CNY per million tokens. Cached input uses the input rate.")+'</p><div class="ops-fields">'+field(tr("输入","Input"),0)+field(tr("输出","Output"),1)+'</div>'+centerBtn("prices",tr("保存单价","Save prices"))+'</details></article>';
  }
  function drawCenter(d){
    centerData=d;
    const rows=d.incidents, pending=rows.filter(r=>!r.end&&!r.ack).length, open=rows.filter(r=>!r.end).length;
    const resolved=rows.filter(r=>r.end);
    const mean=resolved.length?Math.round(resolved.reduce((n,r)=>n+r.end-r.start,0)/resolved.length/60)+tr(" 分钟"," min"):"—";
    const query=(document.querySelector("[data-center-query]")?.value||"").trim().toLowerCase(), from=document.querySelector("[data-center-from]")?.value||"", to=document.querySelector("[data-center-to]")?.value||"";
    const filtered=rows.filter(r=>{const day=new Date(r.start*1000).toISOString().slice(0,10), hit=(r.title+" "+r.key).toLowerCase().includes(query);return (centerFilter==="open"?!r.end:centerFilter==="closed"?!!r.end:centerFilter==="all"||r.level===centerFilter)&&hit&&(!from||day>=from)&&(!to||day<=to);});
    const filters=[["all",tr("全部","All")],["open",tr("未恢复","Active")],["closed",tr("已恢复","Resolved")],["urgent",tr("紧急","Urgent")],["important",tr("重要","Important")],["normal",tr("普通","Normal")]];
    const g=d.guard;
    const guard=!g?tr("等待助手巡检","Waiting for host checks"):(!g.ts||Date.now()/1000-g.ts>180?tr("巡检超时","Checks stale"):g.active.length?tr("异常 ","Issues ")+g.active.join(" / "):tr("正常","Healthy"));
    const incidents=opsSection(tr("告警中心","Incidents"),tr("待确认 ","Pending ")+pending+tr(" · 未恢复 "," · Active ")+open+tr(" · 平均恢复 "," · Mean recovery ")+mean,
      '<div class="ops-buttons"><select data-filter aria-label="'+tr("筛选告警","Filter")+'">'+filters.map(([k,t])=>'<option value="'+k+'" '+(k===centerFilter?"selected":"")+'>'+t+'</option>').join("")+'</select><input data-center-query type="search" placeholder="'+tr("搜索标题或目标","Search title or target")+'" value="'+esc(query)+'"><input data-center-from type="date" value="'+esc(from)+'"><input data-center-to type="date" value="'+esc(to)+'"><input id="opsRestoreId" type="text" maxlength="40" placeholder="daily/20261230">'+centerBtn("restore_check",tr("校验恢复范围","Preflight restore"))+centerBtn("csv",tr("导出筛选 CSV","Export filtered CSV"))+prefLink("incidents")+'</div>'+
      (filtered.slice(0,centerMax).map(incidentCard).join("")||'<p>'+tr("暂无符合条件的记录","No matching incidents")+'</p>')+(filtered.length>centerMax?centerBtn("more",tr("显示更多","Show more")):"")+
      '<small>'+tr("保留上限 ","Record limit ")+Number(d.keep||250)+tr(" 条，未恢复记录优先保留。"," · Active incidents are retained.")+'</small>');
    const diagnosis=(d.model_diagnosis||[]).map(x=>'<p class="ops-warn"><b>'+esc(x.title)+'</b> · '+esc(x.reasons.join("；"))+'<br><small>'+esc(x.suggestion)+'</small></p>').join("");
    const models=opsSection(tr("模型健康","Model health"),!d.enabled?tr("模型监控已关闭","Model monitoring disabled"):d.error?tr("请求账本暂不可用","Request ledger unavailable"):tr("按当日 Token 排行，中止请求不计入成功率。","Ranked by daily tokens. Aborted requests excluded from success rates."),
      '<div class="ops-buttons"><select aria-label="'+tr("日期","Date")+'" data-day>'+d.days.map(date=>'<option '+(d.day===date?"selected":"")+'>'+esc(date)+'</option>').join("")+'</select>'+prefLink("models")+'</div>'+
      '<details><summary>'+tr("连续失败提醒 · ","Alert after ")+Number(d.limit)+tr(" 次"," failures")+'</summary><p>'+tr("同一供应商和模型连续失败 2–20 次可提醒。仅使用实际调用记录。","Choose 2–20 consecutive failures for a provider and model. Uses real requests only.")+'</p><input type="number" min="2" max="20" required aria-label="'+tr("提醒阈值","Threshold")+'" value="'+Number(d.limit)+'">'+centerBtn("threshold",tr("保存","Save"))+'</details>'+
      diagnosis+(d.models.map(modelCard).join("")||'<p>'+tr("当日暂无请求记录","No requests on this date")+'</p>')+
      '<small>'+tr("超时和限流仅统计明确标记的记录。未细分的失败不作推断。","Only explicitly classified timeouts and rate limits are counted.")+'</small>');
    $("centerContent").innerHTML='<div class="ops-banner"><div><span class="ops-badge">'+tr("独立守护","Host watchdog")+'</span><h3>'+esc(guard)+'</h3><small>'+esc(g?(g.mail?tr("独立邮件已配置","Mail configured"):tr("独立邮件未配置","Mail not configured"))+(g.recover?tr(" · 异常退出自动拉起已开"," · Crash recovery on"):tr(" · 自动拉起已关"," · Recovery off")):"")+'</small></div>'+centerBtn("status",tr("刷新","Refresh"))+'</div><div class="ops-grid">'+incidents+models+'</div>';
  }
  async function centerCall(operation="status",fields={}){
    if(centerBusy)return;
    const bridge=getBridge();
    if(!bridge)return;
    centerBusy=true;
    try{
      const data=await bridge.apiPost("dashboard",{action:"center",operation,confirm:operation,day:centerDay,...fields});
      if(!data?.ok)throw Error("center");
      if(operation==="csv"){
        const url=URL.createObjectURL(new Blob(["\ufeff",data.csv],{type:"text/csv;charset=utf-8"}));
        const a=document.createElement("a");a.href=url;a.download="watchdog-incidents.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }else {
        if(prefLoaded&&operation==="threshold")prefs.limit=savedPrefs.limit=data.limit;
        if(prefLoaded&&operation==="prices"){
          prefs.prices[fields.id]=[...fields.prices];savedPrefs.prices[fields.id]=[...fields.prices];
        }
        drawCenter(data);
      }
      $("centerHint").textContent=operation==="status"?"":tr("操作成功","Done");
    }catch(e){$("centerHint").textContent=tr("����ʧ�ܣ���ˢ�²�����¼״̬�����롣","Refresh and check your login and values.");}
    finally{centerBusy=false;}
  }

  $("centerContent").addEventListener("change",e=>{
    if(e.target.matches("[data-filter]")){centerFilter=e.target.value;centerMax=12;drawCenter(centerData);}
    if(e.target.matches("[data-center-from],[data-center-to],[data-center-query]")){centerMax=12;drawCenter(centerData);}
    if(e.target.matches("[data-day]")){centerDay=e.target.value;centerCall();}
  });
  $("centerContent").addEventListener("click",e=>{
    const b=e.target.closest("[data-center]");
    if(!b)return;
    const op=b.dataset.center;
    if(op==="more"){centerMax+=12;drawCenter(centerData);return;}
    const id=b.closest("[data-record]")?.dataset.record;
    const inputs=Array.from(b.closest("details")?.querySelectorAll("input")||[]);
    if(!inputs.every(i=>i.reportValidity()))return;
    const fields={id};
    if(op==="note")fields.text=inputs[0].value;
    if(op==="csv"){fields.query=document.querySelector("[data-center-query]")?.value||"";fields.level=["urgent","important","normal"].includes(centerFilter)?centerFilter:"all";fields.status=centerFilter==="open"||centerFilter==="closed"?centerFilter:"all";fields.start=document.querySelector("[data-center-from]")?.value||"";fields.end=document.querySelector("[data-center-to]")?.value||"";}
    if(op==="threshold")fields.limit=Number(inputs[0].value);
    if(op==="prices")fields.prices=inputs.map(i=>Number(i.value));
    centerCall(op,fields);
  });
  function switchView(view) {
    if (!["settings","dashboard","ops","center"].includes(view)) return;
    settingsState.view = view;
    const isSettings = view === "settings";
    $("viewDashboard").hidden = view !== "dashboard";
    $("viewCenter").hidden=view!=="center";
    $("viewOps").hidden = view !== "ops";
    $("viewSettings").hidden = !isSettings;
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      const active = btn.getAttribute("data-tab") === view;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".dash-only").forEach((el) => { el.hidden = view!=="dashboard"; });
    document.querySelectorAll(".settings-only").forEach((el) => { el.hidden = !isSettings; });
    const subTitle = $("pageSubTitle");
    if(view==="center"){
      if(subTitle)subTitle.textContent=tr("· 监控中心","· Monitoring");
      centerCall();
      return;
    }
    if (view==="ops"){
      if (subTitle) subTitle.textContent = tr("· 服务与备份","· Services & backups");
      opsCall();
      return;
    }
    if (subTitle) subTitle.textContent = isSettings ? T("· 插件设置") : T("· 状态看板");
    if (isSettings) {
      if (!settingsState.loaded && !settingsState.loading) loadSettings(false);
      else { updateSaveState();readPrefs(); }
    } else if (state.booted) {
      refresh(false);
    }
  }

  async function refresh(manual) {
    if (refreshing) return;
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiGet !== "function") {
      showBridgeMissing();
      return;
    }
    refreshing = true;
    const refreshBtn = $("btnRefresh");
    if (manual && refreshBtn) refreshBtn.disabled = true;
    try {
      const data = await bridge.apiGet("dashboard", { locale: currentLocale });
      if (!data || typeof data !== "object") {
        throw new Error(T("返回数据格式异常"));
      }
      hideNotice();
      render(data);
    } catch (err) {
      if (!state.loaded) {
        showNotice(T("加载看板数据失败：") + errorMessage(err) + T("。请确认插件已启用并重载后再试。"));
        $("targets").innerHTML = T('<div class="panel" style="grid-column:1/-1;margin-top:0"><div class="empty">暂时无法读取看板数据</div></div>');
      } else {
        showNotice(T("刷新失败：") + errorMessage(err) + T("，稍后会自动重试。"), true);
      }
    } finally {
      refreshing = false;
      if (manual && refreshBtn) refreshBtn.disabled = false;
    }
  }

  function showBridgeMissing() {
    showNotice(T("未检测到 AstrBot 视图桥接，请从 AstrBot WebUI 的「插件 → 看门狗 → 状态看板」打开此页面。"), true);
    $("heroChips").innerHTML = T('<span class="chip">等待 AstrBot WebUI 连接</span>');
    if ($("sysUpdated")) $("sysUpdated").textContent = T("等待连接");
    if ($("sysContent")) $("sysContent").innerHTML = T('<div class="sys-empty">等待从 AstrBot WebUI 打开此视图</div>');
    if ($("balanceContent")) $("balanceContent").innerHTML = T('<div class="sys-empty">等待从 AstrBot WebUI 打开此视图</div>');
    if ($("usageContent")) $("usageContent").innerHTML = T('<div class="sys-empty">等待从 AstrBot WebUI 打开此视图</div>');
    $("targets").innerHTML = '<div class="panel" style="grid-column:1/-1;margin-top:0"><div class="empty">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M8 21h8M12 18v3"/></svg>' +
      T("请从 AstrBot WebUI 中打开此视图</div></div>");
    $("events").innerHTML = T('<div class="empty">等待视图桥接就绪</div>');
    if ($("settingsContent")) {
      $("settingsContent").innerHTML = T('<section class="panel" style="margin-top:16px"><div class="empty">请从 AstrBot WebUI 中打开此视图</div></section>');
    }
  }

  function waitForBridge(timeoutMs) {
    return new Promise((resolve) => {
      const started = Date.now();
      (function check() {
        const bridge = getBridge();
        if (bridge && typeof bridge.apiGet === "function") {
          resolve(bridge);
          return;
        }
        if (Date.now() - started >= timeoutMs) {
          resolve(null);
          return;
        }
        setTimeout(check, 60);
      })();
    });
  }

  function actionSuccessText(payload, res) {
    if (payload.action === "probe") {
      return T("探测 ") + (res.target || payload.target || "") + T("：") +
        (res.online ? T("在线") : T("离线")) +
        (typeof res.elapsed_ms === "number" ? T("（") + Math.round(res.elapsed_ms) + T(" ms）") : "");
    }
    if (payload.action === "ack") {
      const acked = Array.isArray(res.acked) ? res.acked : [];
      return acked.length ? T("已确认告警：") + acked.join(T("、")) : T("当前没有离线目标需要确认");
    }
    if (payload.action === "mute") {
      return T("已静默 ") + (res.minutes != null ? res.minutes : payload.minutes) + T(" 分钟") +
        (payload.target ? T("（") + payload.target + T("）") : T("（全部目标）"));
    }
    if (payload.action === "test") return T("测试告警已发送");
    if (payload.action === "test_channel") {
      return T("渠道「") + channelLabel(payload.channel) + T("」测试发送成功");
    }
    if (payload.action === "run_cycle") return T("已完成一轮探活");
    if (payload.action === "refresh_balance") return T("模型余额已刷新");
    if (payload.action === "refresh_usage") return T("Token 用量已刷新");
    return T("操作完成");
  }

  async function runAction(act, btn) {
    if (act === "refresh") {
      await refresh(true);
      return;
    }
    if (act === "reload_settings") {
      if(isSettingsDirty()&&!window.confirm(tr("重新加载会放弃未保存的修改，继续吗？","Discard unsaved changes and reload?")))return;
      await loadSettings(true);
      return;
    }
    if (act === "save_settings") {
      await saveSettings();
      return;
    }
    if (act === "export_settings") {
      await exportSettings();
      return;
    }
    if (act === "import_settings") {
      const input = $("importSettingsFile");
      if (input) input.click();
      return;
    }
    if (state.busy) return;
    const bridge = getBridge();
    if (!bridge || typeof bridge.apiPost !== "function") {
      showBridgeMissing();
      showToast(T("视图桥接尚未就绪，无法执行操作"), "error");
      return;
    }
    const payload = { action: act, locale: currentLocale };
    if (btn && btn.dataset.target) payload.target = btn.dataset.target;
    if (btn && btn.dataset.minutes) payload.minutes = Number(btn.dataset.minutes);
    if (btn && btn.dataset.id) payload.id = btn.dataset.id;
    if (btn && btn.dataset.channel) payload.channel = btn.dataset.channel;
    state.busy = true;
    if (btn) {
      btn.classList.add("is-busy");
      btn.disabled = true;
    }
    try {
      const res = await bridge.apiPost("dashboard", payload);
      if (res && res.ok) {
        if (payload.action === "resend") {
          showToast(res.delivered ? tr("已补发","Delivered") : res.expired ? tr("已过期","Expired") : tr("未送达，请检查渠道","Not delivered. Check channels."),res.delivered ? "ok":"error");
        } else if (payload.action === "test_channel" && res.delivered === false) {
          showToast(T("渠道「") + channelLabel(payload.channel) + T("」测试失败，请检查配置与网络"), "error");
        } else {
          showToast(actionSuccessText(payload, res), "ok");
        }
        if (act === "run_cycle" && res.dashboard && typeof res.dashboard === "object") {
          hideNotice();
          render(res.dashboard);
        } else {
          await refresh(true);
        }
      } else {
        showToast(T("操作失败：") + ((res && res.error) || T("未知错误")), "error");
      }
    } catch (err) {
      showToast(T("操作失败：") + errorMessage(err), "error");
    } finally {
      state.busy = false;
      if (btn) {
        btn.classList.remove("is-busy");
        btn.disabled = false;
      }
    }
  }

  document.addEventListener("click", (event) => {
    const link=event.target?.closest?.("[data-pref-link]");
    if(link){
      selectSection(link.dataset.prefLink);
      switchView("settings");
      $("viewSettings").scrollIntoView({block:"start"});
      return;
    }
    const tabBtn = event.target && event.target.closest ? event.target.closest("[data-tab]") : null;
    if (tabBtn) {
      event.preventDefault();
      switchView(tabBtn.getAttribute("data-tab"));
      return;
    }
    const btn = event.target && event.target.closest ? event.target.closest("[data-act]") : null;
    if (!btn) return;
    event.preventDefault();
    runAction(btn.dataset.act, btn);
  });

  $("settingsContent").addEventListener("change", (event) => {
    const el = event.target;
    if (!el || !el.getAttribute) return;
    const boolKey = el.getAttribute("data-bool");
    if (boolKey) {
      settingsState.config[boolKey] = Boolean(el.checked);
      const label = el.closest(".switch") ? el.closest(".switch").querySelector("[data-switch-state]") : null;
      if (label) label.textContent = el.checked ? T("已开启") : T("已关闭");
      afterSettingsChange();
      return;
    }
    const listKey = el.getAttribute("data-list-option");
    if (listKey) {
      const option = el.value;
      const list = Array.isArray(settingsState.config[listKey]) ? settingsState.config[listKey].slice() : [];
      const idx = list.indexOf(option);
      if (el.checked && idx < 0) list.push(option);
      if (!el.checked && idx >= 0) list.splice(idx, 1);
      settingsState.config[listKey] = list;
      if (listKey === "channel_order") {
        // 勾选/取消渠道优先级时同步对应渠道的启用开关：勾选即启用，取消即停用。
        syncChannelEnableStates();
      }
      afterSettingsChange();
      return;
    }
    const selectKey = el.getAttribute("data-select");
    if (selectKey) {
      settingsState.config[selectKey] = el.value;
      afterSettingsChange();
      return;
    }
    const numberKey = el.getAttribute("data-number");
    if (numberKey) {
      settingsState.config[numberKey] = el.value === "" ? "" : Number(el.value);
      afterSettingsChange();
    }
  });

  $("settingsContent").addEventListener("input", (event) => {
    const el = event.target;
    if (!el || !el.getAttribute) return;
    const textKey = el.getAttribute("data-text");
    if (textKey) {
      settingsState.config[textKey] = el.value;
      updateSaveState();
    }
  });

  $("settingsContent").addEventListener("keydown", (event) => {
    const el = event.target;
    if (!el || !el.getAttribute) return;
    const key = el.getAttribute("data-tags-input");
    if (key && event.key === "Enter") {
      event.preventDefault();
      addTagValue(key, el);
    }
  });

  $("settingsContent").addEventListener("click", (event) => {
    const target = event.target && event.target.closest
      ? event.target.closest("[data-tag-remove],[data-tags-add],[data-secret-toggle],[data-detect-http],[data-use-http-url]")
      : null;
    if (!target) return;
    event.preventDefault();
    if (target.hasAttribute("data-detect-http")) {
      detectOneBotHttp(target);
      return;
    }
    const useUrl = target.getAttribute("data-use-http-url");
    if (useUrl) {
      applyHttpStatusUrl(useUrl);
      return;
    }
    const removeKey = target.getAttribute("data-tag-remove");
    if (removeKey) {
      const index = Number(target.getAttribute("data-tag-index"));
      const list = Array.isArray(settingsState.config[removeKey]) ? settingsState.config[removeKey].slice() : [];
      if (index >= 0 && index < list.length) list.splice(index, 1);
      settingsState.config[removeKey] = list;
      refreshTagsBox(removeKey);
      afterSettingsChange();
      return;
    }
    const addKey = target.getAttribute("data-tags-add");
    if (addKey) {
      const box = target.closest(".tags-box");
      addTagValue(addKey, box ? box.querySelector("[data-tags-input]") : null);
      return;
    }
    const secretKey = target.getAttribute("data-secret-toggle");
    if (secretKey) {
      const wrap = target.closest(".secret-wrap");
      const input = wrap ? wrap.querySelector("input") : null;
      if (input) input.type = input.type === "password" ? "text" : "password";
    }
  });

  const importSettingsInput = $("importSettingsFile");
  if (importSettingsInput) {
    importSettingsInput.addEventListener("change", (event) => {
      const el = event.target;
      const file = el && el.files && el.files[0] ? el.files[0] : null;
      if (el) el.value = "";
      importSettingsFile(file);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.booted && !state.busy) refresh(false);
  });

  function startAutoRefresh() {
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(() => {
      if (document.hidden || state.busy || !state.booted) return;
      if(settingsState.view==="center"){
        if(!$("centerContent").querySelector("details[open]")&&!$("centerContent").contains(document.activeElement))centerCall();
      }else if (settingsState.view==="ops"){
        if (!$("opsConfirm").open && !$("opsContent").contains(document.activeElement) && !$("opsContent").querySelector("details[open],[data-dirty]")) opsCall();
      } else refresh(false);
    }, 10000);
  }

  async function boot() {
    if (state.booted) return;
    const bridge = await waitForBridge(12000);
    if (!bridge) {
      state.booted = true;
      showBridgeMissing();
      return;
    }
    try {
      let readyContext = null;
      if (typeof bridge.ready === "function") {
        readyContext = await Promise.race([
          bridge.ready(),
          new Promise((resolve) => setTimeout(() => resolve(null), 2500))
        ]);
      }
      const initialLocale = typeof bridge.getLocale === "function"
        ? bridge.getLocale()
        : (readyContext && readyContext.locale) || "zh-CN";
      applyLocale(initialLocale);
      if (typeof bridge.onContext === "function") {
        bridge.onContext((ctx) => {
          if (ctx && ctx.locale) applyLocale(ctx.locale);
        });
      }
    } catch (err) {
      // 即使 ready() 异常也继续尝试拉数据，真正的错误会在 refresh 中提示。
      applyLocale(typeof bridge.getLocale === "function" ? bridge.getLocale() : "zh-CN");
    }
    state.booted = true;
    await refresh(false);
    startAutoRefresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
