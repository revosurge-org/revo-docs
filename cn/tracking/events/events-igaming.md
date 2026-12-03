---
title: iGaming 事件（v3）
sidebar_label: iGaming 事件
description: S2S v3 与 Partner Postback v2 共用的事件定义、字段表和编码示例。
---

# iGaming 事件

**受众：** 面向 iGaming 产品的工程师、技术集成方

iGaming 事件（`igaming` 预设）涵盖游戏垂直行业：扩展的用户生命周期、游戏和奖金生命周期。

> [!IMPORTANT]
> iGaming 预设由产品的市场类别启用。参见[事件目录与校验](./catalog-validation)。

详见[通用字段与身份](/cn/tracking/events/common-fields)。以下表格列出事件专属字段和适用的通用字段要求。

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## 交互式浏览器

选择一个事件以查看其字段和一个可直接发送的信封。切换“仅必填”，然后复制为 JSON 或 cURL。

<EventPayloadExplorer :events="s2sV3Events" scope="igaming" lang="cn" />

## 用户生命周期

### `session_ended`

**接入要求 · 建议**

会话结束时发送。会话时长可用于预测玩家流失。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.session_id` | String | **必填** | 唯一会话 ID。 |
| `context.duration_minutes` | Number | **必填** | 会话时长，单位为分钟。 |

参见 [S2S JSON 和 Postback v2 示例](#session-ended-example)。

## 资金

<a id="deposit"></a>
<a id="deposit-initiated"></a>
<a id="deposit-failed"></a>
<a id="withdraw"></a>
<a id="withdraw-rejected"></a>
<a id="withdraw-rejected-encoding-example"></a>

充值和提现事件的定义见[标准资金事件](/cn/tracking/events/events-standard#financial)。拒绝提现的示例见[标准编码示例](/cn/tracking/events/events-standard#withdraw-rejected-example)。

## 游戏

### `bet`

**接入要求 · 强烈建议**

投注结算后发送，同时上报总投注额、输赢结果及玩家的带符号净结算额。

> [!NOTE]
> 对于 `bet`，`context.ip_address` 会**降级为建议**，因为投注通常来自游戏服务器，没有终端用户 IP。

| 字段 | 类型 | 要求 | 说明 |
|-------|------|-------------|-------------|
| `context.transaction_id` | String | **必填** | 唯一投注/票据 ID（主键）。 |
| `context.game_type` | String | **必填** | 规范游戏类型——见下方取值。 |
| `context.game_provider` | String | **必填** | 例如 `Pragmatic Play`、`Evolution Gaming`。 |
| `context.amount` | Number | **必填** | 总投注额（货币）。 |
| `context.currency` | String | **必填** | 原投注币种，使用 ISO 4217 代码或加密货币符号。 |
| `context.bet_result` | String | **必填** | `win` · `loss` 之一。 |
| `context.bet_result_amount` | Number | **必填** | 净结果——正数 = 赢，负数 = 输（货币）。 |
| `context.user_agent` | String | 建议 | 终端用户浏览器或设备的 User-Agent。 |
| `context.is_free` | Boolean | 建议 | 免费投注令牌（从 LTV 中排除）。 |
| `context.is_crypto` | Boolean | 建议 | 加密货币为 `true`。 |

#### `game_type` 规范值 {#game-type-values}

`context.game_type`（String，**必填**）会归一化为下表中的**规范类型**。可以发送规范键本身，也可以发送它对应的任意别名，两者都会归一化为同一个规范类型。

| `game_type` | 可接受的别名（Aliases） |
|-------------|------------------|
| `slot` | `slot`（老虎机）· `pachinko`（弹珠机） |
| `live_casino` | `live`（真人）· `gameshow`（真人游戏秀） |
| `sportsbook` | `sport`（体育）· `cockfight`（斗鸡） |
| `fishing` | `fish`（捕鱼）· `arcade`（街机） |
| `table_games` | `baccarat`（百家乐）· `blackjack`（二十一点）· `roulette`（轮盘）· `dice`（骰宝）· `card`（纸牌）· `table`（桌台） |
| `poker` | `poker`（德州扑克） |
| `lottery` | `lottery`（彩票）· `bingo`（宾果）· `instant`（即开彩／刮刮乐） |
| `esports` | `esport`（电竞） |
| `crash` | `crash` · `aviator`（崩盘／坠机游戏） |

`game_type` 为受校验的字段——只能发送规范键或其所列别名，未登记的值会被拒收。

`win` 和 `loss` 仅用于已有明确输赢结果的已结算投注。作废、退款、和局和免费投注的上报方式，请在发送前与接入团队确认。

参见 [S2S JSON 和 Postback v2 示例](#bet-example)。

### `lottery_ticket_settled` {#lottery-ticket-settled}

**强烈建议 LOTTE 彩票产品接入。** 开奖结果确认且购票交易完成结算后发送，未中奖的交易也要发送。

按[通用字段](/cn/tracking/events/common-fields)填写。必须提供稳定的账号 ID `identity.client_user_id`。`identity.anonymous_id` 为选填，可用于串联事件。建议提供 `identity.click_id`、`context.ip_address` 和 `context.user_agent`。有 IP 时填写实际终端用户 IP。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **必填** | 使用原始购票交易的 ID。 |
| `context.amount` | Number | **必填** | 原始购票金额。 |
| `context.currency` | String | **必填** | 原始购票币种。 |
| `context.result_amount` | Number | **必填** | 以原始购票币种计的玩家净结算额。正数表示获利，负数表示亏损。 |
| `context.lottery_name` | String | **必填** | 彩票产品名称，例如 `1 Minute Lottery`。 |

参见 [S2S JSON 示例](#lottery-ticket-settled-encoding-example)。

## 奖金生命周期

<a id="bonus-offered"></a>
<a id="bonus-completed"></a>
<a id="bonus-cashed-out"></a>

使用 `bonus_claimed` 上报实际入账奖金。原有的 `bonus_offered`、`bonus_completed` 和 `bonus_cashed_out` 已停用。

### `bonus_claimed`

单笔奖金实际入账时发送，包括自动发放。使用单笔奖金的 ID，无需先发送奖金优惠事件。

| 字段 | 类型 | 要求 | 说明 |
| --- | --- | --- | --- |
| `context.currency` | String | **必填** | ISO 4217 法币代码，适用于本事件的所有金额。 |
| `context.bonus_id` | String | **必填** | 实际入账的单笔奖金 ID。 |
| `context.bonus_type` | String | 建议 | `welcome`、`deposit_match`、`no_deposit`、`free_spins`、`cashback`、`reload`、`referral`、`vip`、`other`。 |
| `context.bonus_value_granted` | Number | **必填** | 实际入账价值。免费旋转使用来源系统定义的入账估值。 |
| `context.wagering_requirement` | Number | 适用时必填 | 条款引擎计算的有效流水目标。只有确定没有要求时才填 `0`。 |
| `context.wagering_multiplier` | Number | 选填 | 条款中的流水倍数。流水计算基数由实际条款决定。 |
| `context.bonus_expiry_time` | String | 适用时必填 | UTC ISO 8601 到期时间。 |
| `context.claim_channel` | String | 选填 | `in_app`、`email`、`push`、`sms`、`promo_code`、`affiliate`、`auto_grant`。 |
| `context.deposit_transaction_id` | String | 适用时必填 | 触发奖金的成功充值 ID。 |
| `context.deposit_amount` | Number | 选填 | 触发本次奖金的成功充值金额，使用事件币种。 |

## 编码示例 {#encoding-examples}

以下示例使用合成值。正式填报时使用实际发生时间、身份和业务值。Postback 示例使用 dry run，请使用确认的 origin、Connection ID 和密钥。

### bet 编码示例 {#bet-example}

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

### lottery_ticket_settled S2S 示例 {#lottery-ticket-settled-encoding-example}

这笔交易花费 `100 INR` 且未中奖，因此 `result_amount` 为 `-100`。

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

### bonus_claimed 编码示例 {#bonus-claimed-encoding-example}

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

```bash [Postback v2 查询参数]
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

### session_ended 编码示例 {#session-ended-example}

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
