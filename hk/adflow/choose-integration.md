# 選擇接入方式

請先選擇接入平台。網站可依是否已使用 Google Ad Manager（GAM），以及由誰發起競價、顯示廣告，選擇對應的接入指南。

## 網站接入

<div class="adflow-table" role="region" aria-label="網站接入" tabindex="0">

| 指南 | 使用情境 |
| --- | --- |
| [網站直接安裝 AdFlow JS Tag](./adflow-sdk) | 可直接修改網頁時，在頁面安裝 AdFlow 提供的程式碼。 |
| <span id="revolink">[Revolink 單一網址接入](./revolink)</span> | 在按鈕、文字、圖片或開窗工具填入一個網址，並允許重新導向至不同的到達網頁。 |
| [網站透過 Prebid.js 接入 AdFlow S2S](./s2s-integration) | 在現有的 Prebid.js 初始化流程中設定 AdFlow 伺服器端競價。 |

</div>

## 移動端 App 接入 {#mobile-app}

透過 Prebid Mobile SDK 接入 Android 或 iOS App，支援 Banner 和 Native。

- [移動端 App 接入（Prebid Mobile SDK）](./prebid-mobile-sdk)

## Telegram Mini App {#telegram-mini-app}

使用 TMA SDK 接入 Banner。如需驗證 Native 在 Telegram WebView 內的顯示效果，請在獨立頁面使用 Web Tag 測試。

- [Telegram Mini App 接入指南](./adflow-tma-sdk)

## 自有 GAM {#gam}

<div class="adflow-table" role="region" aria-label="GAM" tabindex="0">

| 指南 | 使用情境 |
| --- | --- |
| [自有 GAM + Prebid.js](./gam-prebid) | 網站已用 Prebid.js 競價時，將競價結果交給 GAM。 |
| [自有 GAM + AdFlow JS Tag（無 Prebid.js）](./gam-adflow-sdk) | 透過 GAM 廣告素材呼叫 AdFlow JS Tag。 |

</div>

使用版位時，請按[驗證接入與上線](./verify-and-launch)核對請求、顯示及報表。
