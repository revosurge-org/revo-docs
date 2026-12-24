---
title: Web 追蹤器 SDK 參考
description: Web 追蹤器 SDK — trackRegister、trackDeposit、trackEnterGame 等方法。
---

# Web 追蹤器 SDK 參考

在 SDK 載入並初始化後使用本參考。先註冊，再按發生順序追蹤下游動作，以便更清晰的歸因。

## 事件上報 API

### trackRegister

綁定首個唯一用戶識別碼；之後所有事件將連結到此帳戶。

```js
tracker.trackRegister('user_123', {
  identifier: 'hashed_email_or_phone'
});
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用戶 ID。 |
| identifier | string | 否 | 用於去重的雜湊電郵或手機號。 |

### trackDeposit

記錄資金流入，用於轉化及風險分析。

```js
tracker.trackDeposit('user_123', {
  currency: 'USDT',
  network: 'TRON',
  amount: 100
});
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用戶 ID。 |
| currency | string | 是 | 貨幣代碼，如 `USDT`。 |
| network | string | 是 | 支付通道或鏈，如 `TRON`。 |
| amount | number | 是 | 金額。 |

### trackEnter

用戶點擊按鈕或連結時，呼叫此方法上報 `enter` 事件。以下範例記錄已登入用戶點擊**開始免費試用**的操作。

```js
tracker.trackEnter('user_123', {
  cta_id: 'start_trial',
  cta_name: 'Start free trial',
  destination: '/trial'
});
```

請傳入穩定的用戶 ID。匿名訪客請傳入 `null`，這會清除追蹤器目前的用戶 ID。

事件資料中只有 `cta_id` 必填。請為每個按鈕或連結分配固定的 ID。你亦可傳入按鈕或連結的文字（`cta_name`）及目標路徑（`destination`）。頁面跳轉由你的網站處理。

### trackEnterGame

玩家開始遊戲時呼叫 `trackEnterGame`。上報 `enter_game` 事件時，用戶 ID 和以下四個遊戲欄位均為必填項。

```js
tracker.trackEnterGame('user_123', {
  currency: 'USDT',
  game_provider: 'provider_xyz',
  game_id: 'gamer_123',
  game_name: 'My Awesome Game'
});
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用戶 ID。 |
| currency | string | 是 | 所選面額。 |
| game_provider | string | 是 | 提供商或合作夥伴名稱。 |
| game_id | string | 是 | 內部遊戲或功能 ID。 |
| game_name | string | 是 | 遊戲或體驗顯示名稱。 |

### trackLogin

確認回訪用戶並繼續同一帳戶工作階段。

```js
tracker.trackLogin('user_123');
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用戶 ID。 |

### trackDownloadClick

標記用戶從頁面觸發下載或跳轉應用商店時。

```js
tracker.trackDownloadClick('user_123', {
  store_type: 'App Store'
});
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| user_id | string | 否 | 唯一用戶 ID。 |
| store_type | string | 否 | 下載渠道，如 App Store 或 Play Store。 |
| target | string | 否 | 本次點擊把用戶帶去哪裡，如 `af`（AppsFlyer 點擊連結）或 `fallback`（你自己的商店/落地連結），便於與 MMP 的點擊數對賬。未傳則事件中不含該欄位。需 SDK 1.4.5 或以上。 |

### trackDownloadClickRegister

標記用戶在註冊流程中觸發下載或跳轉應用商店時。

```js
tracker.trackDownloadClickRegister('user_123', {
  store_type: 'App Store',
  identifier: 'hashed_email_or_phone'
});
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| user_id | string | 否 | 唯一用戶 ID。 |
| store_type | string | 否 | 下載渠道，如 App Store 或 Play Store。 |
| identifier | string | 否 | 雜湊後的電郵或電話號碼。 |
| target | string | 否 | 本次點擊把用戶帶去哪裡，如 `af`（AppsFlyer 點擊連結）或 `fallback`（你自己的商店/落地連結），便於與 MMP 的點擊數對賬。未傳則事件中不含該欄位。需 SDK 1.4.5 或以上。 |

### trackCustomEvent

新增業務特定事件，如任務完成或物品購買。

```js
tracker.trackCustomEvent('custom_event_type', {
  event_detail: 'value'
});
```

| 參數 | 類型 | 必填 | 說明 |
| --- | --- | --- | --- |
| event_type | string | 是 | 自訂事件名稱。 |
| payload | object | 否 | 事件的鍵值對載荷。 |

## 工具參考

### getClickid()

回傳 UTM 數據中儲存的 `clickid`。若 URL 包含 `?clickid=...`，SDK 會自動擷取並儲存。

點擊 ID 保存在第一方 cookie 中，有效期 30 天，與[歸因窗口](/hk/tracking/core-concepts#_3-the-attribution-window)一致。在 iOS / Safari 上，受 ITP 限制，它可能更早被清除。請在用戶註冊時呼叫此方法，並把回傳值保存到該用戶的記錄上 —— 參閱[在註冊時保存點擊 ID](/hk/tracking/web-tracker#how-it-attributes)。

```js
const clickid = tracker.getClickid();
if (clickid) {
  console.log('Click ID:', clickid);
}
```

回傳：`string | null`

### getVersion()

回傳目前 SDK 版本字串。

```js
const version = tracker.getVersion();
console.log('SDK Version:', version);
```

回傳：`string`

## 上報選項 {#delivery-options}

追蹤器預設會在背景傳送事件。如果需要等伺服器回應後再跳轉，請將 `{ immediate: true }` 作為**第三個參數**傳入。沒有事件資料時，第二個參數填 `{}`。

```js
const result = await tracker.trackLogin(userId, {}, { immediate: true });
```

SDK 沒有設定逾時限制，回應較慢時，頁面跳轉也會延遲。

| 選項 | 效果 |
| --- | --- |
| 預設 | 瀏覽器在背景傳送事件。`queued: true` 表示瀏覽器已將事件加入傳送佇列。 |
| `immediate: true` | `await` 會等到收到回應或發生錯誤。`done: true` 表示伺服器傳回了成功回應。 |
