---
title: Mobile App FAQ
---

# Mobile App FAQ {#pbm-faq}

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

---

For technical support, please contact the Revosurge technical team.

## AdMob integration FAQ {#admob-faq}

### Why does a Banner request still call the Native adapter?

Check whether the test device still has the Native single-source test enabled. Stop it, select the Banner adapter or resume shared mediation, then restart the app.

### Why did demand return but the app reports no fill or a missing Response ID?

Correlate the Native markup, winning bid, and local SDK cache for the same request. For inline markup, verify whether the SDK requires a server cache ID to select a winner. If the Custom Event loaded an ad but the React Native bridge rejects it for a missing Google response ID, use a stable local identifier for rendering, events, and cleanup.

### Why can AdFlow have a click that is absent from the AdMob report?

Google test-mode events are excluded from account reports. Verify the Google SDK click callback, the test landing page, and the AdFlow Click ID separately. If the browser opens its first-run setup, prepare the browser and repeat the landing-page check. [Google iOS test ads](https://developers.google.com/admob/ios/test-ads) · [Google Android test ads](https://developers.google.com/admob/android/test-ads)

### Why is the Banner click recorded when the landing page did not open?

Click tracking and opening the landing page are separate steps. Match the Click ID in AdFlow, then check the Prebid URL handler log and whether the browser opened. If the log shows `Failed to handleUrl`, record the request time, Android version, and SDK version while investigating the redirect and browser launch.
