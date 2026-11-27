---
title: App 竞价测试
---

<script setup>
import MobileAuctionTester from '../../.vitepress/theme/components/MobileAuctionTester.vue'
</script>

# App 竞价测试

填写 Account ID 和 Placement ID 后选择格式。Banner 和 Native 使用 App Bundle，Pop、Push 和 In-page Push 使用网页 HTTPS 地址。页面可生成并复制 cURL，也可直接向 PBS 发送 OpenRTB 竞价请求。网页格式的 GAM、弹窗、通知和页内展示请用[对应调试器](./prebid-mobile-sdk#pbm-web-formats)验证。

::: info
页面测试验证 PBS HTTP 响应和出价数。GAM 下发、SDK 渲染、曝光及点击仍需在 App 中验证。浏览器跨域受限时，可复制命令在终端运行。
:::

<ClientOnly>
  <MobileAuctionTester />
</ClientOnly>

[移动端 App 接入指南](./prebid-mobile-sdk)
