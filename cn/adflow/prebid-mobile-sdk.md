---
title: AdFlow App 接入
outline: [2, 2]
---

<script setup>
import AdFlowMobileGuide from './app-guide/AdFlowMobileGuide.vue'
</script>

# AdFlow App 接入 {#prebid-mobile-sdk}

在 Android 或 iOS App 中接入 AdFlow。先选 App 已使用的广告技术，再按广告格式查看安装、请求与渲染。

<AdFlowMobileGuide faq-url="./mobile-app-qa" />

## Pop、Push 与 In-page Push {#pbm-web-formats}

Android / iOS 测试 App 的原生接入覆盖 Banner 和 Native。此前的 Pop、Push 和 In-page Push 测试使用网页 HTML，集成方式为 **Prebid.js + GAM** 和 **GAM + AdFlow JS Tag**。下面的参数来自这些测试页面，尺寸仅用于复现对应样例。

| 格式 | Prebid.js + GAM 样例 | GAM + AdFlow JS Tag 样例 | 验收 |
| --- | --- | --- | --- |
| Pop | `imp.ext.type=pop`，Banner 1×1，GAM 1×1 | GAM 1×1，创意使用 Pop Placement | 先确认竞价与 GAM 返回，再通过真实点击检查弹出行为。[Pop 调试器](./pop-debugger) |
| Push | `imp.ext.type=push`，Native 1.2，GAM 1×1。样例请求标题、赞助方、192×192 图标和 492×328 主图 | GAM 1×1，创意使用 Push Placement | 使用支持 Notification API 的桌面浏览器，在 HTTPS 或 localhost 下授权通知并点击测试按钮，检查 `show` 事件。真实订阅和后台投递需另行验证。[Push 调试器](./push-debugger) |
| In-page Push | `imp.ext.type=push`，Native 1.2，GAM 492×328。标题和 492×328 主图必需，192×192 图标和正文可选 | GAM 492×328，创意使用 In-page Push Placement | 检查页内卡片、返回的可选图标、曝光和点击。[In-page Push 调试器](./inpage-push-debugger) |

1. 在 AdFlow 为每种格式准备对应的网页 Placement ID。在 GAM 配置与样例尺寸匹配的广告单元、line item 和创意。
2. 使用 [Prebid.js + GAM](./gam-prebid) 时，先验证 PBS 出价，再核对 GAM targeting、选中的 line item 和创意。使用 [GAM + AdFlow JS Tag](./gam-adflow-sdk) 时，先核对 GAM 返回的创意，再检查创意触发的 AdFlow 请求。
3. 分开记录请求、出价、创意、实际展示和曝光。Push 和 In-page Push 虽然共用 `type=push`，仍需使用各自的 Placement 和渲染流程。App 内的网页内容也需单独验证其运行容器的能力。

| 格式 | Android／iOS 状态 |
| --- | --- |
| Pop | 待验证独立 App 版位。 |
| Push | 网页接入，原生 App 待评估。 |
| In-page Push | 待验证独立版位和 App 内可关闭的广告卡片。 |

原生系统通知广告需按平台政策评估。[App Store 审核指南 §4.5.4](https://developer.apple.com/app-store/review/guidelines/#apple-services) · [Google Play 系统功能政策](https://support.google.com/googleplay/android-developer/answer/9969861)

## 插屏（Prebid 渲染）{#pbm-interstitial}

先加载插屏广告，加载完成后再展示。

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

## Android／iOS 联调记录 {#pbm-reference-app-auction-test}

Android 和 iOS 分开记录，各格式和接入路径各填一条。

| 记录项 | 核对内容 |
| --- | --- |
| 版位与路径 | 记录平台、环境、App 包名、格式、尺寸、Placement ID 或 PBS Config ID，以及是否经过 GAM。仅 GAM 使用 GAM 广告单元，GAM + Prebid 同时记录 PBS 配置和 GAM 广告单元。 |
| 请求与出价 | 记录脱敏请求 ID。有 PBS 的路径检查实际 bid 数及错误，有 GAM 的路径检查加载回调、targeting（如适用）及返回素材。 |
| 展示与计量 | 在 App 内确认素材可见，分别核对曝光和真实点击及落地页。可关闭的格式记录关闭行为。 |
| 无填充 | 区分 PBS 无出价和 GAM no-fill，保留响应与回调以便定位。无素材时收起广告区域，不上报曝光或点击。 |
