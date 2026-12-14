export const routes = [
  {
    id: 'gam', name: 'GAM only',
    setup: [
      ['Set up the Google Mobile Ads SDK', 'Initialize the SDK with your GAM App ID on Android or iOS.'],
      ['Prepare the ad unit and creative', 'Enter the full GAM ad unit path. Configure matching sizes, line items, and AdFlow-compatible creatives for the placement.'],
      ['Send the GAM request', 'Load the ad unit from the app’s ad container.'],
      ['Verify display and measurement', 'Check which creative GAM returned. If it calls AdFlow, verify the AdFlow request, display, and measurement.'],
    ],
  },
  {
    id: 'gam-prebid', name: 'GAM + Prebid Mobile',
    setup: [
      ['Install and initialize the SDKs', 'Set up the Google Mobile Ads SDK and Prebid Mobile. Use the PBS URL and Account ID supplied for the same environment.'],
      ['Match the placements', 'Use a Config ID for the format and pair it with the GAM ad unit, matching sizes, line items, and creatives.'],
      ['Request bids from PBS first', 'Call fetchDemand and pass the returned targeting into the corresponding GAM request.'],
      ['Verify the bid and display', 'Check the PBS response, the creative GAM selected, and the actual display in the app.'],
    ],
  },
  {
    id: 'prebid', name: 'Prebid Mobile only',
    setup: [
      ['Install and initialize the SDKs', 'Initialize Prebid Mobile at app startup using the supplied PBS URL and Account ID.'],
      ['Configure the placement', 'Use the Config ID for the selected format. Match Banner sizes and declare the assets to display for Native cards.'],
      ['Send the request', 'Call BannerView.loadAd() for Banner. For Native, send a Native request and wait for the assets.'],
      ['Verify display and measurement', 'For Banner, check the SDK load result. For Native, verify the assets, display, and registration of impression and click views.'],
    ],
  },
  {"id": "admob", "name": "AdMob Mediation", "setup": [["Install and initialize the SDKs", "Install the AdFlow AdMob Adapter, configure the AdMob App ID and AdFlow account ID, and use the app’s existing Google Mobile Ads initialization."], ["Map the ad units", "Add a Custom Event to the mediation group for the platform and format. Enter the AdFlow adapter class for that platform and format and the AdFlow Placement ID as its parameter."], ["Request an ad from AdMob", "Use the matching AdMob ad unit ID in the app. When the waterfall invokes the adapter, it requests demand from AdFlow."], ["Load and render", "Attach and load the Banner view, or bind the returned Native assets to a NativeAdView."]]},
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
    // In this example, GAM can still select an ad using its existing configuration.
    gamView.loadAd(request)
}`,
    ios: `let adUnit = BannerAdUnit(configId: configID, size: slotSize)
let request = AdManagerRequest()

adUnit.fetchDemand(adObject: request) { [weak self] _ in
    // In this example, GAM can still select an ad using its existing configuration.
    self?.gamView.load(request)
}`,
  },
  gamPrebidNative: {
    android: `// nativeTargeting comes from the callback for this Native auction.
val request = AdManagerAdRequest.Builder().apply {
    nativeTargeting.forEach { (key, value) ->
        addCustomTargeting(key, value)
    }
}.build()
gamView.loadAd(request)`,
    ios: `// nativeTargeting comes from the callback for this Native auction.
let request = AdManagerRequest()
request.customTargeting = nativeTargeting
gamView.load(request)`,
  },
  prebidBanner: {
    android: `val bannerView = BannerView(context, configId, AdSize(width, height))
adContainer.addView(bannerView)
bannerView.loadAd()

// Release BannerView when the screen is destroyed.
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
    android: `// NativeAdUnit is configured with the assets and impression tracking for this placement.
nativeAdUnit.fetchDemand { result ->
    val cacheId = result.targetingKeywords?.get(NativeAdUnit.BUNDLE_KEY_CACHE_ID)
        ?: return@fetchDemand
    val ad = PrebidNativeAd.create(cacheId) ?: return@fetchDemand
    bindNativeCard(ad)
    ad.registerView(cardView, listOf(ctaView), nativeListener)
}`,
    ios: `// The Native placement determines assets and trackers.
nativeRequest = NativeRequest(configId: configID, assets: assets, eventTrackers: trackers)
nativeRequest?.fetchDemand(completionBidInfo: { [weak self] bidInfo in
    guard bidInfo.resultCode == .prebidDemandFetchSuccess,
          let cacheID = bidInfo.nativeAdCacheId,
          let ad = NativeAd.create(cacheId: cacheID) else { return }

    DispatchQueue.main.async {
        self?.bindNativeCard(ad)
    }
})

// When binding the card, call ad.registerView(view: cardView, clickableViews: [ctaView]).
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
  faq: 'https://docs.revosurge.com/en/adflow/mobile-app-qa',
  size: './ad-formats#banner-sizes',
};

export const admob = {
  classes: {
    banner: { android: 'com.revosurge.adflow.admob.adapter.AdFlowBannerAdapter', ios: 'AdFlowBannerAdapter' },
    native: { android: 'com.revosurge.adflow.admob.adapter.AdFlowNativeAdapter', ios: 'AdFlowNativeAdapter' },
  },
  "labels": [
    "Installation and initialization",
    "Use the app’s existing Google Mobile Ads initialization. Once initialization completes, request the ad unit mapped to the Custom Event.",
    "Ad loading example",
    "These snippets start after SDK initialization. adUnitId is the AdMob ad unit ID for the selected platform."
  ],
  "formats": {
    "banner": "Use the Banner ad unit and adapter. Match the request, container and creative sizes. This example uses a fixed size of 300 × 100.",
    "native": "Use a Native advanced ad unit to load image-based native ads. Bind the headline, main image and body, and register clickable views."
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
  "initialisationTitle": "SDK initialization example"
};
