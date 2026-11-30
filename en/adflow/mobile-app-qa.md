---
title: Mobile App FAQ
---

# Mobile App FAQ {#pbm-faq}

[Mobile App integration guide](./prebid-mobile-sdk)

## Why is the app slot blank? {#pbm-reference-app-verification}

| Observation | What to check |
| --- | --- |
| Empty PBS `seatbid` or zero bids | Check the account, placement or stored impression configuration, `app.bundle`, format, and size. Check `ext.errors` for upstream errors such as HTTP 500, even when the debug trace shows `status: 0` |
| GAM + Prebid returns only `hb_cache_id_local` | Check for a bid in the PBS response and the targeting that the GAM line item expects |
| GAM returns no fill | Check the ad unit path, app inventory targeting, size, line item status and end date, and creative association. For GAM + Prebid, check the targeting sent to GAM as well |
| A bid or GAM creative exists but the slot stays blank | Confirm that the creative works in the app container and check the load and render callbacks. For Native, verify the title and main image, then test impressions and clicks separately |

::: tip
Capture the PBS request ID, bid count, targeting, GAM result, and screenshot from the same test. Validate Web GPT and the native Google Mobile Ads SDK separately. Review currency, price granularity, and debug settings against the production configuration, and remove device identifiers and IP addresses before sharing logs.
:::

## Why am I not receiving any bids in the app? {#pbm-faq-no-bids}

| Check Item | Description |
| --- | --- |
| Did SDK initialization succeed? | Check the initialization callback. If initialization fails, check the server URL and network |
| Is the Account ID correct? | It must match the Account ID assigned by Revosurge |
| Is the Config ID correct? | An unknown Config ID returns no bids; confirm it with your Revosurge contact |
| Does the size match? | The ad size must match the size configured for the Config ID |

- Confirm the ad request was sent after SDK initialization finished.
- Check the timeout against the integration configuration.
- On iOS, you can still verify requests, fill, and rendering when IDFA is unavailable. Check what fields can be sent under the app’s privacy settings.

## How can I tell why Push did not match a specific campaign? {#pbm-faq-push-campaign}

For web Push troubleshooting, check the placement, `type=push`, Native assets, environment, and response for the same request. An empty `seatbid` shows that the request returned no bid. Use the request ID to look up bidder-side campaign matching and filter logs to identify why a particular campaign was excluded.

---

For technical support, please contact the Revosurge technical team.
