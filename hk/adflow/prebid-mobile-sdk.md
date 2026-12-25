---
title: AdFlow App 接入
outline: [2, 2]
---

<script setup>
import AdFlowMobileGuide from './app-guide/AdFlowMobileGuide.vue'
</script>

# AdFlow App 接入 {#prebid-mobile-sdk}

> 每個 `placementId` 都須在目前帳戶下啟用並符合登記來源，否則整次競價請求會被拒絕。App / AdMob 請確保 `app.domain` 或 `app.bundle` 與版位登記域相符。僅傳送套件名稱時，需將其登記為域名。請勿用 AdMob 廣告單元 ID 取代 AdFlow 版位 ID。

在 Android 或 iOS App 中接入 AdFlow。先選 App 已使用的廣告技術，再按廣告格式查看安裝、請求與渲染。

<AdFlowMobileGuide faq-url="./mobile-app-qa">
<template #admob-android>

先找出專案現有的 Gradle 設定檔。Groovy 專案使用根目錄的 `settings.gradle` 和 App 模組的 `app/build.gradle`。Kotlin DSL 專案的對應檔名為 `settings.gradle.kts` 和 `app/build.gradle.kts`。以下兩段 Gradle 設定適用於兩種格式。

1. 在 App 模組的建置檔確認 `minSdk` 至少為 24、`compileSdk` 至少為 37。然後開啟根目錄的 `settings.gradle` 或 `settings.gradle.kts`，在 `dependencyResolutionManagement` 內的 `repositories` 加入以下 Maven 來源，並保留 `google()` 和 `mavenCentral()`。

   ```kotlin
   maven {
       url = uri("https://sdk.revosurge.com/maven/")
       content { includeGroup("com.revosurge.adflow.admob") }
   }
   ```

2. 開啟 `app/build.gradle` 或 `app/build.gradle.kts`，在現有的 `dependencies` 區塊加入 adapter，再執行 **Sync Project with Gradle Files**。Gradle 會一併解析 Google Mobile Ads 25.5.0 和 Prebid Mobile 3.4.1。

   ```kotlin
   implementation("com.revosurge.adflow.admob:adapter:0.1.0")
   ```

3. 在 App 模組的 `app/src/main/AndroidManifest.xml` 的 `<application>` 內確認 AdMob App ID，並填入 RevoSurge 提供的 AdFlow account ID。

   ```xml
   <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
              android:value="YOUR_ADMOB_APP_ID" />
   <meta-data android:name="com.revosurge.adflow.admob.ACCOUNT_ID"
              android:value="YOUR_ADFLOW_ACCOUNT_ID" />
   ```

</template>
<template #admob-ios>

1. 將 App 的最低部署版本設為 iOS 16.4 或以上。在 Terminal 執行以下指令，為目前的 macOS 使用者設定 `revosurge` 套件來源。

   ```sh
   swift package-registry set --global --scope revosurge https://sdk.revosurge.com/swift
   ```

2. 在 Xcode 選 **File → Add Package Dependencies…**，在搜尋欄輸入套件 ID `revosurge.adflow-admob-adapter` 並按 Return。選 **Exact Version → 0.1.0**，按 **Add Package**，將 **AdFlowAdMobAdapter** 加到 App target。SwiftPM 會一併解析 Google Mobile Ads 13.10.0 和 Prebid Mobile 3.4.1。

   如需從本機安裝，可解壓 [0.1.0 套件 ZIP](https://sdk.revosurge.com/swift/revosurge/adflow-admob-adapter/0.1.0.zip)，在 **Add Package Dependencies… → Add Local…** 選取包含 `Package.swift` 的資料夾，將同一個 product 加到 App target。團隊成員與 CI 須可透過相同的相對路徑取得此資料夾。

3. 在 App target 的 **Build Settings → Other Linker Flags** 保留 `$(inherited)`，並在 Debug 和 Release 加入 `-ObjC`，讓 AdMob 可按類別名稱載入 adapter。
4. 在 App target 的 **Build Settings → Info.plist File** 查看實際檔案路徑（例如 `App/Info.plist`）。開啟該檔，確認 `GADApplicationIdentifier` 填有該平台的 AdMob App ID，再新增 String 類型的 `AdFlowAccountID`，填入 RevoSurge 提供的 AdFlow account ID。

</template>
</AdFlowMobileGuide>

## 插屏（Prebid 渲染）{#pbm-interstitial}

先加載插屏廣告，加載完成後再展示。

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

## 完整範例 {#pbm-complete-example}

### 原生 Banner 完整範例 {#原生-banner-完整範例}

安裝 SDK 後，在 AndroidManifest 註冊範例 Activity 並由 App 開啟，或將 iOS 範例設為測試頁。請替換 Account ID 和 PBS 提供的 Config ID。單頁測試範例在頁面初始化 SDK，正式專案應在 App 啟動時統一初始化。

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

### 完整 PBS 請求 {#完整-pbs-請求}

::: tip
以下 Bash 範例向 PBS 傳送一個完整的移動端 Banner 請求。請換成同一環境的帳號、版位和 App Bundle。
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

完整 Android / iOS 實作請參閱 [Android](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/modules/prebid-mobile/android/src/main/java/expo/modules/adtestprebid/AuctionView.kt) / [iOS](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/modules/prebid-mobile/ios/AdTestPrebidModule.swift).
