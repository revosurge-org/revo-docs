---
title: 标准事件（v3）
sidebar_label: 标准事件
description: S2S v3 与 Partner Postback v2 共用的事件定义、字段表和编码示例。
---

<EventCatalog scope="standard" lang="cn">

<template #title>

# 标准事件

</template>

**受众：** 工程师、技术集成方

标准事件（`general.core` 预设）对**每个产品自动启用**——无需订阅。它们涵盖用户生命周期、验证与授权、应用生命周期及资金事件。游戏特定事件参见 [iGaming 事件](/cn/tracking/events/events-igaming)。

加密货币交易所和钱包请参见 [Crypto 事件](/cn/tracking/events/events-crypto)。

详见[通用字段与身份](/cn/tracking/events/common-fields)。以下表格列出事件专属字段和适用的通用字段要求。

## 交互式浏览器

选择一个事件以查看其字段和一个可直接发送的信封。切换“仅必填”，然后复制为 JSON 或 cURL。

</EventCatalog>

### 注册设备采集规则 {#registration-device}

- 采集实际完成**本次注册**的设备。对于 `referral_register`，`identity.client_user_id` 标识新注册用户，`context.referral_client_user_id` 标识推荐人；设备字段属于**新注册用户**，不是推荐人。
- 不得用另一次登录的设备信息替代；即使延迟发送，也应保留注册时采集的值。
- 保留上报的原始型号标识，不得仅凭屏幕分辨率推断具体机型。
- 无法获取的字段应省略，不发送空字符串或 `-`。设备归属和不可用值省略由上报端保证；后端不会确认实际采集设备，也不会统一清理占位字符串。
