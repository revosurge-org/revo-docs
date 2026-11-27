---
pageClass: adflow-doc-page af-mobile-doc
title: Prebid Mobile SDK（App 內接入）
description: 在原生 iOS 或 Android App 中使用 Prebid Mobile SDK。SDK 可直接渲染得標廣告，也可以將競價結果交給 Google Ad Manager。
---

# Prebid Mobile SDK（App 內接入） {#prebid-mobile-sdk}

如需在原生 iOS / Android App 中變現，請使用開源的 [Prebid Mobile SDK](https://docs.prebid.org/prebid-mobile/prebid-mobile.html)。SDK 從 App 向 Revosurge Prebid Server（與 [S2S 配置接入](./s2s-integration#s2s-integration) 使用同一個服務）發起競價請求，然後由 SDK 直接渲染中標廣告，或將競價結果交給你的廣告服務器（如 GAM）。

<section class="af-mobile-choices" aria-labelledby="af-mobile-choose">
  <h2 id="af-mobile-choose" tabindex="-1">選擇接入方式</h2>
  <p class="af-mobile-choice-intro">以下是 Android／iOS 測試 App 的接入路徑。依廣告技術和格式選擇，查看對應流程。</p>
  <nav class="af-mobile-route-links" aria-label="App 接入流程">
    <a class="af-mobile-route" href="#pbm-render-gam-only">
      <span class="af-mobile-route-title">GAM only · Banner / Native</span>
      <span class="af-mobile-route-detail">由 GAM 回傳廣告素材</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-gam-prebid">
      <span class="af-mobile-route-title">GAM + Prebid · Banner / Native</span>
      <span class="af-mobile-route-detail">先向 PBS 競價，再由 GAM 決定顯示</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-prebid-banner">
      <span class="af-mobile-route-title">Prebid only · Banner</span>
      <span class="af-mobile-route-detail">由 Prebid SDK 渲染橫幅</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-prebid-native">
      <span class="af-mobile-route-title">Prebid only · Native</span>
      <span class="af-mobile-route-detail">由 App 讀取快取並渲染原生卡片</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
  </nav>
  <nav class="af-mobile-quick-links" aria-label="接入參考">
    <a href="#pbm-reference-app-setup">設定與發起請求</a>
    <a href="#pbm-testing">測試與偵錯</a>
    <a href="#pbm-web-formats">網頁 Pop、Push 與 In-page Push</a>
  </nav>
</section>

::: info 接入方式
- **Prebid 渲染（無廣告服務器）** — SDK 完成競價並渲染中標廣告。未使用廣告服務器時最簡單的方式。
- **GAM（僅競價）** — SDK 獲取競價，並將價格 key-value 寫入 GAM 請求，由 GAM 決定最終投放的廣告。
:::

::: tip
以下示例基於 Prebid Mobile SDK **3.x**。3.0 起已移除 `setPrebidServerHost()` / `Host.createCustomHost()`，改為在 `initializeSdk()` 中傳入 Prebid Server 地址。
:::

## 前置條件 {#pbm-prerequisites}

- 已開通 AdFlow 賬號並獲取 **Account ID**
- 每個廣告位對應的 **Config ID**（Revosurge Prebid Server 上的 stored impression ID），由 Revosurge 對接人提供 測試 App 也支援直接傳入 Placement ID，見[接入示例](#pbm-reference-app)。
- Android：`minSdkVersion` 21 及以上；iOS：iOS 12.0 及以上

## 安裝 SDK {#pbm-install}

::: code-group

```groovy [Android (Gradle)]
dependencies {
    implementation 'org.prebid:prebid-mobile-sdk:3.+'

    // 僅 GAM Prebid 渲染方式需要
    implementation 'org.prebid:prebid-mobile-sdk-gam-event-handlers:3.+'
}
```

```ruby [iOS (CocoaPods)]
target 'MyApp' do
    pod 'PrebidMobile'

    # 僅 GAM Prebid 渲染方式需要
    pod 'PrebidMobileGAMEventHandlers'
end
```

:::

iOS 也支持 Swift Package Manager：添加 `https://github.com/prebid/prebid-mobile-ios` 作為依賴即可。

## 初始化 SDK {#pbm-init}

在 App 啟動時於主線程初始化一次（Android 在 `Application.onCreate()` 中，iOS 在 `application(_:didFinishLaunchingWithOptions:)` 中）。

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

| 參數 | 是否必填 | 說明 |
| --- | --- | --- |
| Prebid Server 地址 | 必填 | `https://prebid-server.revosurge.com/openrtb2/auction` |
| Account ID | 必填 | Revosurge 分配的賬戶 ID（與 S2S 中的 `accountId` 相同） |
| 超時時間 | 可選 | 競價請求超時（毫秒），建議 2000-3000 |

## Banner（Prebid 渲染）{#pbm-banner}

不使用廣告服務器時，用 Config ID 和尺寸創建 `BannerView`，添加到布局中並調用 `loadAd()`。

::: code-group

```kotlin [Android (Kotlin)]
import org.prebid.mobile.AdSize
import org.prebid.mobile.api.rendering.BannerView

val bannerView = BannerView(context, "your-config-id", AdSize(320, 50))
bannerView.setAutoRefreshDelay(30)   // 單位秒，可選
adContainer.addView(bannerView)
bannerView.loadAd()

// 在 onDestroy() 中調用 bannerView.destroy() 釋放資源
```

```swift [iOS (Swift)]
import PrebidMobile

let bannerView = BannerView(
    frame: CGRect(origin: .zero, size: CGSize(width: 320, height: 50)),
    configID: "your-config-id",
    adSize: CGSize(width: 320, height: 50)
)
bannerView.delegate = self
bannerView.refreshInterval = 30   // 單位秒，可選
adContainer.addSubview(bannerView)
bannerView.loadAd()
```

:::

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

## GAM 集成（僅競價）{#pbm-gam}

如果 App 已使用 Google Ad Manager，請使用 `BannerAdUnit` + `fetchDemand()`：Prebid 從 Revosurge Prebid Server 獲取競價並將 `hb_*` key-value 寫入 GAM 請求，最終由 GAM 決定投放的廣告。需要在 GAM 中配置對應的 Prebid Line Item（與網頁端 [GAM 集成](./s2s-integration#s2s-gam) 相同）。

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
    // 無論 Prebid 結果如何都加載 GAM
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
    // 無論 Prebid 結果如何都加載 GAM
    gamBanner.load(request)
}
```

:::

::: info
GAM 插屏、激勵、視頻、原生等格式，GAM Prebid 渲染方式，以及其他廣告服務器（AdMob、AppLovin MAX）的接入，請參考官方 [Prebid Mobile 文檔](https://docs.prebid.org/prebid-mobile/prebid-mobile.html)。所有方式均使用上述 Revosurge Prebid Server 地址、Account ID 和 Config ID。
:::

## Android / iOS 測試 App 接入示例 {#pbm-reference-app}

測試 App 在 Android 和 iOS 上提供 Banner 和 Native 兩種廣告格式。先點 **Open ad setup** 保存對應環境的 Account ID 和 Placement ID，再選擇接入路徑。每個廣告位單獨核對格式、尺寸和配置，測試 App 中的歷史預設值只用於原測試環境。

| 廣告位 | GAM only | GAM + Prebid | Prebid only |
| --- | --- | --- | --- |
| Banner | 填 GAM 廣告單元路徑，選擇已配置的 Banner 尺寸 | 配置 Banner Placement、相同尺寸的 GAM 廣告單元及匹配 Prebid targeting 的 line item 和素材 | 配置 Banner Placement 和相同尺寸，交由 Prebid BannerView 渲染 |
| Native | 填 GAM 廣告單元路徑，以 300×250 容器交付相容素材 | 配置 Native Placement，以 300×250 GAM 容器交付相容的 Prebid 素材 | 配置 Native Placement，由 App 根據 Native 素材資產渲染卡片 |

查看 [Banner 尺寸表](./ad-formats#banner-sizes)，選擇與廣告版位及素材相符的寬高。

### 配置與發起請求 {#pbm-reference-app-setup}

<ol class="mobile-setup-flow" aria-label="設定流程">
<li><span>選擇格式與尺寸</span></li>
<li><span>選擇接入模式</span></li>
<li><span>填寫設定</span></li>
<li><span>點擊 Load</span></li>
<li><span>核對結果</span></li>
</ol>

1. **選擇格式和尺寸。** Banner 選擇與廣告位和素材一致的尺寸，例如 320×50、300×250 或 728×90。Native 的測試規格固定為 300×250。相同尺寸的 Banner 和 Native 使用各自格式的 Placement。
2. **配置對應路徑。** 在 **GAM only · Ad test** 中填寫完整 GAM 廣告單元路徑。在 **Prebid · Ad test** 中選擇 **GAM + Prebid** 或 **Prebid only**。兩種 Prebid 模式均使用對應環境的 PBS 地址、Account ID 和 Placement ID，只有 GAM + Prebid 還需要 GAM 廣告單元路徑。
3. **選擇 PBS 配置方式。** 如果對接方提供了 stored impression ID，將它填入 **PBS Config ID (optional)**。留空時，測試 App 在請求的 `imp.ext.prebid.bidder.revosurge.placementId` 內傳入 Placement ID，並在請求與 impression 兩級設定 `storedrequest: null`，避免把 Placement ID 當成 stored request 查詢。應用建置連接自己的 GAM 時，使用發佈方的 GAM App ID，修改後重新建置。
4. **點擊 Load 驗證。** 使用 Android 或 iOS 原生建置，iOS 模擬器使用為 Simulator 編譯的 `.app`。用 **App & device info** 和 PBS 請求記錄核對 `app.bundle`、系統及測試環境。兩端逐個廣告位、逐條路徑記錄實際結果。

### 請求與渲染流程 {#pbm-reference-app-rendering}


#### GAM only · Banner / Native {#pbm-render-gam-only}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-gam-only">
  <ol role="list">
    <li><strong>App</strong><span>設定 GAM 廣告單元和尺寸</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Google Mobile Ads SDK</strong><span>透過 GAMBannerAd 請求</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>GAM</strong><span>回傳可用素材</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App 廣告容器</strong><span>顯示 GAM 回傳的素材</span></li>
  </ol>
  <figcaption>如果 GAM 回傳的素材會呼叫 AdFlow SDK，再檢查 AdFlow 請求與渲染。</figcaption>
</figure>

Google Mobile Ads SDK 使用 GAM 路徑和尺寸載入廣告。兩個頁面都使用 `GAMBannerAd`，Native 測試依賴 GAM 下發能在 300×250 容器中運行的素材。如果素材負責調用 AdFlow SDK，先確認 GAM 返回了素材，再檢查 AdFlow 請求和渲染。

#### GAM + Prebid · Banner / Native {#pbm-render-gam-prebid}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-gam-prebid">
  <ol role="list">
    <li><strong>App</strong><span>呼叫 fetchDemand</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server（PBS）</strong><span>競價並回傳 targeting</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>GAM</strong><span>透過 customTargeting 配對 line item 和素材</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App 廣告容器</strong><span>顯示 GAM 選中的素材</span></li>
  </ol>
</figure>

先調用 `fetchDemand`，再把返回的 targeting 作為 `customTargeting` 發給 GAM。內聯請求顯式啟用 PBS bid cache。GAM 側需要與廣告單元、尺寸、targeting 和渲染方式匹配的 line item 及素材。測試 App 的 Banner 在 `NO_BIDS` 或 `NO_CACHED_BIDS` 時仍會請求 GAM，Native 沒有同樣的顯式回退。

#### Prebid only · Banner {#pbm-render-prebid-banner}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-prebid-banner">
  <ol role="list">
    <li><strong>App</strong><span>將 BannerView 加入版面</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>BannerView</strong><span>呼叫 loadAd()</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server（PBS）</strong><span>回應競價請求</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid SDK</strong><span>渲染橫幅並回呼載入結果</span></li>
  </ol>
</figure>

將 `BannerView` 放入佈局後調用 `loadAd()`，由 Prebid 渲染並通過回調報告載入結果。

#### Prebid only · Native {#pbm-render-prebid-native}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-prebid-native">
  <ol role="list">
    <li><strong>App / Prebid Mobile SDK</strong><span>使用 Native Placement，呼叫 NativeAdUnit.fetchDemand</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server（PBS）</strong><span>競價並回傳 Native 結果</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Native 廣告快取</strong><span>用快取 ID 取回 Native 廣告</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App</strong><span>渲染素材並註冊曝光與點擊檢視</span></li>
  </ol>
</figure>

通過 `NativeAdUnit.fetchDemand` 請求需求，用快取 ID 恢復 Native 廣告，再由 App 渲染素材資產並註冊用於曝光和點擊的視圖。Native 1.2 請求要求標題（最多 80 字元）和 300×250 主圖，描述、贊助方及 CTA 為可選素材資產。請求包含圖片方式的曝光追蹤。


<p class="af-mobile-return-line"><a class="af-mobile-return" href="#af-mobile-choose">返回選擇接入方式</a></p>

### 原始碼片段 {#pbm-reference-app-source}

測試 App 在 impression 層設定格式和 Placement ID。PBS Config ID 留空時，App 也會在全域 OpenRTB 設定停用 stored request 查詢。以下摘錄共用請求程式碼。 [Auction.native.tsx](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/src/features/prebid-test/Auction.native.tsx#L102-L113)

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

### 競價偵錯入口 {#pbm-reference-app-auction-test}

開啟[偵錯工具 → App 競價測試](./app-auction-debugger)，產生請求程式碼並檢查 PBS 回應。

## Pop、Push 與 In-page Push {#pbm-web-formats}

Android / iOS 測試 App 的原生接入涵蓋 Banner 和 Native。先前的 Pop、Push 和 In-page Push 測試使用網頁 HTML，接入方式為 **Prebid.js + GAM** 和 **GAM + AdFlow JS Tag**。以下參數來自這些測試頁面，尺寸供重現對應範例使用。

| 格式 | Prebid.js + GAM 範例 | GAM + AdFlow JS Tag 範例 | 驗收 |
| --- | --- | --- | --- |
| Pop | `imp.ext.type=pop`、Banner 1×1、GAM 1×1 | GAM 1×1，素材使用 Pop Placement | 確認競價與 GAM 回應，再透過實際點擊檢查彈出行為。[Pop 偵錯工具](./pop-debugger) |
| Push | `imp.ext.type=push`、Native 1.2、GAM 1×1。範例請求標題、贊助方、192×192 圖示和 492×328 主圖 | GAM 1×1，素材使用 Push Placement | 使用支援 Notification API 的桌面瀏覽器，在 HTTPS 或 localhost 下授權通知並點擊測試按鈕，檢查 `show` 事件。實際訂閱和背景投遞需另行驗證。[Push 偵錯工具](./push-debugger) |
| In-page Push | `imp.ext.type=push`、Native 1.2、GAM 492×328。標題與 492×328 主圖必填，192×192 圖示與內文選填 | GAM 492×328，素材使用 In-page Push Placement | 檢查頁內卡片、回傳的選填圖示、曝光及點擊。[In-page Push 偵錯工具](./inpage-push-debugger) |

1. 在 AdFlow 準備各格式的網頁 Placement ID。在 GAM 設定尺寸相符的廣告單元、line item 和素材。
2. 使用 [Prebid.js + GAM](./gam-prebid) 時，先驗證 PBS 出價，再核對 GAM targeting、選中的 line item 和素材。使用 [GAM + AdFlow JS Tag](./gam-adflow-sdk) 時，先確認 GAM 回傳素材，再檢查素材觸發的 AdFlow 請求。
3. 分別記錄請求、出價、素材、實際顯示和曝光。Push 與 In-page Push 共用 `type=push`，各自使用對應的 Placement 和顯示流程。App 內的網頁內容也需獨立驗證執行環境的能力。


## 測試與調試 {#pbm-testing}

::: code-group

```kotlin [Android (Kotlin)]
PrebidMobile.setPbsDebug(true)                    // Prebid Server 響應中返回調試資訊
PrebidMobile.setLogLevel(PrebidMobile.LogLevel.DEBUG)
```

```swift [iOS (Swift)]
Prebid.shared.pbsDebug = true                     // Prebid Server 響應中返回調試資訊
Prebid.shared.logLevel = .debug
```

:::

發佈前關閉 `pbsDebug` 並調低日誌級別。

查看[移動端 App 常見問答](./mobile-app-qa)。

## 完整範例 {#pbm-complete-example}

### 原生 Banner 完整範例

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

### 完整 PBS 請求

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
