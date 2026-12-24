---
title: Web 追踪器 SDK 参考
description: Web 追踪器 SDK — trackRegister、trackDeposit、trackEnterGame 等方法。
---

# Web 追踪器 SDK 参考

在 SDK 加载并初始化后使用本参考。先注册，再按发生顺序追踪下游动作，以便更清晰的归因。

## 事件上报 API

### trackRegister

绑定首个唯一用户标识符；之后所有事件将关联到此账户。

```js
tracker.trackRegister('user_123', {
  identifier: 'hashed_email_or_phone'
});
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用户 ID。 |
| identifier | string | 否 | 用于去重的哈希邮箱或手机号。 |

### trackDeposit

记录资金流入，用于转化和风险分析。

```js
tracker.trackDeposit('user_123', {
  currency: 'USDT',
  network: 'TRON',
  amount: 100
});
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用户 ID。 |
| currency | string | 是 | 货币代码，如 `USDT`。 |
| network | string | 是 | 支付通道或链，如 `TRON`。 |
| amount | number | 是 | 金额。 |

### trackEnter

用户点击按钮或链接时，调用此方法上报 `enter` 事件。以下示例记录已登录用户点击**开始免费试用**的操作。

```js
tracker.trackEnter('user_123', {
  cta_id: 'start_trial',
  cta_name: 'Start free trial',
  destination: '/trial'
});
```

请传入稳定的用户 ID。匿名访客请传 `null`，这会清除追踪器当前的用户 ID。

事件数据中只有 `cta_id` 必填。请为每个按钮或链接分配固定的 ID。还可以传入按钮或链接的文字（`cta_name`）及目标路径（`destination`）。页面跳转由你的网站处理。

### trackEnterGame

玩家开始游戏时调用 `trackEnterGame`。上报 `enter_game` 事件时，用户 ID 和以下四个游戏字段均为必填项。

```js
tracker.trackEnterGame('user_123', {
  currency: 'USDT',
  game_provider: 'provider_xyz',
  game_id: 'gamer_123',
  game_name: 'My Awesome Game'
});
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用户 ID。 |
| currency | string | 是 | 所选面额。 |
| game_provider | string | 是 | 提供商或合作伙伴名称。 |
| game_id | string | 是 | 内部游戏或功能 ID。 |
| game_name | string | 是 | 游戏或体验显示名称。 |

### trackLogin

确认回访用户并继续同一账户会话。

```js
tracker.trackLogin('user_123');
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user_id | string | 是 | 唯一用户 ID。 |

### trackDownloadClick

标记用户从页面触发下载或跳转应用商店时。

```js
tracker.trackDownloadClick('user_123', {
  store_type: 'App Store'
});
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user_id | string | 否 | 唯一用户 ID。 |
| store_type | string | 否 | 下载渠道，如 App Store 或 Play Store。 |
| target | string | 否 | 本次点击把用户带去哪里，如 `af`（AppsFlyer 点击链接）或 `fallback`（你自己的商店/落地链接），便于与 MMP 的点击数对账。未传则事件中不含该字段。需 SDK 1.4.5 及以上。 |

### trackDownloadClickRegister

标记用户在注册流程中触发下载或跳转应用商店时。

```js
tracker.trackDownloadClickRegister('user_123', {
  store_type: 'App Store',
  identifier: 'hashed_email_or_phone'
});
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user_id | string | 否 | 唯一用户 ID。 |
| store_type | string | 否 | 下载渠道，如 App Store 或 Play Store。 |
| identifier | string | 否 | 哈希后的邮箱或电话号码。 |
| target | string | 否 | 本次点击把用户带去哪里，如 `af`（AppsFlyer 点击链接）或 `fallback`（你自己的商店/落地链接），便于与 MMP 的点击数对账。未传则事件中不含该字段。需 SDK 1.4.5 及以上。 |

### trackCustomEvent

添加业务特定事件，如任务完成或物品购买。

```js
tracker.trackCustomEvent('custom_event_type', {
  event_detail: 'value'
});
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| event_type | string | 是 | 自定义事件名称。 |
| payload | object | 否 | 事件的键值对载荷。 |

## 工具参考

### getClickid()

返回 UTM 数据中存储的 `clickid`。若 URL 包含 `?clickid=...`，SDK 会自动提取并保存。

点击 ID 保存在第一方 cookie 中，有效期 30 天，与[归因窗口](/cn/tracking/core-concepts#_3-the-attribution-window)一致。在 iOS / Safari 上，受 ITP 限制，它可能更早被清除。请在用户注册时调用此方法，并把返回值保存到该用户的记录上 —— 参见[在注册时保存点击 ID](/cn/tracking/web-tracker#how-it-attributes)。

```js
const clickid = tracker.getClickid();
if (clickid) {
  console.log('Click ID:', clickid);
}
```

返回：`string | null`

### getVersion()

返回当前 SDK 版本字符串。

```js
const version = tracker.getVersion();
console.log('SDK Version:', version);
```

返回：`string`

## 上报选项 {#delivery-options}

默认情况下，追踪器会在后台发送事件。如果需要等服务器响应后再跳转，请将 `{ immediate: true }` 作为**第三个参数**传入。没有事件数据时，第二个参数填 `{}`。

```js
const result = await tracker.trackLogin(userId, {}, { immediate: true });
```

SDK 没有设置超时时间，响应较慢时，页面跳转也会延迟。

| 选项 | 效果 |
| --- | --- |
| 默认 | 浏览器在后台发送事件。`queued: true` 表示浏览器已将事件加入发送队列。 |
| `immediate: true` | `await` 会等到收到响应或发生错误。`done: true` 表示服务器返回了成功响应。 |
