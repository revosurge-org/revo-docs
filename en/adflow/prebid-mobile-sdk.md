---
pageClass: adflow-doc-page af-mobile-doc
title: Prebid Mobile SDK (In-App)
description: Use Prebid Mobile SDK in a native iOS or Android app. The SDK can render the winning ad directly or pass bids to Google Ad Manager.
---

# Prebid Mobile SDK (In-App) {#prebid-mobile-sdk}

To monetize a native iOS or Android app, use the open-source [Prebid Mobile SDK](https://docs.prebid.org/prebid-mobile/prebid-mobile.html). The SDK sends bid requests from the app to the Revosurge Prebid Server (the same server used by [S2S Configuration](./s2s-integration#s2s-integration)), then either renders the winning ad itself or passes the bid to your ad server (such as GAM).

<section class="af-mobile-choices" aria-labelledby="af-mobile-choose">
  <h2 id="af-mobile-choose" tabindex="-1">Choose an integration mode</h2>
  <p class="af-mobile-choice-intro">Choose the ad stack and format you use in the Android or iOS reference app.</p>
  <nav class="af-mobile-route-links" aria-label="App integration flows">
    <a class="af-mobile-route" href="#pbm-render-gam-only">
      <span class="af-mobile-route-title">GAM only · Banner / Native</span>
      <span class="af-mobile-route-detail">Serve creatives through GAM</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-gam-prebid">
      <span class="af-mobile-route-title">GAM + Prebid · Banner / Native</span>
      <span class="af-mobile-route-detail">Fetch a bid from PBS, then let GAM choose the creative</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-prebid-banner">
      <span class="af-mobile-route-title">Prebid only · Banner</span>
      <span class="af-mobile-route-detail">Render a banner with the Prebid SDK</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-prebid-native">
      <span class="af-mobile-route-title">Prebid only · Native</span>
      <span class="af-mobile-route-detail">Read cached assets and render a native card in the app</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
  </nav>
  <nav class="af-mobile-quick-links" aria-label="Integration reference">
    <a href="#pbm-reference-app-setup">Configure and send a request</a>
    <a href="#pbm-testing">Testing and debugging</a>
    <a href="#pbm-web-formats">Web Pop, Push, and In-page Push</a>
  </nav>
</section>

::: info Integration methods
- **Prebid-rendered (no ad server)** — The SDK runs the auction and renders the winning ad. Simplest option when you don't use an ad server.
- **GAM (bidding only)** — The SDK fetches bids and attaches price key-values to the GAM request. GAM decides which ad serves.
:::

::: tip
The examples below target Prebid Mobile SDK **3.x**. In 3.0, `setPrebidServerHost()` / `Host.createCustomHost()` were removed. Pass the Prebid Server URL to `initializeSdk()` instead.
:::

## Prerequisites {#pbm-prerequisites}

- An AdFlow account with an **Account ID**
- A **Config ID** for each ad slot (the stored impression ID on the Revosurge Prebid Server), provided by your Revosurge contact The reference app also accepts an inline Placement ID. See the [reference app setup](#pbm-reference-app).
- Android: `minSdkVersion` 21 or higher; iOS: iOS 12.0 or later

## Install the SDK {#pbm-install}

::: code-group

```groovy [Android (Gradle)]
dependencies {
    implementation 'org.prebid:prebid-mobile-sdk:3.+'

    // Only needed for the GAM Prebid-rendered method
    implementation 'org.prebid:prebid-mobile-sdk-gam-event-handlers:3.+'
}
```

```ruby [iOS (CocoaPods)]
target 'MyApp' do
    pod 'PrebidMobile'

    # Only needed for the GAM Prebid-rendered method
    pod 'PrebidMobileGAMEventHandlers'
end
```

:::

iOS also supports Swift Package Manager: add `https://github.com/prebid/prebid-mobile-ios` as a package dependency.

## Initialize the SDK {#pbm-init}

Initialize once at app startup (in `Application.onCreate()` on Android, or `application(_:didFinishLaunchingWithOptions:)` on iOS), on the main thread.

::: code-group

```kotlin [Android (Kotlin)]
import org.prebid.mobile.PrebidMobile
import org.prebid.mobile.api.data.InitializationStatus

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()

        PrebidMobile.setPrebidServerAccountId("your-account-id")
        PrebidMobile.setTimeoutMillis(3000)

        PrebidMobile.initializeSdk(
            applicationContext,
            "https://prebid-server.revosurge.com/openrtb2/auction"
        ) { status ->
            if (status == InitializationStatus.SUCCEEDED) {
                Log.d("Prebid", "SDK initialized")
            } else {
                Log.e("Prebid", "SDK init error: $status ${status.description}")
            }
        }
    }
}
```

```swift [iOS (Swift)]
import PrebidMobile

func application(_ application: UIApplication,
                 didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    Prebid.shared.prebidServerAccountId = "your-account-id"
    Prebid.shared.timeoutMillis = 3000

    Prebid.initializeSDK(serverURL: "https://prebid-server.revosurge.com/openrtb2/auction") { status, error in
        if status == .succeeded {
            print("Prebid SDK initialized")
        } else if let error = error {
            print("Prebid SDK init error: \(error.localizedDescription)")
        }
    }
    return true
}
```

:::

| Parameter | Required | Description |
| --- | --- | --- |
| Prebid Server URL | Required | `https://prebid-server.revosurge.com/openrtb2/auction` |
| Account ID | Required | Account ID assigned by Revosurge (same as `accountId` in S2S) |
| Timeout | Optional | Bid request timeout in milliseconds, recommended 2000-3000 |

## Banner (Prebid-rendered) {#pbm-banner}

Without an ad server, create a `BannerView` with the Config ID and size, add it to your layout, and call `loadAd()`.

::: code-group

```kotlin [Android (Kotlin)]
import org.prebid.mobile.AdSize
import org.prebid.mobile.api.rendering.BannerView

val bannerView = BannerView(context, "your-config-id", AdSize(320, 50))
bannerView.setAutoRefreshDelay(30)   // Seconds, optional
adContainer.addView(bannerView)
bannerView.loadAd()

// Call bannerView.destroy() in onDestroy() to release resources
```

```swift [iOS (Swift)]
import PrebidMobile

let bannerView = BannerView(
    frame: CGRect(origin: .zero, size: CGSize(width: 320, height: 50)),
    configID: "your-config-id",
    adSize: CGSize(width: 320, height: 50)
)
bannerView.delegate = self
bannerView.refreshInterval = 30   // Seconds, optional
adContainer.addSubview(bannerView)
bannerView.loadAd()
```

:::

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

## GAM Integration (Bidding Only) {#pbm-gam}

If your app already uses Google Ad Manager, use `BannerAdUnit` + `fetchDemand()`: Prebid fetches bids from the Revosurge Prebid Server and writes `hb_*` key-values into the GAM request, then GAM decides the final ad. You need matching Prebid line items in GAM (same as the web [GAM integration](./s2s-integration#s2s-gam)).

::: code-group

```kotlin [Android (Kotlin)]
import org.prebid.mobile.BannerAdUnit

val adUnit = BannerAdUnit("your-config-id", 300, 250)

val gamView = AdManagerAdView(context).apply {
    adUnitId = "/1234567/example/banner"
    setAdSizes(AdSize.MEDIUM_RECTANGLE)
}
adContainer.addView(gamView)

val request = AdManagerAdRequest.Builder().build()
adUnit.fetchDemand(request) { resultCode ->
    // Load GAM regardless of the Prebid result
    gamView.loadAd(request)
}
```

```swift [iOS (Swift)]
import PrebidMobile
import GoogleMobileAds

let adUnit = BannerAdUnit(configId: "your-config-id", size: CGSize(width: 300, height: 250))

let gamBanner = AdManagerBannerView(adSize: AdSizeMediumRectangle)
gamBanner.adUnitID = "/1234567/example/banner"
gamBanner.rootViewController = self
adContainer.addSubview(gamBanner)

let request = AdManagerRequest()
adUnit.fetchDemand(adObject: request) { resultCode in
    // Load GAM regardless of the Prebid result
    gamBanner.load(request)
}
```

:::

::: info
For GAM interstitial, rewarded, video, and native formats, the GAM Prebid-rendered method, and other ad servers (AdMob, AppLovin MAX), see the official [Prebid Mobile docs](https://docs.prebid.org/prebid-mobile/prebid-mobile.html). Keep using the Revosurge Prebid Server URL, Account ID, and Config IDs in all of them.
:::

## Android and iOS reference app {#pbm-reference-app}

The test app supports Banner and Native on Android and iOS. Select **Open ad setup** to save the Account ID and Placement ID for the environment, then choose an integration mode. Check the format, size, and configuration for each slot. The app's original defaults belong to its test environment.

| Slot | GAM only | GAM + Prebid | Prebid only |
| --- | --- | --- | --- |
| Banner | Enter a GAM ad unit path and select a configured banner size | Configure a Banner placement, a GAM ad unit of the same size, and a line item and creative that match the Prebid targeting | Configure a Banner placement and a matching size, then render with Prebid BannerView |
| Native | Enter a GAM ad unit path and serve a compatible creative in a 300×250 container | Configure a Native placement and serve a compatible Prebid creative in a 300×250 GAM container | Configure a Native placement and render a card from its assets in the app |

See the [Banner size table](./ad-formats#banner-sizes) and match the dimensions to your placement and creative.

### Configure and send a request {#pbm-reference-app-setup}

<ol class="mobile-setup-flow" aria-label="Configuration flow">
<li><span>Choose format and size</span></li>
<li><span>Choose integration mode</span></li>
<li><span>Enter settings</span></li>
<li><span>Select Load</span></li>
<li><span>Check results</span></li>
</ol>

1. **Choose the format and size.** For Banner, select a size that matches the slot and creative, such as 320×50, 300×250, or 728×90. The Native test uses a fixed 300×250 size. Use a placement configured for the chosen format even when both formats use the same size.
2. **Configure the integration mode.** Enter the full GAM ad unit path in **GAM only · Ad test**. In **Prebid · Ad test**, select **GAM + Prebid** or **Prebid only**. Both Prebid modes use the PBS URL, Account ID, and Placement ID for the target environment. GAM + Prebid also requires the GAM ad unit path.
3. **Choose a PBS configuration method.** Enter the stored impression ID in **PBS Config ID (optional)** if one was provided. When the field is blank, the app sends the Placement ID in `imp.ext.prebid.bidder.revosurge.placementId` and sets `storedrequest: null` at both request and impression levels to prevent the SDK from using the Placement ID as a stored request ID. For a build that connects to your GAM network, configure the publisher's GAM App ID and rebuild.
4. **Select Load to test.** Use a native Android or iOS build. For the iOS Simulator, use an `.app` built for Simulator. Check `app.bundle`, OS, and environment in **App & device info** and the PBS request log. Record the result for each slot and integration mode on both platforms.

### Request and rendering flow {#pbm-reference-app-rendering}


#### GAM only · Banner / Native {#pbm-render-gam-only}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-gam-only">
  <ol role="list">
    <li><strong>App</strong><span>Set the GAM ad unit and size</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Google Mobile Ads SDK</strong><span>Request with GAMBannerAd</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>GAM</strong><span>Return an eligible creative</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App ad container</strong><span>Display the creative returned by GAM</span></li>
  </ol>
  <figcaption>If the GAM creative calls the AdFlow SDK, check the resulting AdFlow request and rendering.</figcaption>
</figure>

The Google Mobile Ads SDK requests the GAM unit and size. Both screens use `GAMBannerAd`. The Native test depends on GAM serving a creative compatible with the 300×250 container. If that creative calls the AdFlow SDK, verify the GAM creative first, then the AdFlow request and rendering.

#### GAM + Prebid · Banner / Native {#pbm-render-gam-prebid}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-gam-prebid">
  <ol role="list">
    <li><strong>App</strong><span>Call fetchDemand</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server (PBS)</strong><span>Run the auction and return targeting</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>GAM</strong><span>Match a line item and creative using customTargeting</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App ad container</strong><span>Display the creative selected by GAM</span></li>
  </ol>
</figure>

The app calls `fetchDemand` first and forwards the returned targeting to GAM as `customTargeting`. The inline request explicitly enables the PBS bid cache. The GAM line item and creative must match the ad unit, size, targeting, and rendering method. The sample Banner flow still requests GAM after `NO_BIDS` or `NO_CACHED_BIDS`. The Native flow has no equivalent explicit fallback.

#### Prebid only · Banner {#pbm-render-prebid-banner}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-prebid-banner">
  <ol role="list">
    <li><strong>App</strong><span>Add BannerView to the layout</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>BannerView</strong><span>Call loadAd()</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server (PBS)</strong><span>Respond to the auction request</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid SDK</strong><span>Render the banner and report the load result</span></li>
  </ol>
</figure>

Add `BannerView` to the layout and call `loadAd()`. Prebid renders the ad and reports the load result via callbacks.

#### Prebid only · Native {#pbm-render-prebid-native}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-prebid-native">
  <ol role="list">
    <li><strong>App / Prebid Mobile SDK</strong><span>Use a Native placement and call NativeAdUnit.fetchDemand</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server (PBS)</strong><span>Run the auction and return a Native result</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Native ad cache</strong><span>Retrieve the Native ad by cache ID</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App</strong><span>Render assets and register the view for impressions and clicks</span></li>
  </ol>
</figure>

Call `NativeAdUnit.fetchDemand`, recover the ad from its cache ID, render its assets, and register the view for impressions and clicks. The Native 1.2 request requires a title (up to 80 characters) and a 300×250 main image. Description, sponsor, and CTA are optional. The request includes image-based impression tracking.


<p class="af-mobile-return-line"><a class="af-mobile-return" href="#af-mobile-choose">Back to integration modes</a></p>

### Source excerpt {#pbm-reference-app-source}

The app sets the format and Placement ID on the impression. When PBS Config ID is blank, the app also disables stored request lookup in the global OpenRTB configuration. The excerpt below is shared by Android and iOS. [Auction.native.tsx](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/src/features/prebid-test/Auction.native.tsx#L102-L113)

```ts
const storedRequestOverride = request.config
  ? {}
  : { storedrequest: null };
const imp = JSON.stringify({
  ext: {
    type: request.format.toLowerCase(),
    prebid: {
      ...storedRequestOverride,
      bidder: { revosurge: { placementId: request.placement } },
    },
  },
});
```

### Auction debugger {#pbm-reference-app-auction-test}

Open [Debugging tools → App Auction Test](./app-auction-debugger) to generate request code and inspect the PBS response.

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


## Testing & Debugging {#pbm-testing}

::: code-group

```kotlin [Android (Kotlin)]
PrebidMobile.setPbsDebug(true)                    // Return debug info in the Prebid Server response
PrebidMobile.setLogLevel(PrebidMobile.LogLevel.DEBUG)
```

```swift [iOS (Swift)]
Prebid.shared.pbsDebug = true                     // Return debug info in the Prebid Server response
Prebid.shared.logLevel = .debug
```

:::

Before release, turn off `pbsDebug` and lower the log level.

See the [Mobile App FAQ](./mobile-app-qa).

## Complete example {#pbm-complete-example}

### Complete native Banner example

Install the SDK, register the sample Android activity in the manifest and launch it, or present the iOS sample as a test screen. Replace the Account ID and PBS Config ID. The one-screen sample initializes the SDK on the screen. In a production app, initialize it at startup.

::: code-group

```kotlin [Android (Kotlin)]
import android.app.Activity
import android.os.Bundle
import android.widget.FrameLayout
import org.prebid.mobile.AdSize
import org.prebid.mobile.PrebidMobile
import org.prebid.mobile.api.data.InitializationStatus
import org.prebid.mobile.api.rendering.BannerView

class BannerExampleActivity : Activity() {
    private var banner: BannerView? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val container = FrameLayout(this)
        setContentView(container)
        PrebidMobile.setPrebidServerAccountId("YOUR_ACCOUNT_ID")
        PrebidMobile.initializeSdk(
            applicationContext,
            "https://prebid-server.revosurge.com/openrtb2/auction"
        ) { status ->
            runOnUiThread {
                if (status == InitializationStatus.SUCCEEDED && !isFinishing && !isDestroyed) {
                    val ad = BannerView(this, "YOUR_CONFIG_ID", AdSize(320, 50))
                    banner = ad
                    container.addView(ad)
                    ad.loadAd()
                }
            }
        }
    }

    override fun onDestroy() {
        banner?.destroy()
        super.onDestroy()
    }
}
```

```swift [iOS (Swift)]
import UIKit
import PrebidMobile

final class BannerExampleViewController: UIViewController {
    private var banner: BannerView?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        Prebid.shared.prebidServerAccountId = "YOUR_ACCOUNT_ID"
        Prebid.initializeSDK(
            serverURL: "https://prebid-server.revosurge.com/openrtb2/auction"
        ) { [weak self] status, _ in
            guard status == .succeeded else { return }
            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                let size = CGSize(width: 320, height: 50)
                let ad = BannerView(
                    frame: CGRect(origin: .zero, size: size),
                    configID: "YOUR_CONFIG_ID",
                    adSize: size
                )
                self.banner = ad
                ad.translatesAutoresizingMaskIntoConstraints = false
                self.view.addSubview(ad)
                NSLayoutConstraint.activate([
                    ad.topAnchor.constraint(equalTo: self.view.safeAreaLayoutGuide.topAnchor),
                    ad.centerXAnchor.constraint(equalTo: self.view.centerXAnchor),
                    ad.widthAnchor.constraint(equalToConstant: size.width),
                    ad.heightAnchor.constraint(equalToConstant: size.height)
                ])
                ad.loadAd()
            }
        }
    }
}
```

:::

### Complete PBS request

::: tip
This Bash example sends a complete mobile Banner request to PBS. Substitute your account, placement, and app bundle from the same environment.
:::

```bash
curl --fail-with-body --silent --show-error \
  'https://prebid-server.revosurge.com/openrtb2/auction' \
  -H 'Content-Type: application/json' --data-binary @- <<'OPENRTB'
{
  "id": "mobile-banner-example",
  "test": 1,
  "tmax": 2000,
  "app": {
    "bundle": "com.example.app",
    "publisher": { "id": "YOUR_ACCOUNT_ID" }
  },
  "imp": [{
    "id": "banner-1",
    "secure": 1,
    "banner": { "format": [{ "w": 300, "h": 250 }] },
    "ext": {
      "type": "banner",
      "prebid": {
        "bidder": { "revosurge": { "placementId": "YOUR_PLACEMENT_ID" } }
      }
    }
  }],
  "ext": { "prebid": { "debug": true, "channel": { "name": "app" } } }
}
OPENRTB
```

See the complete Android and iOS implementations in [Android](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/modules/prebid-mobile/android/src/main/java/expo/modules/adtestprebid/AuctionView.kt) / [iOS](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/modules/prebid-mobile/ios/AdTestPrebidModule.swift).

<style scoped>
.mobile-setup-flow {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 0;
  list-style: none;
}
.mobile-setup-flow li {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
}
.mobile-setup-flow li + li::before {
  content: '→';
  color: var(--vp-c-text-2);
}
.mobile-setup-flow span {
  padding: 8px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
@media (max-width: 640px) {
  .mobile-setup-flow, .mobile-setup-flow li {
    flex-direction: column;
    align-items: start;
  }
  .mobile-setup-flow li + li::before {
    content: '↓';
  }
}
</style>
