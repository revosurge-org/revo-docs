---
title: "Common fields & identity"
description: "Shared identity, timestamps, IP and other event field rules for S2S v3 and Partner Postback v2."
---

# Common fields & identity

**For:** Developers and technical integrators using S2S v3 or Partner Postback v2.

These are shared event meanings and requirements. Send nested JSON through S2S or canonical dotted query parameters through Postback v2. Web Tracker SDK methods, AppsFlyer mappings and Postback v1 retain their own interfaces.

## Base properties

| Canonical field | Meaning | Requirement |
| --- | --- | --- |
| `event` | Exact enabled event name | Required |
| `timestamp` | Actual business occurrence time in UTC integer milliseconds | Required |
| `identity.client_user_id` | Stable account/player ID | Supply this or `identity.anonymous_id`; an event can specifically require account identity |
| `identity.anonymous_id` | Stable anonymous identity before an account exists | Alternative where the event permits it |
| `identity.click_id` | Original RevoSurge click ID | Send when available and allowed; does not replace user identity |
| `context.ip_address` | End-user IPv4/IPv6 address | Required unless the event definition relaxes it |
| `context.user_agent` | End-user browser/device user agent | Suggested unless the event says otherwise |

## Identity

Use the same stable account ID across sources. Preserve a genuine anonymous ID where appropriate before signup. The envelope requires a user or anonymous identity even when a click ID is present. The `bonus_claimed`, `withdraw_rejected` and `lottery_ticket_settled` events require account identity.

An affiliate platform's click ID and the RevoSurge click ID are different identifiers. Return the original RevoSurge value in `identity.click_id`.

## Timestamp

Use actual occurrence time, not send or receipt time. The documented canonical contract uses UTC epoch integer milliseconds, at least `1000000000000` and no more than five minutes ahead. Preserve it on retry. Encoding and rejection responses are explained in each API reference.

## PII & hashing

Never send plaintext contact details where a hashed field is required. `context.privacy.email_hash` is SHA-256 of the lowercased, trimmed email; `context.privacy.phone_hash` is SHA-256 of the E.164-normalized phone. These hashes use lowercase hex, 64 characters. Event-specific hash paths and constraints remain defined in the event table.

## Downgrades

| Event(s) | Exception to the base fields |
| --- | --- |
| `app_install`, `app_open` | `client_user_id` is suggested. Supply a stable `anonymous_id` when it is absent |
| `app_install` | `click_id` is required when `client_user_id` is absent |
| `app_install`, `lottery_ticket_settled` | `ip_address` is suggested |
| `bet` | `ip_address` is suggested where a game-server event lacks end-user IP |

`app_open` still requires an end-user IP. Do not fabricate missing identities or IPs. For `withdraw_rejected`, use the end-user IP from the original withdrawal request.

## Money and source IDs

Use the exact event fields and their units. A transaction ID, source event ID and request trace ID have different roles; keep original business IDs on retries. The transport response is not a promise of statistical deduplication. Follow the relevant method's retry rules.

Currency and amount roles are event-specific. Standard financial events use ISO 4217 codes or crypto symbols. Crypto `trade` can carry a fee in a separate currency, and iGaming `bonus_claimed` uses ISO 4217 fiat amounts. See the transport's API reference for conversion behavior.

<a id="envelope-structure"></a>
<a id="minimal-example"></a>

## Examples

The event collections below include paired **S2S JSON** and **Postback v2 query** encoding examples. Field definitions are shared; encoding and response handling are not.

- [Standard events](/en/tracking/events/events-standard)
- [iGaming events](/en/tracking/events/events-igaming)
- [Crypto events](/en/tracking/events/events-crypto)
- [S2S API](/en/tracking/s2s/v3/server-events-api#request-envelope)
- [Postback v2 API](/en/tracking/postback/v2-api#v2-parameters)

<a id="request-envelope-base-properties"></a>
