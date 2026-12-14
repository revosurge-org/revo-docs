export const routes = [
  {
    id: 'gam', name: '仅 GAM',
    setup: [
      ['连接 Google Mobile Ads SDK', '使用你的 GAM App ID，按 Android 或 iOS 的要求完成初始化。'],
      ['准备广告单元与素材', '填完整 GAM 广告单元路径。将尺寸、订单项和 AdFlow 兼容素材配置到同一版位。'],
      ['发起 GAM 请求', '从 App 的广告容器加载该广告单元。'],
      ['核对展示与计量', '看 GAM 返回了哪条素材。若素材调用 AdFlow，再核对 AdFlow 的请求、展示和计量。'],
    ],
  },
  {
    id: 'gam-prebid', name: 'GAM + Prebid Mobile',
    setup: [
      ['安装与初始化 SDK', '配置 Google Mobile Ads SDK 和 Prebid Mobile。使用对接方给出的同环境 PBS 地址与 Account ID。'],
      ['对齐两边的广告位', '准备格式对应的 Config ID，并关联 GAM 广告单元、匹配的尺寸、订单项和素材。'],
      ['先向 PBS 请求出价', '调用 fetchDemand，将返回的竞价键值带入同一次 GAM 请求。'],
      ['核对出价和展示', '依次核对 PBS 返回、GAM 是否选中素材，以及 App 是否实际展示。'],
    ],
  },
  {
    id: 'prebid', name: '仅 Prebid Mobile',
    setup: [
      ['安装与初始化 SDK', '使用对接方给出的 PBS 地址及 Account ID，在 App 启动时初始化 Prebid Mobile。'],
      ['配置广告位', '为所选格式使用对应的 Config ID。横幅需要匹配尺寸，原生卡片需要声明要展示的素材字段。'],
      ['发起请求', '横幅调用 BannerView.loadAd()。原生广告发起 Native 请求并等待素材结果。'],
      ['核对展示与计量', '横幅看 SDK 加载结果；原生卡片核对素材、展示及曝光与点击视图注册。'],
    ],
  },
  {"id": "admob", "name": "AdMob Mediation", "setup": [["安装与初始化 SDK", "安装 AdFlow AdMob Adapter，配置 AdMob App ID 和 AdFlow account ID，沿用应用现有的 Google Mobile Ads 初始化流程。"], ["映射广告位", "在对应平台和格式的聚合组中添加 Custom Event。类名填写该平台和格式对应的 AdFlow adapter 类名，参数填写 AdFlow Placement ID。"], ["发起 AdMob 请求", "App 使用对应的 AdMob 广告单元 ID。瀑布流调用 adapter 后，由它向 AdFlow 请求广告。"], ["加载与渲染", "Banner 将广告视图加入容器并加载；Native 将返回的素材绑定到 NativeAdView。"]]},
];

export const sdkDocs = {
  gma: {
    android: 'https://developers.google.com/ad-manager/mobile-ads-sdk/android/quick-start',
    ios: 'https://developers.google.com/ad-manager/mobile-ads-sdk/ios/quick-start',
  },
  setup: {
    android: 'https://docs.prebid.org/prebid-mobile/pbm-api/android/code-integration-android',
    ios: 'https://docs.prebid.org/prebid-mobile/pbm-api/ios/code-integration-ios.html',
  },
  gam: {
    banner: {
      android: 'https://developers.google.com/ad-manager/mobile-ads-sdk/android/banner',
      ios: 'https://developers.google.com/ad-manager/mobile-ads-sdk/ios/banner',
    },
    native: {
      android: 'https://developers.google.com/ad-manager/mobile-ads-sdk/android/native',
      ios: 'https://developers.google.com/ad-manager/mobile-ads-sdk/ios/native',
    },
  },
  'gam-prebid': {
    banner: {
      android: 'https://docs.prebid.org/prebid-mobile/recipes/subrecipes/android/gam-bidding-only-html-banner.html',
      ios: 'https://docs.prebid.org/prebid-mobile/recipes/subrecipes/ios/gam-bidding-only-html-banner.html',
    },
    native: {
      android: 'https://docs.prebid.org/prebid-mobile/recipes/subrecipes/android/gam-bidding-only-native-in-app.html',
      ios: 'https://docs.prebid.org/prebid-mobile/recipes/subrecipes/ios/gam-bidding-only-native-in-app.html',
    },
  },
  prebid: {
    banner: {
      android: 'https://docs.prebid.org/prebid-mobile/modules/rendering/android-sdk-integration-pb.html',
      ios: 'https://docs.prebid.org/prebid-mobile/modules/rendering/ios-sdk-integration-pb.html',
    },
    native: {
      android: 'https://docs.prebid.org/prebid-mobile-android/org/prebid/mobile/PrebidNativeAd.html',
      ios: 'https://docs.prebid.org/prebid-mobile-ios/Classes/NativeRequest.html',
    },
  },
};

export const examples = {
  interstitial: {
    android: `import org.prebid.mobile.api.exceptions.AdException
import org.prebid.mobile.api.rendering.InterstitialAdUnit
import org.prebid.mobile.api.rendering.listeners.InterstitialAdUnitListener

val interstitial = InterstitialAdUnit(context, "your-config-id")
interstitial.setInterstitialAdUnitListener(object : InterstitialAdUnitListener {
    override fun onAdLoaded(adUnit: InterstitialAdUnit?) {
        adUnit?.show()
    }
    override fun onAdFailed(adUnit: InterstitialAdUnit?, e: AdException?) {
        Log.e("Prebid", "Interstitial failed: \${}e?.message}")
    }
    override fun onAdDisplayed(adUnit: InterstitialAdUnit?) {}
    override fun onAdClicked(adUnit: InterstitialAdUnit?) {}
    override fun onAdClosed(adUnit: InterstitialAdUnit?) {}
})
interstitial.loadAd()`,
    ios: `import PrebidMobile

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
        print("Interstitial failed: \\(error?.localizedDescription ?? "")")
    }
}`,
  },
  gam: {
    android: `val adView = AdManagerAdView(context).apply {
    adUnitId = gamAdUnitPath
    setAdSizes(gamAdSize)
}
adContainer.addView(adView)
adView.loadAd(AdManagerAdRequest.Builder().build())`,
    ios: `let adView = AdManagerBannerView(adSize: gamAdSize)
adView.adUnitID = gamAdUnitPath
adView.rootViewController = self
adContainer.addSubview(adView)
adView.load(AdManagerRequest())`,
  },
  'gam-prebid': {
    android: `val adUnit = BannerAdUnit(configId, width, height)
val request = AdManagerAdRequest.Builder().build()

adUnit.fetchDemand(request) {
    // 本例允许 GAM 继续按已有配置选广告。
    gamView.loadAd(request)
}`,
    ios: `let adUnit = BannerAdUnit(configId: configID, size: slotSize)
let request = AdManagerRequest()

adUnit.fetchDemand(adObject: request) { [weak self] _ in
    // 本例允许 GAM 继续按已有配置选广告。
    self?.gamView.load(request)
}`,
  },
  gamPrebidNative: {
    android: `// nativeRequest 是已按版位配置素材字段的 NativeAdUnit。
nativeRequest.fetchDemand { bid ->
    gamView.post {
        val targeting = bid.targetingKeywords.orEmpty()
        if (bid.resultCode != ResultCode.SUCCESS || targeting.isEmpty()) {
            // 记录结果或缺失的 targeting，结束本次加载。
            return@post
        }
        val request = AdManagerAdRequest.Builder().apply {
            targeting.forEach { (key, value) -> addCustomTargeting(key, value) }
        }.build()
        gamView.loadAd(request)
    }
}`,
    ios: `// nativeRequest 是已按版位配置素材字段的 NativeRequest。
nativeRequest.fetchDemand(completionBidInfo: { bid in
    DispatchQueue.main.async {
        guard bid.resultCode == .prebidDemandFetchSuccess,
              let targeting = bid.targetingKeywords, !targeting.isEmpty else {
            // 记录结果或缺失的 targeting，结束本次加载。
            return
        }
        let request = AdManagerRequest()
        request.customTargeting = targeting
        gamView.load(request)
    }
})`,
  },
  prebidBanner: {
    android: `val bannerView = BannerView(context, configId, AdSize(width, height))
adContainer.addView(bannerView)
bannerView.loadAd()

// 页面销毁时释放 BannerView。
`,
    ios: `let bannerView = BannerView(
    frame: CGRect(origin: .zero, size: slotSize),
    configID: configID,
    adSize: slotSize
)
bannerView.delegate = self
adContainer.addSubview(bannerView)
bannerView.loadAd()`,
  },
  prebidNative: {
    android: `// NativeAdUnit 已按版位配置素材字段和曝光追踪。
nativeAdUnit.fetchDemand { result ->
    val cacheId = result.targetingKeywords?.get(NativeAdUnit.BUNDLE_KEY_CACHE_ID)
        ?: return@fetchDemand
    val ad = PrebidNativeAd.create(cacheId) ?: return@fetchDemand
    bindNativeCard(ad)
    ad.registerView(cardView, listOf(ctaView), nativeListener)
}`,
    ios: `// assets 和 trackers 由当前 Native 版位决定。
nativeRequest = NativeRequest(configId: configID, assets: assets, eventTrackers: trackers)
nativeRequest?.fetchDemand(completionBidInfo: { [weak self] bidInfo in
    guard bidInfo.resultCode == .prebidDemandFetchSuccess,
          let cacheID = bidInfo.nativeAdCacheId,
          let ad = NativeAd.create(cacheId: cacheID) else { return }

    DispatchQueue.main.async {
        self?.bindNativeCard(ad)
    }
})

// 卡片绑定时注册 ad.registerView(view: cardView, clickableViews: [ctaView])。
`,
  },
};

export const initialisation = {
  android: `PrebidMobile.setPrebidServerAccountId(accountId)
PrebidMobile.initializeSdk(
    applicationContext,
    "https://prebid-server.revosurge.com/openrtb2/auction"
) { status ->
    Log.d("Prebid", "SDK initialization: " + status)
}`,
  ios: `Prebid.shared.prebidServerAccountId = accountID
try Prebid.initializeSDK(
    serverURL: "https://prebid-server.revosurge.com/openrtb2/auction"
) { status, error in
    if let error { print(error.localizedDescription) }
}`,
};

export const contentLinks = {
  faq: 'https://docs.revosurge.com/cn/adflow/mobile-app-qa',
  size: 'https://docs.revosurge.com/cn/adflow/ad-formats#banner-sizes',
};

export const admob = {
  classes: {
    banner: { android: 'com.revosurge.adflow.admob.adapter.AdFlowBannerAdapter', ios: 'AdFlowBannerAdapter' },
    native: { android: 'com.revosurge.adflow.admob.adapter.AdFlowNativeAdapter', ios: 'AdFlowNativeAdapter' },
  },
  "labels": [
    "安装与初始化",
    "沿用应用的 Google Mobile Ads 初始化流程。初始化完成后，使用已配置 Custom Event 的广告单元发出请求。",
    "加载广告代码示例",
    "以下片段从 SDK 初始化完成开始。adUnitId 是当前平台的 AdMob 广告单元 ID。"
  ],
  "formats": {
    "banner": "使用 Banner 广告单元与 Banner adapter，核对请求、容器与素材尺寸。示例使用 300 × 100 的固定尺寸。",
    "native": "使用 Native advanced 广告单元加载图片型原生广告。加载后绑定标题、主图和正文，并注册可点击视图。"
  },
  "examples": {
    "banner": {
      "android": "val banner = AdView(context).apply {\n    this.adUnitId = adMobBannerUnitId\n    setAdSize(AdSize(300, 100))\n}\nadContainer.addView(banner)\nbanner.loadAd(AdRequest.Builder().build())",
      "ios": "let banner = GoogleMobileAds.BannerView(\n    adSize: adSizeFor(cgSize: CGSize(width: 300, height: 100))\n)\nbanner.adUnitID = adMobBannerUnitId\nbanner.rootViewController = self\nadContainer.addSubview(banner)\nbanner.load(Request())"
    },
    "native": {
      "android": "// Retain the loader and bind the result to a NativeAdView.\nadLoader = AdLoader.Builder(context, adMobNativeUnitId)\n    .forNativeAd { ad -> renderNativeAd(ad) }\n    .build()\nadLoader.loadAd(AdRequest.Builder().build())",
      "ios": "// Retain the loader. In its delegate, bind the ad to a NativeAdView.\nadLoader = AdLoader(adUnitID: adMobNativeUnitId,\n                    rootViewController: self,\n                    adTypes: [.native], options: nil)\nadLoader.delegate = self\nadLoader.load(Request())"
    }
  },
  "initialisation": {
    "android": "MobileAds.initialize(context)",
    "ios": "MobileAds.shared.start()"
  },
  "initialisationTitle": "接入初始化代码"
};
