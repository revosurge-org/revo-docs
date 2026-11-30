---
title: 移动端 App 常见问答
---

# 移动端 App 常见问答 {#pbm-faq}

[返回 AdFlow App 接入指南](./prebid-mobile-sdk)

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
