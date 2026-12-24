---
title: "Web Tracker SDK Reference"
description: "Web Tracker SDK method signatures, arguments and examples for browser events and click IDs."
---

# Web Tracker SDK Reference


Use this reference after the SDK is loaded and initialized. Start with registration, then track downstream actions in the order they occur for clearer attribution.

## Event reporting APIs

### trackRegister

Bind the first unique user identifier; all later events attach to this account.

```js
tracker.trackRegister('user_123', {
  identifier: 'hashed_email_or_phone'
});
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| user_id | string | Yes | Unique user ID. |
| identifier | string | No | Hashed email or phone for de-duplication. |

### trackDeposit

Record money moving in for conversion and risk analysis.

```js
tracker.trackDeposit('user_123', {
  currency: 'USDT',
  network: 'TRON',
  amount: 100
});
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| user_id | string | Yes | Unique user ID. |
| currency | string | Yes | Currency code, e.g., `USDT`. |
| network | string | Yes | Payment rail or chain, e.g., `TRON`. |
| amount | number | Yes | Amount value. |

### trackEnter

Record an `enter` event when someone clicks a button or link. For example, a signed-in user clicks **Start free trial**.

```js
tracker.trackEnter('user_123', {
  cta_id: 'start_trial',
  cta_name: 'Start free trial',
  destination: '/trial'
});
```

Use a stable account ID or pass `null` for an anonymous visitor. Passing `null` clears the current user ID.

Only `cta_id` is required in the event data. Give each button or link a stable ID. You can also include the label (`cta_name`) and the path it opens (`destination`). Your site handles navigation.

### trackEnterGame

Call `trackEnterGame` when a player starts a game. The `enter_game` event requires the user ID and all four game fields.

```js
tracker.trackEnterGame('user_123', {
  currency: 'USDT',
  game_provider: 'provider_xyz',
  game_id: 'gamer_123',
  game_name: 'My Awesome Game'
});
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| user_id | string | Yes | Unique user ID. |
| currency | string | Yes | Selected denomination. |
| game_provider | string | Yes | Provider or partner name. |
| game_id | string | Yes | Internal game or feature ID. |
| game_name | string | Yes | Game or experience display name. |

### trackLogin

Confirm returning users and continue the same account session.

```js
tracker.trackLogin('user_123');
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| user_id | string | Yes | Unique user ID. |

### trackDownloadClick

Mark when a user triggers a download or store jump from the page.

```js
tracker.trackDownloadClick('user_123', {
  store_type: 'App Store'
});
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| user_id | string | No | Unique user ID. |
| store_type | string | No | Channel of the download, e.g., App Store or Play Store. |
| target | string | No | Where the tap sends the user, e.g. `af` (an AppsFlyer click link) or `fallback` (your own store/offer link), so download clicks can be reconciled against your MMP's click count. Omitted from the event when not set. Requires SDK 1.4.5+. |

### trackDownloadClickRegister

Mark when a user triggers a download or store jump tied to a registration flow.

```js
tracker.trackDownloadClickRegister('user_123', {
  store_type: 'App Store',
  identifier: 'hashed_email_or_phone'
});
```

| Parameter  | Type   | Required | Description                                                                                                                                                                                                                                 |
| ---------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| user_id    | string | No       | Unique user ID.                                                                                                                                                                                                                             |
| store_type | string | No       | Channel of the download, e.g., App Store or Play Store.                                                                                                                                                                                     |
| identifier | string | No       | Hashed email or phone number.                                                                                                                                                                                                               |
| target     | string | No       | Where the tap sends the user, e.g. `af` (an AppsFlyer click link) or `fallback` (your own store/offer link), so download clicks can be reconciled against your MMP's click count. Omitted from the event when not set. Requires SDK 1.4.5+. |

### trackCustomEvent

Add business-specific events such as mission complete or item purchase.

```js
tracker.trackCustomEvent('custom_event_type', {
  event_detail: 'value'
});
```

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| event_type | string | Yes | Custom event name. |
| payload | object | No | Key-value payload for the event. |

## Utility reference

### getClickid()

Returns the stored `clickid` from UTM data. If the URL contains `?clickid=...`, the SDK extracts and saves it automatically.

The SDK reference documents a 30-day first-party cookie lifetime. Cookie storage duration is distinct from the campaign attribution window; check [Core concepts](/en/tracking/core-concepts#_3-the-attribution-window) for the attribution contract. On iOS / Safari, ITP may clear it sooner. Call this at registration and store the value on the user's record — see [Store the click ID at registration](/en/tracking/web-tracker/install#_4-connect-completed-actions).

```js
const clickid = tracker.getClickid();
if (clickid) {
  console.log('Click ID:', clickid);
}
```

Returns: `string | null`

### getVersion()

Returns the current SDK version string.

```js
const version = tracker.getVersion();
console.log('SDK Version:', version);
```

Returns: `string`

## Delivery options {#delivery-options}

By default, the tracker sends events in the background. To wait for a response before redirecting, pass `{ immediate: true }` as the **third argument**. Use `{}` for the second argument if you have no event data.

```js
const result = await tracker.trackLogin(userId, {}, { immediate: true });
```

The SDK has no timeout, so a slow request can delay the redirect.

| Option | What happens |
| --- | --- |
| Default | The browser sends the event in the background. `queued: true` means it accepted the event for sending. |
| `immediate: true` | `await` waits for a response or an error. `done: true` means the server responded successfully. |
