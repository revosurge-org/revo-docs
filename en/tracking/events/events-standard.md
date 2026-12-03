---
title: "Standard events"
description: "Standard registration, consent, app lifecycle and financial event fields with S2S and Postback examples."
---

# Standard events


**Audience:** Engineers, technical integrators

Standard events (the `general.core` preset) are **auto-enabled for every product** — no subscription needed. They cover user lifecycle, verification & consent, app lifecycle, and financial events. For gaming-specific events see [iGaming events](/en/tracking/events/events-igaming).

For crypto exchanges and wallets, see [Crypto events](/en/tracking/events/events-crypto).

S2S v3 and Partner Postback v2 share these event definitions. Every event also carries the [base properties](/en/tracking/events/common-fields) (event name, occurrence time, usable identity and applicable end-user IP). The tables below show event-specific fields and applicable shared-field requirements.

<script setup>
import { s2sV3Events } from '../../../.vitepress/theme/data/s2s-v3-events'
</script>

## Interactive explorer

Pick an event to preview its fields and copy an S2S JSON or cURL example.

<EventPayloadExplorer :events="s2sV3Events" scope="standard" lang="en" />

## User Lifecycle

### `register`

A new user account is created.

| Field | Type | Requirement | Description |
|-------|------|-------------|-------------|
| `context.user_agent` | String | Suggested | Browser / device user-agent string. |
| `context.privacy.email_hash` | String | Suggested | SHA-256 of email (lowercased & trimmed). Never plaintext. |
| `context.privacy.phone_hash` | String | Suggested | SHA-256 of E.164-normalized phone. Never plaintext. |
| `context.privacy.marketing_consent` | Boolean | Suggested | Whether the user consents to marketing. |
| `context.attribution.install_source` | String | Suggested | Install / acquisition source. |
| `context.phone_country_code` | String | Suggested | E.164 country calling code (e.g. `+55`). |
| `context.consent_timestamp` | Number | Suggested | Last consent change, UTC ms. |
| `context.attribution.utm_source` | String | Suggested | UTM source. |
| `context.attribution.utm_medium` | String | Suggested | UTM medium. |
| `context.attribution.utm_campaign` | String | Suggested | UTM campaign. |
| `context.attribution.utm_content` | String | Suggested | UTM content. |
| `context.attribution.utm_term` | String | Suggested | UTM term. |

| `context.device_brand` | String | Suggested | Brand of the device used to complete registration, e.g. Apple or Samsung. |
| `context.device_model` | String | Suggested | Reported model identifier of the registration device; preserve the original value, e.g. `iPhone15,3` or `SM-S918B/DS`. |
| `context.platform` | String | Suggested | Registration environment: one of `web` · `android` · `ios`. |
| `context.os` | String | Suggested | Operating system of the registration device, e.g. Android, iOS, Windows, Linux or Mac OS X. These examples are not a closed enum. |

### `referral_register`

A registration attributed to a referral — carries the referrer's user id.

| Field | Type | Requirement | Description |
|-------|------|-------------|-------------|
| `context.referral_client_user_id` | String | Suggested | The referrer's `client_user_id` (the user who referred this registration). |

| `context.device_brand` | String | Suggested | Brand of the **new user's** registration device, e.g. Apple or Samsung. |
| `context.device_model` | String | Suggested | Reported model identifier of the **new user's** registration device; preserve the original value, e.g. `iPhone15,3` or `SM-S918B/DS`. |
| `context.platform` | String | Suggested | Environment in which the **new user** completed registration: one of `web` · `android` · `ios`. |
| `context.os` | String | Suggested | Operating system of the **new user's** registration device, e.g. Android, iOS, Windows, Linux or Mac OS X. These examples are not a closed enum. |

### Registration device collection {#registration-device}

These four device fields apply to both `register` and `referral_register` through S2S v3 and [Partner Postback v2](/en/tracking/postback/v2-api#v2-registration-device). All four are **String / Suggested**: send the fields you can obtain. Omitting some or all of them does not reject an otherwise valid registration event. Supplied values must still satisfy their type and, for `platform`, the exact lowercase allowed values above.

- Capture the device actually used to complete **this registration**. For `referral_register`, `identity.client_user_id` identifies the newly registered user; `context.referral_client_user_id` identifies the referrer. The device fields describe the **new user**, not the referrer.
- Do not substitute a device from a different login. Capture the registration-time values even if delivery is delayed.
- Preserve the reported model identifier. Do not infer a specific model from screen resolution alone.
- Omit unavailable fields; do not send empty strings or `-`. The sender must enforce device ownership and this omission rule. The backend does not establish the actual source device or consistently remove placeholder strings.

To validate, dry-run each event with all four fields, with a subset, and with none. Check that original model identifiers survive in the echoed envelope. Wrong JSON types or an invalid `platform` return S2S `400 VALIDATION_ERROR`; Partner Postback v2 uses `422 VALIDATION_ERROR` for catalog type/enum violations. A successful synthetic request verifies acceptance, not that the real registration flow collects the correct device.

### `login`

A user authenticates into your platform.

| Field | Type | Requirement | Description |
|-------|------|-------------|-------------|
| `context.user_agent` | String | Suggested | Browser / device user-agent string. |

See the [S2S JSON and Postback v2 examples](#login-example).

## Verification & Consent

### `email_verified`

**Event requirement · Suggested**

Send when the user successfully verifies their email address.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.email_hash` | String | **Required** | SHA-256 of the lowercase, trimmed email address, encoded as 64 lowercase hexadecimal characters; never send plaintext. Send only when permitted. |

See the [S2S JSON and Postback v2 examples](#email-verified-example).

### `phone_verified`

**Event requirement · Suggested**

Send when the user successfully verifies their phone number.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.phone_hash` | String | **Required** | SHA-256 of the E.164-normalized phone number, including the leading plus sign, encoded as 64 lowercase hexadecimal characters; never send plaintext. Send only when permitted. |

See the [S2S JSON and Postback v2 examples](#phone-verified-example).

## App Lifecycle

> App lifecycle events are required for App products. Use the same stable account or anonymous identity across events.

### `app_install`

**Event requirement · Required for App Products**

Send once for the first real installation. Use a stable anonymous ID before registration. When `client_user_id` is absent, supply both `anonymous_id` and `click_id`.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `identity.client_user_id` | String | Suggested | Stable account ID, when available. |
| `identity.click_id` | String | Required without `client_user_id` | Original RevoSurge click ID; send when available and permitted. Does not replace account or anonymous identity. |
| `identity.anonymous_id` | String | Required without `client_user_id` | Stable anonymous ID before registration; use consistently across events. |
| `context.ip_address` | String | Suggested | End-user IPv4 or IPv6 address; never substitute server IP. |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.platform` | String | Suggested | `android`, `ios`, `web` (existing enum) |

See the [S2S JSON and Postback v2 examples](#app-install-example).

### `app_open`

**Event requirement · Required for App Products**

Send when the user launches the app. Supply a stable `anonymous_id` when `client_user_id` is absent.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `identity.client_user_id` | String | Suggested | Stable account ID, when available. |
| `identity.click_id` | String | Suggested | Original RevoSurge click ID; send when available and permitted. Does not replace account or anonymous identity. |
| `identity.anonymous_id` | String | Required without `client_user_id` | Stable anonymous ID before registration; use consistently across events. |
| `context.ip_address` | String | **Required** | End-user IPv4 or IPv6 address; never substitute server IP. |
| `context.user_agent` | String | Suggested | End-user browser or device user agent. |
| `context.platform` | String | **Required** | `android`, `ios`, `web` (existing enum). |
| `context.app_version` | String | Suggested | Application version |
| `context.session_id` | String | Suggested | Session identifier |
| `context.is_first_open` | Boolean | Suggested | Whether this is the first open |

See the [S2S JSON and Postback v2 examples](#app-open-example).

## Financial {#financial}

For every financial event, send a stable account ID and the end-user IP. A click ID is suggested when available and permitted, a genuine anonymous ID is optional, and the end-user `context.user_agent` is suggested. See [Common fields & identity](/en/tracking/events/common-fields).

Use the same transaction ID across stages of a single deposit order. Deduplicate within each Product and event name.

### `deposit`

**Event requirement · Required**

Send when external funds are credited and available. Exclude pending and failed payments, promotional credits, and internal wallet transfers. For on-chain deposits, wait for applicable confirmations.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **Required** | Stable, unique source transaction ID shared across stages of the same deposit order. |
| `context.amount` | Number | **Required** | Original deposit amount. For on-chain deposits, use the original asset amount before fees. |
| `context.currency` | String | **Required** | ISO 4217 currency code or crypto symbol. |
| `context.payment_method` | String | Suggested | Payment channel. Use a stable advertiser-defined code, such as `card_visa` or `usdt_trc20`. Confirm accepted values with your integration contact. |

See the [S2S JSON and Postback v2 examples](#deposit-example).

### `deposit_initiated`

**Event requirement · Suggested**

Send when the deposit order is submitted.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **Required** | Stable, unique source transaction ID shared across stages of the same deposit order. |
| `context.amount` | Number | **Required** | Requested deposit amount. |
| `context.currency` | String | **Required** | ISO 4217 currency code or crypto symbol. |
| `context.payment_method` | String | Suggested | Payment channel. Use a stable advertiser-defined code, such as `card_visa` or `usdt_trc20`. Confirm accepted values with your integration contact. |

See the [S2S JSON and Postback v2 examples](#deposit-initiated-example).

### `deposit_failed`

**Event requirement · Suggested**

Send when the deposit order fails.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **Required** | Stable, unique source transaction ID shared across stages of the same deposit order. |
| `context.amount` | Number | **Required** | Requested deposit amount. |
| `context.currency` | String | **Required** | ISO 4217 currency code or crypto symbol. |
| `context.payment_method` | String | Suggested | Payment channel. Use a stable advertiser-defined code, such as `card_visa` or `usdt_trc20`. Confirm accepted values with your integration contact. |
| `context.failure_reason` | String | **Required** | One of `insufficient_funds`, `declined_by_issuer`, `network_error`, `fraud_blocked`, `amount_limit` or `unknown`. |

See the [S2S JSON and Postback v2 examples](#deposit-failed-example).

### `withdraw`

**Event requirement · Suggested**

Send when an external withdrawal is completed successfully.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **Required** | Stable, unique source transaction ID. |
| `context.amount` | Number | **Required** | Original withdrawal amount. |
| `context.currency` | String | **Required** | ISO 4217 currency code or crypto symbol. |

See the [S2S JSON and Postback v2 examples](#withdraw-example).

### `withdraw_rejected`

**Event requirement · Suggested**

Send when a withdrawal is formally rejected. Use the end-user IP from the original withdrawal request.

| Field | Type | Requirement | Description |
| --- | --- | --- | --- |
| `context.transaction_id` | String | **Required** | Stable, unique source transaction ID. |
| `context.amount` | Number | **Required** | Rejected withdrawal amount. |
| `context.currency` | String | **Required** | ISO 4217 currency code or crypto symbol. |
| `context.rejection_reason` | String | **Required** | One of `bonus_terms_violation`, `wagering_not_met`, `multi_account`, `suspected_fraud`, `kyc_required`, `payment_risk`, `aml_flag`, `manual_review` or `other`. Use `manual_review` only after formal rejection. |

See the [S2S JSON and Postback v2 examples](#withdraw-rejected-example).

## Encoding examples

Synthetic values illustrate equivalent field meanings. Replace the occurrence time and source values with actual data. These examples are not evidence of runtime acceptance. Postback uses dry-run mode and requires the confirmed origin, Connection ID and key. See the method reference before sending.

### Registration example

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

```bash [Postback v2 query]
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

### login encoding example {#login-example}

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

### deposit encoding example {#deposit-example}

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

### deposit_initiated encoding example {#deposit-initiated-example}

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

### deposit_failed encoding example {#deposit-failed-example}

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

### withdraw encoding example {#withdraw-example}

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

### withdraw_rejected encoding example {#withdraw-rejected-example}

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

### app_install encoding example {#app-install-example}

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

### app_open encoding example {#app-open-example}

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

### email_verified encoding example {#email-verified-example}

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

### phone_verified encoding example {#phone-verified-example}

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
