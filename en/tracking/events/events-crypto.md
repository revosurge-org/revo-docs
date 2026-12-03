---
title: "Crypto events"
description: "Crypto KYC, trading and reward event definitions and fields."
---

# Crypto events


Crypto events (the `crypto` preset) cover KYC, trading, and rewards for crypto exchanges and wallets.

> Note:
> Crypto is an **industry preset enabled by your Product’s market category**. Set the Product’s market category to Crypto to enable the corresponding industry events. See [Event catalog & validation](/en/tracking/events/catalog-validation).

S2S v3 and Partner Postback v2 share these event definitions. Every event also carries the [base properties](/en/tracking/events/common-fields) (event name, occurrence time, usable identity and applicable end-user IP). The tables below show event-specific fields and applicable shared-field requirements.

Use the **same `identity.client_user_id`** on all events. RevoSurge uses this ID to link a user's conversion to the campaign that brought them.

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## Interactive explorer

Pick an event to preview its fields and copy an S2S JSON or cURL example.

<EventPayloadExplorer :events="s2sV3Events" scope="crypto" lang="en" />

## Verification & Consent

### `kyc_completed`

**Event requirement · Suggested**

Send when KYC completes successfully.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.kyc_level` | String | **Required** | `basic`, `enhanced`, `full`. |
| `context.jurisdiction` | String | **Required** | ISO 3166-1 country code. |
| `context.verification_method` | String | **Required** | `id_document`, `video`, `sms_otp`, `address_proof`, `bank_verification`. |

See the [S2S JSON and Postback v2 examples](#kyc-completed-example).

### `kyc_rejected`

**Event requirement · Suggested**

Send when KYC is rejected.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.kyc_level` | String | **Required** | `basic`, `enhanced`, `full`. |
| `context.jurisdiction` | String | **Required** | ISO 3166-1 country code. |
| `context.rejection_reason` | String | **Required** | `document_invalid`, `face_mismatch`, `sanctions_hit`, `duplicate`, `document_unreadable`, `document_expired`, `name_mismatch`, `age_restriction`, `suspected_fraud`, `other`. |

See the [S2S JSON and Postback v2 examples](#kyc-rejected-example).

## Financial

<a id="deposit"></a>
<a id="withdraw"></a>

Use the Standard definitions for [deposits](/en/tracking/events/events-standard#deposit) and [withdrawals](/en/tracking/events/events-standard#withdraw). For on-chain deposits, use the original asset amount before fees after the applicable confirmations.

## Trading

A user's first `trade` is their **First Trade (FTT)** — the main value event after the first deposit. Send `trade` as soon as the first order fills, so first trade is timed to when the user actually starts trading.

Do not send trades from demo or simulated accounts — they would count as a first trade.

### `trade`

**Event requirement · Strongly suggested**

Send once per real order with a fill, when it is fully filled or cancelled after a partial fill. Exclude demo orders.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.transaction_id` | String | **Required** | Unique order ID |
| `context.product_type` | String | **Required** | `spot`, `futures`, `convert`, `other` |
| `context.amount` | Number | **Required** | Filled notional value |
| `context.currency` | String | **Required** | Notional currency |
| `context.fee_amount` | Number | **Required** | Trading fee before coupons and fee credits; zero for zero-fee trades, negative for maker rebates. |
| `context.fee_currency` | String | **Required** | Fee currency |

See the [S2S JSON and Postback v2 examples](#trade-example).

### Alternative: `trade_daily_summary`

**Event requirement · Suggested**

After the UTC day ends, send one summary per Product, account, UTC trading date, and product type. Choose a summary or individual `trade` events for each set of trades. Use that same combination to deduplicate summaries and agree on correction rules with your integration team.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.date` | String | **Required** | UTC trading date YYYY-MM-DD. |
| `context.product_type` | String | **Required** | `futures`, `spot`, `convert`, `other`. |
| `context.amount` | Number | **Required** | Daily filled notional in USD. |
| `context.currency` | String | **Required** | `USD`. |
| `context.fee_amount` | Number | **Required** | Daily trading fees in USD before coupons and fee credits; negative for net maker rebates. |
| `context.fee_currency` | String | **Required** | `USD`. |
| `context.trade_count` | Number | Suggested | Filled order count. |

See the [S2S JSON and Postback v2 examples](#trade-daily-summary-example).

## Rewards

### `reward_claimed`

**Event requirement · Suggested**

Send when the user claims a reward.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.reward_id` | String | **Required** | Unique reward instance. |
| `context.amount` | Number | **Required** | Reward amount. |
| `context.currency` | String | **Required** | Reward currency. |
| `context.reward_type` | String | **Required** | `signup_bonus`, `deposit_bonus`, `trading_fee_voucher`, `futures_bonus`, `position_airdrop`, `airdrop`, `referral_reward`, `cashback`, `task_reward`, `other`. |
| `context.reward_trigger` | String | Suggested | Qualifying action: `register`, `kyc`, `first_deposit`, `first_trade`, `first_futures_trade`, `first_copy_trade`, `trading_volume`, `other`. |

See the [S2S JSON and Postback v2 examples](#reward-claimed-example).

## Encoding examples

### Crypto deposit

Use the [Standard deposit example](/en/tracking/events/events-standard#deposit-example) and set `amount` and `currency` to the original deposit amount and asset.

### trade encoding example {#trade-example}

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

### trade_daily_summary encoding example {#trade-daily-summary-example}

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

### kyc_completed encoding example {#kyc-completed-example}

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

### kyc_rejected encoding example {#kyc-rejected-example}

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

### reward_claimed encoding example {#reward-claimed-example}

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
