---
pageClass: adflow-doc-page af-mobile-doc
title: Prebid Mobile SDK（App 内接入）
description: 在原生 iOS 或 Android App 中使用 Prebid Mobile SDK。SDK 可直接渲染中标广告，也可以将竞价结果交给 Google Ad Manager。
---

# Prebid Mobile SDK（App 内接入） {#prebid-mobile-sdk}

如需在原生 iOS / Android App 中变现，请使用开源的 [Prebid Mobile SDK](https://docs.prebid.org/prebid-mobile/prebid-mobile.html)。SDK 从 App 向 Revosurge Prebid Server（与 [S2S 配置接入](./s2s-integration#s2s-integration) 使用同一个服务）发起竞价请求，然后由 SDK 直接渲染中标广告，或将竞价结果交给你的广告服务器（如 GAM）。

<section class="af-mobile-choices" aria-labelledby="af-mobile-choose">
  <h2 id="af-mobile-choose" tabindex="-1">选择接入方式</h2>
  <p class="af-mobile-choice-intro">以下是 Android／iOS 测试 App 的接入路径。按广告技术和格式选择，查看对应流程。</p>
  <nav class="af-mobile-route-links" aria-label="App 接入流程">
    <a class="af-mobile-route" href="#pbm-render-gam-only">
      <span class="af-mobile-route-title">GAM only · Banner / Native</span>
      <span class="af-mobile-route-detail">由 GAM 返回广告素材</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-gam-prebid">
      <span class="af-mobile-route-title">GAM + Prebid · Banner / Native</span>
      <span class="af-mobile-route-detail">先向 PBS 竞价，再由 GAM 决定展示</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-prebid-banner">
      <span class="af-mobile-route-title">Prebid only · Banner</span>
      <span class="af-mobile-route-detail">由 Prebid SDK 渲染横幅</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
    <a class="af-mobile-route" href="#pbm-render-prebid-native">
      <span class="af-mobile-route-title">Prebid only · Native</span>
      <span class="af-mobile-route-detail">由 App 读取缓存并渲染原生卡片</span>
      <span class="af-mobile-route-arrow" aria-hidden="true">↘</span>
    </a>
  </nav>
  <nav class="af-mobile-quick-links" aria-label="接入参考">
    <a href="#pbm-reference-app-setup">配置与发起请求</a>
    <a href="#pbm-testing">测试与调试</a>
    <a href="#pbm-web-formats">网页 Pop、Push 与 In-page Push</a>
  </nav>
</section>

::: info 接入方式
- **Prebid 渲染（无广告服务器）** — SDK 完成竞价并渲染中标广告。未使用广告服务器时最简单的方式。
- **GAM（仅竞价）** — SDK 获取竞价，并将价格 key-value 写入 GAM 请求，由 GAM 决定最终投放的广告。
:::

::: tip
以下示例基于 Prebid Mobile SDK **3.x**。3.0 起已移除 `setPrebidServerHost()` / `Host.createCustomHost()`，改为在 `initializeSdk()` 中传入 Prebid Server 地址。
:::

## 前置条件 {#pbm-prerequisites}

- 已开通 AdFlow 账号并获取 **Account ID**
- 每个广告位对应的 **Config ID**（Revosurge Prebid Server 上的 stored impression ID），由 Revosurge 对接人提供 测试 App 也支持直接传入 Placement ID，见[接入示例](#pbm-reference-app)。
- Android：`minSdkVersion` 21 及以上；iOS：iOS 12.0 及以上

## 安装 SDK {#pbm-install}

::: code-group

```groovy [Android (Gradle)]
dependencies {
    implementation 'org.prebid:prebid-mobile-sdk:3.+'

    // 仅 GAM Prebid 渲染方式需要
    implementation 'org.prebid:prebid-mobile-sdk-gam-event-handlers:3.+'
}
```

```ruby [iOS (CocoaPods)]
target 'MyApp' do
    pod 'PrebidMobile'

    # 仅 GAM Prebid 渲染方式需要
    pod 'PrebidMobileGAMEventHandlers'
end
```

:::

iOS 也支持 Swift Package Manager：添加 `https://github.com/prebid/prebid-mobile-ios` 作为依赖即可。

## 初始化 SDK {#pbm-init}

在 App 启动时于主线程初始化一次（Android 在 `Application.onCreate()` 中，iOS 在 `application(_:didFinishLaunchingWithOptions:)` 中）。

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

| 参数 | 是否必填 | 说明 |
| --- | --- | --- |
| Prebid Server 地址 | 必填 | `https://prebid-server.revosurge.com/openrtb2/auction` |
| Account ID | 必填 | Revosurge 分配的账户 ID（与 S2S 中的 `accountId` 相同） |
| 超时时间 | 可选 | 竞价请求超时（毫秒），建议 2000-3000 |

## Banner（Prebid 渲染）{#pbm-banner}

不使用广告服务器时，用 Config ID 和尺寸创建 `BannerView`，添加到布局中并调用 `loadAd()`。

::: code-group

```kotlin [Android (Kotlin)]
import org.prebid.mobile.AdSize
import org.prebid.mobile.api.rendering.BannerView

val bannerView = BannerView(context, "your-config-id", AdSize(320, 50))
bannerView.setAutoRefreshDelay(30)   // 单位秒，可选
adContainer.addView(bannerView)
bannerView.loadAd()

// 在 onDestroy() 中调用 bannerView.destroy() 释放资源
```

```swift [iOS (Swift)]
import PrebidMobile

let bannerView = BannerView(
    frame: CGRect(origin: .zero, size: CGSize(width: 320, height: 50)),
    configID: "your-config-id",
    adSize: CGSize(width: 320, height: 50)
)
bannerView.delegate = self
bannerView.refreshInterval = 30   // 单位秒，可选
adContainer.addSubview(bannerView)
bannerView.loadAd()
```

:::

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

## GAM 集成（仅竞价）{#pbm-gam}

如果 App 已使用 Google Ad Manager，请使用 `BannerAdUnit` + `fetchDemand()`：Prebid 从 Revosurge Prebid Server 获取竞价并将 `hb_*` key-value 写入 GAM 请求，最终由 GAM 决定投放的广告。需要在 GAM 中配置对应的 Prebid Line Item（与网页端 [GAM 集成](./s2s-integration#s2s-gam) 相同）。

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
    // 无论 Prebid 结果如何都加载 GAM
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
    // 无论 Prebid 结果如何都加载 GAM
    gamBanner.load(request)
}
```

:::

::: info
GAM 插屏、激励、视频、原生等格式，GAM Prebid 渲染方式，以及其他广告服务器（AdMob、AppLovin MAX）的接入，请参考官方 [Prebid Mobile 文档](https://docs.prebid.org/prebid-mobile/prebid-mobile.html)。所有方式均使用上述 Revosurge Prebid Server 地址、Account ID 和 Config ID。
:::

## Android / iOS 测试 App 接入示例 {#pbm-reference-app}

测试 App 在 Android 和 iOS 上提供 Banner 和 Native 两种广告格式。先点 **Open ad setup** 保存对应环境的 Account ID 和 Placement ID，再选择接入路径。每个广告位单独核对格式、尺寸和配置，测试 App 中的历史默认值只用于原测试环境。

| 广告位 | GAM only | GAM + Prebid | Prebid only |
| --- | --- | --- | --- |
| Banner | 填 GAM 广告单元路径，选择已配置的 Banner 尺寸 | 配置 Banner Placement、相同尺寸的 GAM 广告单元及匹配 Prebid targeting 的 line item 和素材 | 配置 Banner Placement 和相同尺寸，交由 Prebid BannerView 渲染 |
| Native | 填 GAM 广告单元路径，以 300×250 容器交付兼容素材 | 配置 Native Placement，以 300×250 GAM 容器交付兼容的 Prebid 素材 | 配置 Native Placement，由 App 根据 Native 资产渲染卡片 |

查看[Banner 尺寸表](./ad-formats#banner-sizes)，并选择与广告位及素材一致的宽高。

### 配置与发起请求 {#pbm-reference-app-setup}

<ol class="mobile-setup-flow" aria-label="配置流程">
<li><span>选择格式与尺寸</span></li>
<li><span>选择接入模式</span></li>
<li><span>填写配置</span></li>
<li><span>点击 Load</span></li>
<li><span>核对结果</span></li>
</ol>

1. **选择格式和尺寸。** Banner 选择与广告位和素材一致的尺寸，例如 320×50、300×250 或 728×90。Native 的测试规格固定为 300×250。相同尺寸的 Banner 和 Native 使用各自格式的 Placement。
2. **配置对应路径。** 在 **GAM only · Ad test** 中填写完整 GAM 广告单元路径。在 **Prebid · Ad test** 中选择 **GAM + Prebid** 或 **Prebid only**。两种 Prebid 模式均使用对应环境的 PBS 地址、Account ID 和 Placement ID，只有 GAM + Prebid 还需要 GAM 广告单元路径。
3. **选择 PBS 配置方式。** 如果对接方提供了 stored impression ID，将它填入 **PBS Config ID (optional)**。留空时，测试 App 在请求的 `imp.ext.prebid.bidder.revosurge.placementId` 内传入 Placement ID，并在请求与 impression 两级设置 `storedrequest: null`，避免把 Placement ID 当成 stored request 查询。应用构建连接自己的 GAM 时，使用发布方的 GAM App ID，修改后重新构建。
4. **点击 Load 验证。** 使用 Android 或 iOS 原生构建，iOS 模拟器使用为 Simulator 编译的 `.app`。用 **App & device info** 和 PBS 请求记录核对 `app.bundle`、系统及测试环境。两端逐个广告位、逐条路径记录实际结果。

### 请求与渲染流程 {#pbm-reference-app-rendering}


#### GAM only · Banner / Native {#pbm-render-gam-only}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-gam-only">
  <ol role="list">
    <li><strong>App</strong><span>配置 GAM 广告单元和尺寸</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Google Mobile Ads SDK</strong><span>通过 GAMBannerAd 请求</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>GAM</strong><span>返回可用素材</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App 广告容器</strong><span>展示 GAM 返回的素材</span></li>
  </ol>
  <figcaption>如果 GAM 返回的素材会调用 AdFlow SDK，再检查 AdFlow 请求与渲染。</figcaption>
</figure>

Google Mobile Ads SDK 使用 GAM 路径和尺寸加载广告。两个页面都使用 `GAMBannerAd`，Native 测试依赖 GAM 下发能在 300×250 容器中运行的素材。如果素材负责调用 AdFlow SDK，先确认 GAM 返回了素材，再检查 AdFlow 请求和渲染。

#### GAM + Prebid · Banner / Native {#pbm-render-gam-prebid}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-gam-prebid">
  <ol role="list">
    <li><strong>App</strong><span>调用 fetchDemand</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server（PBS）</strong><span>竞价并返回 targeting</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>GAM</strong><span>通过 customTargeting 匹配 line item 和素材</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App 广告容器</strong><span>展示 GAM 选中的素材</span></li>
  </ol>
</figure>

先调用 `fetchDemand`，再把返回的 targeting 作为 `customTargeting` 发给 GAM。内联请求显式启用 PBS bid cache。GAM 侧需要与广告单元、尺寸、targeting 和渲染方式匹配的 line item 及素材。测试 App 的 Banner 在 `NO_BIDS` 或 `NO_CACHED_BIDS` 时仍会请求 GAM，Native 没有同样的显式回退。

#### Prebid only · Banner {#pbm-render-prebid-banner}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-prebid-banner">
  <ol role="list">
    <li><strong>App</strong><span>把 BannerView 加到布局</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>BannerView</strong><span>调用 loadAd()</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server（PBS）</strong><span>响应竞价请求</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid SDK</strong><span>渲染横幅并回调加载结果</span></li>
  </ol>
</figure>

将 `BannerView` 放入布局后调用 `loadAd()`，由 Prebid 渲染并通过回调报告加载结果。

#### Prebid only · Native {#pbm-render-prebid-native}

<figure class="af-mobile-flow" aria-labelledby="pbm-render-prebid-native">
  <ol role="list">
    <li><strong>App / Prebid Mobile SDK</strong><span>使用 Native Placement，调用 NativeAdUnit.fetchDemand</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Prebid Server（PBS）</strong><span>竞价并返回 Native 结果</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>Native 广告缓存</strong><span>用缓存 ID 取回 Native 广告</span><i class="af-mobile-flow-arrow" aria-hidden="true"></i></li>
    <li><strong>App</strong><span>渲染素材并注册曝光与点击视图</span></li>
  </ol>
</figure>

通过 `NativeAdUnit.fetchDemand` 请求需求，用缓存 ID 恢复 Native 广告，再由 App 渲染资产并注册用于曝光和点击的视图。Native 1.2 请求要求标题（最多 80 字符）和 300×250 主图，描述、赞助方及 CTA 为可选资产。请求包含图片方式的曝光跟踪。


<p class="af-mobile-return-line"><a class="af-mobile-return" href="#af-mobile-choose">返回选择接入方式</a></p>

### 源码片段 {#pbm-reference-app-source}

测试 App 在 impression 层设置格式和 Placement ID。留空 PBS Config ID 时，App 也会在全局 OpenRTB 配置禁用 stored request 查询。以下为共享请求代码摘录。 [Auction.native.tsx](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/src/features/prebid-test/Auction.native.tsx#L102-L113)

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

### 竞价调试入口 {#pbm-reference-app-auction-test}

打开[调试工具 → App 竞价测试](./app-auction-debugger)，生成请求代码并检查 PBS 响应。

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


## 测试与调试 {#pbm-testing}

::: code-group

```kotlin [Android (Kotlin)]
PrebidMobile.setPbsDebug(true)                    // Prebid Server 响应中返回调试信息
PrebidMobile.setLogLevel(PrebidMobile.LogLevel.DEBUG)
```

```swift [iOS (Swift)]
Prebid.shared.pbsDebug = true                     // Prebid Server 响应中返回调试信息
Prebid.shared.logLevel = .debug
```

:::

发布前关闭 `pbsDebug` 并调低日志级别。

查看[移动端 App 常见问答](./mobile-app-qa)。

## 完整示例 {#pbm-complete-example}

### 原生 Banner 完整示例

安装 SDK 后，将示例 Activity 注册到 AndroidManifest 并通过 App 打开，或将 iOS 示例设为测试页面。替换 Account ID 和 PBS 提供的 Config ID。此示例在单页测试应用中初始化 SDK，实际项目应在 App 启动时统一初始化。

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

### 完整 PBS 请求

::: tip
以下 Bash 示例向 PBS 发送一次完整的移动端 Banner 请求。将账号、广告位和 App Bundle 换成同一环境的配置。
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

完整 Android / iOS 实现见 [Android](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/modules/prebid-mobile/android/src/main/java/expo/modules/adtestprebid/AuctionView.kt) / [iOS](https://github.com/revosurge-org/rsaftest-app/blob/d6b2f2a5093dc8f3bb5d33cdf9943232f81e63fa/modules/prebid-mobile/ios/AdTestPrebidModule.swift).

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
