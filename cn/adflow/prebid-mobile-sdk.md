---
title: AdFlow App 接入
outline: [2, 2]
---

<script setup>
import AdFlowMobileGuide from './app-guide/AdFlowMobileGuide.vue'
</script>

# AdFlow App 接入 {#prebid-mobile-sdk}

> 每个 `placementId` 都须在当前账户下启用并匹配登记来源，否则整次竞价请求会被拒绝。App / AdMob 请确保 `app.domain` 或 `app.bundle` 与版位登记域匹配。仅发送包名时，需将包名登记为域名。不要使用 AdMob 广告单元 ID 替代 AdFlow 版位 ID。

在 Android 或 iOS App 中接入 AdFlow。先选 App 已使用的广告技术，再按广告格式查看安装、请求与渲染。

<AdFlowMobileGuide faq-url="./mobile-app-qa">
<template #admob-android>

先查看项目已有的 Gradle 配置文件。Groovy 项目使用根目录的 `settings.gradle` 和应用模块的 `app/build.gradle`。Kotlin DSL 项目对应的文件为 `settings.gradle.kts` 和 `app/build.gradle.kts`。以下两段配置适用于这两种格式。

1. 在应用模块的构建文件中确认 `minSdk` 至少为 24，`compileSdk` 至少为 37。打开根目录的 `settings.gradle` 或 `settings.gradle.kts`，在 `dependencyResolutionManagement` 的 `repositories` 中添加以下 Maven 仓库，并保留 `google()` 和 `mavenCentral()`。

   ```kotlin
   maven {
       url = uri("https://sdk.revosurge.com/maven/")
       content { includeGroup("com.revosurge.adflow.admob") }
   }
   ```

2. 打开 `app/build.gradle` 或 `app/build.gradle.kts`，在现有的 `dependencies` 块中添加 adapter，然后执行 **Sync Project with Gradle Files**。Gradle 会同时解析 Google Mobile Ads 25.5.0 和 Prebid Mobile 3.4.1。

   ```kotlin
   implementation("com.revosurge.adflow.admob:adapter:0.1.0")
   ```

3. 在 `app/src/main/AndroidManifest.xml` 的 `<application>` 中确认 AdMob App ID，并填入 RevoSurge 提供的 AdFlow account ID。

   ```xml
   <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
              android:value="YOUR_ADMOB_APP_ID" />
   <meta-data android:name="com.revosurge.adflow.admob.ACCOUNT_ID"
              android:value="YOUR_ADFLOW_ACCOUNT_ID" />
   ```

</template>
<template #admob-ios>

1. 将应用的最低部署版本设为 iOS 16.4 或更高版本。在终端执行以下命令，为当前 macOS 用户配置 `revosurge` 软件包注册表。

   ```sh
   swift package-registry set --global --scope revosurge https://sdk.revosurge.com/swift
   ```

2. 在 Xcode 中选择 **File → Add Package Dependencies…**，在搜索框输入软件包 ID `revosurge.adflow-admob-adapter` 并按回车。选择 **Exact Version → 0.1.0**，点击 **Add Package**，将 **AdFlowAdMobAdapter** 添加到应用 target。SwiftPM 会同时解析 Google Mobile Ads 13.10.0 和 Prebid Mobile 3.4.1。

   如需从本地安装，解压 [0.1.0 软件包 ZIP](https://sdk.revosurge.com/swift/revosurge/adflow-admob-adapter/0.1.0.zip)，选择 **Add Package Dependencies… → Add Local…**，打开包含 `Package.swift` 的文件夹，将同一产品添加到应用 target。团队成员和 CI 需要能通过相同的相对路径访问该文件夹。

3. 在应用 target 的 **Build Settings → Other Linker Flags** 中保留 `$(inherited)`，并为 Debug 和 Release 添加 `-ObjC`，以便 AdMob 按类名加载 adapter。
4. 在应用 target 的 **Build Settings → Info.plist File** 中查看实际路径（例如 `App/Info.plist`）。打开该文件，确认 `GADApplicationIdentifier` 包含 iOS 的 AdMob App ID，再添加 String 类型的 `AdFlowAccountID`，填入 RevoSurge 提供的 AdFlow account ID。

</template>
</AdFlowMobileGuide>

## 完整示例 {#pbm-complete-example}

### 原生 Banner 完整示例 {#原生-banner-完整示例}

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
        try? Prebid.initializeSDK(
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

### 完整 PBS 请求 {#完整-pbs-请求}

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
