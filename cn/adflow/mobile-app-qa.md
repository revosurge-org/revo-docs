---
title: 移动端 App 常见问答
---

# 移动端 App 常见问答 {#pbm-faq}

## 为什么 App 没有广告？ {#pbm-reference-app-verification}

复现前记录平台、系统版本、测试构建号、接入方式、广告格式、尺寸、版位和时间。分享日志前移除设备标识、IP 和其他敏感字段。

| 接入方式 | 同一次加载要保留的证据 |
| --- | --- |
| 仅 GAM | GAM 广告单元、请求或响应 ID、加载回调、实际命中的订单项或素材及展示截图。若素材调用 AdFlow，再关联对应 AdFlow 请求。无填充时记录 GAM 错误和容器行为。 |
| 仅 Prebid Mobile | PBS request ID、响应中的实际 bid 或无出价结果、SDK 加载回调和实际渲染。Banner 核对 SDK 视图。Native 核对标题、主图、卡片绑定及曝光和点击视图注册。记录无出价或错误后的容器状态。 |
| GAM + Prebid | 关联同一次加载的 PBS request ID、实际 bid、fetchDemand 结果、传给 GAM 的 targeting、GAM 返回素材和实际展示。仅出现 `hb_cache_id_local` 不能证明 PBS 有出价。记录是否进入回退，以及最终有无广告。 |

广告可见后，再核对 AdFlow 曝光与测试素材点击的回调、时间和报表。GAM 素材没有调用 AdFlow 时，按该素材的来源记录计量。无填充、加载失败和超时场景也记录最终回调及是否渲染。

## 为什么 App 中收不到竞价？ {#pbm-faq-no-bids}

使用 PBS 的路线先看初始化回调和请求时间，再确认 PBS 地址、Account ID、Config ID、格式和尺寸都来自同一环境。检查 PBS 响应里的实际出价及错误详情。GAM + Prebid Native 还要确认 targeting 来自同一次 fetchDemand。测试 App 在无出价、SDK 报超时或 targeting 为空时结束 Native 加载。若收到非空 targeting，继续核对 GAM 需要的键与实际返回。

仅 GAM 路线检查广告单元路径、App 库存定向、尺寸、订单项、关联素材与 GAM 响应。

如需技术支持，请把对应路线的取证记录交给 RevoSurge 对接人。

## AdMob 接入常见问答 {#admob-faq}

### 为什么切到 Banner 后仍然调用 Native adapter？

检查 Ad Inspector 是否仍开启 Native 单源测试。此设置对测试设备的后续请求生效。停止该测试，选择 Banner adapter 或恢复共享模式，再重启 App。

### 为什么有出价却显示无填充或缺少 Response ID？

先用同一次请求核对 Prebid 响应里的 Native 素材、获胜出价和 SDK 本地缓存。内联素材存在时，检查当前 SDK 的选标是否依赖服务端缓存 ID。若 Custom Event 已加载但 React Native 桥接报缺少 Google Response ID，可为已成功加载的广告使用稳定的本地标识，统一用于渲染、事件和释放。

### 为什么 AdFlow 有点击而 AdMob 报表没有？

Google 的测试模式事件不会进入账号报表。单独核对 App 是否向 Google SDK 转发点击、测试落地页是否打开，以及 AdFlow 是否按 Click ID 入库。若只打开了浏览器的首次设置页，需在浏览器准备好后复测落地页。 [Google iOS 测试广告](https://developers.google.com/admob/ios/test-ads) · [Google Android 测试广告](https://developers.google.com/admob/android/test-ads)

### 为什么 Banner 点击已入库，手机却没有打开落地页？

点击上报与打开页面是两个步骤。可用同一 Click ID 核对 AdFlow 的点击记录，再查看 Prebid 的 URL handler 日志和浏览器是否进入前台。若日志显示 `Failed to handleUrl`，记录请求时间、Android 版本和 SDK 版本，排查点击链接重定向与浏览器启动。
