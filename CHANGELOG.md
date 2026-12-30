# 更新日志

本文件记录「看门狗」插件的正式版本更新，最新版本排在最前。
完整变更与安装包校验见 [GitHub Releases](https://github.com/listensu/astrbot_plugin_watchdog/releases)。

## v1.7.0 · 监控中心、宿主机守护与更新管理

- 新增监控中心：按天查看模型请求成功率、耗时、失败分类和估算费用；告警支持分级、合并、确认、备注、恢复耗时、关键词/状态/等级/日期组合筛选与 CSV 导出。
- 设置页改为常用项和分组导航，支持跨组搜索；快捷设置与分组配置同步，完善模型监控、告警中心、宿主机守护和更新管理。
- 新增可选宿主机助手，支持主机与插件数据备份、独立巡检、容器重启检测、健康日报及可配置的备份计划和保留份数。
- 增加恢复前安全预检，检查备份校验值、归档路径和展开大小，记录检查结果与操作审计；预检不解压、不覆盖线上数据。
- 助手更新可查看校验、备份、安装、重启和健康确认阶段；宿主机状态补充心跳、磁盘、容器重启及任务明细。
- 改进趋势、容器采样、跨日统计及旧有告警状态处理。主插件和助手分别更新；助手在线安装需要人工确认，失败时尝试回滚。

### 安装

1. 先备份插件数据。在 GitHub Release 的 Assets 下载 `astrbot_plugin_qq_watchdog.zip`，不要下载 Source code。
2. 打开 AstrBot WebUI → 插件管理，上传 ZIP 并更新/安装，然后重载插件。
3. 打开「服务与备份」检查助手和备份状态，再用 `/wd_probe`、`/wd_test` 验证探活与通知。

### 低版本升级

- 官方 v1.5.1/v1.5.0 可直接升级到 v1.7.0，不需要中间版本；保留插件数据目录中的状态和既有设置。主插件更新不会安装或替换可选宿主机助手。
- v1.4.7 可直接升级，升级后检查「补发队列」；缺少渠道记录的旧升级告警会暂停补发。
- v1.0 之前的嵌套 `channels` 配置不兼容扁平配置，升级前记录渠道参数，升级后重新填写。
- 助手 v1.6.2+ 可在面板在线更新或运行 `sudo wd-host fetch` 后确认安装；早于 v1.6.2 的助手先从本 Release 下载助手 ZIP，按其 README 手动升级。助手 ZIP 与 `.zip.sig` 必须同版本且不能重打包。
- 详细步骤、备份建议和兼容说明见 README「从旧版升级」。

## v1.5.1 — 2026-12-30

[**v1.5.1 · 容器监控、服务器健康日报与余额恢复通知**](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.5.1) · [对比 v1.5.0](https://github.com/listensu/astrbot_plugin_watchdog/compare/v1.5.0...v1.5.1)

> 现在可以在看板和 `/wd_sys` 查看 AstrBot、NapCat 两个容器的运行情况。每日摘要可附上昨天的资源峰值，低余额提醒也有了独立的冷却时间。

### 新增

- **容器监控与重启提醒**。接入宿主机采集器后，可查看容器 CPU、内存、运行时长和运行状态。看板还会显示自动重启次数。容器停止、恢复、自动重启或启动时间变化时，插件会通过已配置的渠道提醒。
- **资源阈值告警**。CPU、内存和磁盘可分别设置百分比阈值。连续 3 个新样本达到阈值时告警，连续 3 个样本比阈值低至少 5 个百分点时通知恢复。重复读取同一条样本不会累计次数。
- **服务器健康日报**。每日摘要可附上前一天的采样时段、样本数、资源峰值和观测到的容器重启次数。沿用每日摘要的发送时间，无需另设推送任务。
- **余额恢复通知**。低余额告警触发后，只有该供应商的所有账户都返回有效余额，且均高于阈值时，插件才会发送一次恢复提醒。

### 修复

- 修复余额查询失败或返回空数据时可能清除低余额记录的问题。查询失败、部分账户缺失有效结果或返回无效金额时，插件会保留上次告警状态，避免误报恢复或重复提醒。

### 改进

- **独立的余额冷却时间**。低余额提醒按供应商分别计时，默认 6 小时，重启后继续生效。调整掉线告警的冷却时间不会影响余额提醒。
- **采集异常提示**。开启容器监控后，指标文件缺失、格式异常或超过 120 秒未更新时，看板会标明数据不可用。恢复采集后会重新显示实时指标。
- 固定同日掉线统计测试的时间，并补充跨午夜恢复用例，验证掉线时长和恢复次数归入掉线开始日。新增 21 个回归测试，本地共 414 个测试通过。中英文看板在 1280 和 390 像素宽度下均通过交互检查。

### 升级说明

- 从 v1.5.0 可直接覆盖安装，原有配置和统计保留。已启用低余额提醒的用户，如需维持之前的提醒间隔，请将 `balance_alert_cooldown` 设为原先的秒数，最小值为 60 秒。余额恢复通知默认关闭。
- 资源告警阈值默认为 0，表示关闭。启用健康日报时请同时打开 `daily_summary_enable` 和 `health_daily_enable`。
- **容器监控默认关闭，插件 ZIP 不包含宿主机采集器。** 若只使用本机资源告警或健康日报，可直接用插件已有的系统采样。分容器部署请先按 README 接入指标文件，再开启 `container_monitor_enable`。

## v1.5.0 — 2026-12-29

[**v1.5.0 · 告警恢复、逐条补发与跨日报表**](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.5.0) · [对比 v1.4.7](https://github.com/listensu/astrbot_plugin_watchdog/compare/v1.4.7...v1.5.0)

> 持续掉线只记一次，恢复通知会显示本次离线时长。告警没送达时，可以在看板查看失败原因、单独重试，并按渠道查看送达率和耗时。

### 新增

- **逐条补发**。在「补发队列」查看目标、渠道限制、失败类别和下次重试时间。点击「立即补发」只处理选中的一条，`/wd_resend` 仍可重试整个队列。
- **渠道统计与事件时间线**。看板展示各渠道的送达率、平均耗时和连续失败次数。最近 30 条状态变化可查看原因及恢复时长。看板右上角可切换中英文。
- **跨日报表补发**。每日摘要、周报和两种 Token 报表分别检查最近一次计划。重启后若发现漏发且仍在补发窗口内，按原计划日期统计并补发。首次启用不会追溯昨日计划。
- **NapCat 资源监控**。可在服务器状态和 `/wd_sys` 查看本机可见的 NapCat 进程数量、CPU 和内存占用。

### 修复

- **掉线与恢复**。持续离线期间不再重复计数。恢复途中再次失败会重置连续成功次数。平台明确返回离线时，旧消息心跳不会覆盖检测结果。恢复模板的 `{duration}` 显示本次离线时长。
- **目标切换与维护**。切换主目标后，旧目标的状态不会带到新目标。维护结束时目标仍离线，会补发一次提示。
- **通知路由与队列**。升级告警补发沿用原渠道限制，单渠道测试只调用所选平台。自动补发遵守维护窗口与重试开关，重试期间新入队的告警不会丢失。
- **报表送达状态**。报表入队后交由补发队列处理。没有可用渠道时，任务每 5 分钟重试一次，避免误记为已送达。

### 改进

- 最多同时检查 4 个目标，减少慢响应对其他目标的影响。合并主目标快照写入，写入失败后保留待写状态并限制重复提示频率。
- 将余额刷新和重复告警抑制日志调至调试级别。新增 27 个测试，本地共 393 个测试通过，覆盖率 94.93%（含测试模块）。中英文看板通过桌面和手机宽度检查。

### 升级说明

- 从 v1.4.7 可直接覆盖安装，保留已有配置和统计。新增的 `report_catchup_hours` 默认为 24 小时，设为 0 可关闭跨日补发。补发窗口到期后不再追补。
- `napcat_process` 默认留空。需要采样时填写 `NapCat` 或实际进程名。容器内只能采集 AstrBot 可见的进程。
- 缺少原渠道信息的旧版升级告警会暂停补发，以免投递到错误的会话。人工补发可在维护期间执行，仍受渠道限制和熔断保护。

## v1.4.7 — 2026-12-24

[发布公告 · v1.4.7 · 设置导出导入、持久化与容器自动检测](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.4.7)

> 持久化与容器部署体验更新：看板设置支持导出 / 导入（不含密钥），运行趋势与渠道测试结果跨重启保留，容器场景自动检测可直接发现 `napcat` 服务；修复英文会话默认模板仍为中文、飞书 bot info 探活误报失败，测试补盲至 366 条 / 覆盖率 95%。

### 新增

- **设置导出 / 导入**：看板设置页新增「导出设置」「导入设置」按钮与对应接口 `export_settings` / `import_settings`。导出内容含 `kind=astrbot-plugin-watchdog-settings`、`version=1`、`exported_at`、`settings` 与 `excluded_secret_keys`，**排除全部密钥字段**（`email_password`、`webhook_secret`、`http_token`、`dingtalk_secret`、`bark_key`、`serverchan_sendkey`、`telegram_bot_token`）；导入按 `_conf_schema.json` 过滤未知键与非法值并回报 `dropped`，密钥字段留空或缺失保持原值、非空才更新，导入前自动备份现有配置文件。
- **运行趋势历史持久化**：`sysinfo.SystemSampler` 增 `trend_history.json` 读写与 `flush_history()`，重启后趋势曲线接续；文件损坏或条目非法时逐项跳过。
- **渠道测试结果持久化**：`store.py` 增 `get_channel_tests()` / `set_channel_tests()`（`state.json.channel_tests`），`utils.py` 增 `CHANNEL_TEST_RETENTION_DAYS = 30` 与 `prune_channel_tests()`；看板单渠道测试结果重启后仍保留。
- **容器场景自动检测**：`probe.DEFAULT_DETECT_HOSTS = ("127.0.0.1", "host.docker.internal", "napcat")`，可覆盖；`detect_onebot_http_api` 扫描 3 主机 × 4 端口共 12 个候选，返回 `hosts` / `available`，候选含 `host` / `port`。

### 修复

- **英文会话默认模板回退中文**：`alert_mixin._resolve_template()` 按 `locale` 选内置中 / 英文模板；自定义模板非法占位符也按当前 locale 回退。
- **飞书 bot info 成功响应被误判失败**：`platform_health.fetch_lark_bot_info` 中 `code=0` 被 `or -1` 变成 `-1`，现显式判断 `None` 后 `!= 0` 判错（token 与 bot info 两处）。
- **`http_token` 未按密钥掩码**：`_conf_schema.json` 补 `"secret": true`，中英文 hint 同步。

### 改进

- **看板与文档**：自动检测候选显示主机 / 端口；README、设置页与英文文案补充容器自动检测、数据文件与导出 / 导入说明。
- **测试补盲**：新增 `tests/test_followup_features.py`、`tests/test_settings_export_import.py`、`tests/test_view_smoke.py`、`tests/test_coverage_gaps.py` 并扩充 `test_http_detect.py`；全量 **366 passed**（30 文件），覆盖率 **95%**；ruff 56 文件、mypy 25 模块、`node --check` 全绿。

### 升级说明

- 从 1.4.6 直接覆盖安装即可，配置与数据保留；本版本无新增配置项。`state.json` 自动兼容 `channel_tests`，`trend_history.json` 首次启动自动生成。

### 下载与安装

- **安装包（推荐）**：`astrbot_plugin_qq_watchdog.zip`（Release 附件，36 文件）——在 AstrBot WebUI → 插件管理上传安装；或解压到 `data/plugins/astrbot_plugin_qq_watchdog/` 后重启 / 重载插件。
- **依赖**：`httpx`（随 AstrBot 主环境已有）；邮件渠道使用标准库 `smtplib`，无需额外安装第三方依赖。
- 不要下载 Source code 压缩包；详细说明见 [README.md](README.md)。

### 校验和

```
Get-FileHash .\astrbot_plugin_qq_watchdog.zip -Algorithm SHA256
```

SHA-256：`d4b8b52e7d82de2e62f8e962798fdb4e63d06b5a5c61374dbfea980c56451599`（225492 字节 / 36 文件）

## v1.4.6 — 2026-12-24

[发布公告 · v1.4.6 · 稳定性、英文界面、看板拆分与渠道配置动态显示](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.4.6)

> 稳定性与界面更新：定时推送不再阻塞探活主循环，看板与设置页在英文界面下完整显示英文，看板前端拆分为独立文件，类型检查与测试补齐盲区；设置页推送渠道配置按「渠道优先级」勾选动态显示，并修复平台会话单渠道测试误带其它渠道。

### 修复

- **定时推送占用探活主循环**：每日 / 每周用量推送与摘要推送从探活循环中拆出，改为后台单飞任务异步执行；推送较慢（如 SMTP 超时）期间探活照常进行，不会延迟掉线判定；插件重载 / 停止时会取消并等待未完成的推送任务。
- **平台会话单渠道测试误发其它渠道**：修复看板「通知渠道 → 平台会话 → 测试」构造渠道时把筛选值 `platform` 与字面量比较导致条件恒真、邮件等其它已启用渠道也被发送的问题；现在只保留展开后的平台渠道（`qq_official` / `webchat`），其余渠道按名称精确匹配；新增回归测试。
- **更多推送渠道配置不易发现**：企业微信、钉钉、Bark、Server酱、Telegram 的启用开关与参数并入默认展开的「告警渠道」分组，不再放在默认折叠的独立分组中。

### 改进

- **英文界面完整化**：AstrBot WebUI 切换为英文时，状态看板、设置页的文案、占位提示、选项标签、渠道名称、配置缺失提示、保存校验错误、自动检测与测试渠道提示均显示英文，并随 WebUI 语言实时切换；i18n 文件补充 `views.status` 标题 / 描述及占位符、星期标签的中英文案。
- **看板前端拆分**：`views/status/index.html` 拆为 `index.html`（页面结构）、`app.css`（样式）、`app.js`（脚本）；发布包文件数 34 → 36，CI 新增看板脚本 `node --check` 语法检查。
- **渠道配置随优先级勾选动态显示**：设置页「渠道优先级」移到「告警渠道」分组顶部；只显示已勾选渠道的启用开关与完整参数，未勾选渠道整块隐藏；勾选自动打开该渠道启用开关、取消勾选自动关闭（保存后生效），已填参数保留；渠道参数不再被启用开关的 `condition` 遮挡；中英文分组说明与 README 推送渠道说明同步更新。
- **工程质量**：mypy 类型检查从 9 个核心模块扩至全部 25 个源码模块（含各 Mixin、`main.py`、`notifiers/`）；新增定时推送异步、看板中英文与平台单渠道筛选测试 14 条（总计 289 条）；清理源码目录残留 `data/`。

### 升级说明

- 从 1.4.5 直接覆盖安装即可，已有配置与统计数据保留；本版本无新增配置项。此前未在「渠道优先级」勾选的渠道配置块会隐藏，重新勾选即可显示并恢复。

### 下载与安装

- **安装包（推荐）**：`astrbot_plugin_qq_watchdog.zip`（Release 附件，36 文件）——在 AstrBot WebUI → 插件管理上传安装；或解压到 `data/plugins/astrbot_plugin_qq_watchdog/` 后重启 / 重载插件。
- **依赖**：`httpx`（随 AstrBot 主环境已有）；邮件渠道使用标准库 `smtplib`，无需额外安装第三方依赖。
- 不要下载 Source code 压缩包；详细说明见 [README.md](README.md)。

### 校验和

```
Get-FileHash .\astrbot_plugin_qq_watchdog.zip -Algorithm SHA256
```

SHA-256：`d4844a6ca43d711f245d9849d450e899fbfaebcd240260c799a75cbee928521e`（219843 字节 / 36 文件）

## v1.4.5 — 2026-12-22

[发布公告 · v1.4.5 · 多渠道告警、模型余额与 Token 用量](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.4.5)

> 面向容器 / 远程部署的协议端 HTTP 鉴权支持，新增企业微信 / 钉钉 / Bark / Server酱 / Telegram 五个独立通知渠道与看板「通知渠道」面板，并新增模型余额查询（内置 DeepSeek / 小米 MiMo / Moonshot / SiliconFlow / OpenRouter，其他厂商可自定义）与 Token 用量明细 / 定时推送。

### 新增

- **更多通知渠道**：新增企业微信（群机器人）、钉钉（自定义机器人，支持加签）、Bark（iOS 推送，可自定义服务器）、Server酱（自动区分 Turbo / Server酱³ 接口）、Telegram（Bot API，可配反代）五个独立渠道，分别使用 `wecom_*` / `dingtalk_*` / `bark_*` / `serverchan_*` / `telegram_*` 配置项；支持加入 `channel_order` 降级、`escalate_channels` 升级、看板单渠道测试以及 `/wd_test` 中文别名（如 `/wd_test 企业微信`）。原有 Webhook 预设保持兼容。
- **看板增强**：新增「通知渠道」面板，展示每个渠道的启用 / 配置状态、配置缺失提示、熔断状态与最近一次测试结果（时间 + 成功/失败），已启用且配置完整的渠道可一键发送测试告警；设置页把渠道拆分为「告警渠道」与「更多推送渠道」两个分组，配置项按条件展开。
- **多平台适配器探活**：新增 `platform_health.py`，除 OneBot（`aiocqhttp`）外，内置 Telegram（`get_me`）、Discord（`is_ready()` / `application_info`）、Slack（`auth_test`）、Satori（running / READY 帧 / websocket / logins）、KOOK（`get_bot_info`）、飞书（开放平台 bot info）、钉钉（websocket 状态 + `get_access_token`）、Misskey（`get_current_user`）八种适配器专用检测器，按平台实例 `meta().name` 自动分派并取机器人账号；其它适配器保持原有 `get_status` / 消息心跳兜底。非 OneBot 平台不再误用 OneBot HTTP `/get_status`；`watch_targets` 多目标消息心跳按各平台实例分别记录。
- **Token 用量与定时推送**：新增 `usage_enable` / `usage_daily_enable` / `usage_daily_time` / `usage_weekly_enable` / `usage_weekly_weekday` / `usage_weekly_time` 配置与 `/wd_usage [today|yesterday|7d]`（中文 `/词元用量`）命令。读取 AstrBot 请求级用量账本（`chat_usage`：`chat_request_stats` + 历史 `provider_stats`），看板新增「Token 用量」面板（今日 / 昨日 / 近 7 天汇总 + 按模型 / 会话 / 插件明细 + 刷新按钮）；支持每日 / 每周定时推送（昨日 + 近 7 天，经现有告警渠道发送）。
- **模型余额查询**：新增 `balance_enable` / `balance_refresh_interval` / `balance_alert_threshold` / `balance_custom` 配置与 `/wd_balance`（`/看门狗余额`）命令。读取 AstrBot 已配置的对话模型提供商，内置 DeepSeek / 小米 MiMo / Moonshot / SiliconFlow / OpenRouter 余额适配器（按预设名 / 类型 / API 域名自动识别）；其他厂商可在 `balance_custom` 用 `名称=URL[|金额路径[|币种[|Token]]]` 自定义，Token 省略时按名称或域名自动匹配已配置提供商的密钥。看板新增「模型余额」卡片与「刷新余额」按钮；余额不高于 `balance_alert_threshold` 时经现有渠道告警。
- **OneBot HTTP Token 鉴权**：新增配置项 `http_token`（默认留空）。填写后，探活 `/get_status`、`get_login_info` 登录态复核、`get_group_list` / `get_group_member_info` 群事件检测，以及看板「自动检测」全部自动携带 `Authorization: Bearer <token>`；兼容直接粘贴带 `Bearer ` 前缀的值。
- **Token 错误提示**：HTTP 401 / 403 时，探活原因与自动检测结果会明确提示「Token 校验失败，请核对 http_token」。

### 改进

- **容器 / Docker 部署教程**：README 新增独立的「容器 / Docker 部署教程」小节（确认同 Docker 网络 → NapCat HTTP 服务设 `0.0.0.0` + Token → 看板填 `http://<协议端容器名>:3000/get_status` 与 `http_token` → AstrBot 容器内验证命令，附排错表与部署形态速查）；发布说明补充容器场景地址写法，并说明 NapCat 未设 Token 时会强制把 Host 限制为 `127.0.0.1`。
- **设置页**：渠道拆分为「告警渠道」与「更多推送渠道」两个分组，新增企业微信 / 钉钉 / Bark / Server酱 / Telegram 配置项与提示；监控与探活分组新增 `http_token`；自动检测会携带当前填写（未保存也可）的 Token。新增「模型余额」分组（开关、刷新周期、告警阈值、自定义余额接口）与「Token 用量」分组（统计开关、每日 / 每周推送开关与时间），保存后立即按新配置刷新；`/wd_check` 会校验 `balance_custom` 格式与用量推送时间格式。
- **配置提示**：`http_status_url`、`http_token` 的说明文字补充容器部署与 Token 约束。
- **模板占位符说明**：设置页各告警模板与 Webhook JSON 模板的提示逐项写明占位符含义——`{event}`=事件类型、`{target}`=被监控端名称、`{time}`=告警时间、`{reason}`=最后错误原因、`{failures}`=连续失败次数、`{action}`=建议操作、`{duration}`=本轮离线时长、`{cause}`=断网归因、`{flap_count}`=窗口内抖动次数、`{flap_window}`=抖动统计窗口时长、`{level}`=升级级别；汇总模板 `{time}`=汇总时间、`{lines}`=各目标明细行、`{n}`=目标数、`{event}`=事件代码（offline / recover）；Webhook 模板 `$title`=告警标题、`$text`=告警正文、`$content`=标题+正文文本、`$timestamp`=Unix 秒时间戳（整数）。中文 / 英文提示与 `_conf_schema.json` 同步。
- **服务器状态卡片**：看板「服务器状态」从 6 张扩为 8 张，新增「系统负载」（1 / 5 / 15 分钟，进度条按每核负载折算）与「交换分区（Swap）」独立卡片；负载均值从 CPU 卡片、Swap 占用从内存卡片移出。网格固定 4 列两排对称（原 `auto-fit` 在宽屏下会把 6 张排成 4 + 2），窄屏自动降为 2 列 / 1 列；「模型余额」「Token 用量」面板的弹性网格不受影响。

### 修复

- 保存设置后群事件巡检器未重建、继续使用旧地址 / 旧 Token / 旧群号的问题；现在保存即按最新配置重建。
- 看板「网络吞吐」把实时速率显示成百分比（如 `↑ 2531990.0%`）的问题：`views/status/index.html` 中 `fmtRate` 被 Token 用量面板的同名函数覆盖（后者把小数 ×100 加 `%`），现将用量命中率格式化改名为 `fmtHitRate`，网络速率恢复为 `KB/s` 等字节速率显示。
- 邮件告警渠道实际发不出去：原本依赖第三方 `aiosmtplib`，容器重建或解压部署时未被自动安装（启动日志报 `requirements.txt ... missing or mismatched (['aiosmtplib'])`）；现改用标准库 `smtplib` 配合 `asyncio.to_thread` 发送（SSL / STARTTLS / 明文与多收件人行为不变），`requirements.txt` 仅保留 `httpx`，无需额外安装依赖。
- 清理未引用代码与文案：删除 `store.clear_undelivered`、`probe.note_group_message`、`watch_mixin._escalate_due`、`platform_health.ONEBOT_ADAPTERS` 及中英文各 5 个无引用文案键（`cmd_pending`、`notifier_email_ok`、`notifier_webhook_ok`、`notifier_platform_ok`、`undelivered_saved`）。

### 升级说明

- 从 1.4.0 直接覆盖安装即可，已有配置与统计数据保留；`http_token` 默认留空，行为不变。本机仅监听 `127.0.0.1` 且未启用鉴权时无需填写；跨容器或远程部署需在协议端与看板配置相同 Token。
- 模型余额查询默认开启（`balance_enable=true`），只读取 AstrBot 已配置的模型提供商并调用对应厂商余额接口，不需要可在设置关闭；非内置厂商需在 `balance_custom` 配置余额接口。
- Token 用量统计默认开启（`usage_enable=true`），只读取 AstrBot 本地请求账本，不调用外部接口；每日 / 每周用量推送默认关闭（`usage_daily_enable=false` / `usage_weekly_enable=false`），需要时在设置中开启。

### 下载与安装

- **安装包（推荐）**：`astrbot_plugin_qq_watchdog.zip`（Release 附件，34 文件）——在 AstrBot WebUI → 插件管理上传安装；或解压到 `data/plugins/astrbot_plugin_qq_watchdog/` 后重启 / 重载插件。
- **依赖**：`httpx`（随 AstrBot 主环境已有）；邮件渠道使用标准库 `smtplib`，无需额外安装第三方依赖。
- 不要下载 Source code 压缩包；详细说明见 [README.md](README.md)。

### 协议端 HTTP 服务（容器部署要点）

| 配置项 | 同机 / 共享网络 | 跨容器 / 远程 |
| --- | --- | --- |
| NapCat HTTP Host | `127.0.0.1` | `0.0.0.0`（配合防火墙限制来源） |
| NapCat HTTP Token | 可留空 | **必须填写随机 Token** |
| 看板 `http_status_url` | `http://127.0.0.1:3000/get_status` | `http://<协议端容器名>:3000/get_status` 或 `http://host.docker.internal:3000/get_status` |
| 看板 `http_token` | 留空 | 与 NapCat Token 相同 |

校验：在 AstrBot 容器内请求 `http://<地址>:3000/get_status` 返回 `{"status":"ok","retcode":0,"data":{"online":true,"good":true}}`；再执行 `/wd_probe` 与 `/wd_check`。

### 校验和

```powershell
Get-FileHash .\astrbot_plugin_qq_watchdog.zip -Algorithm SHA256
```

SHA-256：`8f082109da8f61143a26bc7c4178d78f990a9f46fddd47c0285f12d61a9489f0`（208045 字节 / 34 文件）

### 已知问题

- 自动检测只扫描本机回环 `127.0.0.1` 的 `3000 / 3001 / 5700 / 6700` 端口，容器场景探不到其他容器或宿主机，请手动填写地址。
- 企业微信 / 钉钉 / Bark / Server酱 / Telegram 需要服务器能够访问对应平台接口；钉钉加签密钥、Bark 设备 Key、Server酱 SendKey、Telegram Bot Token 以明文形式保存在 AstrBot 插件配置文件中，请保护配置文件访问权限（不会出现在看板、命令回复与日志中）。
- 多平台专用探活依赖 AstrBot 适配器当前暴露的属性与客户端方法（如 Discord `client.is_ready()`、飞书 `client._conn`、钉钉 `client_.websocket`）；若后续 AstrBot 升级改动这些内部接口，对应平台会探活失败并在 `/wd_probe` 原因中给出具体报错，可临时用消息心跳兜底或等待插件适配。
- `http_token` 以明文形式保存在 AstrBot 插件配置文件中（与 `http_status_url` 同处），请保护配置文件访问权限。
- 模型余额依赖各厂商公开接口：未内置的厂商需在 `balance_custom` 配置余额 URL 与金额路径；余额是账户金额而非 token 数量，查询失败会在卡片与命令中显示原因，不影响 QQ 监控。
- Token 用量依赖 AstrBot v4.30+ 的 `chat_usage` 账本（`chat_request_stats` + 历史 `provider_stats`）；总 tokens 含缓存输入（与 AstrBot 自带统计一致），仅统计 token 数量、不估算费用；会话来源直接显示 umo（过长截断）。

## v1.4.0 — 2026-12-21

[发布公告 · v1.4.0 · 看门狗重大更新](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.4.0)

**看门狗重大更新，看门狗一定得要可以看门。**

> 一只合格的看门狗不能只会叫，更要真的能「看门」：**看得见**——看板新增服务器状态面板与运行趋势图，聊天里 `/wd_sys` 随时查，设置页还能一键自动检测 OneBot HTTP 地址；**守得住**——默认探活提速到 10 秒、维护窗口定时静默、每周周报定时汇报；**叫得准**——断网归因区分「适配器异常」与「本机断网」，Webhook 支持自定义模板与 HMAC 签名。

### 新增

- **服务器状态面板**：状态看板顶部新增「服务器状态」——主机 CPU / 内存 / 磁盘（数据分区）使用率与进度条、AstrBot 进程内存 / CPU / 线程 / 运行时长、网络实时收发速率与累计流量、主机运行时长；仅 Linux / macOS 显示 1 / 5 / 15 分钟负载均值（Windows 不显示）；`/metrics` 新增 `astrbot_watchdog_system_*`、`astrbot_watchdog_process_*`、`astrbot_watchdog_net_*` 指标；环境缺少 `psutil` 时自动降级，不影响监控与告警。
- **服务器状态命令 `/wd_sys`**：中文别名 `/看门狗系统`，在聊天里直接查看主机 CPU / 内存 / 磁盘、AstrBot 进程 CPU / 内存 / 线程 / 运行时长、网络速率与累计流量、插件数据目录大小。
- **看板「运行趋势」面板**：CPU / 内存使用率历史折线（每轮探活采样一点，内存环形缓冲保留最近 240 点）与近 7 天每日可用率柱状图；看板顶部同时显示「维护静默至 …」提示。
- **OneBot HTTP 地址一键自动检测**：看板「设置 → 监控与探活」的 `http_status_url` 旁新增「自动检测」按钮——并发扫描本机 `3000 / 3001 / 5700 / 6700` 端口的 `/get_status`，识别 OneBot 风格 JSON 后自动填入首个可用地址，并列出全部候选（在线 / 离线、延迟，点击可切换）。
- **断网归因**：检测到掉线时探测本机外网连通性，自动区分「适配器异常（`target_only`）」「本机断网（`host_network`）」「原因未判定（`unknown`）」，写入告警正文「原因判定」、自定义模板 `{cause}`、聚合告警逐行原因与看板目标标签；每个离线周期只探测一次，恢复后自动清空。
- **计划维护窗口**：新增 `maintenance_windows`（定时静默），支持 `YYYY-MM-DD HH:MM-HH:MM`、`MM-DD HH:MM-HH:MM` 与显式跨日起止，结束不晚于开始时自动顺延到次日；窗口内暂停**全部**告警（含紧急升级与持续提醒），但仍照常探活、记录状态与统计；`/wd_check` 同步校验格式。
- **每周周报**：新增 `weekly_summary_enable` / `weekly_summary_weekday` / `weekly_summary_time`（默认周一 09:00），到点推送各目标近 7 天与近 30 天可用率、掉线次数与离线时长；按日去重，与每日摘要统一调度、互不影响。
- **Webhook 自定义模板与 HMAC 签名**：新增 `webhook_template`——支持 `$title` `$text` `$content` `$timestamp` 占位符，按 JSON 字符串安全转义，模板非法时自动回退预设类型；新增 `webhook_sign_enable`——开启后带 `X-Watchdog-Timestamp` 与 `X-Watchdog-Signature: sha256=HMAC-SHA256(secret, "<ts>.<紧凑JSON正文>")`，发送字节与签名内容一致，接收端可直接复算校验。
- **`/wd_help` 分组排版**：帮助信息改为分组分行（查看 / 操作 / 中文别名），每条命令附简短说明，按会话语言自动切换中英文。

### 改进

- **显示名、品牌文案与仓库统一**：插件显示名由「QQ 看门狗」改为「看门狗监控」，看板标题、告警/命令文案与 Webhook 默认标题统一为「看门狗 / Watchdog」；GitHub 仓库改名为 `listensu/astrbot_plugin_watchdog`（旧地址自动跳转），`metadata.yaml` 的 `repo` 与文档链接同步。
- **默认探活更灵敏**：`probe_interval` 默认 30 → 10 秒、`probe_timeout` 默认 5 → 3 秒；`offline_threshold=3` 时掉线判定由约 90 秒缩短到约 30 秒、恢复判定约 20 秒。已显式保存的旧配置值不受影响。
- **看板与设置页**：设置页分组纳入断网归因、Webhook 模板/签名、维护窗口与周报配置，保存即生效；目标卡片显示断网原因标签。
- **配置自检 `/wd_check`**：补充 `weekly_summary_time` 时间格式与 `maintenance_windows` 窗口格式校验。
- **`/wd_sys` 输出精简**：进程行去掉「（含本插件）」，并移除末尾「说明：…」整行。

### 修复

- 本版无独立缺陷修复条目（改动集中在新增功能与体验改进）。

### 升级说明

- 从 1.3.x 直接覆盖安装即可，无需迁移数据与配置；新增 9 个配置项均有默认值（断网归因默认开启）。
- 仓库名由 `astrbot_plugin_qq_watchdog` 改为 `astrbot_plugin_watchdog`（旧地址自动跳转）；插件 `name` 与安装目录名保持 `astrbot_plugin_qq_watchdog` 不变。

### 下载与安装

- **安装包（推荐）**：`astrbot_plugin_qq_watchdog.zip`（Release 附件，28 文件）——在 AstrBot WebUI → 插件管理上传安装；或解压到 `data/plugins/astrbot_plugin_qq_watchdog/` 后重启 / 重载插件。
- **依赖**：`httpx`、`aiosmtplib`（启用邮件渠道需安装 `aiosmtplib`）。
- 不要下载 Source code 压缩包；详细说明见 [README.md](README.md)。

### 协议端 HTTP 服务怎么设置

本版新增的「OneBot HTTP 地址一键自动检测」与 `http_status_url` 探活，需要协议端开启 **HTTP 服务器**（OneBot v11 HTTP API）。不开启也能靠平台适配器与消息心跳监控，但开启后可直接向协议端确认 QQ 在线状态，并解锁账号登录态复核与群事件检测。

以 NapCat 为例：

1. 打开 NapCat WebUI（默认 `http://127.0.0.1:6099`），进入 **网络配置**。
2. 在 **HTTP 服务器** 下点 **新建**：

| 配置项 | 建议值 | 说明 |
| --- | --- | --- |
| 名称 | `watchdog-http` | 任意，仅作标识 |
| 启用 | 开 | 不启用则端口不监听 |
| Host | `127.0.0.1` | 只监听本机最安全；协议端与 AstrBot 不在同一台机器时填 `0.0.0.0` 并自行用防火墙限制来源 |
| 端口 | `3000` | 自动检测默认扫描 `3000 / 3001 / 5700 / 6700`；其他端口可手动填 |
| 消息格式 | `array`（或 `string`） | 不影响 `/get_status` 与 `get_login_info` |
| Token | **留空** | 看门狗 HTTP 请求不带鉴权头，填了 Token 会返回 401 / 403；配合仅监听 `127.0.0.1` 即可保证安全 |

3. 保存（NapCat 一般热生效，无需重启），浏览器访问 `http://127.0.0.1:3000/get_status`，应返回类似 `{"status":"ok","retcode":0,"data":{"online":true,"good":true}}` 的 JSON。
4. 回到 AstrBot 看板「设置 → 监控与探活」，在 `http_status_url` 旁点 **自动检测** 自动填入，或手动填写 `http://127.0.0.1:3000/get_status`，保存即生效。
5. 验证：`/wd_probe` 查看探活方式与原因，`/wd_check` 复核配置。

> **更严格复核登录态（可选）**：开启 `check_login_info` 后，基础探活成功还会调用同地址的 `get_login_info`，拿不到 `user_id` 即判异常，可识别「HTTP 接口在线但 QQ 已被挤下线」；该检查依赖 `http_status_url`。

其他 OneBot v11 协议端（Lagrange.OneBot、LLOneBot、go-cqhttp 等）同理：开启 HTTP 服务、记下端口，按 `http://<host>:<port>/get_status` 填写即可。协议端强制 Token 鉴权时看门狗当前无法携带鉴权头，请为该服务单独留空 Token 并限制监听地址。

### 校验和

```powershell
Get-FileHash .\astrbot_plugin_qq_watchdog.zip -Algorithm SHA256
```

SHA-256：`b2426e307c2368faed895c4b1b428c618342d8b7a734a6a3f97188a0ffa7cf1c`（158479 字节 / 28 文件）

### 已知问题

- 自动检测只扫描本机 `3000 / 3001 / 5700 / 6700` 端口且要求返回 OneBot 风格 JSON；协议端 HTTP 服务未开启或使用其他端口时需手动填写。
- 运行趋势历史保存在内存环形缓冲（240 点），重启 AstrBot 后清空；10 秒周期约覆盖 40 分钟（30 秒周期约 2 小时）。
- 断网归因默认探测 `https://connect.rom.miui.com/generate_204` 与 `https://www.baidu.com`，网络环境无法访问时可能显示「原因未判定」，可自定义 `connectivity_check_urls` / `connectivity_timeout`。
- 1 / 5 / 15 分钟负载均值仅 Linux / macOS 显示；缺少 `psutil` 时服务器状态降级为「暂不可用」，不影响监控与告警。
- 维护窗口期间所有告警（含紧急升级与持续提醒）都会被抑制，请确认窗口时间覆盖准确。
- `qq_official` 主动推送受官方权限 / 配额限制：私聊可直推，群聊需机器人先在该群收到过消息；请用 `/wd_test platform` 实测并搭配邮件或 Webhook 兜底。
- 插件运行在 AstrBot 进程内，`/wd_sys` 中进程 CPU / 内存为 AstrBot 整体占用，无法单独隔离到插件；数据目录大小为插件独占。
- 看板 / 设置页依赖 AstrBot 插件视图桥接脚本；若页面不刷新数据或按钮无响应，请强制刷新（Ctrl+F5）并从 WebUI 插件页打开。

## v1.3.1 — 2026-12-19

[发布公告 · v1.3.1](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.3.1)

- **性能优化**：状态文件（`state.json`）改紧凑 JSON 并加内存缓存、按周期刷盘，体积约省 31%、巡检期磁盘 I/O 大幅下降；关键状态写入仍即时原子落盘。统计自动清理失效目标桶与过期天数据（保留 60 天、桶上限 64）。
- **依赖精简**：移除未使用的 `aiohttp`，仅保留 `httpx` / `aiosmtplib`，安装更轻。
- **结构优化**：`main.py` 拆分为 `utils.py` + 配置/巡检/告警/看板四个 Mixin（行为不变，单文件 -65%），新增命令绑定回归测试防止命令静默失效；发布包白名单同步为 27 文件。
- **文档**：README 新增「问题反馈」渠道（GitHub Issues / QQ 群）；新增 `CHANGELOG.md` 供插件市场展示更新日志。

## v1.3.0 — 2026-12-19

[发布公告 · v1.3.0 · QQ 看门狗插件](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.3.0)

- **告警链路（推荐用法）**：默认「官方机器人平台会话优先 → 邮件 → Webhook 兜底」。监控 aiocqhttp 掉线时，告警从官方机器人（`qq_official`）独立连接发出，不再依赖已断开的被监控端；渠道默认顺序改为 `platform → email → webhook`。
- **开箱最优默认值**：持续离线提醒 1800 秒（每 30 分钟一次，附已离线时长）、抖动抑制窗口 300 秒（5 分钟内 3 次抖动只报一条）、夜间静默 `23:00-07:00`（紧急升级告警不受限）、升级渠道与启用渠道对齐。
- **状态看板重做**：深色蓝色主题卡片布局，修复桥接脚本加载时序导致的按钮无响应，支持立即探测/确认/静默/测试告警/立即探活一轮；新增同风格「设置」页，可在看板内修改全部配置项并即时生效，选项型列表自动忽略历史脏值。
- **完善监控与告警**：多目标与通用服务（HTTP/TCP）探活、每日摘要、抖动抑制、多级升级链、多目标聚合、ACK、持续离线提醒、未送达自动退避补发、群事件检测、账号登录态/群活跃度检查、告警按钮与自定义模板。
- **渠道增强**：渠道熔断与重试、Webhook 12 种预设、模板占位符校验与 `/wd_check` 配置自检（含 QQ 官方群会话缓存检查）、`/wd_export` 脱敏导出、Prometheus `/metrics`。
- **指令与配置**：新增中文 `/看门狗*` 命令别名、`/wd_history` `/wd_stats` `/wd_report` `/wd_list` `/wd_diag`；配置中英文 i18n、扁平字段条件显示、渠道多选内联复选框。
- **工程化**：145 条单测、ruff/mypy/覆盖率 CI、按白名单打包 zip 与 Release 工作流；打包强制 LF 行尾与固定 zip 时间戳，本地与 CI 产物字节一致。

## v1.2.0 — 2026-12-19

[发布公告 · v1.2.0 · QQ 看门狗插件](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.2.0)

官方规范整改全量落地：

- 绑定关系改用官方 KV 存储。
- 接入官方 i18n（`zh-CN` / `en-US`），配置项中英文提示齐全。
- 补齐插件 logo（256×256）。
- UMO 稳定性检测与会话解析对齐框架约定。
- `metadata.yaml`、logger、版本号格式对齐市场规范（`version` 不带 `v` 前缀）。
- 新增 `/wd_code` 授权码 MD5 指纹校验，持久化不落明文。

## v1.1.3 — 2026-12-19

- 移除数据目录回退路径，持久化始终使用 `StarTools.get_data_dir(self.name)`，避免多实例/多环境下数据串位。

## v1.1.2 — 2026-12-19

[发布公告 · v1.1.2 · QQ 看门狗插件](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.1.2)

- `metadata.yaml` 的 `repo` 占位符改为真实 GitHub 仓库地址。
- 首次发布到 GitHub 并创建 Release。

## v1.1.1 — 2026-12-19

- 修复多机器人并存时实例 ID 误报（告警张冠李戴）的问题。
- 建立版本管理约定（语义化版本 + 发布检查清单）。

## v1.1.0 — 2026-12-19

- 新增 `/wd_probe` 即时探测命令，无需等待周期巡检即可手动触发一次探活。

## v1.0.0 — 2026-12-18

- 配置体验优化：字段扁平化 + 条件表单显示，WebUI 配置更易用。
- ⚠️ 配置结构不兼容，旧 `channels` 嵌套键需迁移为扁平字段。

## v0.1.0 — 2026-12-18

- 初始 MVP：监控 QQ（OneBot v11 / aiocqhttp）平台端在线状态。
- 掉线 / 恢复时通过邮件、Webhook、平台会话多渠道告警。
