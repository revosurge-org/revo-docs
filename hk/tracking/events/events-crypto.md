---
title: Crypto 事件（v3）
sidebar_label: Crypto 事件
description: S2S v3 與 Partner Postback v2 共用的事件定義、欄位表和編碼範例。
---

# Crypto 事件

Crypto 事件（`crypto` 預設）適用於加密貨幣交易所和錢包，涵蓋 KYC、交易和獎勵。

> [!IMPORTANT]
> Crypto 預設集由產品的市場類別啟用。請參閱[事件目錄與驗證](./catalog-validation)。

詳見[通用欄位與身份](/hk/tracking/events/common-fields)。以下表格列出事件專屬欄位和適用的通用欄位要求。

所有事件均使用**相同的 `identity.client_user_id`**。RevoSurge 通過此 ID 將用戶轉化關聯到帶來該用戶的廣告活動。

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## 交互式瀏覽器

選擇事件，查看欄位和可直接傳送的請求。切換「僅必填」，然後複製 JSON 或 cURL。

<EventPayloadExplorer :events="s2sV3Events" scope="crypto" lang="hk" />

## 驗證與授權

### `kyc_completed`

**接入要求 · 建議**

KYC 成功完成時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.kyc_level` | String | **必填** | `basic`、`enhanced`、`full`。 |
| `context.jurisdiction` | String | **必填** | ISO 3166-1 國家代碼。 |
| `context.verification_method` | String | **必填** | `id_document`、`video`、`sms_otp`、`address_proof`、`bank_verification`。 |

參閱 [S2S JSON 和 Postback v2 範例](#kyc-completed-example)。

### `kyc_rejected`

**接入要求 · 建議**

KYC 遭拒絕時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.kyc_level` | String | **必填** | `basic`、`enhanced`、`full`。 |
| `context.jurisdiction` | String | **必填** | ISO 3166-1 國家代碼。 |
| `context.rejection_reason` | String | **必填** | `document_invalid`、`face_mismatch`、`sanctions_hit`、`duplicate`、`document_unreadable`、`document_expired`、`name_mismatch`、`age_restriction`、`suspected_fraud`、`other`。 |

參閱 [S2S JSON 和 Postback v2 範例](#kyc-rejected-example)。

## 資金

<a id="deposit"></a>
<a id="withdraw"></a>

使用 Standard 的[充值](/hk/tracking/events/events-standard#deposit)和[提款](/hk/tracking/events/events-standard#withdraw)定義。鏈上充值達到適用的確認要求後，填寫扣除手續費前的原資產金額。

## 交易

用戶的首個 `trade` 即**首次交易（FTT）**，是首次充值後的主要價值事件。首筆訂單成交後應立即發送 `trade`，以準確記錄用戶開始交易的時間。

不要上報演示或模擬賬戶的交易，否則這些交易也會被計為首次交易。

### `trade`

**接入要求 · 強烈建議**

每筆真實有成交的訂單回傳一次，在全部成交或部分成交後取消時發送。排除模擬訂單。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.transaction_id` | String | **必填** | 唯一訂單 ID。 |
| `context.product_type` | String | **必填** | `spot`、`futures`、`convert`、`other`。 |
| `context.amount` | Number | **必填** | 已成交名義金額。 |
| `context.currency` | String | **必填** | 成交名義金額的幣別。 |
| `context.fee_amount` | Number | **必填** | 優惠券及手續費抵扣前的交易手續費。免手續費填 `0`，掛單返佣填負數。 |
| `context.fee_currency` | String | **必填** | 手續費幣別。 |

參閱 [S2S JSON 和 Postback v2 範例](#trade-example)。

### 替代方案： `trade_daily_summary`

**接入要求 · 建議**

UTC 日結束後，按產品、帳戶、UTC 交易日期及產品類型各發送一條彙總。同一組交易在日彙總和逐筆 `trade` 中擇一回傳。用上述組合鍵去重，並與接入團隊約定更正規則。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.date` | String | **必填** | UTC 交易日期，格式為 `YYYY-MM-DD`。 |
| `context.product_type` | String | **必填** | `futures`、`spot`、`convert`、`other`。 |
| `context.amount` | Number | **必填** | 當日成交名義金額，以 USD 計。 |
| `context.currency` | String | **必填** | `USD`。 |
| `context.fee_amount` | Number | **必填** | 當日交易手續費，以 USD 計，按優惠券及手續費抵扣前計算。淨掛單返佣填負數。 |
| `context.fee_currency` | String | **必填** | `USD`。 |
| `context.trade_count` | Number | 建議 | 成交訂單數。 |

參閱 [S2S JSON 和 Postback v2 範例](#trade-daily-summary-example)。

## 獎勵

### `reward_claimed`

**接入要求 · 建議**

用戶領取獎勵時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.reward_id` | String | **必填** | 唯一獎勵實例 ID。 |
| `context.amount` | Number | **必填** | 獎勵金額。 |
| `context.currency` | String | **必填** | 獎勵幣別。 |
| `context.reward_type` | String | **必填** | `signup_bonus`、`deposit_bonus`、`trading_fee_voucher`、`futures_bonus`、`position_airdrop`、`airdrop`、`referral_reward`、`cashback`、`task_reward`、`other`。 |
| `context.reward_trigger` | String | 建議 | 觸發獎勵的行為，`register`、`kyc`、`first_deposit`、`first_trade`、`first_futures_trade`、`first_copy_trade`、`trading_volume`、`other`。 |

參閱 [S2S JSON 和 Postback v2 範例](#reward-claimed-example)。

## 編碼範例 {#encoding-examples}

### 加密貨幣充值 {#crypto-deposit}

參閱[標準充值範例](/hk/tracking/events/events-standard#deposit-example)，使用原始充值金額和資產填寫 `amount` 和 `currency`。

### trade 編碼範例 {#trade-example}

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

### trade_daily_summary 編碼範例 {#trade-daily-summary-example}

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

### kyc_completed 編碼範例 {#kyc-completed-example}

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

### kyc_rejected 編碼範例 {#kyc-rejected-example}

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

### reward_claimed 編碼範例 {#reward-claimed-example}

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
