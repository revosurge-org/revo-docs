---
title: AdFlow App integration
outline: [2, 2]
---

<script setup>
import AdFlowMobileGuide from './app-guide/AdFlowMobileGuide.vue'
</script>

# AdFlow App integration {#prebid-mobile-sdk}

> Each `placementId` must be active under this account and match its registered source. A mismatch rejects the entire auction request. For apps including AdMob, match `app.domain` or `app.bundle` to the registered domain. If sending only a bundle, register it as the domain. Use the AdFlow placement ID here, not the AdMob ad unit ID.

Integrate AdFlow into an Android or iOS app. Choose the ad technology your app uses, then select a format to see how to install the SDK, request ads, and render them.

<AdFlowMobileGuide faq-url="./mobile-app-qa">
<template #admob-android>

Use the Gradle files already in your project. Groovy projects use `settings.gradle` at the project root and `app/build.gradle` in the app module. Kotlin DSL projects use `settings.gradle.kts` and `app/build.gradle.kts`. Both snippets below work with either DSL.

1. In the app module’s build file, check that `minSdk` is at least 24 and `compileSdk` is at least 37. In the root `settings.gradle` or `settings.gradle.kts`, add the following Maven repository to `dependencyResolutionManagement.repositories` alongside `google()` and `mavenCentral()`.

   ```kotlin
   maven {
       url = uri("https://sdk.revosurge.com/maven/")
       content { includeGroup("com.revosurge.adflow.admob") }
   }
   ```

2. In `app/build.gradle` or `app/build.gradle.kts`, add the adapter to the existing `dependencies` block, then select **Sync Project with Gradle Files**. Gradle also resolves Google Mobile Ads 25.5.0 and Prebid Mobile 3.4.1.

   ```kotlin
   implementation("com.revosurge.adflow.admob:adapter:0.1.0")
   ```

3. In the `<application>` element of `app/src/main/AndroidManifest.xml`, check your AdMob App ID and enter the AdFlow account ID supplied by RevoSurge.

   ```xml
   <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
              android:value="YOUR_ADMOB_APP_ID" />
   <meta-data android:name="com.revosurge.adflow.admob.ACCOUNT_ID"
              android:value="YOUR_ADFLOW_ACCOUNT_ID" />
   ```

</template>
<template #admob-ios>

1. Set the app’s deployment target to iOS 16.4 or later. Run this command in Terminal to configure the `revosurge` package registry for your macOS user.

   ```sh
   swift package-registry set --global --scope revosurge https://sdk.revosurge.com/swift
   ```

2. In Xcode, choose **File → Add Package Dependencies…**, enter the package ID `revosurge.adflow-admob-adapter` in the search field and press Return. Select **Exact Version → 0.1.0**, click **Add Package**, and add **AdFlowAdMobAdapter** to the app target. SwiftPM also resolves Google Mobile Ads 13.10.0 and Prebid Mobile 3.4.1.

   To install locally, extract the [0.1.0 package ZIP](https://sdk.revosurge.com/swift/revosurge/adflow-admob-adapter/0.1.0.zip). Choose **Add Package Dependencies… → Add Local…**, select the folder containing `Package.swift`, and add the same product to the app target. Team members and CI must be able to access the folder at the same relative path.

3. In the app target’s **Build Settings → Other Linker Flags**, keep `$(inherited)` and add `-ObjC` for both Debug and Release so AdMob can load the adapter by class name.
4. In the app target’s **Build Settings → Info.plist File**, find the plist path (for example, `App/Info.plist`). Open that file, check that `GADApplicationIdentifier` contains your iOS AdMob App ID, and add `AdFlowAccountID` as a String containing the account ID supplied by RevoSurge.

</template>
</AdFlowMobileGuide>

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

## Complete example {#pbm-complete-example}

### Complete native Banner example {#complete-native-banner-example}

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
        try? Prebid.initializeSDK(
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

### Complete PBS request {#full-pbs-request}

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
