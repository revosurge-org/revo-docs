---
title: App 競價測試
---

<script setup>
import MobileAuctionTester from '../../.vitepress/theme/components/MobileAuctionTester.vue'
</script>

# App 競價測試

填寫 Account ID 和 Placement ID 後選擇格式。Banner 和 Native 使用 App Bundle，Pop、Push 和 In-page Push 使用網頁 HTTPS 位址。你可以複製產生的 cURL，也可直接向 PBS 傳送 OpenRTB 競價請求。網頁格式的 GAM、彈出視窗、通知及頁內顯示請透過[對應偵錯工具](./prebid-mobile-sdk#pbm-web-formats)驗證。

::: info
頁面測試驗證 PBS HTTP 回應和出價數。GAM 下發、SDK 渲染、曝光及點擊仍需在 App 中驗證。瀏覽器跨來源受限時，可複製指令在終端機執行。
:::

<ClientOnly>
  <MobileAuctionTester />
</ClientOnly>

[移動端 App 接入指南](./prebid-mobile-sdk)
