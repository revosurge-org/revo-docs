---
title: Crypto 事件（v3）
sidebar_label: Crypto 事件
description: S2S v3 与 Partner Postback v2 共用的事件定义、字段表和编码示例。
---

<EventCatalog scope="crypto" lang="cn">

<template #title>

# Crypto 事件

</template>

Crypto 事件（`crypto` 预设）适用于加密货币交易所和钱包，涵盖 KYC、交易和奖励。

> [!IMPORTANT]
> Crypto 预设由产品的市场类别启用。参见[事件目录与校验](./catalog-validation)。

详见[通用字段与身份](/cn/tracking/events/common-fields)。以下表格列出事件专属字段和适用的通用字段要求。

所有事件均使用**相同的 `identity.client_user_id`**。RevoSurge 通过此 ID 将用户转化关联到带来该用户的广告活动。

## 交互式浏览器

选择事件，查看字段和可直接发送的请求。切换“仅必填”，然后复制 JSON 或 cURL。

</EventCatalog>
