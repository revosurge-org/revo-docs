# Choose an integration method

Choose a guide for your platform. For websites, check whether you use Google Ad Manager (GAM) and how you run auctions and render ads.

## Website integration

<div class="adflow-table" role="region" aria-label="Website integration" tabindex="0">

| Guide | When to use it |
| --- | --- |
| [Install the AdFlow JS Tag directly](./adflow-sdk) | Install the AdFlow code directly if you can edit the page. |
| <span id="revolink">[Add a Revolink URL](./revolink)</span> | Add one URL to a button, text link, image or popup tool that allows redirects to different landing pages. |
| [Connect AdFlow S2S through Prebid.js](./s2s-integration) | Configure AdFlow server-side bidding in your existing Prebid.js initialization. |

</div>

## Mobile app integration {#mobile-app}

Use the Prebid Mobile SDK to integrate Banner and Native ads in an Android or iOS app.

- [Mobile App integration (Prebid Mobile SDK)](./prebid-mobile-sdk)

## Telegram Mini App {#telegram-mini-app}

Use the TMA SDK for Banner ads. To check Native support in the Telegram WebView, test the Web Tag on a separate page.

- [Telegram Mini App integration](./adflow-tma-sdk)

## Your own GAM {#gam}

<div class="adflow-table" role="region" aria-label="GAM" tabindex="0">

| Guide | When to use it |
| --- | --- |
| [Your own GAM + Prebid.js](./gam-prebid) | Pass auction results to GAM if your site already bids through Prebid.js. |
| [Your own GAM + AdFlow JS Tag (without Prebid.js)](./gam-adflow-sdk) | Load the AdFlow JS Tag from a GAM creative. |

</div>

For placements, follow [Verify and launch](./verify-and-launch) to check requests, rendering and reports.
