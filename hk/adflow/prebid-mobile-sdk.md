---
title: AdFlow App 接入
outline: [2, 2]
---

<script setup>
import AdFlowMobileGuide from './app-guide/AdFlowMobileGuide.vue'
</script>

# AdFlow App 接入 {#prebid-mobile-sdk}

在 Android 或 iOS App 中接入 AdFlow。先選 App 已使用的廣告技術，再按廣告格式查看安裝、請求與渲染。

<AdFlowMobileGuide faq-url="./mobile-app-qa" />

## Pop、Push 與 In-page Push {#pbm-web-formats}

Android / iOS 測試 App 的原生接入涵蓋 Banner 和 Native。先前的 Pop、Push 和 In-page Push 測試使用網頁 HTML，接入方式為 **Prebid.js + GAM** 和 **GAM + AdFlow JS Tag**。以下參數來自這些測試頁面，尺寸供重現對應範例使用。

| 格式 | Prebid.js + GAM 範例 | GAM + AdFlow JS Tag 範例 | 驗收 |
| --- | --- | --- | --- |
| Pop | `imp.ext.type=pop`、Banner 1×1、GAM 1×1 | GAM 1×1，素材使用 Pop Placement | 確認競價與 GAM 回應，再透過實際點按檢查彈出行為。[Pop 偵錯工具](./pop-debugger) |
| Push | `imp.ext.type=push`、Native 1.2、GAM 1×1。範例請求標題、贊助方、192×192 圖示和 492×328 主圖 | GAM 1×1，素材使用 Push Placement | 使用支援 Notification API 的桌面瀏覽器，在 HTTPS 或 localhost 下授權通知並點按測試按鈕，檢查 `show` 事件。實際訂閱和背景投遞需另行驗證。[Push 偵錯工具](./push-debugger) |
| In-page Push | `imp.ext.type=push`、Native 1.2、GAM 492×328。標題與 492×328 主圖必填，192×192 圖示與內文選填 | GAM 492×328，素材使用 In-page Push Placement | 檢查頁內卡片、回傳的選填圖示、曝光及點按。[In-page Push 偵錯工具](./inpage-push-debugger) |

1. 在 AdFlow 準備各格式的網頁 Placement ID。在 GAM 設定尺寸相符的廣告單元、line item 和素材。
2. 使用 [Prebid.js + GAM](./gam-prebid) 時，先驗證 PBS 出價，再核對 GAM targeting、選中的 line item 和素材。使用 [GAM + AdFlow JS Tag](./gam-adflow-sdk) 時，先確認 GAM 回傳素材，再檢查素材觸發的 AdFlow 請求。
3. 分別記錄請求、出價、素材、實際顯示和曝光。Push 與 In-page Push 共用 `type=push`，各自使用對應的 Placement 和顯示流程。App 內的網頁內容也需獨立驗證執行環境的能力。

| 格式 | Android／iOS 狀態 |
| --- | --- |
| Pop | 待驗證獨立 App 版位。 |
| Push | 網頁接入，原生 App 待評估。 |
| In-page Push | 待驗證獨立版位和 App 內可關閉的廣告卡片。 |

原生系統通知廣告需按平台政策評估。[App Store 審核指南 §4.5.4](https://developer.apple.com/app-store/review/guidelines/#apple-services) · [Google Play 系統功能政策](https://support.google.com/googleplay/android-developer/answer/9969861)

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

## Android／iOS 聯合測試記錄 {#pbm-reference-app-auction-test}

Android 和 iOS 分開記錄，各格式和接入路徑各填一條。

| 記錄項 | 核對內容 |
| --- | --- |
| 版位與路徑 | 記錄平台、環境、App 包名、格式、尺寸、Placement ID 或 PBS Config ID，以及是否經過 GAM。僅 GAM 使用 GAM 廣告單元，GAM + Prebid 同時記錄 PBS 配置和 GAM 廣告單元。 |
| 請求與出價 | 記錄去識別化請求 ID。有 PBS 的路徑檢查實際 bid 數及錯誤，有 GAM 的路徑檢查加載回調、targeting（如適用）及回傳素材。 |
| 展示與計量 | 在 App 內確認素材可見，分別核對曝光和真實點按及落地頁。可關閉的格式記錄關閉行為。 |
| 無填充 | 區分 PBS 無出價和 GAM no-fill，保留響應與回調以便定位。無素材時收起廣告區域，不上報曝光或點按。 |
