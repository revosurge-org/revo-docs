---
title: 標準事件 (v3)
sidebar_label: 標準事件
description: S2S v3 與 Partner Postback v2 共用的事件定義、欄位表和編碼範例。
---

# 標準事件

**對象：** 工程師、技術整合人員

標準事件（`general.core` 預設集）**為每個產品自動啟用** — 無需訂閱。它們涵蓋用戶生命週期、驗證與授權、應用生命週期及資金事件。遊戲特定事件請參閱 [iGaming 事件](/hk/tracking/events/events-igaming)。

加密貨幣交易所和錢包請參見 [Crypto 事件](/hk/tracking/events/events-crypto)。

詳見[通用欄位與身份](/hk/tracking/events/common-fields)。以下表格列出事件專屬欄位和適用的通用欄位要求。

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## 互動式瀏覽器

選擇一個事件以查看其欄位及一個可直接傳送的信封。切換「僅必填」，然後複製為 JSON 或 cURL。

<EventPayloadExplorer :events="s2sV3Events" scope="standard" lang="hk" />

## 用戶生命週期

### `register`

建立一個新的用戶帳戶。

| 欄位 | 類型 | 要求 | 說明 |
|-------|------|-------------|-------------|
| `context.user_agent` | String | 建議 | 瀏覽器／裝置 user-agent 字串。 |
| `context.privacy.email_hash` | String | 建議 | 電郵的 SHA-256（轉小寫並去除前後空白）。絕不使用明文。 |
| `context.privacy.phone_hash` | String | 建議 | E.164 正規化電話的 SHA-256。絕不使用明文。 |
| `context.privacy.marketing_consent` | Boolean | 建議 | 用戶是否同意行銷。 |
| `context.attribution.install_source` | String | 建議 | 安裝／獲客來源。 |
| `context.phone_country_code` | String | 建議 | E.164 國家區號（如 `+55`）。 |
| `context.consent_timestamp` | Number | 建議 | 最近一次授權變更，UTC 毫秒。 |
| `context.attribution.utm_source` | String | 建議 | UTM 來源。 |
| `context.attribution.utm_medium` | String | 建議 | UTM 媒介。 |
| `context.attribution.utm_campaign` | String | 建議 | UTM 活動。 |
| `context.attribution.utm_content` | String | 建議 | UTM 內容。 |
| `context.attribution.utm_term` | String | 建議 | UTM 關鍵詞。 |
| `context.device_brand` | String | 建議 | 完成本次註冊所用裝置的品牌，例如 Apple、Samsung。 |
| `context.device_model` | String | 建議 | 註冊裝置上報的原始型號識別碼；保留原值，例如 `iPhone15,3`、`SM-S918B/DS`。 |
| `context.platform` | String | 建議 | 完成本次註冊的環境：`web` · `android` · `ios` 其中之一。 |
| `context.os` | String | 建議 | 註冊裝置的作業系統，例如 Android、iOS、Windows、Linux、Mac OS X；這些範例並非封閉列舉。 |

### `referral_register`

帶推薦歸因的註冊 — 攜帶推薦人的用戶 ID。

| 欄位 | 類型 | 要求 | 說明 |
|-------|------|-------------|-------------|
| `context.referral_client_user_id` | String | 建議 | 推薦人的 `client_user_id`（推薦本次註冊的用戶）。 |
| `context.device_brand` | String | 建議 | **新註冊用戶**完成註冊所用裝置的品牌，例如 Apple、Samsung。 |
| `context.device_model` | String | 建議 | **新註冊用戶**的註冊裝置上報的原始型號識別碼；保留原值，例如 `iPhone15,3`、`SM-S918B/DS`。 |
| `context.platform` | String | 建議 | **新註冊用戶**完成註冊的環境：`web` · `android` · `ios` 其中之一。 |
| `context.os` | String | 建議 | **新註冊用戶**的註冊裝置作業系統，例如 Android、iOS、Windows、Linux、Mac OS X；這些範例並非封閉列舉。 |

### 註冊裝置採集規則 {#registration-device}

以上四個裝置欄位同時適用於 S2S v3 及 [Partner Postback v2](/hk/tracking/postback/v2-api#v2-registration-device) 中的 `register`、`referral_register`。全部為 **String / 建議**：傳送能夠取得的欄位。部分或全部缺失不會導致原本有效的註冊事件被拒收；已提供的值仍須符合欄位類型要求，`platform` 亦須使用上方允許的小寫值。

- 採集實際完成**本次註冊**的裝置。對於 `referral_register`，`identity.client_user_id` 識別新註冊用戶，`context.referral_client_user_id` 識別推薦人；裝置欄位屬於**新註冊用戶**，並非推薦人。
- 不得以另一次登入的裝置資訊取代；即使延遲傳送，亦應保留註冊時採集的值。
- 保留上報的原始型號識別碼，不得僅憑螢幕解析度推斷具體機型。
- 無法取得的欄位應略去，不傳送空字串或 `-`。裝置歸屬及不可用值省略由傳送端保證；後端不會確認實際採集裝置，亦不會統一清理佔位字串。

驗收時，對兩個事件分別 dry-run 完整四欄位、部分缺失及全部缺失的請求，並核對回顯 envelope 中的原始型號識別碼。錯誤 JSON 類型或非法 `platform` 在 S2S 回傳 `400 VALIDATION_ERROR`；Partner Postback v2 的目錄類型／列舉錯誤回傳 `422 VALIDATION_ERROR`。合成請求成功只能證明欄位可被接收，不能證明真實註冊流程採集了正確裝置。

### `login`

用戶認證進入你的平台。

| 欄位 | 類型 | 要求 | 說明 |
|-------|------|-------------|-------------|
| `context.user_agent` | String | 建議 | 瀏覽器／裝置 user-agent 字串。 |

參閱 [S2S JSON 和 Postback v2 範例](#login-example)。

## 驗證與授權

### `email_verified`

**接入要求 · 建議**

用戶成功驗證電郵地址時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.email_hash` | String | **必填** | 電郵地址去除首尾空白並轉為小寫後計算 SHA-256，編碼為 64 位小寫十六進制字元。僅在獲准時發送雜湊值。 |

參閱 [S2S JSON 和 Postback v2 範例](#email-verified-example)。

### `phone_verified`

**接入要求 · 建議**

用戶成功驗證電話號碼時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.phone_hash` | String | **必填** | 對含前導加號的 E.164 格式號碼計算 SHA-256，編碼為 64 位小寫十六進制字元。僅在獲准時發送雜湊值。 |

參閱 [S2S JSON 和 Postback v2 範例](#phone-verified-example)。

## 應用生命週期

> App 產品須接入應用生命週期事件。跨事件使用同一個穩定帳戶或匿名身份。

### `app_install`

**接入要求 · App 產品必接**

首次實際安裝時發送一次。註冊前使用穩定的匿名 ID。缺少 `client_user_id` 時，同時提供 `anonymous_id` 和 `click_id`。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `identity.client_user_id` | String | 建議 | 穩定的帳戶 ID，可用時發送。 |
| `identity.click_id` | String | 缺少 `client_user_id` 時必填 | 原始 RevoSurge 點擊 ID。在可用且獲准時發送，並同時提供帳戶或匿名身份。 |
| `identity.anonymous_id` | String | 缺少 `client_user_id` 時必填 | 註冊前的穩定匿名 ID，跨事件保持一致。 |
| `context.ip_address` | String | 建議 | 終端用戶的 IPv4 或 IPv6 位址。 |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.platform` | String | 建議 | `android`、`ios`、`web`。 |

參閱 [S2S JSON 和 Postback v2 範例](#app-install-example)。

### `app_open`

**接入要求 · App 產品必接**

用戶啟動應用程式時發送。缺少 `client_user_id` 時，提供穩定的 `anonymous_id`。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `identity.client_user_id` | String | 建議 | 穩定的帳戶 ID，可用時發送。 |
| `identity.click_id` | String | 建議 | 原始 RevoSurge 點擊 ID。在可用且獲准時發送，並同時提供帳戶或匿名身份。 |
| `identity.anonymous_id` | String | 缺少 `client_user_id` 時必填 | 註冊前的穩定匿名 ID，跨事件保持一致。 |
| `context.ip_address` | String | **必填** | 終端用戶的 IPv4 或 IPv6 位址。 |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.platform` | String | **必填** | `android`、`ios`、`web`。 |
| `context.app_version` | String | 建議 | 應用程式版本。 |
| `context.session_id` | String | 建議 | 工作階段識別碼。 |
| `context.is_first_open` | Boolean | 建議 | 是否為首次開啟。 |

參閱 [S2S JSON 和 Postback v2 範例](#app-open-example)。

## 資金 {#financial}

所有資金事件均需提供穩定的帳戶 ID 和終端用戶 IP。建議在可用且獲准時提供點擊 ID，匿名 ID 為選填，建議提供終端用戶的 `context.user_agent`。參閱[通用欄位與身份](/hk/tracking/events/common-fields)。

同一筆充值訂單的各階段使用同一個交易 ID。按產品和事件名稱去重。

### `deposit`

**接入要求 · 必填**

外部資金成功入帳且可用時發送。排除待處理或失敗的付款、促銷贈金和內部錢包轉帳。鏈上充值須達到適用的確認要求。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 穩定且唯一的來源交易 ID，同一筆充值訂單的各階段共用。 |
| `context.amount` | Number | **必填** | 原始充值金額。鏈上充值使用扣除手續費前的原資產金額。 |
| `context.currency` | String | **必填** | ISO 4217 幣別代碼或加密貨幣符號。 |
| `context.payment_method` | String | 建議 | 支付管道。使用穩定的廣告主自訂代碼，例如 `card_visa` 或 `usdt_trc20`。與接入聯絡人確認接受的值。 |

參閱 [S2S JSON 和 Postback v2 範例](#deposit-example)。

### `deposit_initiated`

**接入要求 · 建議**

提交充值訂單時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 穩定且唯一的來源交易 ID，同一筆充值訂單的各階段共用。 |
| `context.amount` | Number | **必填** | 申請充值金額。 |
| `context.currency` | String | **必填** | ISO 4217 幣別代碼或加密貨幣符號。 |
| `context.payment_method` | String | 建議 | 支付管道。使用穩定的廣告主自訂代碼，例如 `card_visa` 或 `usdt_trc20`。與接入聯絡人確認接受的值。 |

參閱 [S2S JSON 和 Postback v2 範例](#deposit-initiated-example)。

### `deposit_failed`

**接入要求 · 建議**

充值訂單失敗時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 穩定且唯一的來源交易 ID，同一筆充值訂單的各階段共用。 |
| `context.amount` | Number | **必填** | 申請充值金額。 |
| `context.currency` | String | **必填** | ISO 4217 幣別代碼或加密貨幣符號。 |
| `context.payment_method` | String | 建議 | 支付管道。使用穩定的廣告主自訂代碼，例如 `card_visa` 或 `usdt_trc20`。與接入聯絡人確認接受的值。 |
| `context.failure_reason` | String | **必填** | `insufficient_funds`、`declined_by_issuer`、`network_error`、`fraud_blocked`、`amount_limit` 或 `unknown`。 |

參閱 [S2S JSON 和 Postback v2 範例](#deposit-failed-example)。

### `withdraw`

**接入要求 · 建議**

外部提款成功完成時發送。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 穩定且唯一的來源交易 ID。 |
| `context.amount` | Number | **必填** | 原始提款金額。 |
| `context.currency` | String | **必填** | ISO 4217 幣別代碼或加密貨幣符號。 |

參閱 [S2S JSON 和 Postback v2 範例](#withdraw-example)。

### `withdraw_rejected`

**接入要求 · 建議**

提款申請被正式拒絕時發送。終端用戶 IP 使用原始提款申請的 IP。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 穩定且唯一的來源交易 ID。 |
| `context.amount` | Number | **必填** | 遭拒絕的提款金額。 |
| `context.currency` | String | **必填** | ISO 4217 幣別代碼或加密貨幣符號。 |
| `context.rejection_reason` | String | **必填** | `bonus_terms_violation`、`wagering_not_met`、`multi_account`、`suspected_fraud`、`kyc_required`、`payment_risk`、`aml_flag`、`manual_review` 或 `other`。僅在正式拒絕後使用 `manual_review`。 |

參閱 [S2S JSON 和 Postback v2 範例](#withdraw-rejected-example)。

## 編碼範例 {#encoding-examples}

以下範例使用合成值。正式填報時使用實際發生時間、身份和業務值。Postback 範例使用 dry run，請使用確認的 origin、Connection ID 和密鑰。

### 註冊範例 {#registration-example}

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

```bash [Postback v2 查詢參數]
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

### login 編碼範例 {#login-example}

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

### deposit 編碼範例 {#deposit-example}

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

### deposit_initiated 編碼範例 {#deposit-initiated-example}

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

### deposit_failed 編碼範例 {#deposit-failed-example}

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

### withdraw 編碼範例 {#withdraw-example}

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

### withdraw_rejected 編碼範例 {#withdraw-rejected-example}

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

### app_install 編碼範例 {#app-install-example}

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

### app_open 編碼範例 {#app-open-example}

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

### email_verified 編碼範例 {#email-verified-example}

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

### phone_verified 編碼範例 {#phone-verified-example}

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
