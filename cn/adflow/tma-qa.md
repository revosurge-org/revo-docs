---
title: Telegram Mini App 常见问答
description: 排查 Telegram 启动失败、Banner 或 Native 广告位空白、域名过滤和报表缺少曝光记录的问题。
---

# Telegram Mini App 常见问答 {#tma-faq}

使用[机器人菜单示例](./adflow-tma-sdk#adflow-tma-bot)前先确认测试隔离。每轮竞价请一并记录请求 ID、广告位 ID 和测试时间。

## 打开 `data-debug` 会切换到测试模式吗？ {#isolation}

不会。即使填写 `data-debug="false"`，只要属性存在就会开启日志，关闭时请移除整个属性。Modern 的 `debug` 也只控制日志。隔离复测中，打开日志后请求仍携带 `test: 0`。使用测试账号、测试版位和测试身份前，请先与支持团队确认投放和计费已隔离。

## 为什么「请求 Banner」按钮不能点击？ {#launch}

[示例页](./adflow-tma-sdk#adflow-tma-example)识别到 Telegram 平台并收到非空的 `initData` 后才会启用按钮。请在手机上打开机器人对话，点击配置好的菜单按钮。直接打开 HTTPS 链接时，即使浏览器加载了 `Telegram.WebApp`，也可能没有启动小程序。

如果按钮仍然不可用，请核对 `/setmenubutton` 配置的地址、线上页面版本和 `telegram-web-app.js` 的加载结果。在 Telegram 完成初始化前，重定向和前端路由都要保留启动参数。部分启动方式不会提供 `initData`，请先按示例使用菜单按钮重试。

## 为什么在浏览器里也能看到 App 请求？ {#preview}

TMA SDK 在 Telegram 外也能构造 `app` 请求。在 Chrome 中看到 App 名称、收到出价或看到 Banner，只能说明浏览器完成了对应步骤。请在目标手机上从机器人启动小程序复测，记录平台名称。

## 为什么没有发出竞价请求？ {#request}

确认 `data-account-id` 和 `data-placement-id` 属于同一 AdFlow 账号，并且 SDK 加载时页面上已有对应的 iframe。查看 `window.__adflowTMA.slots`，检查 AdFlow、Telegram 和 Prebid.js 是否遇到脚本错误、网络问题或内容安全策略（CSP）限制。[安装检查](./install-check-qa)只查询已有流量，不会发起测试请求。如果已看到请求，但检查仍显示为零，请等数据处理完成，确认选择了相同的网站和广告位后重试。

[示例页](./adflow-tma-sdk#adflow-tma-example)加载 AdFlow 脚本失败时会在页面上提示。如果之后加载 Prebid.js 失败，页面可能仍显示平台名。请在 Console 查找 `Failed to load Prebid.js`，并在 Network 核对脚本请求。

## 为什么返回 HTTP 200，广告位还是空白？ {#empty}

经典版脚本遇到无出价、请求失败或超时时都可能隐藏 iframe。请先在 Network 中找到本轮 `/openrtb2/auction`，再结合 Prebid 事件判断。

| 观察结果 | 下一步 |
| --- | --- |
| HTTP 503 或 `bidderError` | 检查请求状态和响应错误。记录时间和请求 ID，交给支持团队排查。 |
| `bidTimeout` | 核对响应时间与超时配置，检查是否有迟到的响应。 |
| HTTP 200，没有对应出价 | 检查 `seatbid` 和 `ext.errors`，向支持团队确认是否有过滤记录。 |

仅凭空响应无法判断具体原因。如果有出价，检查素材地址、iframe 宽度和实际可见内容。详见[有请求，但没有广告展示](./no-ad-display)。

如果支持团队确认命中 `SUPPLY_RULE:domain`，请将页面最终打开的域名与广告位所属网站的登记域名进行比对，联系客户经理核查后再测。保留真实的请求来源和流量类型，改用 App 流量会改变测试条件。

## 为什么 Native 发出了 Banner 请求，或者 iframe 被隐藏？ {#native}

TMA SDK v1.0.0 只构造 Banner 请求。请[另建页面，用 Web Tag 对照测试两个广告位](./adflow-tma-sdk#adflow-tma-web)，检查请求中有没有 `imp[].native`。成功渲染 Native 后，Web Tag 会隐藏原 iframe，在旁边插入带 `[data-adflow-native]` 属性的卡片。先检查卡片和图片是否出现，并为文案留出空间，避免按图片高度裁切整张卡片。

## 为什么重试会带上旧广告位，或者有素材却看不见？ {#retry}

Modern v2.0.0 分别请求 A、B 时，第二轮可能同时包含 A 和 B。A 首次无出价，重试时可能出现两个 A，且容器仍为 `display: none`。即使容器高度为零，素材中的追踪像素也可能触发。

请等待所有容器就绪，[合并为一次请求](./adflow-tma-sdk#adflow-tma-prepare)，避免自动重试或反复挂载。需要单独复测时请重新打开页面。对照 `imp[]` 里的广告位 ID，检查容器的实际显示样式、高度和屏幕上的素材。

## 为什么广告已经显示，报表曝光仍为零？ {#report}

赢标通知、素材显示、曝光记录和点击是不同事件。每次实际展示时，检查每个预期的曝光追踪器是否各收到一次上报。等[报表数据处理完成](./report-data-issues)后，再核对广告位、时区和日期范围。仅凭点击或落地页访问无法确认曝光已记录。请勿通过点击正在投放的广告验证展示。

## 联系支持团队时需要提供什么？ {#support}

请提供页面域名和路径、机器人启动方式、手机系统、Telegram 版本、SDK 版本、广告格式和尺寸、广告位 ID、测试时间与时区、竞价请求 ID 和脱敏截图。如有请求中的 `imp[].id` 和曝光 ID，请一并提供。分享前请移除网址参数、Bot Token、`initData`、Cookie、IP 地址和用户标识。

还要检查请求体。即使网址已清理，经典 SDK 仍可能传入 `user.ext.telegram_user_id`。请遮盖该字段后再分享。
