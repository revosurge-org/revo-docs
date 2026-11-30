---
title: AdFlow App integration
outline: [2, 2]
---

<script setup>
import AdFlowMobileGuide from './app-guide/AdFlowMobileGuide.vue'
</script>

# AdFlow App integration {#prebid-mobile-sdk}

Integrate AdFlow into an Android or iOS app. Choose the ad technology your app uses, then select a format to see how to install the SDK, request ads, and render them.

<AdFlowMobileGuide faq-url="./mobile-app-qa" />

## Pop, Push, and In-page Push {#pbm-web-formats}

The Android and iOS reference app covers Banner and Native in its native SDK flows. Previous Pop, Push, and In-page Push tests used web pages with **Prebid.js + GAM** and **GAM + AdFlow JS Tag**. The dimensions below reproduce those test configurations.

| Format | Prebid.js + GAM sample | GAM + AdFlow JS Tag sample | Verification |
| --- | --- | --- | --- |
| Pop | `imp.ext.type=pop`, 1×1 Banner, 1×1 GAM unit | 1×1 GAM unit, creative uses a Pop placement | Verify bidding and the GAM response, then use a real click to check the pop behavior. [Pop debugger](./pop-debugger) |
| Push | `imp.ext.type=push`, Native 1.2, 1×1 GAM unit. Sample requests a title, sponsor, 192×192 icon, and 492×328 main image | 1×1 GAM unit, creative uses a Push placement | In a desktop browser with the Notification API, grant permission over HTTPS or localhost, click the test button, and check the `show` event. Verify subscriptions and background delivery separately. [Push debugger](./push-debugger) |
| In-page Push | `imp.ext.type=push`, Native 1.2, 492×328 GAM unit. Title and 492×328 main image are required. The 192×192 icon and body are optional | 492×328 GAM unit, creative uses an In-page Push placement | Check the in-page card, any returned optional icon, impressions, and clicks. [In-page Push debugger](./inpage-push-debugger) |

1. Prepare a web Placement ID for each format in AdFlow. Configure the matching ad unit size, line item, and creative in GAM.
2. With [Prebid.js + GAM](./gam-prebid), verify the PBS bid, then check GAM targeting and the selected line item and creative. With [GAM + AdFlow JS Tag](./gam-adflow-sdk), verify that GAM returns the creative, then check the AdFlow request it initiates.
3. Record the request, bid, creative, actual display, and impression separately. Push and In-page Push share `type=push` and each uses its own placement and rendering flow. For web content embedded in an app, verify the capabilities of its web container separately.

| Format | Android and iOS status |
| --- | --- |
| Pop | Dedicated app placements are pending verification. |
| Push | Web integration available. Native app integration is pending evaluation. |
| In-page Push | Dedicated placements and dismissible in-app ad cards are pending verification. |

Review the platform policies before using native system notifications for ads. [App Store Review Guidelines §4.5.4](https://developer.apple.com/app-store/review/guidelines/#apple-services) · [Google Play system functionality policy](https://support.google.com/googleplay/android-developer/answer/9969861)

## Interstitial (Prebid-rendered) {#pbm-interstitial}

Load the interstitial first, then show it after it has loaded.

::: code-group

```kotlin [Android (Kotlin)]
import org.prebid.mobile.api.exceptions.AdException
import org.prebid.mobile.api.rendering.InterstitialAdUnit
import org.prebid.mobile.api.rendering.listeners.InterstitialAdUnitListener

val interstitial = InterstitialAdUnit(context, "your-config-id")
interstitial.setInterstitialAdUnitListener(object : InterstitialAdUnitListener {
    override fun onAdLoaded(adUnit: InterstitialAdUnit?) {
        adUnit?.show()
    }
    override fun onAdFailed(adUnit: InterstitialAdUnit?, e: AdException?) {
        Log.e("Prebid", "Interstitial failed: ${e?.message}")
    }
    override fun onAdDisplayed(adUnit: InterstitialAdUnit?) {}
    override fun onAdClicked(adUnit: InterstitialAdUnit?) {}
    override fun onAdClosed(adUnit: InterstitialAdUnit?) {}
})
interstitial.loadAd()
```

```swift [iOS (Swift)]
import PrebidMobile

class ViewController: UIViewController, InterstitialAdUnitDelegate {
    var interstitial: InterstitialRenderingAdUnit!

    func loadInterstitial() {
        interstitial = InterstitialRenderingAdUnit(configID: "your-config-id")
        interstitial.delegate = self
        interstitial.loadAd()
    }

    func interstitialDidReceiveAd(_ interstitial: InterstitialRenderingAdUnit) {
        interstitial.show(from: self)
    }

    func interstitial(_ interstitial: InterstitialRenderingAdUnit,
                      didFailToReceiveAdWithError error: Error?) {
        print("Interstitial failed: \(error?.localizedDescription ?? "")")
    }
}
```

:::

## Android and iOS integration test records {#pbm-reference-app-auction-test}

Record Android and iOS results separately. Use one row per format and integration path.

| Item | What to verify |
| --- | --- |
| Placement and path | Record the platform, environment, app bundle, format, size, Placement ID or PBS Config ID, and whether GAM is used. For GAM only, record the GAM ad unit. For GAM + Prebid, record both the PBS configuration and the GAM ad unit. |
| Requests and bids | Record the redacted request ID. For PBS, check the actual bid count and errors. For GAM, check load callbacks, targeting where applicable, and the returned creative. |
| Display and measurement | Confirm that the creative is visible in the app. Verify the impression, an actual click, and the landing page separately. Record dismissal behavior for dismissible formats. |
| No fill | Distinguish a PBS no-bid from GAM no-fill. Retain responses and callbacks for troubleshooting. When no creative is available, collapse the ad area and report neither an impression nor a click. |
