---
title: Requests are sent but no ad appears
description: Find out why a placement has requests but no bids or impressions. Check auction results, rendering and reporting.
---

# Requests are sent but no ad appears

**A placement can pass the installation check and still be blank.** A request in the report means AdFlow received an ad opportunity. Each buyer decides whether to bid. Even a winning bid needs the ad to load and the impression to be reported. Requests and bids alone cannot confirm [earnings](./billing).

Compare the same account, site, placement, country or region and time range. Check the time zone and [report update time](./report-data-issues). The placement list may show requests for the last three days while the report shows impressions for today. If you use a single URL, see [Revolink troubleshooting](./revolink-qa).

<div class="adflow-table" role="region" aria-label="Find the first missing step for this placement" tabindex="0">

| What you see | Where to start |
| --- | --- |
| Zero requests | Check the report filters, then [verify that the page sent the request and AdFlow received it](./install-check-qa). |
| Requests, zero bids and zero impressions | [Check for an eligible bid](#no-bid) before reinstalling the tag. |
| Bids but zero impressions | Check which bid was selected, then [check rendering and impression tracking](#bid-no-impression). |
| An ad was visible but the report shows zero impressions | Identify which source served the ad, then [check impression reporting and filters](./report-data-issues). |

</div>

## 1. Check whether an ad was returned

### Why are there requests but no bids or impressions? {#no-bid}

For example, **1,000 requests, 0 bids and 0 impressions** for one placement on one day means a **0% bid rate**. Start with the auction because no AdFlow bid was recorded for this traffic. Those totals alone cannot explain why. With zero requests, the bid rate is undefined. A blank value or an incomplete report does not establish a 0% rate.

- **Check the placement.** Verify that the account, site and placement are active. Match the actual domain, including the subdomain, to the registered site. Check the format and size. For a direct installation, verify `data-account-id` and `data-placement-id`. Mismatches can lead to rejection or filtering.
- **Check demand.** A buyer targeting only 300×250 banners in India may pass on other sizes or countries. Device, browser, budget, schedule, frequency caps and the minimum price can also affect bids. Compare with the locations, devices and periods where this placement received bids before. Ask your account manager to verify the cause for a particular request.
- **Distinguish a pass from a failed request.** An explicit `NO_BID` means that buyer passed on that opportunity. A timeout, network error, invalid response or filtered bid can also leave a slot empty. A blank slot or HTTP `200` alone cannot distinguish these outcomes.

**What can I do with an empty slot?** If you installed the tag directly, you can [configure passback](./adflow-sdk#adflow-passback) for an explicit no-bid response. Check impressions for third-party fallback content with that provider. Avoid repeated refreshes or clicking your own ads to test fill.

### How do I confirm NO_BID? {#auction-response}

Preserve the log in **Network** and find the relevant `/openrtb2/auction` request. One request can contain several placements. Find the target `imp[].id` in the request and look for a matching `seatbid[].bid[].impid` from the relevant buyer in the response. A bid for another slot tells you nothing about this one.

If the browser reports a failure or timeout, check connectivity and timing first. If the response includes `seatnonbid`, check `statuscode` for the same buyer and `impid`. A value of `0` means `NO_BID`. If the reason is missing, save the request ID, timing and any `ext.errors` for support. See the [Prebid Server auction response reference](https://docs.prebid.org/prebid-server/endpoints/openrtb2/pbs-endpoint-auction.html).

## 2. Check whether the ad rendered

### Why are there bids but no impressions? {#bid-no-impression}

Check which ad source was selected for the same auction. Another buyer may have won, the bid may have arrived late, or GAM may have selected another creative.

- **If you use GAM**, follow the order of your integration. With [Prebid.js + GAM](./gam-prebid), check targeting keys such as `hb_pb` for this auction, then the selected line item and creative. With [GAM + AdFlow JS Tag](./gam-adflow-sdk), first verify that GAM returned the intended creative, then that `adflow.js` ran and sent a request.
- **If the bid was selected**, check for an empty creative, failed resource loads and a hidden or zero-size container or iframe. Look for script errors, Content Security Policy (CSP) violations or blocked requests in **Console**. Check the user click and popup blocker for Pop, and notification permission for Push.
- **If you saw the ad**, check whether the impression request was sent, blocked or interrupted. Leaving the page early can affect tracking. If the report shows impressions but you saw no ad, compare the specific visit, device and time. Totals cannot prove that one visit displayed an ad.

### Troubleshoot passback {#adflow-passback-check}

For placements that use the SDK directly on your site, open the browser developer tools, enable **Preserve log** in **Network**, and reload the test page.

1. **Check the template and auction response.** In **Elements**, search for the placement ID and confirm that `<template data-adflow-passback>` immediately follows the iframe under the same parent. In **Network**, filter for `/openrtb2/auction`. Find the `impid` for the same placement in the response's `seatnonbid` and verify that `statuscode` is `0` (`NO_BID`). The main request must complete within the auction time budget. If the auction returns a bid, continue checking whether the primary ad rendered. See the [configuration example](./adflow-sdk#adflow-passback).
2. **Check whether the SDK attempted to load the fallback.** Temporarily add the following code before the AdFlow JS Tag on the test page, then reload. If the target placement ID appears in **Console**, the SDK attempted to load the fallback content in the original iframe. Check the page to confirm whether the fallback actually appeared.

   ```html
   <script>
     document.addEventListener('adflow:nofill', (event) => {
       console.log('AdFlow passback', event.detail.placementId);
     });
   </script>
   ```

3. **Investigate a blank placement after passback triggers.** In **Network**, filter by the fallback image filename or third-party domain and check for timed-out, failed, or blocked requests. In **Console**, check for Content Security Policy (CSP) and script errors. On the test page, try replacing the third-party tag with an image you host and have confirmed is accessible, then retest a no-bid response for the same placement. If the image appears, restore the tag and check site authorization, dimensions, iframe restrictions, and fill records with the provider. If a creative was returned, check the dimensions and visibility of the iframe and its outer container in **Elements**. If the iframe's initial load runs past the auction deadline, the SDK clears the fallback content.

## 3. Reproduce the issue with the relevant debugger

Choose the format or S2S in [Debugging tools](./debuggers). If the placement consistently has no bids or a selected bid still produces no impression, send your account manager the following information.

- The page URL without query parameters, placement ID, integration method, format and size.
- The time and time zone, country or region, device and browser, and counts of requests, bids and impressions for the same period.
- A masked request ID, response status and timing from one auction, and screenshots of the page, Network and Console. For GAM, include the selected line item and creative.

Remove cookies, tokens, visitor identifiers and personal data. You do not need to send a full network log.
