# 🔭 看门狗 · astrbot_plugin_watchdog

[![AstrBot](https://img.shields.io/badge/AstrBot-4.30.0%2B-27a7d8)](https://github.com/AstrBotDevs/AstrBot)
[![Release](https://img.shields.io/github/v/release/listensu/astrbot_plugin_watchdog?color=27a7d8&label=Release)](https://github.com/listensu/astrbot_plugin_watchdog/releases/latest)
[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](https://opensource.org/licenses/AGPL-3.0)

[**下载插件 ZIP**](https://github.com/listensu/astrbot_plugin_watchdog/releases/latest/download/astrbot_plugin_qq_watchdog.zip) · [最新发布](https://github.com/listensu/astrbot_plugin_watchdog/releases/latest) · [完整更新日志](https://github.com/listensu/astrbot_plugin_watchdog/blob/master/CHANGELOG.md)

看门狗会检查 AstrBot 的 QQ（OneBot v11）、Telegram、Discord、Slack、飞书等平台是否在线。掉线时优先通过独立的平台会话发送告警，失败后可转用邮件、Webhook 等渠道。恢复时会通知你本次掉线持续了多久。

**v1.7.0 · 监控中心、守护增强与安全更新**

安装主插件即可探活、告警和备份看门狗。需要管理 Docker 环境时，再按[助手安装说明](#服务与备份)接入单独的宿主机助手。已有用户升级不需要先安装助手。

## ✨ 功能

- **探活**：优先读取平台状态，未知时回退到 HTTP 或近期消息，明确离线时停止回退；除 OneBot（`get_status`）外，内置 Telegram / Discord / Slack / Satori / KOOK / 飞书 / 钉钉 / Misskey 八种适配器专用检测器（调各平台客户端接口确认在线并取机器人账号），其它适配器自动回落 `get_status` 或消息心跳；可选账号登录态（`check_login_info`，OneBot）与群活跃度（`watch_groups`）检查；连续失败 3 次判掉线，连续成功 2 次判恢复。
- **多目标**：`watch_targets` 可同时监控多个平台实例，各自独立状态机、告警与统计；`service_targets` 可顺带监控 HTTP / TCP 服务（`名称=http://...` 或 `名称=tcp://...`）。
- **告警渠道**：平台会话（`qq_official` / `webchat`，推荐首选）、邮件（SMTP）、Webhook，以及企业微信、钉钉、Bark、Server酱、Telegram 五个独立推送渠道；支持按序降级、并行广播、单渠道重试与连续失败熔断；全部失败时告警落盘补发（含 `/wd_resend`）。看板「通知渠道」面板显示各渠道启用 / 配置状态、熔断与最近测试结果（持久化到 `state.json`，重启后保留），并支持单渠道一键测试。
- **Webhook 预设**：`generic` / `wecom` / `dingtalk` / `feishu` / `bark` / `pushplus` / `serverchan` / `discord` / `slack` / `telegram` / `gotify` / `ntfy`，群机器人填 `webhook_secret` 自动加签；支持 `webhook_template` 自定义 JSON 请求体模板与 `webhook_sign_enable` HMAC-SHA256 签名（`X-Watchdog-Timestamp` / `X-Watchdog-Signature`）。这五个常用推送渠道同时提供独立配置项（见下方「更多推送渠道」），不必再绕 Webhook 配置。
- **告警体验**：冷却与静默时段、计划维护窗口（`maintenance_windows`，窗口内暂停全部告警含紧急）、持续离线提醒（`repeat_alert_interval`）、抖动抑制（`flap_window` / `flap_hits`）、多目标聚合、ACK 确认（`/wd_ack`）与单级/多级升级链（`escalate_after` / `escalate_stages`）、每日定时摘要与每周周报（`weekly_summary_*`）、告警按钮（QQ 官方平台私聊/群消息）。
- **群事件**：`check_group_events` 检测被移出群、群解散、被禁言及恢复。
- **运维工具**：`/wd_sys` `/wd_usage` `/wd_balance` `/wd_probe` `/wd_list` `/wd_history` `/wd_stats` `/wd_report` `/wd_check` `/wd_diag` `/wd_export` 及 Prometheus `/metrics`。
- **服务器状态**：状态看板顶部以 4 列卡片（共 8 张，窄屏自动降为 2 列 / 1 列）展示主机 CPU 使用率、系统负载（1 / 5 / 15 分钟，进度条按每核负载折算）、内存、交换分区（Swap）、磁盘（数据分区）使用率与进度条，以及主进程（AstrBot 主进程）内存 / CPU / 线程 / 运行时长、网络实时收发速率与累计流量、主机运行时长；负载均值仅 Linux / macOS 提供（Windows 显示「仅 Linux / macOS 提供」）；`/metrics` 同步输出系统与进程指标（`astrbot_watchdog_system_*`、`astrbot_watchdog_process_*`、`astrbot_watchdog_net_*`）。聊天里可发 `/wd_sys`（`/看门狗系统`）随时查看主机 CPU / 内存 / 磁盘、主进程占用、网络速率与插件数据目录大小。
- **运行趋势** 支持最近 1 小时（最多 360 个采样点）、24 小时（分钟峰值）、7 天（5 分钟峰值）和 30 天（半小时峰值）。统计从实际开始采样时累计，另显示近 7 天可用率。
- **模型余额**：读取 AstrBot 已配置的对话模型提供商并查询账户余额——内置 DeepSeek / 小米 MiMo / Moonshot / SiliconFlow / OpenRouter（按预设名或 API 域名自动识别）；其他厂商用 `balance_custom` 自定义 `名称=URL[|金额路径[|币种[|Token]]]`，Token 省略时自动匹配已配置提供商的密钥。看板新增「模型余额」卡片与「刷新余额」按钮，聊天可发 `/wd_balance`；`balance_alert_threshold` 可在余额不足时经现有渠道告警。
- **Token 用量与定时推送**：读取 AstrBot 的模型请求账本（`chat_usage`：`chat_request_stats` 与历史 `provider_stats`），看板新增「Token 用量」面板与「刷新用量」按钮，展示今日 / 昨日 / 近 7 天的总 tokens、调用次数、未缓存 / 缓存输入与输出，以及按模型 / 会话 / 插件的明细；聊天发 `/wd_usage [today|yesterday|7d]`（中文 `/词元用量`）。可设每日 / 每周定时推送（默认关闭），把昨日 + 近 7 天汇总与模型 Top 3 经现有告警渠道发送。
- **断网归因**：检测到掉线时探测本机外网连通性（`connectivity_check_*`），区分「被监控端/适配器异常」与「本机断网」，写入告警正文「原因判定」、模板 `{cause}`、聚合告警与看板目标标签；每个离线周期只探测一次。
- **WebUI**：扁平配置表单（渠道开关条件显示、授权码掩码、中英文案）；内置「状态看板」插件视图（深色蓝色主题），可查看目标/事件并执行探测、确认、静默等操作，另有同风格「设置」页可直接改配置、保存即生效；设置页支持一键导出全部设置为 JSON（**不含任何密钥**）与导入设置（密钥字段留空保持原值，非法 / 不支持的项跳过并提示）。

> 第一次用：装好后确认 `watch_target`（默认 `aiocqhttp` 即可，多实例建议用 `/wd_probe` 核对实例 ID），在 WebUI 打开一个告警渠道填好参数，用 `/wd_test email` 等验证送达，再 `/wd_status` 看状态即可。其余阈值都有默认值。

## 📦 安装

需要 **AstrBot 4.30.0+**。插件使用 AstrBot 环境中的 `httpx` 和 Python 标准库，无需单独安装邮件依赖。

1. 在 [Releases](https://github.com/listensu/astrbot_plugin_watchdog/releases/latest) 的 **Assets** 下载 `astrbot_plugin_qq_watchdog.zip`。请跳过 GitHub 自动生成的 Source code 压缩包。
2. 在 AstrBot WebUI → 插件管理上传安装包，然后重载插件。手动安装时，确认 `metadata.yaml` 位于 `data/plugins/astrbot_plugin_qq_watchdog/` 下。
3. 用 `/wd_probe` 核对目标实例和在线状态，配置通知渠道后用 `/wd_test` 发送测试通知。

### 从旧版升级

官方 v1.5.1 用户可以直接安装 v1.7.0，不需要先逐个安装中间版本，也不需要安装宿主机助手才能使用主插件。先备份插件数据和服务器配置，再从本页的 **Releases → Assets** 下载 `astrbot_plugin_qq_watchdog.zip`，在 AstrBot WebUI 的「插件管理」上传并更新，最后重载插件。不要下载 GitHub 自动生成的 Source code 压缩包。

v1.5.0 及之后版本的插件状态文件会由新版继续读取。升级后打开「服务与备份」检查助手连接和备份计划，再用 `/wd_probe`、`/wd_test` 验证探活与通知。v1.4.7 用户升级后请检查「补发队列」；缺少渠道记录的旧升级告警会暂停补发。v1.0 之前的旧嵌套 `channels` 配置不兼容扁平配置，请在升级前记录并重新填写通知渠道。

宿主机助手是可选组件，和主插件分开更新。已安装助手 v1.6.2 或更高版本时，可在「服务与备份」确认在线更新；也可以在宿主机执行 `sudo wd-host fetch`，随后回看板确认安装。更早的助手先按下文「如何更新助手脚本」手动升级。

## 🛠️ 快速配置

WebUI → 插件管理 → 看门狗 → 插件配置，常用项如下（完整项与说明见配置表单，所有项均有默认值）。也可在状态看板顶部切到「设置」页修改，保存后立即生效，无需重载插件。

| 配置 | 默认 | 说明 |
| --- | --- | --- |
| `watch_target` | `aiocqhttp` | 适配器类型名或平台实例 ID；支持 OneBot 与 telegram / discord / slack / satori / kook / lark / dingtalk / misskey（其它适配器走消息心跳）；填错会误判离线，用 `/wd_probe` 核对 |
| `watch_targets` | `[]` | 多目标列表，非空时覆盖 `watch_target`；各目标独立状态机、告警与统计 |
| `probe_interval` / `probe_timeout` | 10 / 3 | 探活周期与单次超时（秒） |
| `offline_threshold` / `online_threshold` | 3 / 2 | 判掉线 / 判恢复的连续次数 |
| `alert_cooldown` / `heartbeat_timeout` | 600 / 120 | 告警冷却、心跳超时（秒） |
| `http_status_url` / `http_token` | 空 | 协议端 HTTP `/get_status` 地址与访问 Token（可选；Token 鉴权需 v1.4.5+）。看板「设置」页可点「自动检测」扫描本机与容器网络（`127.0.0.1`、`host.docker.internal`、`napcat` 等）的 3000/3001/5700/6700 端口；容器部署见下方「容器 / Docker 部署教程」 |
| `email_enable` 等 | 关 | 兜底渠道：填 SMTP 服务器（QQ 邮箱 `smtp.qq.com`）、端口（465/SSL 或 587/STARTTLS）、账号、**授权码**（非登录密码）、收件人；授权码获取见下文 |
| `webhook_enable` / `webhook_url` / `webhook_secret` / `webhook_type` | 关 / 空 | Webhook 开关、地址、签名密钥与预设类型 |
| `webhook_template` / `webhook_sign_enable` | 空 / 关 | 自定义 JSON 模板（`$title` `$text` `$content` `$timestamp`）与 HMAC 签名头 |
| `wecom_enable` / `wecom_url` | 关 / 空 | 企业微信群机器人 Webhook 地址（含 `key`） |
| `dingtalk_enable` / `dingtalk_url` / `dingtalk_secret` | 关 / 空 / 空 | 钉钉自定义机器人 Webhook 与加签密钥（安全设置选加签时填写） |
| `bark_enable` / `bark_server` / `bark_key` | 关 / `https://api.day.app` / 空 | Bark iOS 推送：服务器地址与 App 首页的设备 Key |
| `serverchan_enable` / `serverchan_sendkey` | 关 / 空 | Server酱 SendKey（`SCT...` Turbo 或 `sctp...` Server酱³，自动匹配接口） |
| `telegram_enable` / `telegram_bot_token` / `telegram_chat_id` / `telegram_api_base` | 关 / 空 / 空 / `https://api.telegram.org` | Telegram Bot Token、接收 Chat ID 与可选反向代理地址 |
| `platform_enable` / `platform_channel` / `platform_umo` | 关 / `webchat` / 空 | 平台会话告警（推荐首选）；也可用 `/wd_bind <渠道>` 绑定当前会话 |
| `report_catchup_hours` | 24 | 跨日补发窗口（0–24 小时），0 关闭跨日补发，不影响当天到点推送 |
| `napcat_process` | 空 | 留空关闭。填写 NapCat 可在服务器状态和 `/wd_sys` 查看本机可见的 NapCat 进程 |
| `undelivered_retry_interval` | 300 | 自动补发基础间隔（秒），0 停止自动重试和恢复触发的补发，仍可人工补发 |
| `repeat_alert_interval` / `flap_window` / `flap_hits` | 1800 / 300 / 3 | 持续离线每 30 分钟提醒一次；5 分钟窗口内掉线 3 次判抖动只发一条 |
| `quiet_hours` / `quiet_weekdays` / `quiet_dates` | `23:00-07:00` / 空 / 空 | 静默时段及生效星期/日期；默认夜间静默，紧急告警仍送达（`quiet_urgent_exception`） |
| `maintenance_windows` | 空 | 计划维护窗口（如 `2026-12-25 02:00-03:00`，逗号/换行分隔）；窗口内暂停所有告警但仍探活与统计 |
| `weekly_summary_enable` / `weekly_summary_weekday` / `weekly_summary_time` | 关 / `mon` / `09:00` | 每周定时周报（近 7 天与近 30 天可用率/掉线次数/离线时长） |
| `connectivity_check_enable` / `connectivity_check_urls` / `connectivity_timeout` | 开 / 内置两地址 / 3 | 掉线归因：探测本机外网连通性并写入告警「原因判定」与看板 |
| `balance_enable` / `balance_refresh_interval` | 开 / 300 | 模型余额查询开关与后台刷新周期（秒，最小 30） |
| `balance_alert_threshold` | 0 | 任一模型账户余额不高于该值时经现有渠道告警一次（0=关闭） |
| `balance_alert_cooldown` / `balance_recovery_enable` | 21600 秒 / 关 | 余额冷却和恢复通知，独立于掉线告警 |
| `container_monitor_enable` | 关 | 须先部署宿主机采集器 |
| `health_cpu_threshold` / `health_memory_threshold` / `health_disk_threshold` | 0 | 百分比阈值，分别设为 0 可关闭 |
| `health_daily_enable` | 关 | 将服务器健康日报并入每日摘要，需同时开启 `daily_summary_enable` |
| `balance_custom` | `[]` | 自定义厂商余额接口，每项 `名称=URL[|金额路径[|币种[|Token]]]`，见下方「模型余额查询」 |
| `usage_enable` | 开 | Token 用量统计开关（读取 AstrBot 模型请求账本，不调用外部接口） |
| `usage_daily_enable` / `usage_daily_time` | 关 / `09:00` | 每日 Token 用量推送开关与发送时间（本地时间 HH:MM） |
| `usage_weekly_enable` / `usage_weekly_weekday` / `usage_weekly_time` | 关 / `mon` / `09:00` | 每周 Token 用量推送开关、星期与发送时间 |
| `escalate_after` / `escalate_channels` | 0 / `platform,email` | 未确认升级时长（0=关闭）与升级渠道（默认随主渠道：平台优先、邮件兜底） |
| `admins_only` | `true` | 指令仅管理员可用，建议保持开启 |

**平台会话与 QQ 官方机器人（推荐首选）**：告警优先走官方机器人推送——被监控的 NapCat/适配器掉线后，官方机器人的连接独立于它，告警仍能送达。AstrBot v4.30.5 的 `qq_official` / `qq_official_webhook` 已支持主动推送——私聊可直接发送；群聊需机器人先在该群收到过消息（缓存 `scene="group"` / `msg_id`）且受官方主动消息权限/配额限制。`context.send_message()` 返回值无法完全感知适配器跳过，请用 `/wd_test platform` 实测并搭配邮件或 Webhook 兜底。`/wd_check` 会校验绑定、UMO 格式、实例与群会话缓存。

### 📮 如何获取 QQ 邮箱 SMTP 授权码

邮件兜底推荐 QQ 邮箱。密码栏要填的是**授权码**（16 位），不是 QQ 登录密码，获取步骤：

1. 浏览器登录 [QQ 邮箱](https://mail.qq.com) 网页版。
2. 顶部 **设置 → 账号**，找到「POP3/IMAP/SMTP/Exchange/CardDAV/CalDAV 服务」。
3. 开启 **IMAP/SMTP 服务**（按提示发一条短信验证密保手机）。
4. 验证成功后点 **生成授权码**（或「生成新授权码」），复制弹出的 16 位字符；**只显示这一次**，请先存好。旧授权码会在重新生成后失效。
5. 回到 AstrBot → 插件管理 → 看门狗 → 插件配置，按下面填好并保存：

| 配置项 | QQ 邮箱示例 |
| --- | --- |
| `email_enable` | 开 |
| `email_smtp_host` | `smtp.qq.com` |
| `email_smtp_port` / `email_use_ssl` | `465` / 开（SSL）；若用 587 则关 SSL 走 STARTTLS |
| `email_username` | 你的完整邮箱，如 `123456789@qq.com` |
| `email_password` | 上一步复制的 **16 位授权码**（不是 QQ 密码） |
| `email_sender` | 可留空（默认同账号） |
| `email_recipients` | 收件人邮箱，多个用逗号分隔 |

6. 发一条测试：`/wd_test email`。收到即配置成功；收不到先看「常见问题」里的 `SMTPSenderRefused`，再核对端口/SSL 与授权码是否过期。

> 其他邮箱（163、Gmail 等）同理：在邮箱设置里开启 SMTP，获取**授权码/应用专用密码**后填入即可。授权码会由框架写入本地配置文件，请勿截图外传或提交到公开仓库。

### 📲 更多推送渠道（企业微信 / 钉钉 / Bark / Server酱 / Telegram）

在设置页「告警渠道 → 渠道优先级」勾选要用的渠道后，下方会显示对应渠道的配置；这些渠道与邮件、Webhook、平台会话并列，可同时启用，也可加入 `channel_order` 参与降级、加入 `escalate_channels` 参与升级通知。每个渠道都可用 `/wd_test <渠道>` 或看板「通知渠道」面板的「测试」按钮单独验证。

| 渠道 | 需要填写 | 获取方式 / 说明 |
| --- | --- | --- |
| 企业微信 | `wecom_url` | 企业微信群 → 添加群机器人 → 复制 Webhook 地址（含 `key`） |
| 钉钉 | `dingtalk_url`，可选 `dingtalk_secret` | 钉钉群 → 添加自定义机器人 → 复制 Webhook；安全设置选「加签」时把 `SEC...` 密钥填到 `dingtalk_secret`，发送时自动追加 `timestamp` + `sign` |
| Bark | `bark_key`，可选 `bark_server` | iPhone 安装 Bark App，复制首页的设备 Key；自建服务或代理可修改 `bark_server`，推送走 `<server>/push` |
| Server酱 | `serverchan_sendkey` | [Server酱](https://sct.ftqq.com/) 后台复制 SendKey；`SCT...` 走 Turbo 接口，`sctp<uid>t...` 自动走 Server酱³ 接口 |
| Telegram | `telegram_bot_token`、`telegram_chat_id`，可选 `telegram_api_base` | 向 [@BotFather](https://t.me/BotFather) 创建机器人获取 Token；向 @userinfobot 发消息查询 Chat ID；国内服务器可把 `telegram_api_base` 改为反向代理地址 |

示例：`/wd_test wecom`、`/wd_test 钉钉`、`/wd_test bark`、`/wd_test serverchan`、`/wd_test telegram`。配置不完整时 `/wd_check` 与看板渠道面板会给出具体缺少的字段。

### 🔌 如何设置协议端 HTTP 服务（可选，推荐）

`http_status_url` 是第二种探活方式（HTTP `GET /get_status`），也是账号登录态复核（`check_login_info`）、群事件检测（`check_group_events`）与看板「自动检测」的基础。留空也能靠「平台适配器接口 + 消息心跳」监控；填了之后可以直接向协议端确认 QQ 是否在线，判定更准确。

**以 NapCat（OneBot v11）为例：**

1. 打开 NapCat WebUI（默认 `http://127.0.0.1:6099`），进入 **网络配置**。
2. 在 **HTTP 服务器** 下点 **新建**，按下表填写：

| 配置项 | 建议值 | 说明 |
| --- | --- | --- |
| 名称 | `watchdog-http` | 任意，仅作标识 |
| 启用 | 开 | 不启用则端口不监听 |
| Host | `127.0.0.1` | 协议端与 AstrBot 同机 / 同一网络命名空间时用 `127.0.0.1`；跨容器、跨机部署必须填 `0.0.0.0` 并用防火墙限制来源 |
| 端口 | `3000` | 看板「自动检测」默认扫描 `3000 / 3001 / 5700 / 6700`；用其他端口也可以手动填 |
| 消息格式 | `array`（或 `string`） | 不影响 `/get_status` 与 `get_login_info` |
| Token | 本机可**留空**；跨容器/远程**必须填写** | 看门狗会以 `Authorization: Bearer <http_token>` 携带。NapCat 未配置 Token 时会强制把 Host 限制为 `127.0.0.1`，跨容器无法访问；填写随机 Token 并同步到看板 `http_token` 即可 |

3. 保存（NapCat 一般热生效，无需重启），访问协议端地址（如 `http://127.0.0.1:3000/get_status`），应返回类似 `{"status":"ok","retcode":0,"data":{"online":true,"good":true}}` 的 JSON；返回 404 说明服务未开启或端口不对，返回 401 / 403 说明 Token 未填写或不匹配。
4. 回到 AstrBot 看板「设置 → 监控与探活」，在 `http_status_url` 旁点 **自动检测**——扫描 `127.0.0.1`、`host.docker.internal` 与常见容器服务名（`napcat` 等）的 `3000 / 3001 / 5700 / 6700` 端口，识别到 OneBot 风格 JSON 后自动填入首个可用地址（如 `http://127.0.0.1:3000/get_status`），并列出全部候选（主机 / 端口、在线 / 离线、延迟，点击可切换）；也可以直接手动填写该地址。协议端设置了 Token 时，在下方 `http_token` 填入同一个字符串，保存即生效。
5. 验证：`/wd_probe` 查看探活方式与原因，`/wd_check` 复核配置。

> **更严格复核登录态（可选）**：开启 `check_login_info` 后，基础探活成功还会调用同地址的 `get_login_info`，拿不到 `user_id` 即判异常，可识别「HTTP 接口在线但 QQ 已被挤下线」；该检查依赖 `http_status_url`。

> **容器 / Docker 部署**：AstrBot 在容器里时 `127.0.0.1` 指向容器自身，访问不到另一个容器或宿主机上的协议端。请按下方「容器 / Docker 部署教程」改用协议端容器名，并在协议端设置 Host `0.0.0.0` 与 Token。

> 其他 OneBot v11 协议端（Lagrange.OneBot、LLOneBot、go-cqhttp 等）同理：开启 HTTP 服务、记下端口，按 `http://<host>:<port>/get_status` 填写，需要鉴权时把 Token 填到 `http_token` 即可。

### 🐳 容器 / Docker 部署教程

适用：AstrBot 和协议端（如 NapCat）分别跑在不同容器里的部署（docker compose、宝塔 Docker、Portainer 等）。如果两者在同一个容器或共享 `network_mode`，直接填 `http://127.0.0.1:3000/get_status`，Token 可留空。

**原理**：容器里的 `127.0.0.1` 是容器自己的回环地址；要访问另一个容器，得走 Docker 网络并使用**容器名**（同一自定义网络中，Docker 内置 DNS 可直接解析容器名）。同时协议端 HTTP 服务必须监听 `0.0.0.0`（只监听 `127.0.0.1` 时其他容器连不进来），并设置 Token；看门狗在配置了 `http_token` 时会带上 `Authorization: Bearer <token>` 访问（**Token 鉴权需 v1.4.5 及以上**）。

下面以容器名 `astrbot`（AstrBot）与 `napcat`（NapCat）为例，替换成你自己的即可。

**第 1 步：确认两个容器在同一网络**

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Networks}}'
```

`Networks` 列有交集（例如都在 `bot-net`）即可。没有交集时二选一：

- 在 compose 里把两个服务声明到同一个 `networks`（推荐，重建后仍生效）；
- 临时接入：`docker network connect <网络名> <容器名>`，对两个容器各执行一次（容器重建后需重新执行）。

**第 2 步：让 NapCat 的 HTTP 服务监听 `0.0.0.0` 并设置 Token**

打开 NapCat WebUI（默认 `http://<服务器IP>:6099`）→ **网络配置** → **HTTP 服务器** → 新建（或编辑已有的 `watchdog-http`）：

| 配置项 | 填写 | 说明 |
| --- | --- | --- |
| 名称 | `watchdog-http` | 任意，仅作标识 |
| 启用 | 开 | 否则不监听 |
| Host | `0.0.0.0` | **必须是 `0.0.0.0`**；`127.0.0.1` 只允许容器自己访问 |
| 端口 | `3000` | 这里指容器内端口，与是否映射到宿主机无关 |
| 消息格式 | `array`（或 `string`） | 不影响 `/get_status` |
| Token | **随机字符串，必填** | 例如 `openssl rand -hex 16` 生成 32 位；NapCat 在 Token 为空时会强制把 Host 改回 `127.0.0.1` |

保存即可（一般热生效，无需重启 NapCat 容器）。**安全提示**：不要把 3000 端口映射到公网，不要给这个 HTTP 服务留空 Token；只有跨机部署才需要映射端口，且用防火墙限制来源 IP。

**第 3 步：在 AstrBot 看板填地址与 Token**

AstrBot WebUI → 插件管理 → 看门狗 → **状态看板** → **设置** → **监控与探活**：

- `http_status_url`：`http://napcat:3000/get_status`（`napcat` 换成协议端容器名；用**容器内端口**，不是宿主机映射端口）
- `http_token`：第 2 步设置的同一个 Token（不用带 `Bearer ` 前缀）
- 点保存，立即生效（插件会按新配置重建探活器，无需重启容器）

> 容器里可直接点「自动检测」：除 `127.0.0.1` 外还会探测 `host.docker.internal` 与常见服务名 `napcat`，命中会填入 `http://napcat:3000/get_status` 之类的地址；若容器名不同或被自定义网络隔离，仍可手动填写。

**第 4 步：验证**

在 AstrBot 容器内用插件已保存的配置请求一次（不会把 Token 显示到终端）：

```bash
docker exec -i <AstrBot容器名> python - <<'PY'
import json, urllib.request
p = "/AstrBot/data/config/astrbot_plugin_qq_watchdog_config.json"
cfg = json.load(open(p, encoding="utf-8-sig"))
tok = (cfg.get("http_token") or "").strip()
req = urllib.request.Request(cfg["http_status_url"], headers={"Authorization": f"Bearer {tok}"} if tok else {})
with urllib.request.urlopen(req, timeout=5) as r:
    print(r.status, r.read().decode()[:300])
PY
```

看到 `200 {"status":"ok","retcode":0,"data":{"online":true,"good":true},...}` 即通。还可打开 `check_login_info`，用 `get_login_info` 进一步复核登录态；随后执行 `/wd_probe`、`/wd_check` 复核配置，看板顶部目标应显示在线。

> 容器内数据目录若不是 `/AstrBot/data`，把脚本里的路径换成实际挂载路径。配置文件为 UTF-8（可能带 BOM），用 `utf-8-sig` 读取最稳妥。

**常见问题**

| 现象 | 原因与处理 |
| --- | --- |
| `Connection refused` / 连接被拒 | 协议端 Host 仍是 `127.0.0.1`（改成 `0.0.0.0`）；或两个容器不在同一网络；或容器名 / 端口写错（用第 1 步输出核对） |
| `403` / `401` | Token 不一致或未填 `http_token`；确认 NapCat 与看板里是同一个 Token，且 `http_token` 非空 |
| `404` | 路径或端口不对，应为 `http://<容器名>:<端口>/get_status` |
| 看板「自动检测」没有结果 | 已探测 `127.0.0.1` / `host.docker.internal` / 常见服务名 `napcat`；容器名不在其中或网络隔离时，手动填写 `http://<容器名>:3000/get_status` |
| 改了 NapCat 配置没生效 | 确认已点保存；仍不行再 `docker restart <协议端容器名>`（QQ 会短暂断线重连） |

**不同部署形态速查**

| 部署形态 | `http_status_url` | 协议端 Host / Token |
| --- | --- | --- |
| 同一容器，或 `network_mode: service:<协议端>` | `http://127.0.0.1:3000/get_status` | `127.0.0.1` 或 `0.0.0.0` / 可留空（建议设置） |
| 两个容器在同一 Docker 网络（推荐） | `http://<协议端容器名或服务名>:3000/get_status` | `0.0.0.0` / **必填** |
| 协议端在宿主机，AstrBot 在容器 | `http://host.docker.internal:3000/get_status`（Linux 需为容器加 `extra_hosts: ["host.docker.internal:host-gateway"]`，或填 docker0 网关如 `172.17.0.1`） | `0.0.0.0` / **必填** |
| 协议端在另一台机器 | `http://<服务器IP或域名>:3000/get_status` | `0.0.0.0` / **必填**，并限防火墙来源 |

### 💰 模型余额查询

AstrBot 本身不提供余额查询；插件读取 `context.get_all_providers()` 中已加载的对话模型提供商（预设名 `provider`、`api_base`、`key`），由插件后端直接向厂商余额接口查询。密钥只用于本次请求，不会出现在看板、命令回复、日志与导出数据中。

**内置适配器**（按预设名 / 类型 / API 域名自动识别）：

| 厂商 | 余额接口 | 展示字段 |
| --- | --- | --- |
| DeepSeek | `GET /user/balance`（`api_base` 根域名） | 总余额、充值余额、赠金 |
| 小米 MiMo | `GET /v1/platform/balance` | 总可用、现金、赠金、冻结、可用授信 |
| Moonshot | `GET /v1/users/me/balance` | 可用余额、现金、代金券 |
| SiliconFlow | `GET /v1/user/info` | 总余额、充值余额 |
| OpenRouter | `GET /api/v1/credits` | 总额 − 已用（USD） |

**其他厂商**：在 `balance_custom` 中每项填一条 `名称=URL[|金额路径[|币种[|Token]]]`：

- 金额路径是 JSON 点路径，支持 `a.b[0].c`；留空时自动识别 `total_available` / `balance` / `totalBalance` 等常见字段；
- 币种默认 `CNY`（支持 `USD` / `EUR` 等，决定金额符号）；
- Token 可省略：按名称（等于 provider id / 预设名 / 模型名）或 URL 域名自动匹配 AstrBot 已配置提供商的密钥，也可在末尾直接写 Token；
- 名称命中已配置提供商时，自定义接口会覆盖内置适配器；
- 示例：`MyVendor=https://api.example.com/balance|data.balance|CNY`、`MyVendor=https://api.example.com/balance|data.balance|USD|sk-xxx`

**查看与告警**：看板「模型余额」面板展示各提供商余额与明细，点「刷新余额」立即查询；聊天发 `/wd_balance`（`/看门狗余额`）；`/wd_check` 会校验 `balance_custom` 格式。`balance_alert_threshold` 大于 0 时，任一账户余额不高于阈值即经现有告警渠道提醒（受静默时段、维护窗口与 `alert_cooldown` 约束）。每次刷新会在日志记录一行汇总（只含金额与错误）。

> 余额是厂商账户 / API Key 的**金额**，不是 token 数量；各厂商返回币种可能不同。查询失败（401/403、超时等）会在卡片与命令中显示原因，不影响 QQ 监控。容器 / 远程部署时由 AstrBot 容器发起请求，需保证容器可访问对应厂商域名。

### 📊 Token 用量与定时推送

数据直接读取 AstrBot 的请求级用量账本（`chat_usage` 视图：新账本 `chat_request_stats` + 历史 `provider_stats`），不额外调用模型、不需要配置密钥。统计口径与 AstrBot 自带统计页一致：

- 总 tokens = 未缓存输入 + 缓存输入 + 输出，同时展示缓存命中率与调用成功次数；
- **今日**：本地今天 00:00 至今；**昨日**：昨天全天；**近 7 天**：今天之前 7 个完整自然日（不含今天）；
- 看板按模型（`provider/model`）、会话来源（umo）、插件分组展示明细，会话与插件各取 Top 5；聊天命令与定时推送只保留**按模型 Top 3**，保持消息精简。

**看板**：状态看板新增「Token 用量」面板——今日 / 昨日 / 近 7 天三张汇总卡 + 按模型 / 会话 / 插件明细，点「刷新用量」立即重算；结果缓存 60 秒，看板轮询会自动更新。

**聊天命令**：`/wd_usage`（中文 `/词元用量`）默认看近 7 天，可带范围参数：

| 命令 | 说明 |
| --- | --- |
| `/wd_usage today` · `/词元用量 today` | 今日用量明细 |
| `/wd_usage yesterday` · `/词元用量 yesterday` | 昨日用量明细 |
| `/wd_usage 7d`（默认）· `/词元用量 7d` | 前 7 个完整自然日的用量明细 |

**定时推送**（默认关闭，走现有告警渠道——平台会话 / 邮件 / Webhook / 企业微信 / 钉钉 / Bark / Server酱 / Telegram，由渠道配置决定）：

- `usage_daily_enable` + `usage_daily_time`（默认 `09:00`）：每天到点后发一次「用量日报」，包含昨日汇总、近 7 天汇总与日均、按模型 Top 3；
- `usage_weekly_enable` + `usage_weekly_weekday`（默认 `mon`）+ `usage_weekly_time`（默认 `09:00`）：每周指定星期到点后发一次「用量周报」，内容结构相同；
- 与每日摘要 / 周报一样，到点后的首轮探活周期发送一次并按日期去重；推送与命令只包含 token 数量与分组名称，不包含密钥，也不估算费用；
- `/wd_check` 会校验两个推送时间格式；`/wd_export` 的配置摘要包含这些开关与时间。

> 会话来源直接显示 AstrBot 的 umo（过长截断）。仅 AstrBot v4.30+ 提供该账本与 `chat_usage` 视图；旧版本会在面板与命令中提示未提供数据库接口，不影响 QQ 监控与其余功能。

## 📝 指令

默认仅管理员可用（`admins_only=true`），英文与中文命令等价：

| 指令 | 说明 |
| --- | --- |
| `/wd_status` · `/看门狗状态` | 查看目标状态、连续失败/成功、最近探活、今日掉线与未送达、渠道健康 |
| `/wd_sys` · `/看门狗系统` | 查看服务器状态：主机 CPU / 内存 / 磁盘、主进程 CPU / 内存 / 线程、网络速率、插件数据目录占用 |
| `/wd_balance` · `/看门狗余额` | 查询 AstrBot 已配置模型提供商的账户余额（立即刷新） |
| `/wd_usage [范围]` · `/词元用量 [范围]` | 查看 Token 用量明细（`today` / `yesterday` / `7d`，默认 `7d`） |
| `/wd_probe [目标]` · `/看门狗探测` | 对目标跑一次真实探活并输出结果（纯诊断，不改状态不告警） |
| `/wd_list` · `/看门狗列表` | 列出已加载的平台实例并标出当前监控项 |
| `/wd_bind <渠道>` · `/看门狗绑定` | 绑定当前会话为平台渠道目标（`qq_official` / `webchat`） |
| `/wd_test [渠道]` · `/看门狗测试` | 向指定或全部启用渠道发测试告警 |
| `/wd_mute <分钟>` · `/看门狗静默` | 临时静默 N 分钟（0 取消） |
| `/wd_ack [目标\|all]` · `/看门狗确认` | 确认离线告警，停止持续提醒与升级 |
| `/wd_resend` · `/看门狗补发` | 立即补发未送达告警 |
| `/wd_history [条数]` · `/看门狗历史` | 最近掉线/恢复事件（默认 10，最多 20） |
| `/wd_stats` · `/看门狗统计` | 今日/近 7 天掉线次数、离线时长、平均恢复耗时 |
| `/wd_report [天数]` · `/看门狗报告` | 可用率、MTTR、MTBF、最差一天（默认 7 天，最多 90） |
| `/wd_check` · `/看门狗检查` | 配置自检（目标解析、渠道必填、模板占位符、时间格式、QQ 官方会话缓存） |
| `/wd_diag` · `/看门狗诊断` | 输出脱敏诊断包 |
| `/wd_export` · `/看门狗导出` | 导出脱敏状态/统计/事件到 `exports/` |
| `/wd_code <值>` · `/看门狗指纹` | 以 MD5 比对已存授权码指纹（只显示摘要前 8 位，不回显原值） |
| `/wd_on` / `/wd_off` · `/看门狗开启` / `/看门狗关闭` | 启用 / 停用后台监控 |
| `/wd_help` · `/看门狗帮助` | 命令帮助 |

## 💾 数据与安全

- 数据目录：`data/plugin_data/astrbot_plugin_qq_watchdog/`（`state.json` 存状态快照、最近事件、未送达队列、按天统计与最近渠道测试结果 `channel_tests`；`trend_history.json` 存运行趋势采样；`exports/` 存导出备份）。会话绑定优先存官方 KV（`watchdog.bindings`）。
- 告警模板支持占位符（设置页各模板提示中同样写明含义）：`{event}`=事件类型（掉线/恢复/持续离线/升级/抖动/测试）、`{target}`=被监控端名称、`{time}`=告警时间、`{reason}`=最后错误原因、`{failures}`=连续失败次数、`{action}`=建议操作、`{duration}`=本轮离线时长、`{cause}`=断网归因（适配器异常/本机断网/未判定）、`{flap_count}`=窗口内抖动次数、`{flap_window}`=抖动统计窗口时长、`{level}`=升级级别；汇总模板：`{time}`=汇总时间、`{lines}`=各目标明细行、`{n}`=目标数、`{event}`=事件代码（offline / recover）；Webhook JSON 模板：`$title`=告警标题、`$text`=告警正文、`$content`=标题+正文文本、`$timestamp`=Unix 秒时间戳（整数）。
- **授权码安全**：邮箱授权码、Webhook 签名密钥、`http_token`、各渠道 Token / Key 在 WebUI 掩码显示，但会由框架明文写入 `data/config/astrbot_plugin_qq_watchdog_config.json`，提交仓库或截图前请检查；插件自身只保存 MD5 指纹。状态看板「导出设置」不会包含任何密钥字段（`email_password`、`webhook_secret`、`http_token`、`dingtalk_secret`、`bark_key`、`serverchan_sendkey`、`telegram_bot_token`），导入时这些字段留空则保持原值。
- 建议不要关闭 `admins_only`；渠道优先级推荐「平台会话（官方机器人）优先、邮件兜底」，不要只配单一渠道；告警收件人先填自己邮箱测试。

## 补发队列和报表

- 看板里的「补发队列」显示目标、渠道限制、失败类别和预计重试时间。点「立即补发」只重试该条。`/wd_resend` 重试整个队列。人工操作可在维护期间执行，仍遵守渠道限制和熔断。队列最多保存 100 条，超过 24 小时过期。
- 从旧版本升级时，缺少原渠道记录的旧升级告警会暂停补发，避免发错会话。其他历史条目会自动补上编号。
- 渠道统计从本版启用后累计，按渠道实际参与分发的次数计数。平均耗时含该次内部重试与退避。跳过的熔断渠道和独立渠道测试不计入。送达表示接口返回成功，无法确认收件人已读。
- 每日摘要、周报和两种 Token 报表独立去重。启用后至少巡检过一次的任务若错过推送，重启后会检查最近一个计划时刻。跨日时按原定日期计算，超出或恰好达到窗口不再补发。首次启用不会追溯昨日计划。已入队报表由补发队列接管。
- 右上角可切换中文或英文。自定义模板、目标名和外部服务原始消息保持原文。

## NapCat 资源监控

在「设置 → 监控与探活」填写 `NapCat`，或填写实际的独立进程名称。插件按进程名匹配，忽略大小写和 `.exe` 后缀。识别 Node 时还会检查启动参数是否包含 NapCat 标识。显示匹配的进程数量、合计 RSS 和 CPU。首轮只建立 CPU 基线，多核累计值可能超过 100%。需要 psutil，且进程对 AstrBot 可见。分开部署的容器通常无法互相看见进程，未匹配时不会将机器人判为掉线。

## 设置页与快捷入口

打开「设置」后先显示常用项。桌面从左侧切换分组，手机使用顶部下拉框。搜索会跨分组匹配设置名称、说明和字段名。未启用渠道的配置仍会隐藏。配置完成后点击「保存设置」。在「监控中心」和「服务与备份」中点对应的设置按钮也能直接进入相应分组。

| 分组 | 可调整项目 |
|---|---|
| 模型监控 | 监控和推送分别开关，检查周期 1–60 分钟，连续失败 2–20 次，耗时阈值 0–3600 秒，每日估算费用预警，按模型设置输入和输出单价 |
| 告警中心 | 设置目标离线、模型异常、资源异常、守护与容器异常、容器重启的等级。配置普通、重要、紧急的推送渠道，合并窗口 0–1440 分钟，保留数量 10–1000 条 |
| 宿主机守护 | 心跳超时 120–3600 秒，统计窗口 2–120 分钟，重启阈值 2–30 次，异常退出自动拉起，独立邮件开关及收件人 |
| 更新管理 | 自动检查开关、1–168 小时检查周期、新版本提醒开关。手动检查与安装入口仍在「服务与备份」 |

**使用说明**

- 监控中心的连续失败阈值、模型单价与设置页共用数据。费用仅计算已定价的模型，输入价也用于缓存输入。费用和耗时阈值默认 0，表示关闭。耗时提醒依据最近一条已结束请求，无法中断模型调用。检查周期按看门狗运行周期调度。
- 告警渠道从已启用的渠道中选择。留空沿用原渠道顺序，明确指定的升级渠道优先。告警等级适用于新记录。合并窗口为 0 时仅合并尚未恢复的告警。设为正值后，窗口内同类故障复发会重新打开原记录，保留备注及最近 10 次历史起止时间。调低保留数量不会立即删除数据，下次更新记录时优先保留进行中事件。
- 独立邮件依赖宿主机的 sendmail 服务，邮箱留空保持已配置地址，页面不回显地址。启用异常退出自动拉起前会再次确认。仅向可信管理账号开放助手。关闭自动检查后仍可手动检查，安装仍需确认。关闭新版提醒不影响安装结果通知。
- 模型与告警设置随插件运行状态保存，守护与更新设置由宿主机助手保存。页面中的常规设置导出文件不包含这两部分，完整迁移需同时保留插件数据及助手配置。助手未连接时仍可修改插件侧设置。

## 监控中心

### 模型健康

开启模型监控后，插件按设置的周期复用 AstrBot 的请求账本，按执行端本地日期查看今天和此前 7 个自然日中有请求的日期。只统计请求级记录，忽略旧版按轮次聚合的统计。中止的请求不参与成功率，平均耗时取有正数耗时的完成及失败请求。超时和限流仅在账本明确标记时分类，通用 error 计入原因未细分。输入输出单价按每百万 Token 的人民币金额填写，缓存输入按输入价计入。费用仅作估算，不填写时不估价。

同一供应商和模型最近连续失败达到阈值且最近一次失败在一小时内时，打开一条模型告警。默认阈值 3 次，可设置为 2–20 次。下一次成功请求关闭该告警。只在真实请求后更新结果，不产生额外模型调用。没有请求的模型不能据此判断为在线。

### 告警中心

目标离线及宿主机严重故障为紧急，资源持续偏高和模型连续失败为重要，容器重启为普通。目标离线仍沿用设置中的紧急告警静默例外，维护期继续抑制推送。重复提醒合并到同一故障。确认目标离线告警会同步看门狗已有确认状态，继续探活，实际恢复后才关闭。每条保留最近 10 条备注，每条最多 240 字。平均恢复时间根据已恢复记录计算。

看板默认保留 250 条，优先保留进行中的记录。CSV 导出全部保留记录，含处理备注。数据和价格配置随插件状态保存，请勿填写密钥。历史快照可能包含这些数据，请勿公开。

### 独立守护

沿用 wd-monitor 定时器和系统采集器。连续两轮检测到 AstrBot 停止、心跳过期、采集超时、备份异常或反复重启时记录状态。默认 10 分钟内观察到同一容器至少 3 次重启即视为反复重启。助手保留最近 32 次状态变化，插件恢复后同步至告警中心。独立邮件需另行配置收件人和可投递的 sendmail。没有配置时仅本机记录，主机断网或停机仍需异机监测。

默认不启动或重启任何容器。升级前的标记文件仅决定初始值。保存守护设置后，以「设置 → 宿主机守护」开关为准。仅对连续确认已停止、退出码为 1、2、134 或 139 的 AstrBot 尝试启动，每小时最多一次。检测到反复重启或助手安装进行中时跳过。仅心跳超时不会强制重启。计划维护前关闭该选项。

## 服务与备份

从看板顶部打开「服务与备份」，当前模式由插件自动检测。

- **普通模式**。无需安装附加程序。在插件数据目录的 `snapshots` 中默认保留 7 份看门狗快照，包括运行文件、导出的非密钥设置、统计和趋势。可手动创建、设置每天的备份时间、校验及恢复设置。选择关闭后保存可关闭自动快照。备份文件仍可能含会话信息和个性化配置，请勿公开。恢复只应用设置，现有密钥保持不变，恢复前另存快照。若需要回退程序版本，请停用插件后由管理员提取快照内的 `plugin/` 目录，先另存现有文件。
- **增强模式**。从 [GitHub Releases](https://github.com/listensu/astrbot_plugin_watchdog/releases/latest) 下载独立助手包 `watchdog-host-v1.7.0.zip`，解压后按随附 README 的步骤安装。需要升级现有助手时同时下载同名 `.zip.sig` 签名文件。只支持具备 Python 3.11+、Docker、systemd 和 cgroup v2 的 Linux 宿主机。两个容器应有持久化数据卷，先确认 AstrBot 和 NapCat 的容器名。在解压后的 watchdog-host 目录用实际容器名替换下面的示例名称。

```sh
python3 -B test_host.py
sudo python3 -B install.py install --astrbot astrbot --napcat napcat
```

完成下节的挂载后，刷新看板。只有服务器管理员可以操作宿主机助手安装包。使用 WebUI 管理账号发起备份、校验、调整时间和控制采集。卸载需先在宿主机执行 `sudo python3 -B /usr/local/lib/wd-ops/install.py allow-remove`，10 分钟内再从面板确认。插件端无法指定命令、上传程序或下载服务器归档。

主插件与助手通过本地套接字通信。即使目录按只读方式挂载，能访问套接字的同权限应用也能发起限定的服务操作，请仅挂载进可信的 AstrBot 实例。默认需要 UID 0 访问套接字。主插件离线时助手可独立巡检并记录事件，通过宿主机 sendmail 发信需另配收件人和邮件服务。仅凭主机内的服务无法在整机失联时发出通知。

### 备份计划

在「服务与备份」的「服务器备份」或「看门狗快照」中展开「设置备份次数与保留份数」。按执行端本地时间填写，插件用 AstrBot 容器时区，助手用宿主机时区。每天可安排 1–12 个不同的时间，插件快照还可以选择关闭。每周环境备份至少选一天，默认周一，在选中日期的首次定时备份时执行一次。错过多个时间点时只补最近一次，插件只补当天的快照。任务运行时间长时，请适当错开。

每日数据、每周环境、手动数据、手动完整和插件快照默认分别保留 7、4、3、3、7 份，每类可独立设为 1–90 份。按份数保留，例如每天 2 次、保留 14 份约覆盖 7 天。保存不会删除已有备份，下一次同类新备份通过校验后才清理该类多余的旧份。调高份数前请确认磁盘能存下旧备份和下一份新备份。

### 如何更新助手脚本

Release 附件中的 `watchdog-host-vX.Y.Z.zip` 与 `watchdog-host-vX.Y.Z.zip.sig` 必须使用完全相同的版本号；不要重打包 ZIP。助手首次安装只需解压 ZIP 并执行上面的安装步骤。

从助手 v1.6.2 开始，需要宿主机具备 OpenSSL 3 和访问 GitHub 的网络。助手沿用现有巡检定时器，默认每 12 小时读取一次 [GitHub 最新正式版](https://github.com/listensu/astrbot_plugin_watchdog/releases/latest) 的版本和附件信息，检查失败或附件不齐时 30 分钟后重试。检查时不下载程序，检测到更新也不会自动安装。

1. 在「服务与备份」中查看「助手在线更新」。也可以点「检查更新」，稍后刷新。没有更高版本或缺少助手包及对应签名时，安装按钮保持禁用。
2. 阅读更新日志，点击「一键安装」并确认版本。助手再次核对版本和文件大小，从固定仓库下载助手 ZIP 与同名的 `.zip.sig` 附件。先用内置公钥验证 Ed25519 签名，再检查清单、版本及 17 个组件的 SHA-256。签名不匹配或版本已改变时停止安装。
3. 助手备份旧文件和设置，再替换脚本和服务文件，重启后通过本机接口核对版本。启动检查失败时尝试回滚。可在「最近安装」查看结果。看门狗通过已有推送渠道提醒新版和安装结果，遵守维护和静默设置。
4. 主插件仍通过 AstrBot 单独更新。安装助手不会修改已有备份计划。

**一条命令获取新版**。在宿主机任意目录执行 `sudo wd-host fetch` 即可检查 GitHub 正式版、下载配套 ZIP 及签名、验签并暂存。刷新看板后确认安装。已有相同或更高版本时不重复暂存。

**离线更新**。把一份比当前版本更新的 `watchdog-host-vX.Y.Z.zip` 和同名 `.zip.sig` 文件上传至宿主机 `/root`，无需解压。在宿主机任意目录执行 `sudo wd-host stage`。签名和清单校验通过后，刷新看板安装暂存版本。若短命令不可用，按看板显示的完整路径执行。旧版助手仍可在核验来源并解压后进入新版 watchdog-host 目录执行 `sudo python3 -B install.py stage`。

**卸载授权**。在宿主机任意目录执行 `sudo wd-host allow-remove`，刷新看板后在 10 分钟内确认卸载。仅执行命令不会卸载。

## 容器与服务器健康

只需要 CPU、内存、磁盘告警或健康日报时，可以直接使用插件已有的系统采样。AstrBot 运行在容器内时，默认采样范围取决于容器能看到的系统资源。

### 配置告警和日报

1. 在看板「设置」中分别填写 CPU、内存和磁盘的告警阈值。例如填入 `90`、`85`、`85` 表示使用率分别达到 90%、85%、85% 时开始计数。填 `0` 可单独关闭该项。
2. 连续 3 个新样本达到阈值时提醒一次。以 CPU 阈值 90% 为例，连续 3 个样本降到 85% 或以下时通知恢复。告警遵守维护窗口与静默时段。
3. 同时开启 `daily_summary_enable` 和 `health_daily_enable`，设置 `daily_summary_time`。插件会把昨日采样时段、样本数、资源峰值和观测到的容器重启次数附在每日摘要末尾。首日可能只有部分时段的数据。

### 接入 AstrBot 和 NapCat 容器

**此功能可选。** 安装上述助手会自动提供采集器，也兼容已有的只读指标文件。宿主机采集器负责将指标写入 `/run/watchdog-metrics/health.json`，建议每 30 秒更新一次。请将整个指标目录以只读方式挂载到 AstrBot 容器，不需要向插件开放 Docker 套接字。

在现有 AstrBot 服务的 `volumes` 列表里追加下面这一行，保留原有数据卷。

```yaml
- /run/watchdog-metrics:/run/watchdog-metrics:ro
```

<details>
<summary>查看 health.json 格式和单位</summary>

下面是示例数据。采集器应使用实时值替换示例中的时间和指标，先写临时文件，再原子替换，避免插件读取到写入一半的数据。

```json
{
  "ts": 1800000000,
  "cpu": 12.5,
  "memory": 52.3,
  "disk": 41.6,
  "containers": {
    "AstrBot": {"running": true, "cpu": 3.2, "memory": 398458880, "started": 1799996400, "restarts": 0, "oom": false},
    "NapCat": {"running": true, "cpu": 1.6, "memory": 566231040, "started": 1799992800, "restarts": 1, "oom": false}
  }
}
```

- `ts` 为本次采样的 Unix 时间戳，`started` 为容器最近一次启动的 Unix 时间戳，单位均为秒。
- 顶层 `cpu`、`memory`、`disk` 为宿主机使用率，范围 0 到 100。容器 `cpu` 按单核 100% 计算，首次采样可以为 `null`。容器 `memory` 使用字节数。
- 两个容器的键名须为 `AstrBot` 和 `NapCat`。用 `running` 表示是否运行，`restarts` 填入自动重启累计次数，`oom` 表示是否因内存不足而退出。

</details>

确认挂载生效后开启 `container_monitor_enable`，在看板或 `/wd_sys` 中核对两个容器的状态。超过 120 秒没有新数据时，插件会提示采集异常。手动重启也会改变启动时间。AstrBot 自身停止期间不能即时推送，恢复后可对比上次记录。

## ⚠️ 兼容与升级

- 官方 v1.5.1 与 v1.5.0 可直接升级到 v1.7.0。先备份插件数据；在 AstrBot WebUI 上传 Release 的插件 ZIP 并重载即可，不需要中间版本。状态文件和既有配置会保留。宿主机助手是可选的独立组件，主插件升级不会安装、替换或卸载助手。
- v1.4.7 可以直接升级；升级后请检查「补发队列」，缺少渠道记录的旧升级告警会暂停补发。
- v1.0 之前使用嵌套 `channels` 配置。先记录渠道参数，升级后在扁平配置表单重新填写；自 v1.2.0 起持久化数据位于插件数据目录。
- 如已启用余额告警，v1.5.0 起默认每个供应商 6 小时内提醒一次，重启后继续计时。要沿用原提醒间隔，可将 `balance_alert_cooldown` 设为原秒数（至少 60 秒)；`balance_recovery_enable` 默认关闭。
- v1.5.0 新增的 `report_catchup_hours` 默认 24 小时；`napcat_process` 默认留空。
- 助手 v1.6.2 及以上可在线检查和更新 v1.7.0；更早版本按 Release 中的 ZIP 和签名说明手动升级。助手仅支持 Python 3.11+、Docker、systemd 和 cgroup v2 的 Linux 宿主机。主插件需要 AstrBot 4.30.0+（已在 4.30.5 验证）。
- 多机器人环境中 `watch_target` 可填写实例 ID 或适配器名，插件优先精确匹配实例 ID。多平台探活按适配器专用接口检测，其它适配器回退至 `get_status` 或心跳。
- 余额阈值、备份保留量、重启阈值等新设置有默认值；升级不会自动启用独立助手的异常退出自动拉起。

## ❓ 常见问题

- **在线却一直报掉线？** `watch_target` 可能填了类型名但实际应填实例 ID；用 `/wd_probe` 查看解析结果后改成正确实例 ID。
- **邮件报 `SMTPSenderRefused: 502`？** 检查发件人/账号是否为完整邮箱地址、授权码是否正确（不是登录密码），以及 SSL/端口是否匹配（465 开 SSL，587 走 STARTTLS）。
- **告警没收到？** 检查是否处于冷却期、静默时段或被 `/wd_mute`，以及渠道配置是否完整（`/wd_check` 和 `/wd_test` 可定位）；可在看板「补发队列」查看原因并单条重试，或使用 `/wd_resend` 重试整个队列。
- **修改配置后不生效？** 在 WebUI 配置表单保存后重载插件；若用状态看板「设置」页保存，插件会自动重建渠道、目标与探活器，立即生效。WebUI 配置文案已支持中英文切换。
- **保存设置提示「包含不支持的选项」？** 旧版页面或旧配置可能把 `platform_channel` 的值（`qq_official` / `webchat`）误存进渠道优先级；请强制刷新页面（Ctrl+F5）后重新勾选保存，插件会自动忽略不支持的选项。

## 🧪 开发与自测

```
cd astrbot_plugin_qq_watchdog
python -m pytest tests/ -q
python scripts/check_view.py        # Chrome 与 Node，本地模拟桥接
python -m ruff check --isolated --no-cache .
python -m ruff format --isolated --no-cache --check .
```

CI 见 `.github/workflows/ci.yml`：ruff、全模块 mypy、看板脚本 `node --check`、白名单打包校验、AstrBot 环境 pytest + 覆盖率门槛（70%）；推送 `v*` tag 时 `release.yml` 自动打包并创建 Release。插件结构：`main.py`（指令/生命周期）、`utils.py` 与 `config_mixin.py`/`watch_mixin.py`/`alert_mixin.py`/`web_mixin.py`（配置/巡检/告警/看板）、`probe.py`（探活）、`platform_health.py`（多平台适配器专用探活）、`state_machine.py`、`dispatcher.py`、`store.py`、`group_watch.py`、`i18n.py`、`notifiers/`、`sysinfo.py`（服务器状态采集）、`balance.py`/`balance_mixin.py`（模型余额）、`usage.py`/`usage_mixin.py`（Token 用量）、`views/status/index.html` + `app.css` + `app.js`（看板拆分，英文界面文案齐全）、`scripts/build_zip.py`、`tests/`。

## 📜 更新日志

### v1.7.0 · 监控中心、宿主机守护与更新管理

- 新增监控中心：按日查看模型请求成功率、耗时、失败分类和估算费用；告警支持分级、合并、确认、备注、恢复耗时、组合筛选和筛选后 CSV 导出。
- 设置页改为常用项和分组导航，支持跨组搜索；保留快捷设置并同步数据。新增模型监控、告警中心、宿主机守护和更新管理设置。
- 新增可选宿主机助手，提供服务器与插件数据备份、独立采集、容器重启监测、健康日报、备份计划和签名验证更新。守护明细展示心跳、容器、磁盘和任务状态。
- 备份恢复新增安全预检：检查备份校验值和归档路径，记录恢复范围，不会自动覆盖线上数据。
- 助手更新显示校验、备份、安装、重启和健康确认进度，支持在线一键暂存/确认安装与签名离线更新。版本号保持 v1.7.0。
- 延续 v1.6 系列开发期间的趋势区间、容器守护与服务备份功能；升级指南见[兼容与升级](#兼容与升级)。

### [v1.5.1 · 容器监控、服务器健康日报与余额恢复通知](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.5.1)

- 余额提醒采用独立的 6 小时冷却，并在重启后保留记录。可开启恢复通知，只有各账户均成功返回且高于阈值才提醒。
- 看板和 `/wd_sys` 可展示 AstrBot 与 NapCat 容器的 CPU、内存和运行时长。监控容器停止、自动重启、启动时间变化和采集超时。
- 可分别设置 CPU、内存和磁盘告警阈值。启用健康日报后，原有每日摘要会附上昨日采样时段、资源峰值和观测到的容器重启次数。

### [v1.5.0 · 告警恢复、逐条补发与跨日报表](https://github.com/listensu/astrbot_plugin_watchdog/releases/tag/v1.5.0)

- 持续离线只记一次。恢复途中再次失败时，重新计算连续成功次数。明确离线时，旧消息不会触发误恢复。
- 补发时保留原渠道限制。看板可逐条重试，并显示渠道送达率、平均耗时和连续失败次数。
- 错过的报表按原计划日期补发。看板支持中英文切换和可选的 NapCat 进程采样。

[所有版本的更新记录](https://github.com/listensu/astrbot_plugin_watchdog/blob/master/CHANGELOG.md) · [安装包及校验值](https://github.com/listensu/astrbot_plugin_watchdog/releases)

## 📮 问题反馈

有问题请发 [Issues](https://github.com/listensu/astrbot_plugin_watchdog/issues) 或者加群：

- QQ 群：[点击链接加入群聊【推送测试群】](https://qm.qq.com/q/lI9hEhZWfe)

## 📄 许可证

本项目基于 **AGPL-3.0** 开源（见 `LICENSE`）。如果它帮你少熬了一次夜，欢迎点个 Star。
