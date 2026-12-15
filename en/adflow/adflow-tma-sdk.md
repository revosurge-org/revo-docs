---
title: Telegram Mini App integration
description: Connect a 300 × 250 Banner, launch it from a Telegram bot, and verify the request, creative and impression on a phone.
---

# Telegram Mini App integration {#adflow-tma-sdk}

Use the **AdFlow TMA SDK** for Banner ads in a Telegram Mini App (TMA). It reads the platform from `Telegram.WebApp`, disables cookie syncing and opens supported ad links with `Telegram.WebApp.openLink()`. To test a Native card alongside a Banner, use the [Web Tag on a separate page](#adflow-tma-web).

::: warning Isolate the test before requesting ads
Use a dedicated test account, test placements and a test Telegram identity. Confirm with support that live delivery and billing are isolated before opening an automatic example or requesting an ad. The `data-debug` attribute and Modern’s `debug` option only enable logging. A request can still carry `test: 0`. If isolation is unconfirmed, use offline mock responses only.

Clearing launch parameters from the URL does not remove user data from the request body. Before sharing screenshots, redact `initData`, `user.ext.telegram_user_id`, other user identifiers, cookies, tokens and IP addresses.
:::

## 1. Prepare a Banner placement {#adflow-tma-usage}

1. [Create a placement](./create-placement) or choose a Banner under the test site. Copy its account ID and placement ID from AdFlow. The example uses **300 × 250**.
2. Choose a public HTTPS URL you control, such as `https://example.com/tma`. Replace both placeholder IDs in the example with values from the same account. Once published, verify the final URL, including any redirects.
3. Load only one AdFlow SDK per page. The TMA script scans existing `iframe[data-adflow-ad]` elements when it initializes. For dynamically mounted views, see the [React and Vue examples](#adflow-tma-tmajssdk).

## 2. Add a test page {#adflow-tma-example}

The sample loads [Telegram’s script](https://core.telegram.org/bots/webapps#initializing-mini-apps) first so the page can check the launch before loading AdFlow. The TMA SDK can load this script automatically if your page already runs exclusively inside Telegram.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow TMA</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">Open this page from the Telegram bot menu.</p>
  <button id="request" disabled>Request Banner</button>
  <iframe data-adflow-ad data-placement-id="your-banner-placement-id"
          width="300" height="250" title="Banner"
          style="display:block;border:0;margin:12px auto"></iframe>
  <script>
    const app = window.Telegram?.WebApp;
    const button = document.getElementById('request');
    const label = document.getElementById('context');
    if (app?.platform && app.platform !== 'unknown' && app.initData) {
      app.ready();
      if (/[?#&]tgWebApp/.test(location.href)) {
        history.replaceState(null, '', location.pathname);
      }
      label.textContent = 'Telegram · ' + app.platform;
      button.disabled = false;
      button.addEventListener('click', () => {
        button.disabled = true;
        const sdk = document.createElement('script');
        sdk.src = 'https://assets.revosurge.com/js/adflow-tma.min.js';
        sdk.setAttribute('data-account-id', 'your-account-id');
        sdk.onerror = () => { label.textContent = 'AdFlow SDK failed to load.'; };
        document.head.appendChild(sdk);
      }, { once: true });
    }
  </script>
</body>
</html>
```

The sample enables the button for one auction per page load in Telegram and keeps it disabled in a regular browser. If your app uses Telegram identity, [validate the launch data on your server](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app).

This standalone page clears the query string and fragment after Telegram initializes to keep launch parameters out of the ad URL. If your router needs those fields, preserve the route and remove only the Telegram parameters.

## 3. Connect your bot {#adflow-tma-bot}

1. In [@BotFather](https://t.me/BotFather), select a test bot or send `/newbot` and follow the prompts to choose a name and username. Keep the bot token out of the page.
2. Send `/setmenubutton`, select the bot and supply the deployed HTTPS URL and a button label such as **AdFlow Test**. You can also use **Bot Settings → Menu Button**. [Telegram menu button setup](https://core.telegram.org/bots/webapps#launching-mini-apps-from-the-menu-button)
3. On an iPhone or Android phone, open the bot chat, tap **Start** if prompted, then tap **AdFlow Test**. A link such as `https://t.me/your_bot?startapp` requires a separately configured [Main Mini App](https://core.telegram.org/bots/webapps#launching-the-main-mini-app).

## 4. Verify a single test on a phone {#adflow-tma-verify}

To inspect the WebView, connect your phone over USB to a trusted computer. Follow [Telegram’s debugging guide](https://core.telegram.org/bots/webapps#debug-mode-for-mini-apps) and disable inspection when finished.

- **iPhone** — In Telegram, tap the Settings icon ten times and enable **Allow Web View Inspection**. Open the Mini App. In Safari on your Mac, choose the phone and page under **Develop**.
- **Android** — Enable USB debugging on the phone. In Telegram Settings, long-press the version number twice and select **Enable WebView Debug**. Open the Mini App and inspect its WebView at `chrome://inspect/#devices` in desktop Chrome.

Check for `Telegram · ios` or `Telegram · android` on the page. Open **Network**, tap **Request Banner** once and note the time and time zone. Without a computer, record the platform, placement, time and a screenshot for support to trace the request.

| Check | What to verify |
| --- | --- |
| Request | Find `/openrtb2/auction`. Record the request `id` and slot `imp[].id`. Check `app.ext.telegram.platform`, the placement ID, `imp[].banner` and the requested dimensions. |
| Bid | Match `seatbid[].bid[].impid` to the slot ID. HTTP 200 alone does not confirm a bid. |
| Display | Confirm the creative is visible in the intended position and fits on the phone. A win notice or an empty iframe is insufficient. |
| Impression | Verify one event per expected impression tracker. If [reports](./reports) are available, check the placement, time range and time zone after processing. Otherwise send the same details to support. |

For the default bidder, check `imp[].ext.prebid.bidder.revosurge.placementId`. Use `imp[].id` to match the response within this auction. Give support the redacted request `id`, placement and timestamp to locate the corresponding impression event. A win notification alone cannot establish reporting or billing.

Before appending the script to the page, add `data-debug` to the AdFlow script during testing with `sdk.setAttribute('data-debug', '')`. Look for `[AdFlow TMA]` in Console and check `window.__adflowTMA.slots`. Remove debug logging before launch. See the [Telegram Mini App FAQ](./tma-qa) if any check fails.

## Compare Banner and Native with the Web Tag {#adflow-tma-web}

The TMA script (v1.0.0) creates Banner requests for every slot. Adding `data-ad-type="native"` cannot switch it to Native. To check WebView compatibility, put the following code on a **separate HTTPS page** using the [Web Tag](./adflow-sdk#adflow-type-native). Use two distinct placement IDs and point your test bot at that page.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow Web Tag</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">Open this page from the Telegram bot menu.</p>
  <iframe data-adflow-ad data-placement-id="your-banner-placement-id"
          data-ad-type="banner" width="300" height="250" title="Banner"></iframe>
  <iframe data-adflow-ad data-placement-id="your-native-placement-id"
          data-ad-type="native" width="300" height="250" title="Native"></iframe>
  <script>
    const app = window.Telegram?.WebApp;
    const label = document.getElementById('context');
    if (app?.platform && app.platform !== 'unknown' && app.initData) {
      app.ready();
      if (/[?#&]tgWebApp/.test(location.href)) {
        history.replaceState(null, '', location.pathname);
      }
      label.textContent = 'Telegram · ' + app.platform;
      const sdk = document.createElement('script');
      sdk.src = 'https://assets.revosurge.com/js/adflow.min.js';
      sdk.setAttribute('data-account-id', 'your-account-id');
      sdk.onerror = () => { label.textContent = 'AdFlow SDK failed to load.'; };
      document.head.appendChild(sdk);
    }
  </script>
</body>
</html>
```

Verify that the request contains a Banner and a Native impression. The Native size refers to the image. The card may be taller once text is added. Record this as a Web Tag test in Telegram. Web requests use the site domain and can have different eligibility from app requests.

## Fit the ad on small screens {#adflow-tma-responsive}

A 300 px Banner needs 300 CSS pixels **after** padding and borders. Check the actual width in the WebView. Reduce the wrapper padding or choose a smaller configured placement if needed. Keep the iframe dimensions consistent with the requested size.

## Load a Banner automatically {#adflow-tma-auto}

Use this standalone page instead of the manual test page. It checks the Telegram platform and launch data, calls `ready()`, and clears the launch parameters before loading AdFlow once. Opening it in a regular browser leaves the prompt on screen and sends no ad request.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow TMA</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">Open this page from the Telegram bot menu.</p>
  <iframe data-adflow-ad data-placement-id="your-banner-placement-id"
          width="300" height="250" title="Banner"
          style="display:block;border:0;margin:12px auto"></iframe>
  <script>
    const app = window.Telegram?.WebApp;
    const label = document.getElementById('context');
    if (app?.platform && app.platform !== 'unknown' && app.initData) {
      app.ready();
      if (/[?#&]tgWebApp/.test(location.href)) {
        history.replaceState(null, '', location.pathname);
      }
      label.textContent = 'Telegram · ' + app.platform;
      const sdk = document.createElement('script');
      sdk.src = 'https://assets.revosurge.com/js/adflow-tma.min.js';
      sdk.setAttribute('data-account-id', 'your-account-id');
      sdk.onerror = () => { label.textContent = 'AdFlow SDK failed to load.'; };
      document.head.appendChild(sdk);
    }
  </script>
</body>
</html>
```

## Script Attributes {#adflow-tma-script-attrs}

The following data attributes are supported on the `<script>` tag:

| Attribute | Required | Default | Description |
| --- | --- | --- | --- |
| `data-account-id` | Required | — | Account ID |
| `data-server-url` | Optional | `https://prebid-server.revosurge.com` | Prebid Server URL |
| `data-bidder` | Optional | `revosurge` | Bidder name |
| `data-timeout` | Optional | `3000` | S2S timeout in milliseconds |
| `data-prebid-url` | Optional | jsDelivr CDN | Custom Prebid.js URL |
| `data-debug` | Optional | — | Logs only. Omit the attribute to disable logging. |

## Ad Slot Attributes {#adflow-tma-iframe-attrs}

The following data attributes are supported on the `<iframe>` tag:

| Attribute | Required | Default | Description |
| --- | --- | --- | --- |
| `data-adflow-ad` | Required | — | Marks this element as an ad slot (no value needed) |
| `data-placement-id` | Required | — | Ad placement ID, obtained from the AdFlow dashboard |
| `data-floor` | Optional | — | Per-slot bid floor. Valid numeric values are sent as `ortb2Imp.bidfloor`. |
| `data-deal-id` | Optional | — | Preferred Deal ID |
| `width` | Optional | `320` | Ad slot width in pixels |
| `height` | Optional | `50` | Ad slot height in pixels |

## React and Vue with the Modern SDK {#adflow-tma-tmajssdk}

For a client-side React or Vue app, load the Modern UMD script once in `index.html` **before** your application module. It exposes `window.AdFlow` and has no native ESM default export. Leave `data-account-id` off this script so the application controls initialization. Do not load the classic AdFlow script on the same page.

```html
<script src="https://assets.revosurge.com/js/adflow-tma-modern.js"></script>
```

### Initialize once at the entry point {#adflow-tma-prepare}

These snippets use `@telegram-apps/sdk-react@3.3.9` or `@telegram-apps/sdk-vue@2.0.31` with `@telegram-apps/sdk@3.11.8`. Save `prepare.js` beside the component. For Vue, change the first import to `@telegram-apps/sdk-vue`. Import `./prepare.js` once at startup, before mounting the app.

This standalone menu example reads the platform from `retrieveLaunchParams().tgWebAppPlatform`. It clears the query and fragment after Telegram initialization. In an existing app reuse the initialized SDK and preserve your own routing parameters. Call `miniApp.ready()` when the UI is ready, independently of the ad callback.

```js
import { init, miniApp, openLink, retrieveLaunchParams } from '@telegram-apps/sdk-react';

function prepareAdFlow() {
  let params;
  try {
    params = retrieveLaunchParams();
  } catch {
    return false;
  }
  const platform = params.tgWebAppPlatform;
  if (!platform || platform === 'unknown' || !params.tgWebAppData) return false;
  if (!window.AdFlow) throw new Error('AdFlow Modern SDK unavailable');

  init();
  history.replaceState(null, '', location.pathname);
  window.AdFlow.init({ accountId: 'your-account-id', platform, openLink });
  miniApp.ready();
  return true;
}

export const canRequest = prepareAdFlow();
```

::: warning Multiple placements in Modern v2.0.0
Use one fixed placement with either example below. For multiple placements, wait for all containers in the parent and call `window.AdFlow.requestAds([slotA, slotB])` once. Separate calls can resubmit earlier placements or leave a previously empty container hidden. Avoid automatic retries and remounting to refresh. [Troubleshoot retries](./tma-qa#retry)
:::

### React

`AdBanner.jsx` · `<AdBanner placementId="your-banner-placement-id" />`

```jsx
import { useEffect, useRef } from 'react';
import { canRequest } from './prepare.js';

export default function AdBanner({ placementId }) {
  const el = useRef(null);
  const requested = useRef(false);

  useEffect(() => {
    if (!canRequest || !placementId || !el.current || requested.current) return;
    requested.current = true;
    window.AdFlow.requestAds([{
      el: el.current, placementId, width: 300, height: 250
    }]);
  }, [placementId]);

  return canRequest ? <div ref={el} /> : null;
}
```

### Vue 3

`AdBanner.vue` · `<AdBanner placement-id="your-banner-placement-id" />`

```vue
<template>
  <div v-if="canRequest" ref="el"></div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { canRequest } from './prepare.js';

const props = defineProps({ placementId: { type: String, required: true } });
const el = ref(null);

onMounted(() => {
  if (!canRequest || !el.value || !props.placementId) return;
  window.AdFlow.requestAds([{
    el: el.value, placementId: props.placementId, width: 300, height: 250
  }]);
});
</script>
```

### init() Parameters

| Parameter | Required | Type | Description |
| --- | --- | --- | --- |
| `accountId` | Required | string | Your AdFlow account ID |
| `serverUrl` | Optional | string | Prebid Server URL (default: `https://prebid-server.revosurge.com`) |
| `platform` | Optional | string | Use `retrieveLaunchParams().tgWebAppPlatform`, e.g. `ios` or `android`. |
| `user` | Optional | object | Optional Telegram user data for targeting and frequency capping. The example omits it. |
| `onReady` | Optional | function | Runs once at the start of each valid `requestAds()` call, before Prebid loads. `init()` alone does not trigger it. This callback cannot confirm a bid or display. |
| `openLink` | Optional | function | Called when a user clicks an ad link. Pass `openLink` from the SDK. |
| `timeout` | Optional | number | Auction timeout in ms (default: `3000`) |
| `debug` | Optional | boolean | Verbose logging only. Does not isolate traffic or billing. |

### requestAds() Slot Descriptor

| Field | Required | Type | Description |
| --- | --- | --- | --- |
| `el` | Required | HTMLElement | Container element. AdFlow creates and injects an `<iframe>` into it. |
| `placementId` | Required | string | Ad placement ID from the AdFlow dashboard |
| `width` | Optional | number | Ad width in pixels (default: `320`) |
| `height` | Optional | number | Ad height in pixels (default: `50`) |
| `floor` | Optional | number | Bid floor in USD, sent as `ortb2Imp.bidfloor` |
| `dealId` | Optional | string | Preferred Deal ID |
