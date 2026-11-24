# Requests are sent but no ad appears

Use this guide when you’ve confirmed the target placement sends a request and no ad appears. Have a page where you can reproduce the issue and the placement ID ready.

## 1. Check whether an ad was returned

Check that the request succeeded and the auction returned an eligible ad. If there’s no bid or no fill, use [your integration guide](./choose-integration) to check the placement, format, size, and fallback behavior.

## 2. Check whether the ad rendered

If an ad was returned, confirm that the target container is visible, the dimensions match the placement, and the browser hasn’t blocked resources. If you use GAM, check whether the line item and creative matched, then follow the corresponding GAM guide to check rendering conditions.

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

Open [Debugging tools](./debuggers), choose the ad format or S2S, and record any differences from the live page. If the response is valid and the ad still doesn’t render, send your account manager the page, placement, test period, and screenshots with sensitive information removed.
