---
title: 标准事件（v3）
sidebar_label: 标准事件
description: S2S v3 与 Partner Postback v2 共用的事件定义、字段表和编码示例。
---

# 标准事件

**受众：** 工程师、技术集成方

标准事件（`general.core` 预设）对**每个产品自动启用**——无需订阅。它们涵盖用户生命周期、验证与授权、应用生命周期及资金事件。游戏特定事件参见 [iGaming 事件](/cn/tracking/events/events-igaming)。

加密货币交易所和钱包请参见 [Crypto 事件](/cn/tracking/events/events-crypto)。

详见[通用字段与身份](/cn/tracking/events/common-fields)。以下表格列出事件专属字段和适用的通用字段要求。

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## 交互式浏览器

选择一个事件以查看其字段和一个可直接发送的信封。切换“仅必填”，然后复制为 JSON 或 cURL。

<EventPayloadExplorer :events="s2sV3Events" scope="standard" lang="cn" />

## 用户生命周期

### `register`

创建了一个新的用户账户。

| 字段 | 类型 | 要求 | 说明 |
|-------|------|-------------|-------------|
| `context.user_agent` | String | 建议 | 浏览器/设备 user-agent 字符串。 |
| `context.privacy.email_hash` | String | 建议 | 邮箱的 SHA-256（先转小写并去除首尾空格）。绝不可以是明文。 |
| `context.privacy.phone_hash` | String | 建议 | E.164 归一化电话号码的 SHA-256。绝不可以是明文。 |
| `context.privacy.marketing_consent` | Boolean | 建议 | 用户是否同意接收营销信息。 |
| `context.attribution.install_source` | String | 建议 | 安装/获客来源。 |
| `context.phone_country_code` | String | 建议 | E.164 国家区号（如 `+55`）。 |
| `context.consent_timestamp` | Number | 建议 | 最近一次授权变更，UTC 毫秒。 |
| `context.attribution.utm_source` | String | 建议 | UTM 来源。 |
| `context.attribution.utm_medium` | String | 建议 | UTM 媒介。 |
| `context.attribution.utm_campaign` | String | 建议 | UTM 活动。 |
| `context.attribution.utm_content` | String | 建议 | UTM 内容。 |
| `context.attribution.utm_term` | String | 建议 | UTM 关键词。 |
| `context.device_brand` | String | 建议 | 完成本次注册所用设备的品牌，例如 Apple、Samsung。 |
| `context.device_model` | String | 建议 | 注册设备上报的原始型号标识；保留原值，例如 `iPhone15,3`、`SM-S918B/DS`。 |
| `context.platform` | String | 建议 | 完成本次注册的环境：`web` · `android` · `ios` 之一。 |
| `context.os` | String | 建议 | 注册设备的操作系统，例如 Android、iOS、Windows、Linux、Mac OS X；这些示例不是封闭枚举。 |

### `referral_register`

带推荐归因的注册——携带推荐人的用户 ID。

| 字段 | 类型 | 要求 | 说明 |
|-------|------|-------------|-------------|
| `context.referral_client_user_id` | String | 建议 | 推荐人的 `client_user_id`（推荐本次注册的用户）。 |
| `context.device_brand` | String | 建议 | **新注册用户**完成注册所用设备的品牌，例如 Apple、Samsung。 |
| `context.device_model` | String | 建议 | **新注册用户**的注册设备上报的原始型号标识；保留原值，例如 `iPhone15,3`、`SM-S918B/DS`。 |
| `context.platform` | String | 建议 | **新注册用户**完成注册的环境：`web` · `android` · `ios` 之一。 |
| `context.os` | String | 建议 | **新注册用户**的注册设备操作系统，例如 Android、iOS、Windows、Linux、Mac OS X；这些示例不是封闭枚举。 |

### 注册设备采集规则 {#registration-device}

以上四个设备字段同时适用于 S2S v3 和 [Partner Postback v2](/cn/tracking/postback/v2-api#v2-registration-device) 中的 `register`、`referral_register`。全部为 **String / 建议**：上报能够获取的字段。部分或全部缺失不会导致原本有效的注册事件被拒收；已提供的值仍须满足字段类型要求，`platform` 还须使用上方允许的小写值。

- 采集实际完成**本次注册**的设备。对于 `referral_register`，`identity.client_user_id` 标识新注册用户，`context.referral_client_user_id` 标识推荐人；设备字段属于**新注册用户**，不是推荐人。
- 不得用另一次登录的设备信息替代；即使延迟发送，也应保留注册时采集的值。
- 保留上报的原始型号标识，不得仅凭屏幕分辨率推断具体机型。
- 无法获取的字段应省略，不发送空字符串或 `-`。设备归属和不可用值省略由上报端保证；后端不会确认实际采集设备，也不会统一清理占位字符串。

验收时，对两个事件分别 dry-run 完整四字段、部分缺失和全部缺失的请求，并核对回显 envelope 中的原始机型标识。错误 JSON 类型或非法 `platform` 在 S2S 返回 `400 VALIDATION_ERROR`；Partner Postback v2 的目录类型／枚举错误返回 `422 VALIDATION_ERROR`。合成请求成功只能证明字段可被接收，不能证明真实注册流程采集了正确设备。

### `login`

用户认证登录到你的平台。

| 字段 | 类型 | 要求 | 说明 |
|-------|------|-------------|-------------|
| `context.user_agent` | String | 建议 | 浏览器/设备 user-agent 字符串。 |

参见 [S2S JSON 和 Postback v2 示例](#login-example)。

## 验证与授权

### `email_verified`

**接入要求 · 建议**

用户成功验证邮箱时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.email_hash` | String | **必填** | 邮箱去除首尾空格并转为小写后计算 SHA-256，编码为 64 位小写十六进制字符。仅在获准时发送哈希值。 |

参见 [S2S JSON 和 Postback v2 示例](#email-verified-example)。

### `phone_verified`

**接入要求 · 建议**

用户成功验证手机号时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.phone_hash` | String | **必填** | 对含前导加号的 E.164 规范化号码计算 SHA-256，编码为 64 位小写十六进制字符。仅在获准时发送哈希值。 |

参见 [S2S JSON 和 Postback v2 示例](#phone-verified-example)。

## 应用生命周期

> App 产品须接入应用生命周期事件。跨事件使用同一个稳定账号或匿名身份。

### `app_install`

**接入要求 · App 产品必接**

首次实际安装时发送一次。注册前使用稳定的匿名 ID。缺少 `client_user_id` 时，同时提供 `anonymous_id` 和 `click_id`。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `identity.client_user_id` | String | 建议 | 稳定的账号 ID，可用时发送。 |
| `identity.click_id` | String | 缺少 `client_user_id` 时必填 | 原始 RevoSurge 点击 ID。在可用且获准时发送，并同时提供账号或匿名身份。 |
| `identity.anonymous_id` | String | 缺少 `client_user_id` 时必填 | 注册前的稳定匿名 ID，跨事件保持一致。 |
| `context.ip_address` | String | 建议 | 终端用户的 IPv4 或 IPv6 地址。 |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.platform` | String | 建议 | `android`、`ios`、`web`。 |

参见 [S2S JSON 和 Postback v2 示例](#app-install-example)。

### `app_open`

**接入要求 · App 产品必接**

用户启动应用时发送。缺少 `client_user_id` 时，提供稳定的 `anonymous_id`。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `identity.client_user_id` | String | 建议 | 稳定的账号 ID，可用时发送。 |
| `identity.click_id` | String | 建议 | 原始 RevoSurge 点击 ID。在可用且获准时发送，并同时提供账号或匿名身份。 |
| `identity.anonymous_id` | String | 缺少 `client_user_id` 时必填 | 注册前的稳定匿名 ID，跨事件保持一致。 |
| `context.ip_address` | String | **必填** | 终端用户的 IPv4 或 IPv6 地址。 |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.platform` | String | **必填** | `android`、`ios`、`web`。 |
| `context.app_version` | String | 建议 | 应用版本。 |
| `context.session_id` | String | 建议 | 会话标识。 |
| `context.is_first_open` | Boolean | 建议 | 是否为首次打开。 |

参见 [S2S JSON 和 Postback v2 示例](#app-open-example)。

## 资金 {#financial}

所有资金事件均需提供稳定的账号 ID 和终端用户 IP。建议在可用且获准时提供点击 ID，匿名 ID 为选填，建议提供终端用户的 `context.user_agent`。参见[通用字段与身份](/cn/tracking/events/common-fields)。

同一笔充值订单的各阶段使用同一个交易 ID。按产品和事件名去重。

### `deposit`

**接入要求 · 必填**

外部资金成功入账且可用时发送。排除待处理或失败的支付、促销赠金和内部钱包划转。链上充值须达到适用的确认要求。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 稳定且唯一的来源交易 ID，同一笔充值订单的各阶段共用。 |
| `context.amount` | Number | **必填** | 原始充值金额。链上充值使用扣除手续费前的原资产金额。 |
| `context.currency` | String | **必填** | ISO 4217 币种代码或加密货币符号。 |
| `context.payment_method` | String | 建议 | 支付渠道。使用稳定的广告主自定义代码，例如 `card_visa` 或 `usdt_trc20`。与接入联系人确认接受的取值。 |

参见 [S2S JSON 和 Postback v2 示例](#deposit-example)。

### `deposit_initiated`

**接入要求 · 建议**

提交充值订单时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 稳定且唯一的来源交易 ID，同一笔充值订单的各阶段共用。 |
| `context.amount` | Number | **必填** | 申请充值金额。 |
| `context.currency` | String | **必填** | ISO 4217 币种代码或加密货币符号。 |
| `context.payment_method` | String | 建议 | 支付渠道。使用稳定的广告主自定义代码，例如 `card_visa` 或 `usdt_trc20`。与接入联系人确认接受的取值。 |

参见 [S2S JSON 和 Postback v2 示例](#deposit-initiated-example)。

### `deposit_failed`

**接入要求 · 建议**

充值订单失败时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 稳定且唯一的来源交易 ID，同一笔充值订单的各阶段共用。 |
| `context.amount` | Number | **必填** | 申请充值金额。 |
| `context.currency` | String | **必填** | ISO 4217 币种代码或加密货币符号。 |
| `context.payment_method` | String | 建议 | 支付渠道。使用稳定的广告主自定义代码，例如 `card_visa` 或 `usdt_trc20`。与接入联系人确认接受的取值。 |
| `context.failure_reason` | String | **必填** | `insufficient_funds`、`declined_by_issuer`、`network_error`、`fraud_blocked`、`amount_limit` 或 `unknown`。 |

参见 [S2S JSON 和 Postback v2 示例](#deposit-failed-example)。

### `withdraw`

**接入要求 · 建议**

外部提现成功完成时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 稳定且唯一的来源交易 ID。 |
| `context.amount` | Number | **必填** | 原始提现金额。 |
| `context.currency` | String | **必填** | ISO 4217 币种代码或加密货币符号。 |

参见 [S2S JSON 和 Postback v2 示例](#withdraw-example)。

### `withdraw_rejected`

**接入要求 · 建议**

提现申请被正式拒绝时发送。终端用户 IP 使用原始提现申请的 IP。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 稳定且唯一的来源交易 ID。 |
| `context.amount` | Number | **必填** | 被拒的提现金额。 |
| `context.currency` | String | **必填** | ISO 4217 币种代码或加密货币符号。 |
| `context.rejection_reason` | String | **必填** | `bonus_terms_violation`、`wagering_not_met`、`multi_account`、`suspected_fraud`、`kyc_required`、`payment_risk`、`aml_flag`、`manual_review` 或 `other`。仅在正式拒绝后使用 `manual_review`。 |

参见 [S2S JSON 和 Postback v2 示例](#withdraw-rejected-example)。

## 编码示例 {#encoding-examples}

以下示例使用合成值。正式填报时使用实际发生时间、身份和业务值。Postback 示例使用 dry run，请使用确认的 origin、Connection ID 和密钥。

### 注册示例 {#registration-example}

::: code-group

```json [S2S JSON]
{
  "event": "register",
  "timestamp": 1793870100000,
  "identity": {
    "client_user_id": "example_player",
    "click_id": "EXAMPLE_RS_CLICK_ID"
  },
  "context": {
    "ip_address": "203.0.113.10",
    "device_brand": "Apple",
    "device_model": "iPhone15,3",
    "platform": "ios",
    "os": "iOS"
  }
}
```

```bash [Postback v2 查询参数]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-register-001' \
  --data-urlencode 'event=register' \
  --data-urlencode 'timestamp=1793870100000' \
  --data-urlencode 'identity.client_user_id=example_player' \
  --data-urlencode 'identity.click_id=EXAMPLE_RS_CLICK_ID' \
  --data-urlencode 'context.ip_address=203.0.113.10' \
  --data-urlencode 'context.device_brand=Apple' \
  --data-urlencode 'context.device_model=iPhone15,3' \
  --data-urlencode 'context.platform=ios' \
  --data-urlencode 'context.os=iOS'
```

:::

### login 编码示例 {#login-example}

::: code-group

```json [S2S JSON]
{
  "event": "login",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-login-001' \
  --data-urlencode 'event=login' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0'
```

:::

### deposit 编码示例 {#deposit-example}

::: code-group

```json [S2S JSON]
{
  "event": "deposit",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "dep_001",
    "amount": 500,
    "currency": "INR",
    "payment_method": "card_visa"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-deposit-001' \
  --data-urlencode 'event=deposit' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=dep_001' \
  --data-urlencode 'context.amount=500' \
  --data-urlencode 'context.currency=INR' \
  --data-urlencode 'context.payment_method=card_visa'
```

:::

### deposit_initiated 编码示例 {#deposit-initiated-example}

::: code-group

```json [S2S JSON]
{
  "event": "deposit_initiated",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "dep_001",
    "amount": 500,
    "currency": "INR",
    "payment_method": "card_visa"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-deposit_initiated-001' \
  --data-urlencode 'event=deposit_initiated' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=dep_001' \
  --data-urlencode 'context.amount=500' \
  --data-urlencode 'context.currency=INR' \
  --data-urlencode 'context.payment_method=card_visa'
```

:::

### deposit_failed 编码示例 {#deposit-failed-example}

::: code-group

```json [S2S JSON]
{
  "event": "deposit_failed",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "dep_002",
    "amount": 500,
    "currency": "INR",
    "payment_method": "card_visa",
    "failure_reason": "declined_by_issuer"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-deposit_failed-001' \
  --data-urlencode 'event=deposit_failed' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=dep_002' \
  --data-urlencode 'context.amount=500' \
  --data-urlencode 'context.currency=INR' \
  --data-urlencode 'context.payment_method=card_visa' \
  --data-urlencode 'context.failure_reason=declined_by_issuer'
```

:::

### withdraw 编码示例 {#withdraw-example}

::: code-group

```json [S2S JSON]
{
  "event": "withdraw",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "wd_001",
    "amount": 0.005,
    "currency": "BTC"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-withdraw-001' \
  --data-urlencode 'event=withdraw' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=wd_001' \
  --data-urlencode 'context.amount=0.005' \
  --data-urlencode 'context.currency=BTC'
```

:::

### withdraw_rejected 编码示例 {#withdraw-rejected-example}

::: code-group

```json [S2S JSON]
{
  "event": "withdraw_rejected",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "wd_002",
    "amount": 200,
    "currency": "INR",
    "rejection_reason": "kyc_required"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-withdraw_rejected-001' \
  --data-urlencode 'event=withdraw_rejected' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=wd_002' \
  --data-urlencode 'context.amount=200' \
  --data-urlencode 'context.currency=INR' \
  --data-urlencode 'context.rejection_reason=kyc_required'
```

:::

### app_install 编码示例 {#app-install-example}

::: code-group

```json [S2S JSON]
{
  "event": "app_install",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "platform": "android"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-app_install-001' \
  --data-urlencode 'event=app_install' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.platform=android'
```

:::

### app_open 编码示例 {#app-open-example}

::: code-group

```json [S2S JSON]
{
  "event": "app_open",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "platform": "android",
    "app_version": "2.0.0",
    "session_id": "sess_001",
    "is_first_open": false
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-app_open-001' \
  --data-urlencode 'event=app_open' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.platform=android' \
  --data-urlencode 'context.app_version=2.0.0' \
  --data-urlencode 'context.session_id=sess_001' \
  --data-urlencode 'context.is_first_open=false'
```

:::

### email_verified 编码示例 {#email-verified-example}

::: code-group

```json [S2S JSON]
{
  "event": "email_verified",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "email_hash": "b4c9a289323b21a01c3e940f150eb9b8c542587f1abfd8f0e1cc1ffc5e475514"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-email_verified-001' \
  --data-urlencode 'event=email_verified' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.email_hash=b4c9a289323b21a01c3e940f150eb9b8c542587f1abfd8f0e1cc1ffc5e475514'
```

:::

### phone_verified 编码示例 {#phone-verified-example}

::: code-group

```json [S2S JSON]
{
  "event": "phone_verified",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "phone_hash": "409483139e442a5779f262ef73d3872fde883e902c78497cd9eb874cd308651b"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-phone_verified-001' \
  --data-urlencode 'event=phone_verified' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.phone_hash=409483139e442a5779f262ef73d3872fde883e902c78497cd9eb874cd308651b'
```

:::
