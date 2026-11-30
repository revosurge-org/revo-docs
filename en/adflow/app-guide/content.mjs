export const routes = [
  {
    id: 'gam', name: 'GAM only',
    setup: [
      ['Set up the Google Mobile Ads SDK', 'Initialize the SDK with your GAM App ID on Android or iOS.'],
      ['Prepare the ad unit and creative', 'Enter the full GAM ad unit path. Configure matching sizes, line items, and AdFlow-compatible creatives for the placement.'],
      ['Send the GAM request', 'Load the ad unit from the app’s ad container.'],
      ['Verify display and measurement', 'Check which creative GAM returned. If it calls AdFlow, verify the AdFlow request, display, and measurement.'],
    ],
    render: {
      banner: [['App', 'Request GAM through the Google Mobile Ads SDK.'], ['GAM', 'Select a creative for the ad unit and size.'], ['App ad container', 'Display the matching creative. If it calls AdFlow, verify the AdFlow request.']],
      native: [['App', 'Request the GAM test ad unit through the Google Mobile Ads SDK.'], ['GAM', 'Select a creative compatible with the test container.'], ['App ad container', 'Display the compatible creative in the 300×250 test container.']],
    },
    note: {
      banner: 'After the ad displays, check whether the creative came from AdFlow. Verify GAM display and AdFlow measurement separately.',
      native: 'This test uses a GAM Banner container. If your app uses a GMA Native object, confirm its configuration with your integration contact.',
    },
  },
  {
    id: 'gam-prebid', name: 'GAM + Prebid Mobile',
    setup: [
      ['Install and initialize the SDKs', 'Set up the Google Mobile Ads SDK and Prebid Mobile. Use the PBS URL and Account ID supplied for the same environment.'],
      ['Match the placements', 'Use a Config ID for the format and pair it with the GAM ad unit, matching sizes, line items, and creatives.'],
      ['Request bids from PBS first', 'Call fetchDemand and pass the returned targeting into the corresponding GAM request.'],
      ['Verify the bid and display', 'Check the PBS response, the creative GAM selected, and the actual display in the app.'],
    ],
    render: {
      banner: [['App / Prebid Mobile', 'Call fetchDemand with the Banner configuration.'], ['Prebid Server', 'Return the bid and targeting.'], ['GAM', 'Receive the targeting and select the matching line item and creative.'], ['App ad container', 'Load the selected creative and verify its size and display.']],
      native: [['App / Prebid Mobile', 'Send the request using a dedicated Native configuration.'], ['Prebid Server', 'Return the Native bid and GAM targeting.'], ['GAM', 'Select the matching line item and compatible creative.'], ['App ad container', 'Load the creative in the test container.']],
    },
    note: {
      banner: 'For a Prebid no-bid, follow the app’s fallback rules to request GAM or leave the slot empty.',
      native: 'The sample displays compatible creatives in a 300×250 GAM Banner container. Native fallback depends on your app configuration.',
    },
  },
  {
    id: 'prebid', name: 'Prebid Mobile only',
    setup: [
      ['Install and initialize the SDKs', 'Initialize Prebid Mobile at app startup using the supplied PBS URL and Account ID.'],
      ['Configure the placement', 'Use the Config ID for the selected format. Match Banner sizes and declare the assets to display for Native cards.'],
      ['Send the request', 'Call BannerView.loadAd() for Banner. For Native, send a Native request and wait for the assets.'],
      ['Verify display and measurement', 'For Banner, check the SDK load result. For Native, verify the assets, display, and registration of impression and click views.'],
    ],
    render: {
      banner: [['App', 'Add BannerView to the placement and call loadAd().'], ['Prebid Server', 'Run the auction using the Banner configuration.'], ['App / BannerView', 'The SDK renders the returned creative and reports the load result.']],
      native: [['App', 'Declare the Native assets and tracking requirements, then send the request.'], ['Prebid Server', 'Return structured Native assets.'], ['App / Prebid Mobile', 'Retrieve the assets from the SDK cache, render the card, and register impression and click views.']],
    },
    note: {
      banner: 'If there is no bid or the creative fails to load, check the BannerView callback and the container’s fallback state.',
      native: 'Follow the Native asset requirements for the placement. The examples below show the Android and iOS APIs separately.',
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
