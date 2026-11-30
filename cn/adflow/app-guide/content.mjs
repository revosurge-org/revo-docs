export const routes = [
  {
    id: 'gam', name: '仅 GAM',
    setup: [
      ['连接 Google Mobile Ads SDK', '使用你的 GAM App ID，按 Android 或 iOS 的要求完成初始化。'],
      ['准备广告单元与素材', '填完整 GAM 广告单元路径。将尺寸、订单项和 AdFlow 兼容素材配置到同一版位。'],
      ['发起 GAM 请求', '从 App 的广告容器加载该广告单元。'],
      ['核对展示与计量', '看 GAM 返回了哪条素材。若素材调用 AdFlow，再核对 AdFlow 的请求、展示和计量。'],
    ],
    render: {
      banner: [['App', '通过 Google Mobile Ads SDK 请求 GAM。'], ['GAM', '按广告单元和尺寸选出素材。'], ['App 广告容器', '展示匹配的素材。若素材调用 AdFlow，接着核对 AdFlow 请求。']],
      native: [['App', '通过 Google Mobile Ads SDK 请求 GAM 中的测试广告单元。'], ['GAM', '选出能在测试容器内运行的素材。'], ['App 广告容器', '展示兼容素材。测试容器为 300×250。']],
    },
    note: {
      banner: '看到广告后，核对返回的素材是否来自 AdFlow。GAM 展示与 AdFlow 计量分开验证。',
      native: '这个测试走的是 GAM Banner 容器。使用 GMA Native 对象的 App，请和对接工程师确认对应配置。',
    },
  },
  {
    id: 'gam-prebid', name: 'GAM + Prebid Mobile',
    setup: [
      ['安装与初始化 SDK', '配置 Google Mobile Ads SDK 和 Prebid Mobile。使用对接方给出的同环境 PBS 地址与 Account ID。'],
      ['对齐两边的广告位', '准备格式对应的 Config ID，并关联 GAM 广告单元、匹配的尺寸、订单项和素材。'],
      ['先向 PBS 请求出价', '调用 fetchDemand，将返回的竞价键值带入同一次 GAM 请求。'],
      ['核对出价和展示', '依次核对 PBS 返回、GAM 是否选中素材，以及 App 是否实际展示。'],
    ],
    render: {
      banner: [['App／Prebid Mobile', '用 Banner 配置调用 fetchDemand。'], ['Prebid Server', '返回出价和竞价键值。'], ['GAM', '接收带键值的请求并选择匹配的订单项与素材。'], ['App 广告容器', '加载选中的素材，核对尺寸与展示。']],
      native: [['App／Prebid Mobile', '以单独的 Native 配置发起请求。'], ['Prebid Server', '返回 Native 竞价及用于 GAM 的键值。'], ['GAM', '选择与键值匹配的订单项和兼容素材。'], ['App 广告容器', '在测试容器中加载素材。']],
    },
    note: {
      banner: '没有 Prebid 出价时，按 App 自己的回退规则请求 GAM 或保留空位。',
      native: '测试 App 使用 300×250 GAM Banner 容器。Native 遇到无出价、SDK 回报超时或 targeting 为空时，结束加载并保留日志，不发 GAM 请求。只收到 hb_cache_id_local 时仍须核对 PBS 中的实际 bid 和 GAM 所需键。',
    },
  },
  {
    id: 'prebid', name: '仅 Prebid Mobile',
    setup: [
      ['安装与初始化 SDK', '使用对接方给出的 PBS 地址及 Account ID，在 App 启动时初始化 Prebid Mobile。'],
      ['配置广告位', '为所选格式使用对应的 Config ID。横幅需要匹配尺寸，原生卡片需要声明要展示的素材字段。'],
      ['发起请求', '横幅调用 BannerView.loadAd()。原生广告发起 Native 请求并等待素材结果。'],
      ['核对展示与计量', '横幅看 SDK 加载结果；原生卡片核对素材、展示及曝光与点击视图注册。'],
    ],
    render: {
      banner: [['App', '将 BannerView 放到广告位，调用 loadAd()。'], ['Prebid Server', '按 Banner 配置竞价。'], ['App／BannerView', '由 SDK 渲染返回的素材并报告加载结果。']],
      native: [['App', '声明 Native 素材及所需追踪，再发起请求。'], ['Prebid Server', '返回结构化 Native 素材。'], ['App／Prebid Mobile', '从 SDK 缓存取得素材，由 App 绘制卡片并注册曝光和点击视图。']],
    },
    note: {
      banner: '没有出价或素材加载失败时，检查 BannerView 回调和容器的回退状态。',
      native: '使用当前版位的 Native 素材要求。Android 与 iOS 的接口不同，下方示例分别说明。',
    },
  },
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
