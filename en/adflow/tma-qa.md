---
title: Telegram Mini App FAQ
description: Troubleshoot Telegram launch, missing Banner or Native ads, domain filtering, and impressions missing from reports.
---

# Telegram Mini App FAQ {#tma-faq}

Before using the [menu example](./adflow-tma-sdk#adflow-tma-bot), check test isolation. Keep the request ID, placement ID and test time together for each auction.

## Does `data-debug` put requests in test mode? {#isolation}

No. `data-debug` enables logging even if its value is `"false"`. Remove the attribute to turn it off. The Modern `debug` option also controls logs only. In an isolated replay we saw `test: 0` with debug logging enabled. Confirm delivery and billing isolation for the test account, placement and test identity with support before sending any requests.

## Why is the request button disabled? {#launch}

The [sample page](./adflow-tma-sdk#adflow-tma-example) waits for a known Telegram platform and nonempty `initData`. Open the bot chat on your phone and use the configured menu button. Opening the HTTPS link directly can load `Telegram.WebApp` in a browser without launching a Mini App.

If the button stays disabled, check the URL configured with `/setmenubutton`, the deployed page version and whether `telegram-web-app.js` loaded. Check that redirects and client-side routing preserve Telegram’s launch parameters until Telegram initializes. Some launch methods provide no `initData`. Use the menu button to reproduce this example.

## Why does a browser test show an app request? {#preview}

The TMA SDK can build an `app` request even outside Telegram. An app name, a bid or a visible Banner in Chrome only confirms that step in the browser. Repeat the test from the bot on the target phone and record its platform.

## Why is there no auction request? {#request}

Verify `data-account-id` and `data-placement-id` against the same AdFlow account. Make sure the iframe is present when the SDK loads. Check `window.__adflowTMA.slots` and look for script, network or content security policy errors affecting AdFlow, Telegram or Prebid.js. The [installation check](./install-check-qa) reads existing traffic. It does not send a test request. If you see the request but the check still shows zero, allow time for processing and retry with the same site and placement.

The [sample](./adflow-tma-sdk#adflow-tma-example) shows an error on the page if the AdFlow script fails to load. If Prebid.js fails later, check Console for `Failed to load Prebid.js` and Network for the failed script. The page may still show the platform.

## Why is the placement blank after HTTP 200? {#empty}

The classic SDK can hide the iframe after a no-bid response, request failure or timeout. Find the matching `/openrtb2/auction` in Network and check Prebid events.

| Observation | Next step |
| --- | --- |
| HTTP 503 or `bidderError` | Inspect the status and response errors. Give support the time and request ID. |
| `bidTimeout` | Compare the response time with the configured timeout and check for a late response. |
| HTTP 200 without a matching bid | Inspect `seatbid` and `ext.errors`. Ask support about filtering. |

An empty response alone cannot identify the cause. If there is a bid, check the creative URL, iframe width and visible content. See [Requests are sent but no ad appears](./no-ad-display).

If support confirms `SUPPLY_RULE:domain`, compare the final hostname with the site registered for the placement. Ask your account manager to review the domain before retesting. Keep the actual request origin and inventory type. Switching to app traffic would test a different integration.

## Why does Native send a Banner request or hide its iframe? {#native}

The TMA SDK v1.0.0 only builds Banner requests. Use [separate Web Tag placements](./adflow-tma-sdk#adflow-tma-web) for the comparison. Check for `imp[].native` in the request. On success, the Web Tag hides the original iframe and inserts a `[data-adflow-native]` card beside it. Check the card and image before deciding that the slot is empty. Avoid clipping the card to the image height.

## Why does a retry include an earlier slot or leave the ad hidden? {#retry}

In Modern v2.0.0, requesting A and then B can include both in the second auction. Retrying an unfilled A can send A twice and keep the container at `display: none`. A pixel may fire while the container has zero height.

Wait for all containers and make [one request for all placements](./adflow-tma-sdk#adflow-tma-prepare). Avoid automatic retries or remounting. If you need a separate test, start on a fresh page. Compare the placement IDs in `imp[]` and inspect the container’s computed display and height as well as the visible creative.

## Why is the ad visible but the report still shows zero? {#report}

A win notice, a rendered creative, a recorded impression and a click are separate events. Check that one display sends one impression per expected tracker. Compare the placement, time zone and date range after [report processing](./report-data-issues). A click or a landing page visit alone cannot confirm an impression. Avoid clicking a live ad to test delivery.

## What should I send to support? {#support}

Share the page hostname and path, bot launch method, phone OS and Telegram version, SDK version, format, dimensions, placement ID, test time with time zone, auction ID and a redacted screenshot. Include the slot ID and impression ID if available. Remove URL parameters, bot tokens, `initData`, cookies, IP addresses and user identifiers before sharing.

Inspect the request body too. Even with a clean URL, the classic SDK can include `user.ext.telegram_user_id`. Mask it before sharing.
