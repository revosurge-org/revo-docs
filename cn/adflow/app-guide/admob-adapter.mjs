const androidMapping = `// Inside loadBannerAd or loadNativeAd
val placementId = configuration.serverParameters
    .getString(MediationConfiguration.CUSTOM_EVENT_SERVER_PARAMETER_FIELD)
    ?.trim()
if (placementId.isNullOrEmpty()) {
    callback.onFailure(AdError(1, "Missing AdFlow Placement ID", "com.example.ads"))
    return
}

PrebidMobile.setPrebidServerAccountId("YOUR_ADFLOW_ACCOUNT_ID")
val impression = JSONObject().put("ext", JSONObject()
    .put("prebid", JSONObject()
        .put("storedrequest", JSONObject.NULL)
        .put("bidder", JSONObject().put("revosurge", JSONObject()
            .put("placementId", placementId)))))
val prebid = JSONObject().put("storedrequest", JSONObject.NULL)
val request = JSONObject()
    .put("test", if (configuration.isTestRequest) 1 else 0)
    .put("ext", JSONObject().put("prebid", prebid))
`;

const iosMapping = `// Inside the corresponding GADMediationAdapter load method
guard let placementID = configuration.credentials.settings["parameter"] as? String,
      !placementID.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
    _ = completionHandler(nil, NSError(
        domain: "com.example.ads", code: 1,
        userInfo: [NSLocalizedDescriptionKey: "Missing AdFlow Placement ID"]
    ))
    return
}

Prebid.shared.prebidServerAccountId = "YOUR_ADFLOW_ACCOUNT_ID"
let prebid: [String: Any] = [
    "storedrequest": NSNull(),
    "bidder": ["revosurge": ["placementId": placementID]]
]
let test = configuration.isTestRequest ? 1 : 0
`;

export const admobAdapters = {
  banner: {
    android: androidMapping + `
// In the successful Prebid initialization callback
val banner = BannerView(configuration.context, placementId, AdSize(300, 100))
banner.impOrtbConfig = impression.toString()
banner.globalOrtbConfig = request.toString()
banner.setBannerListener(bannerListener)
banner.loadAd()
`,
    ios: iosMapping + `
// After Prebid initialization succeeds, in a throwing helper
let size = CGSize(width: 300, height: 100)
let banner = PrebidMobile.BannerView(
    frame: CGRect(origin: .zero, size: size),
    configID: placementID, adSize: size
)
banner.delegate = bannerDelegate
banner.setImpORTBConfig(String(decoding: try JSONSerialization.data(
    withJSONObject: ["ext": ["prebid": prebid]]
), as: UTF8.self))
banner.setGlobalORTBConfig(String(decoding: try JSONSerialization.data(
    withJSONObject: ["test": test, "ext": ["prebid": ["storedrequest": NSNull()]]]
), as: UTF8.self))
banner.loadAd()
`,
  },
  native: {
    android: androidMapping + `
// Build a NativeAdUnit with the required Native assets.
val unit = createNativeRequest(placementId)
unit.configuration.setIsOriginalAdUnit(false)
impression.getJSONObject("ext").put("type", "native")
prebid.put("cache", JSONObject.NULL)
unit.impOrtbConfig = impression.toString()
unit.globalOrtbConfig = request.toString()
unit.fetchDemand { bid ->
    val ad = if (bid.resultCode == ResultCode.SUCCESS) {
        bid.nativeCacheId?.let { PrebidNativeAd.create(it) }
    } else null
    completeNativeLoad(ad)
}
`,
    ios: iosMapping + `
// Build a NativeRequest with the required Native assets.
let unit = createNativeRequest(placementID)
Prebid.shared.useCacheForReportingWithRenderingAPI = false
unit.setImpORTBConfig(String(decoding: try JSONSerialization.data(
    withJSONObject: ["ext": ["type": "native", "prebid": prebid]]
), as: UTF8.self))
unit.setGlobalOrtbConfig(String(decoding: try JSONSerialization.data(
    withJSONObject: ["test": test, "ext": ["prebid": [
        "storedrequest": NSNull(), "cache": NSNull()
    ]]]
), as: UTF8.self))
unit.fetchDemand(completionBidInfo: { bid in
    let ad = bid.resultCode == .prebidDemandFetchSuccess
        ? bid.nativeAdCacheId.flatMap { PrebidMobile.NativeAd.create(cacheId: $0) }
        : nil
    completeNativeLoad(ad)
})
`,
  },
};
