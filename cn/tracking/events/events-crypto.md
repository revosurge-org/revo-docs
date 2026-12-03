---
title: Crypto 事件（v3）
sidebar_label: Crypto 事件
description: S2S v3 与 Partner Postback v2 共用的事件定义、字段表和编码示例。
---

# Crypto 事件

Crypto 事件（`crypto` 预设）适用于加密货币交易所和钱包，涵盖 KYC、交易和奖励。

> [!IMPORTANT]
> Crypto 预设由产品的市场类别启用。参见[事件目录与校验](./catalog-validation)。

详见[通用字段与身份](/cn/tracking/events/common-fields)。以下表格列出事件专属字段和适用的通用字段要求。

所有事件均使用**相同的 `identity.client_user_id`**。RevoSurge 通过此 ID 将用户转化关联到带来该用户的广告活动。

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## 交互式浏览器

选择事件，查看字段和可直接发送的请求。切换“仅必填”，然后复制 JSON 或 cURL。

<EventPayloadExplorer :events="s2sV3Events" scope="crypto" lang="cn" />

## 验证与授权

### `kyc_completed`

**接入要求 · 建议**

KYC 成功完成时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.kyc_level` | String | **必填** | `basic`、`enhanced`、`full`。 |
| `context.jurisdiction` | String | **必填** | ISO 3166-1 国家代码。 |
| `context.verification_method` | String | **必填** | `id_document`、`video`、`sms_otp`、`address_proof`、`bank_verification`。 |

参见 [S2S JSON 和 Postback v2 示例](#kyc-completed-example)。

### `kyc_rejected`

**接入要求 · 建议**

KYC 被拒绝时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.kyc_level` | String | **必填** | `basic`、`enhanced`、`full`。 |
| `context.jurisdiction` | String | **必填** | ISO 3166-1 国家代码。 |
| `context.rejection_reason` | String | **必填** | `document_invalid`、`face_mismatch`、`sanctions_hit`、`duplicate`、`document_unreadable`、`document_expired`、`name_mismatch`、`age_restriction`、`suspected_fraud`、`other`。 |

参见 [S2S JSON 和 Postback v2 示例](#kyc-rejected-example)。

## 资金

<a id="deposit"></a>
<a id="withdraw"></a>

使用 Standard 的[充值](/cn/tracking/events/events-standard#deposit)和[提现](/cn/tracking/events/events-standard#withdraw)定义。链上充值达到适用的确认要求后，填写扣除手续费前的原资产金额。

## 交易

用户的首个 `trade` 即**首次交易（FTT）**，是首次充值后的主要价值事件。首笔订单成交后应立即发送 `trade`，以准确记录用户开始交易的时间。

不要上报演示或模拟账户的交易，否则这些交易也会被计为首次交易。

### `trade`

**接入要求 · 强烈建议**

每笔真实有成交的订单上报一次，在全部成交或部分成交后取消时发送。排除模拟订单。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.transaction_id` | String | **必填** | 唯一订单 ID。 |
| `context.product_type` | String | **必填** | `spot`、`futures`、`convert`、`other`。 |
| `context.amount` | Number | **必填** | 已成交名义金额。 |
| `context.currency` | String | **必填** | 成交名义金额的币种。 |
| `context.fee_amount` | Number | **必填** | 优惠券及手续费抵扣前的交易手续费。免手续费填 `0`，挂单返佣填负数。 |
| `context.fee_currency` | String | **必填** | 手续费币种。 |

参见 [S2S JSON 和 Postback v2 示例](#trade-example)。

### 替代方案： `trade_daily_summary`

**接入要求 · 建议**

UTC 日结束后，按产品、账号、UTC 交易日期及产品类型各发送一条汇总。同一组交易在日汇总和逐笔 `trade` 中择一上报。用上述组合键去重，并与接入团队约定更正规则。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.date` | String | **必填** | UTC 交易日期，格式为 `YYYY-MM-DD`。 |
| `context.product_type` | String | **必填** | `futures`、`spot`、`convert`、`other`。 |
| `context.amount` | Number | **必填** | 当日成交名义金额，以 USD 计。 |
| `context.currency` | String | **必填** | `USD`。 |
| `context.fee_amount` | Number | **必填** | 当日交易手续费，以 USD 计，按优惠券及手续费抵扣前计算。净挂单返佣填负数。 |
| `context.fee_currency` | String | **必填** | `USD`。 |
| `context.trade_count` | Number | 建议 | 成交订单数。 |

参见 [S2S JSON 和 Postback v2 示例](#trade-daily-summary-example)。

## 奖励

### `reward_claimed`

**接入要求 · 建议**

用户领取奖励时发送。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.reward_id` | String | **必填** | 唯一奖励实例 ID。 |
| `context.amount` | Number | **必填** | 奖励金额。 |
| `context.currency` | String | **必填** | 奖励币种。 |
| `context.reward_type` | String | **必填** | `signup_bonus`、`deposit_bonus`、`trading_fee_voucher`、`futures_bonus`、`position_airdrop`、`airdrop`、`referral_reward`、`cashback`、`task_reward`、`other`。 |
| `context.reward_trigger` | String | 建议 | 触发奖励的行为，`register`、`kyc`、`first_deposit`、`first_trade`、`first_futures_trade`、`first_copy_trade`、`trading_volume`、`other`。 |

参见 [S2S JSON 和 Postback v2 示例](#reward-claimed-example)。

## 编码示例 {#encoding-examples}

### 加密货币充值 {#crypto-deposit}

参见[标准充值示例](/cn/tracking/events/events-standard#deposit-example)，使用原始充值金额和资产填写 `amount` 和 `currency`。

### trade 编码示例 {#trade-example}

::: code-group

```json [S2S JSON]
{
  "event": "trade",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "order_001",
    "product_type": "spot",
    "amount": 100,
    "currency": "USDT",
    "fee_amount": 0.1,
    "fee_currency": "USDT"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-trade-001' \
  --data-urlencode 'event=trade' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=order_001' \
  --data-urlencode 'context.product_type=spot' \
  --data-urlencode 'context.amount=100' \
  --data-urlencode 'context.currency=USDT' \
  --data-urlencode 'context.fee_amount=0.1' \
  --data-urlencode 'context.fee_currency=USDT'
```

:::

### trade_daily_summary 编码示例 {#trade-daily-summary-example}

::: code-group

```json [S2S JSON]
{
  "event": "trade_daily_summary",
  "timestamp": 1795737900000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "date": "2026-11-26",
    "product_type": "spot",
    "amount": 100,
    "currency": "USD",
    "fee_amount": 1,
    "fee_currency": "USD",
    "trade_count": 2
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-trade_daily_summary-001' \
  --data-urlencode 'event=trade_daily_summary' \
  --data-urlencode 'timestamp=1795737900000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.date=2026-11-26' \
  --data-urlencode 'context.product_type=spot' \
  --data-urlencode 'context.amount=100' \
  --data-urlencode 'context.currency=USD' \
  --data-urlencode 'context.fee_amount=1' \
  --data-urlencode 'context.fee_currency=USD' \
  --data-urlencode 'context.trade_count=2'
```

:::

### kyc_completed 编码示例 {#kyc-completed-example}

::: code-group

```json [S2S JSON]
{
  "event": "kyc_completed",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "kyc_level": "basic",
    "jurisdiction": "IN",
    "verification_method": "id_document"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-kyc_completed-001' \
  --data-urlencode 'event=kyc_completed' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.kyc_level=basic' \
  --data-urlencode 'context.jurisdiction=IN' \
  --data-urlencode 'context.verification_method=id_document'
```

:::

### kyc_rejected 编码示例 {#kyc-rejected-example}

::: code-group

```json [S2S JSON]
{
  "event": "kyc_rejected",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "kyc_level": "basic",
    "jurisdiction": "IN",
    "rejection_reason": "document_invalid"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-kyc_rejected-001' \
  --data-urlencode 'event=kyc_rejected' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.kyc_level=basic' \
  --data-urlencode 'context.jurisdiction=IN' \
  --data-urlencode 'context.rejection_reason=document_invalid'
```

:::

### reward_claimed 编码示例 {#reward-claimed-example}

::: code-group

```json [S2S JSON]
{
  "event": "reward_claimed",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "reward_id": "reward_001",
    "amount": 10,
    "currency": "USDT",
    "reward_type": "signup_bonus",
    "reward_trigger": "register"
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-reward_claimed-001' \
  --data-urlencode 'event=reward_claimed' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.reward_id=reward_001' \
  --data-urlencode 'context.amount=10' \
  --data-urlencode 'context.currency=USDT' \
  --data-urlencode 'context.reward_type=signup_bonus' \
  --data-urlencode 'context.reward_trigger=register'
```

:::
