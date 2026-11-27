---
title: 移动端 App 常见问答
---

# 移动端 App 常见问答 {#pbm-faq}

[移动端 App 接入指南](./prebid-mobile-sdk)

## 为什么 App 没有广告？ {#pbm-reference-app-verification}

| 观察结果 | 核对项 |
| --- | --- |
| PBS 返回空 `seatbid` 或 0 bid | 核对 Account、Placement 或 stored impression 配置、`app.bundle`、格式及尺寸。同时检查 `ext.errors`，其中的上游 HTTP 500 需按服务错误排查，即使调试记录显示 `status: 0` |
| GAM + Prebid 仅有 `hb_cache_id_local` | 用 PBS 响应中的实际 bid 和 GAM line item 使用的 targeting 判断竞价是否成功 |
| GAM 返回 no-fill | 核对广告单元路径、Web/App 库存定向、尺寸、line item 状态及结束时间、素材关联。GAM + Prebid 还要核对传入的 targeting |
| 已有 bid 或 GAM 素材，但画面空白 | 确认素材适用于当前 App 容器，检查加载和渲染回调。Native 检查标题与主图是否渲染，另行验证曝光与点击 |

::: tip
保留同一次测试的 PBS request ID、bid 数、targeting、GAM 返回结果及展示截图。Web GPT 与原生 Google Mobile Ads SDK 分开验收。测试 App 中的币种、价格粒度及调试设置应按生产配置核对，分享日志前移除设备标识、IP 等敏感字段。
:::

## 为什么 App 中收不到竞价？ {#pbm-faq-no-bids}

| 检查项 | 说明 |
| --- | --- |
| SDK 是否初始化成功？ | `initializeSdk` 回调应返回 `SUCCEEDED`，否则检查服务地址和网络 |
| Account ID 是否正确？ | 需与 Revosurge 分配的 Account ID 一致 |
| Config ID 是否正确？ | 未知的 Config ID 不会返回竞价，请与 Revosurge 对接人确认 |
| 尺寸是否匹配？ | 广告尺寸需与 Config ID 配置的尺寸一致 |

1. SDK 未初始化，或在初始化完成前就请求了广告
2. Account ID 或 Config ID 填写错误
3. 超时设置过短（建议至少 2000ms）
4. iOS 未弹出 App Tracking Transparency 授权，无法传递 IDFA，可能导致填充率降低

## 怎样判断 Push 没有匹配到指定活动？ {#pbm-faq-push-campaign}

同一请求内先核对 Placement、`type=push`、Native 资产、环境和响应。空 `seatbid` 只能说明这次没有返回出价。要确认某个活动在哪个条件被筛掉，需要用 request ID 在竞价侧查询活动匹配与过滤记录。

---

如需技术支持，请联系 Revosurge 技术团队。
