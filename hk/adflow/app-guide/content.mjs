export const routes = [
  {
    id: 'gam', name: '僅 GAM',
    setup: [
      ['連接 Google Mobile Ads SDK', '使用你的 GAM App ID，按 Android 或 iOS 的要求完成初始化。'],
      ['準備廣告單元與素材', '填完整 GAM 廣告單元路徑。將尺寸、訂單項和 AdFlow 兼容素材配置到同一版位。'],
      ['發起 GAM 請求', '從 App 的廣告容器加載該廣告單元。'],
      ['核對展示與計量', '看 GAM 回傳了哪條素材。若素材調用 AdFlow，再核對 AdFlow 的請求、展示和計量。'],
    ],
    render: {
      banner: [['App', '通過 Google Mobile Ads SDK 請求 GAM。'], ['GAM', '按廣告單元和尺寸選出素材。'], ['App 廣告容器', '展示匹配的素材。若素材調用 AdFlow，接著核對 AdFlow 請求。']],
      native: [['App', '通過 Google Mobile Ads SDK 請求 GAM 中的測試廣告單元。'], ['GAM', '選出能在測試容器內運行的素材。'], ['App 廣告容器', '展示兼容素材。測試容器為 300×250。']],
    },
    note: {
      banner: '看到廣告後，核對回傳的素材是否來自 AdFlow。GAM 展示與 AdFlow 計量分開驗證。',
      native: '這個測試走的是 GAM Banner 容器。使用 GMA Native 對象的 App，請和對接工程師確認對應配置。',
    },
  },
  {
    id: 'gam-prebid', name: 'GAM + Prebid Mobile',
    setup: [
      ['安裝與初始化 SDK', '配置 Google Mobile Ads SDK 和 Prebid Mobile。使用對接方給出的同環境 PBS 地址與 Account ID。'],
      ['對齊兩邊的廣告位', '準備格式對應的 Config ID，並關聯 GAM 廣告單元、匹配的尺寸、訂單項和素材。'],
      ['先向 PBS 請求出價', '調用 fetchDemand，將回傳的競價鍵值帶入同一次 GAM 請求。'],
      ['核對出價和展示', '依次核對 PBS 回傳、GAM 是否選中素材，以及 App 是否實際展示。'],
    ],
    render: {
      banner: [['App／Prebid Mobile', '用 Banner 配置調用 fetchDemand。'], ['Prebid Server', '回傳出價和競價鍵值。'], ['GAM', '接收帶鍵值的請求並選擇匹配的訂單項與素材。'], ['App 廣告容器', '加載選中的素材，核對尺寸與展示。']],
      native: [['App／Prebid Mobile', '以單獨的 Native 配置發起請求。'], ['Prebid Server', '回傳 Native 競價及用於 GAM 的鍵值。'], ['GAM', '選擇與鍵值匹配的訂單項和兼容素材。'], ['App 廣告容器', '在測試容器中加載素材。']],
    },
    note: {
      banner: '沒有 Prebid 出價時，按 App 自己的回退規則請求 GAM 或保留空位。',
      native: '測試樣例使用 300×250 GAM Banner 容器承載兼容素材。Native 的回退行為以你的 App 配置為準。',
    },
  },
  {
    id: 'prebid', name: '僅 Prebid Mobile',
    setup: [
      ['安裝與初始化 SDK', '使用對接方給出的 PBS 地址及 Account ID，在 App 啓動時初始化 Prebid Mobile。'],
      ['配置廣告位', '為所選格式使用對應的 Config ID。橫幅需要匹配尺寸，原生卡片需要聲明要展示的素材字段。'],
      ['發起請求', '橫幅調用 BannerView.loadAd()。原生廣告發起 Native 請求並等待素材結果。'],
      ['核對展示與計量', '橫幅看 SDK 加載結果；原生卡片核對素材、展示及曝光與點按視圖註冊。'],
    ],
    render: {
      banner: [['App', '將 BannerView 放到廣告位，調用 loadAd()。'], ['Prebid Server', '按 Banner 配置競價。'], ['App／BannerView', '由 SDK 渲染回傳的素材並報告加載結果。']],
      native: [['App', '聲明 Native 素材及所需追蹤，再發起請求。'], ['Prebid Server', '回傳結構化 Native 素材。'], ['App／Prebid Mobile', '從 SDK 緩存取得素材，由 App 繪制卡片並註冊曝光和點按視圖。']],
    },
    note: {
      banner: '沒有出價或素材加載失敗時，檢查 BannerView 回調和容器的回退狀態。',
      native: '使用當前版位的 Native 素材要求。Android 與 iOS 的接口不同，下方範例分別說明。',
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
    // 本例允許 GAM 繼續按已有配置選廣告。
    gamView.loadAd(request)
}`,
    ios: `let adUnit = BannerAdUnit(configId: configID, size: slotSize)
let request = AdManagerRequest()

adUnit.fetchDemand(adObject: request) { [weak self] _ in
    // 本例允許 GAM 繼續按已有配置選廣告。
    self?.gamView.load(request)
}`,
  },
  gamPrebidNative: {
    android: `// nativeTargeting 來自本次 Native 競價回調。
val request = AdManagerAdRequest.Builder().apply {
    nativeTargeting.forEach { (key, value) ->
        addCustomTargeting(key, value)
    }
}.build()
gamView.loadAd(request)`,
    ios: `// nativeTargeting 來自本次 Native 競價回調。
let request = AdManagerRequest()
request.customTargeting = nativeTargeting
gamView.load(request)`,
  },
  prebidBanner: {
    android: `val bannerView = BannerView(context, configId, AdSize(width, height))
adContainer.addView(bannerView)
bannerView.loadAd()

// 頁面銷毀時釋放 BannerView。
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
    android: `// NativeAdUnit 已按版位配置素材字段和曝光追蹤。
nativeAdUnit.fetchDemand { result ->
    val cacheId = result.targetingKeywords?.get(NativeAdUnit.BUNDLE_KEY_CACHE_ID)
        ?: return@fetchDemand
    val ad = PrebidNativeAd.create(cacheId) ?: return@fetchDemand
    bindNativeCard(ad)
    ad.registerView(cardView, listOf(ctaView), nativeListener)
}`,
    ios: `// assets 和 trackers 由當前 Native 版位決定。
nativeRequest = NativeRequest(configId: configID, assets: assets, eventTrackers: trackers)
nativeRequest?.fetchDemand(completionBidInfo: { [weak self] bidInfo in
    guard bidInfo.resultCode == .prebidDemandFetchSuccess,
          let cacheID = bidInfo.nativeAdCacheId,
          let ad = NativeAd.create(cacheId: cacheID) else { return }

    DispatchQueue.main.async {
        self?.bindNativeCard(ad)
    }
})

// 卡片綁定時註冊 ad.registerView(view: cardView, clickableViews: [ctaView])。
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
Prebid.initializeSDK(
    serverURL: "https://prebid-server.revosurge.com/openrtb2/auction"
) { status, error in
    if let error { print(error.localizedDescription) }
}`,
};

export const contentLinks = {
  faq: 'https://docs.revosurge.com/hk/adflow/mobile-app-qa',
  size: './ad-formats#banner-sizes',
};
