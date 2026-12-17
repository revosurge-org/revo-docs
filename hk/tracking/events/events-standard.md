---
title: 標準事件 (v3)
sidebar_label: 標準事件
description: S2S v3 與 Partner Postback v2 共用的事件定義、欄位表和編碼範例。
---

<EventCatalog scope="standard" lang="hk">

<template #title>

# 標準事件

</template>

**對象：** 工程師、技術整合人員

標準事件（`general.core` 預設集）**為每個產品自動啟用** — 無需訂閱。它們涵蓋用戶生命週期、驗證與授權、應用生命週期及資金事件。遊戲特定事件請參閱 [iGaming 事件](/hk/tracking/events/events-igaming)。

加密貨幣交易所和錢包請參見 [Crypto 事件](/hk/tracking/events/events-crypto)。

詳見[通用欄位與身份](/hk/tracking/events/common-fields)。以下表格列出事件專屬欄位和適用的通用欄位要求。

## 互動式瀏覽器

選擇一個事件以查看其欄位及一個可直接傳送的信封。切換「僅必填」，然後複製為 JSON 或 cURL。

</EventCatalog>

### 註冊裝置採集規則 {#registration-device}

- 採集實際完成**本次註冊**的裝置。對於 `referral_register`，`identity.client_user_id` 識別新註冊用戶，`context.referral_client_user_id` 識別推薦人；裝置欄位屬於**新註冊用戶**，並非推薦人。
- 不得以另一次登入的裝置資訊取代；即使延遲傳送，亦應保留註冊時採集的值。
- 保留上報的原始型號識別碼，不得僅憑螢幕解析度推斷具體機型。
- 無法取得的欄位應略去，不傳送空字串或 `-`。裝置歸屬及不可用值省略由傳送端保證；後端不會確認實際採集裝置，亦不會統一清理佔位字串。
