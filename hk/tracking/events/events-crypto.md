---
title: Crypto 事件（v3）
sidebar_label: Crypto 事件
description: S2S v3 與 Partner Postback v2 共用的事件定義、欄位表和編碼範例。
---

<EventCatalog scope="crypto" lang="hk">

<template #title>

# Crypto 事件

</template>

Crypto 事件（`crypto` 預設）適用於加密貨幣交易所和錢包，涵蓋 KYC、交易和獎勵。

> [!IMPORTANT]
> Crypto 預設集由產品的市場類別啟用。請參閱[事件目錄與驗證](./catalog-validation)。

詳見[通用欄位與身份](/hk/tracking/events/common-fields)。以下表格列出事件專屬欄位和適用的通用欄位要求。

所有事件均使用**相同的 `identity.client_user_id`**。RevoSurge 通過此 ID 將用戶轉化關聯到帶來該用戶的廣告活動。

## 交互式瀏覽器

選擇事件，查看欄位和可直接傳送的請求。切換「僅必填」，然後複製 JSON 或 cURL。

</EventCatalog>
