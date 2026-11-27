---
title: App Auction Test
---

<script setup>
import MobileAuctionTester from '../../.vitepress/theme/components/MobileAuctionTester.vue'
</script>

# App Auction Test

Enter your Account ID and Placement ID, then choose a format. Banner and Native use an App Bundle. Pop, Push, and In-page Push use an HTTPS page URL. Copy the generated cURL command or send the OpenRTB auction request directly to PBS. Use the [format-specific debuggers](./prebid-mobile-sdk#pbm-web-formats) to verify GAM, pop behavior, notifications, and in-page rendering.

::: info
The page checks the PBS HTTP response and bid count. Verify GAM delivery, SDK rendering, impressions, and clicks inside the app. If the browser blocks the cross-origin request, run the generated command in a terminal.
:::

<ClientOnly>
  <MobileAuctionTester />
</ClientOnly>

[Mobile app integration guide](./prebid-mobile-sdk)
