---
title: iGaming 事件 (v3)
sidebar_label: iGaming 事件
description: S2S v3 與 Partner Postback v2 共用的事件定義、欄位表和編碼範例。
---

# iGaming 事件

**對象：** iGaming 產品的工程師、技術整合人員

iGaming 事件（`igaming` 預設集）涵蓋遊戲垂直領域：擴充的用戶生命週期、遊戲及獎金生命週期。

> [!IMPORTANT]
> iGaming 預設集由產品的市場類別啟用。請參閱[事件目錄與驗證](./catalog-validation)。

詳見[通用欄位與身份](/hk/tracking/events/common-fields)。以下表格列出事件專屬欄位和適用的通用欄位要求。

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## 互動式瀏覽器

選擇一個事件以查看其欄位及一個可直接傳送的信封。切換「僅必填」，然後複製為 JSON 或 cURL。

<EventPayloadExplorer :events="s2sV3Events" scope="igaming" lang="hk" />

## 用戶生命週期

### `session_ended`

**接入要求 · 建議**

工作階段結束時發送。工作階段時長可用於預測玩家流失。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.session_id` | String | **必填** | 唯一工作階段 ID。 |
| `context.duration_minutes` | Number | **必填** | 工作階段時長，單位為分鐘。 |

參閱 [S2S JSON 和 Postback v2 範例](#session-ended-example)。

## 資金

<a id="deposit"></a>
<a id="deposit-initiated"></a>
<a id="deposit-failed"></a>
<a id="withdraw"></a>
<a id="withdraw-rejected"></a>
<a id="withdraw-rejected-encoding-example"></a>

充值和提款事件的定義見[標準資金事件](/hk/tracking/events/events-standard#financial)。拒絕提款的範例見[標準編碼範例](/hk/tracking/events/events-standard#withdraw-rejected-example)。

## 遊戲

### `bet`

**接入要求 · 強烈建議**

投注結算後發送，同時回傳總投注額、輸贏結果及玩家的帶符號淨結算額。

> [!NOTE]
> 對於 `bet`，`context.ip_address` 會**降級為建議**，因為投注通常從遊戲伺服器傳來，沒有終端用戶 IP。

| 欄位 | 類型 | 要求 | 說明 |
|-------|------|-------------|-------------|
| `context.transaction_id` | String | **必填** | 唯一投注／票券 ID（PK）。 |
| `context.game_type` | String | **必填** | 規範遊戲類型 — 見下方取值。 |
| `context.game_provider` | String | **必填** | 例如 `Pragmatic Play`、`Evolution Gaming`。 |
| `context.amount` | Number | **必填** | 總注額（貨幣）。 |
| `context.currency` | String | **必填** | 原投注幣別，使用 ISO 4217 代碼或加密貨幣符號。 |
| `context.bet_result` | String | **必填** | `win` · `loss` 其中之一。 |
| `context.bet_result_amount` | Number | **必填** | 淨結果 — 正數 = 贏，負數 = 輸（貨幣）。 |
| `context.user_agent` | String | 建議 | 終端用戶瀏覽器或裝置的 User-Agent。 |
| `context.is_free` | Boolean | 建議 | 免費投注 token（從 LTV 中排除）。 |
| `context.is_crypto` | Boolean | 建議 | 加密貨幣為 `true`。 |

#### `game_type` 規範值 {#game-type-values}

`context.game_type`（String，**必填**）會正規化為下表中的**規範類型**。可以發送規範鍵本身，也可以發送它對應的任意別名，兩者都會正規化為同一個規範類型。

| `game_type` | 可接受的別名（Aliases） |
|-------------|------------------|
| `slot` | `slot`（老虎機）· `pachinko`（彈珠機） |
| `live_casino` | `live`（真人）· `gameshow`（真人遊戲秀） |
| `sportsbook` | `sport`（體育）· `cockfight`（鬥雞） |
| `fishing` | `fish`（捕魚）· `arcade`（街機） |
| `table_games` | `baccarat`（百家樂）· `blackjack`（二十一點）· `roulette`（輪盤）· `dice`（骰寶）· `card`（紙牌）· `table`（桌檯） |
| `poker` | `poker`（德州撲克） |
| `lottery` | `lottery`（彩票）· `bingo`（賓果）· `instant`（即開彩／刮刮樂） |
| `esports` | `esport`（電競） |
| `crash` | `crash` · `aviator`（崩盤／墜機遊戲） |

`game_type` 為受校驗的欄位——只能發送規範鍵或其所列別名，未登記的值會被拒收。

`win` 和 `loss` 僅用於已有明確輸贏結果的已結算投注。作廢、退款、和局和免費投注的回傳方式，請在發送前與接入團隊確認。

參閱 [S2S JSON 和 Postback v2 範例](#bet-example)。

### `lottery_ticket_settled` {#lottery-ticket-settled}

**強烈建議 LOTTE 彩票產品接入。** 開獎結果確認且購票交易完成結算後發送，未中獎的交易也要發送。

按[通用欄位](/hk/tracking/events/common-fields)填寫。必須提供穩定的帳戶 ID `identity.client_user_id`。`identity.anonymous_id` 為選填，可用於串聯事件。建議提供 `identity.click_id`、`context.ip_address` 和 `context.user_agent`。有 IP 時填寫實際終端用戶 IP。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 使用原始購票交易的 ID。 |
| `context.amount` | Number | **必填** | 原始購票金額。 |
| `context.currency` | String | **必填** | 原始購票幣別。 |
| `context.result_amount` | Number | **必填** | 以原始購票幣別計的玩家淨結算額。正數表示獲利，負數表示虧損。 |
| `context.lottery_name` | String | **必填** | 彩票產品名稱，例如 `1 Minute Lottery`。 |

參閱 [S2S JSON 範例](#lottery-ticket-settled-encoding-example)。

## 獎金生命週期

<a id="bonus-offered"></a>
<a id="bonus-completed"></a>
<a id="bonus-cashed-out"></a>

使用 `bonus_claimed` 上報實際入賬獎金。原有的 `bonus_offered`、`bonus_completed` 和 `bonus_cashed_out` 已停用。

### `bonus_claimed`

單筆獎金實際入帳時傳送，包括自動發放。使用單筆獎金的 ID，無需先傳送獎金優惠事件。

| 欄位 | 類型 | 要求 | 說明 |
| --- | --- | --- | --- |
| `context.currency` | String | **必填** | ISO 4217 法幣代碼，適用於此事件的所有金額。 |
| `context.bonus_id` | String | **必填** | 實際入帳的單筆獎金 ID。 |
| `context.bonus_type` | String | 建議 | `welcome`、`deposit_match`、`no_deposit`、`free_spins`、`cashback`、`reload`、`referral`、`vip`、`other`。 |
| `context.bonus_value_granted` | Number | **必填** | 實際入帳價值。免費旋轉使用來源系統定義的入帳估值。 |
| `context.wagering_requirement` | Number | 適用時必填 | 條款引擎計算的有效流水目標。只有確認無要求時才填 `0`。 |
| `context.wagering_multiplier` | Number | 選填 | 條款中的流水倍數。流水計算基數由實際條款決定。 |
| `context.bonus_expiry_time` | String | 適用時必填 | UTC ISO 8601 到期時間。 |
| `context.claim_channel` | String | 選填 | `in_app`、`email`、`push`、`sms`、`promo_code`、`affiliate`、`auto_grant`。 |
| `context.deposit_transaction_id` | String | 適用時必填 | 觸發獎金的成功充值 ID。 |
| `context.deposit_amount` | Number | 選填 | 觸發這筆獎金的成功充值金額，使用事件幣別。 |

## 編碼範例 {#encoding-examples}

以下範例使用合成值。正式填報時使用實際發生時間、身份和業務值。Postback 範例使用 dry run，請使用確認的 origin、Connection ID 和密鑰。

### bet 編碼範例 {#bet-example}

::: code-group

```json [S2S JSON]
{
  "event": "bet",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "transaction_id": "bet_001",
    "amount": 100,
    "currency": "INR",
    "bet_result": "loss",
    "bet_result_amount": -100,
    "game_type": "slot",
    "game_provider": "example_provider",
    "is_free": false,
    "is_crypto": false
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-bet-001' \
  --data-urlencode 'event=bet' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.transaction_id=bet_001' \
  --data-urlencode 'context.amount=100' \
  --data-urlencode 'context.currency=INR' \
  --data-urlencode 'context.bet_result=loss' \
  --data-urlencode 'context.bet_result_amount=-100' \
  --data-urlencode 'context.game_type=slot' \
  --data-urlencode 'context.game_provider=example_provider' \
  --data-urlencode 'context.is_free=false' \
  --data-urlencode 'context.is_crypto=false'
```

:::

### lottery_ticket_settled S2S 範例 {#lottery-ticket-settled-encoding-example}

這筆交易花費 `100 INR` 且未中獎，因此 `result_amount` 為 `-100`。

```json
{
  "event": "lottery_ticket_settled",
  "timestamp": 1795737600000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0",
    "transaction_id": "lottery_purchase_001",
    "amount": 100,
    "currency": "INR",
    "result_amount": -100,
    "lottery_name": "1 Minute Lottery"
  }
}
```

### bonus_claimed 編碼範例 {#bonus-claimed-encoding-example}

::: code-group

```json [S2S JSON]
{
  "event": "bonus_claimed",
  "timestamp": 1793870100000,
  "identity": {
    "client_user_id": "player_12345",
    "click_id": "RS_clk_example_001",
    "anonymous_id": "anon_example_001"
  },
  "context": {
    "ip_address": "203.0.113.10",
    "currency": "USD",
    "bonus_id": "bonus_instance_98765",
    "bonus_type": "deposit_match",
    "bonus_value_granted": 50.0,
    "wagering_multiplier": 30,
    "wagering_requirement": 1500.0,
    "bonus_expiry_time": "2026-11-12T09:15:00Z",
    "claim_channel": "in_app",
    "deposit_transaction_id": "dep_000456",
    "deposit_amount": 50.0
  }
}
```

```bash [Postback v2 查詢參數]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-bonus_claimed-001' \
  --data-urlencode 'event=bonus_claimed' \
  --data-urlencode 'timestamp=1793870100000' \
  --data-urlencode 'identity.client_user_id=player_12345' \
  --data-urlencode 'identity.click_id=RS_clk_example_001' \
  --data-urlencode 'identity.anonymous_id=anon_example_001' \
  --data-urlencode 'context.ip_address=203.0.113.10' \
  --data-urlencode 'context.currency=USD' \
  --data-urlencode 'context.bonus_id=bonus_instance_98765' \
  --data-urlencode 'context.bonus_type=deposit_match' \
  --data-urlencode 'context.bonus_value_granted=50.0' \
  --data-urlencode 'context.wagering_multiplier=30' \
  --data-urlencode 'context.wagering_requirement=1500.0' \
  --data-urlencode 'context.bonus_expiry_time=2026-11-12T09:15:00Z' \
  --data-urlencode 'context.claim_channel=in_app' \
  --data-urlencode 'context.deposit_transaction_id=dep_000456' \
  --data-urlencode 'context.deposit_amount=50.0'
```

:::

### session_ended 編碼範例 {#session-ended-example}

::: code-group

```json [S2S JSON]
{
  "event": "session_ended",
  "timestamp": 1795651200000,
  "identity": {
    "client_user_id": "user_123",
    "click_id": "RS_clk_example",
    "anonymous_id": "anon_123"
  },
  "context": {
    "ip_address": "192.0.2.1",
    "user_agent": "Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0",
    "session_id": "sess_001",
    "duration_minutes": 60
  }
}
```

```bash [Postback v2 query]
curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events" \
  --data-urlencode "k=$POSTBACK_KEY" \
  --data-urlencode 'dryrun=1' \
  --data-urlencode 'event_id=example-session_ended-001' \
  --data-urlencode 'event=session_ended' \
  --data-urlencode 'timestamp=1795651200000' \
  --data-urlencode 'identity.client_user_id=user_123' \
  --data-urlencode 'identity.click_id=RS_clk_example' \
  --data-urlencode 'identity.anonymous_id=anon_123' \
  --data-urlencode 'context.ip_address=192.0.2.1' \
  --data-urlencode 'context.user_agent=Mozilla/5.0 (Linux; Android 14) ExampleApp/2.0' \
  --data-urlencode 'context.session_id=sess_001' \
  --data-urlencode 'context.duration_minutes=60'
```

:::
