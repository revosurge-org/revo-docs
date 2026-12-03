---
title: "iGaming events"
description: "iGaming player lifecycle, gaming and bonus events with field definitions and S2S and Postback examples."
---

# iGaming events


**Audience:** Engineers, technical integrators for iGaming products

iGaming events (the `igaming` preset) cover the gaming vertical: extended user lifecycle, gaming, and bonus lifecycle.

> Note:
> iGaming is an **industry preset enabled by your Product’s market category**. Set the Product’s market category to iGaming to enable the corresponding industry events. See [Event catalog & validation](/en/tracking/events/catalog-validation).

S2S v3 and Partner Postback v2 share these event definitions. Every event also carries the [base properties](/en/tracking/events/common-fields) (event name, occurrence time, usable identity and applicable end-user IP). The tables below show event-specific fields and applicable shared-field requirements. Monetary fields on existing events use the accompanying `currency` and `is_crypto` fields.

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## Interactive explorer

Pick an event to preview its fields and copy an S2S JSON or cURL example.

<EventPayloadExplorer :events="s2sV3Events" scope="igaming" lang="en" />

## User Lifecycle

### `session_ended`

**Event requirement · Suggested**

Send when the session ends. Session duration can help predict player churn.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.session_id` | String | **Required** | Unique session identifier. |
| `context.duration_minutes` | Number | **Required** | Session duration in minutes. |

See the [S2S JSON and Postback v2 examples](#session-ended-example).

## Financial

<a id="deposit"></a>
<a id="deposit-initiated"></a>
<a id="deposit-failed"></a>
<a id="withdraw"></a>
<a id="withdraw-rejected"></a>
<a id="withdraw-rejected-encoding-example"></a>

The deposit and withdrawal events are defined in the [Standard financial events](/en/tracking/events/events-standard#financial). See the [rejected withdrawal example](/en/tracking/events/events-standard#withdraw-rejected-example).

## Gaming

### `bet`

**Event requirement · Strongly suggested**

Send when the bet is settled. Report the total stake, the outcome, and the player's signed net result together.

> Note:
> For `bet`, `context.ip_address` is **downgraded to Suggested**, since bets often arrive from a game server without the end-user IP.

| Field | Type | Requirement | Description |
|-------|------|-------------|-------------|
| `context.transaction_id` | String | **Required** | Unique bet / ticket ID (PK). |
| `context.game_type` | String | **Required** | Canonical game type — see values below. |
| `context.game_provider` | String | **Required** | e.g. `Pragmatic Play`, `Evolution Gaming`. |
| `context.amount` | Number | **Required** | Total stake (monetary). |
| `context.currency` | String | **Required** | Original stake currency, as an ISO 4217 code or crypto symbol. |
| `context.bet_result` | String | **Required** | One of `win` · `loss`. |
| `context.bet_result_amount` | Number | **Required** | Net outcome — positive = win, negative = loss (monetary). |
| `context.user_agent` | String | Suggested | End-user browser or device User-Agent. |
| `context.is_free` | Boolean | Suggested | Free-bet token (excluded from LTV). |
| `context.is_crypto` | Boolean | Suggested | `true` for crypto. |

#### `game_type` values

`context.game_type` (String, **Required**) resolves to one of the **canonical types** below. Send either the canonical key or any of its aliases — both are accepted and normalize to the same canonical type.

| `game_type` | Accepted aliases |
|-------------|------------------|
| `slot` | `slot` · `pachinko` |
| `live_casino` | `live` · `gameshow` |
| `sportsbook` | `sport` · `cockfight` |
| `fishing` | `fish` · `arcade` |
| `table_games` | `baccarat` · `blackjack` · `roulette` · `dice` · `card` · `table` |
| `poker` | `poker` |
| `lottery` | `lottery` · `bingo` · `instant` |
| `esports` | `esport` |
| `crash` | `crash` · `aviator` |

`game_type` is validated — send a canonical key or one of its listed aliases; unknown values are rejected.

Use `win` or `loss` only for settled bets with that outcome. Confirm how to report voids, refunds, draws, and free bets with your integration team before sending them.

See the [S2S JSON and Postback v2 examples](#bet-example).

### `lottery_ticket_settled` {#lottery-ticket-settled}

**Strongly suggested for LOTTE lottery products.** Send when the lottery result is final and the purchase is fully settled, including purchases with no winnings.

Send the [common fields](/en/tracking/events/common-fields). A stable `identity.client_user_id` is required. `identity.anonymous_id` is optional and can help stitch events. `identity.click_id`, `context.ip_address` and `context.user_agent` are suggested. Use the actual end-user IP when available.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **Required** | Same transaction ID as the original purchase. |
| `context.amount` | Number | **Required** | Original purchase amount. |
| `context.currency` | String | **Required** | Original purchase currency. |
| `context.result_amount` | Number | **Required** | Signed net result for the player in the original purchase currency. Positive means gain and negative means loss. |
| `context.lottery_name` | String | **Required** | Lottery product name, such as `1 Minute Lottery`. |

See the [S2S JSON example](#lottery-ticket-settled-encoding-example).

<a id="bonus-lifecycle"></a>
<a id="bonus-offered"></a>
<a id="bonus-completed"></a>
<a id="bonus-cashed-out"></a>

## Bonus

Use `bonus_claimed` for a credited bonus. The former `bonus_offered`, `bonus_completed` and `bonus_cashed_out` events are retired.

### `bonus_claimed`

A single bonus is successfully credited.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.currency` | String | **Required** | ISO 4217 fiat currency for all monetary values in this event. |
| `context.bonus_id` | String | **Required** | Individual credited bonus instance ID, not a campaign or template ID. |
| `context.bonus_type` | String | Suggested | `welcome`, `deposit_match`, `no_deposit`, `free_spins`, `cashback`, `reload`, `referral`, `vip`, `other` |
| `context.bonus_value_granted` | Number | **Required** | Value actually credited, not estimated potential winnings. For free spins, use the source's explicitly defined credited valuation; never encode an unknown value as 0 |
| `context.wagering_requirement` | Number | **Optional** | Required when wagering requirements apply; use the eligible-wagering target calculated by the terms engine. Use 0 only when no requirement is confirmed, never for unknown requirements. Do not universally assume bonus value multiplied by a multiplier |
| `context.wagering_multiplier` | Number | **Optional** | Describes the terms; the basis may be bonus-only, deposit plus bonus, or another amount. Not the sole source of truth |
| `context.bonus_expiry_time` | String | **Optional** | Required when an expiry applies; omit if there is none UTC ISO 8601 string; this is a context expiry value, not the envelope timestamp. |
| `context.claim_channel` | String | **Optional** | `in_app`, `email`, `push`, `sms`, `promo_code`, `affiliate`, `auto_grant` |
| `context.deposit_transaction_id` | String | **Optional** | Required when a specific successful deposit triggered the bonus; enables an exact deposit join |
| `context.deposit_amount` | Number | **Optional** | Successful deposit amount triggering this bonus, in the event currency; not the player's cumulative deposits |

Send this event when the bonus is actually credited, including an automatic grant. Use an individual bonus instance ID; no preceding bonus-offer event is required.


<a id="examples"></a>

## Encoding examples

Synthetic examples, not real advertiser data or a runtime validation result. Use actual occurrence times, identities and end-user IPs. Optional IDs are illustrative; do not fabricate missing values. Postback examples validate only (`dryrun=1`); use the confirmed origin and Connection credentials.

### bet encoding example {#bet-example}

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

### lottery_ticket_settled S2S example {#lottery-ticket-settled-encoding-example}

This purchase cost `100 INR` and had no winnings, so `result_amount` is `-100`.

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

### bonus_claimed encoding example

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

```bash [Postback v2 query]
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

### session_ended encoding example {#session-ended-example}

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
