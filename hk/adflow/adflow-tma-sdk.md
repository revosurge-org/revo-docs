---
title: Telegram Mini App 接入指南
description: 接入 300 × 250 Banner，從 Telegram 機械人選單啟動 Mini App，在手機上核對廣告請求、素材顯示及曝光記錄。
---

# Telegram Mini App 接入指南 {#adflow-tma-sdk}

要在 Telegram Mini App 內展示 Banner，請使用 **AdFlow TMA SDK**。SDK 會從 `Telegram.WebApp` 讀取平台資料，停用 Cookie 同步，並透過 `Telegram.WebApp.openLink()` 開啟支援的廣告連結。如要同時測試 Native 卡片與 Banner，請[另建頁面使用 Web Tag](#adflow-tma-web)。

::: warning 發出請求前先確認測試隔離
請使用獨立的測試帳號、測試版位和 Telegram 測試身分。開啟自動載入頁面或手動請求廣告前，先向支援團隊確認測試流量已與正式投放及計費隔離。`data-debug` 和 Modern 的 `debug` 只開啟日誌，請求仍可能帶有 `test: 0`。未確認隔離時，請只在離線環境模擬回應。

清除網址參數後，請求內容仍可能包含用戶資料。分享螢幕截圖前，請遮蓋 `initData`、`user.ext.telegram_user_id` 等身分欄位，以及 Cookie、權杖和 IP 位址。
:::

## 1. 準備 Banner 版位 {#adflow-tma-usage}

1. 在 AdFlow [建立版位](./create-placement)，或在測試網站下選擇現有的 Banner 版位。複製帳號 ID 和版位 ID。本例採用 **300 × 250**。
2. 將範例中的兩個佔位 ID 換成同一帳號的帳號 ID 和版位 ID，再將頁面發佈至你管理的公開 HTTPS 網址，例如 `https://example.com/tma`。如有重新導向，請核對最終網址。
3. 每個頁面只載入一個 AdFlow SDK。TMA 腳本會在初始化時掃描頁面上已有的 `iframe[data-adflow-ad]` 元素。如需動態掛載元件，請參閱 [React 和 Vue 範例](#adflow-tma-tmajssdk)。

## 2. 加入測試頁面 {#adflow-tma-example}

範例會先載入 [Telegram 腳本](https://core.telegram.org/bots/webapps#initializing-mini-apps)，讓頁面在載入 AdFlow 前先檢查啟動環境。如果頁面只在 Telegram 內運行，可由 TMA SDK 自動載入這個腳本。

```html
<!doctype html>
<html lang="zh-HK">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow TMA</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">請從 Telegram 機械人選單開啟此頁面。</p>
  <button id="request" disabled>請求 Banner 廣告</button>
  <iframe data-adflow-ad data-placement-id="your-banner-placement-id"
          width="300" height="250" title="Banner"
          style="display:block;border:0;margin:12px auto"></iframe>
  <script>
    const app = window.Telegram?.WebApp;
    const button = document.getElementById('request');
    const label = document.getElementById('context');
    if (app?.platform && app.platform !== 'unknown' && app.initData) {
      app.ready();
      if (/[?#&]tgWebApp/.test(location.href)) {
        history.replaceState(null, '', location.pathname);
      }
      label.textContent = 'Telegram · ' + app.platform;
      button.disabled = false;
      button.addEventListener('click', () => {
        button.disabled = true;
        const sdk = document.createElement('script');
        sdk.src = 'https://assets.revosurge.com/js/adflow-tma.min.js';
        sdk.setAttribute('data-account-id', 'your-account-id');
        sdk.onerror = () => { label.textContent = '無法載入 AdFlow SDK。'; };
        document.head.appendChild(sdk);
      }, { once: true });
    }
  </script>
</body>
</html>
```

每次載入頁面後，按鈕只可觸發一次競價。範例在一般瀏覽器中會停用按鈕，SDK 本身沒有這項檢查。如需使用 Telegram 身分識別功能，請[在伺服器端驗證啟動資料](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)。

此獨立測試頁面在 Telegram 初始化後會清除網址的查詢參數和片段，避免將啟動參數帶入廣告請求。如應用程式依賴這些資料處理路由，請保留所需欄位，只移除 Telegram 啟動參數。

## 3. 設定 Telegram 機械人 {#adflow-tma-bot}

1. 在 [@BotFather](https://t.me/BotFather) 選擇測試用的機械人（Bot），或傳送 `/newbot`，按提示設定名稱及用戶名稱。請勿將 Bot Token 寫入網頁。
2. 傳送 `/setmenubutton`，選擇機械人，輸入已發佈的 HTTPS 網址及按鈕文字，例如 **AdFlow Test**。你也可以使用 **Bot Settings → Menu Button**。請參閱 [Telegram 選單按鈕設定](https://core.telegram.org/bots/webapps#launching-mini-apps-from-the-menu-button)。
3. 在 iPhone 或 Android 手機上開啟與機械人的對話。如畫面提示，先輕觸 **Start**，再輕觸 **AdFlow Test**。如要使用 `https://t.me/your_bot?startapp` 這類連結，須另行設定 [Main Mini App](https://core.telegram.org/bots/webapps#launching-the-main-mini-app)。

## 4. 在手機上核對一次測試結果 {#adflow-tma-verify}

如需查看請求，請用 USB 連接受信任的電腦，依照 [Telegram 真機偵錯說明](https://core.telegram.org/bots/webapps#debug-mode-for-mini-apps)啟用 WebView 偵錯，測試後關閉偵錯。

- **iPhone** — 在 Telegram 連按設定圖示 10 次，啟用 **Allow Web View Inspection**。在手機啟動 Mini App，然後在 Mac 的 Safari「開發」選單中選擇手機和對應頁面。
- **Android** — 在手機啟用 USB 偵錯。在 Telegram 設定頁底部長按版本號兩次，啟用 **Enable WebView Debug**。在手機啟動 Mini App，在電腦的 Chrome 開啟 `chrome://inspect/#devices`，選擇對應的 WebView。

確認頁面顯示 `Telegram · ios` 或 `Telegram · android`。開啟 **Network** 面板，輕觸一次「請求 Banner 廣告」，記下測試時間及時區。如沒有電腦，可記下平台、版位和時間，並擷取畫面，請支援團隊協助核對請求。

| 檢查項目 | 核對方法 |
| --- | --- |
| 請求 | 找到 `/openrtb2/auction`，記下請求最外層的 `id` 和該廣告欄位的 `imp[].id`。核對 `app.ext.telegram.platform`、版位 ID、`imp[].banner` 及請求尺寸。 |
| 出價 | 比對 `seatbid[].bid[].impid` 和請求中的 `imp[].id`。單憑 HTTP 200 無法確認有出價。 |
| 顯示 | 在手機上確認廣告素材在指定位置完整顯示。單憑贏標通知或空白的 iframe 無法確認廣告已顯示。 |
| 曝光 | 每個預期的曝光追蹤器應各收到一次上報。如帳號已開放[報表](./reports)，請待資料處理完成後核對版位、時間範圍及時區。如未看到報表入口，請將這些資料交給支援團隊。 |

預設競價方的版位 ID 可在 `imp[].ext.prebid.bidder.revosurge.placementId` 中核對。用 `imp[].id` 比對本輪出價，再提供已遮蓋敏感資料的請求 `id`、版位及時間，請支援團隊核對曝光事件。單憑贏標通知無法確認報表入賬或計費。

偵錯時，請在 `appendChild(sdk)` 前為 AdFlow 腳本加入 `data-debug` 屬性（`sdk.setAttribute('data-debug', '')`）。在 Console 搜尋 `[AdFlow TMA]` 並檢查 `window.__adflowTMA.slots`。正式上線前請移除偵錯屬性。如有任何一項未通過，請參閱 [Telegram Mini App 常見問答](./tma-qa)。

## 使用 Web Tag 比較 Banner 與 Native {#adflow-tma-web}

TMA 腳本（v1.0.0）會為所有版位建立 Banner 請求，即使加入 `data-ad-type="native"` 也會如此。如要測試 WebView 兼容性，請在**另一個 HTTPS 頁面**加入以下 [Web Tag](./adflow-sdk#adflow-type-native) 程式碼。為兩個版位填入各自的 ID，再將測試機械人的選單按鈕指向該頁面。

```html
<!doctype html>
<html lang="zh-HK">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow Web Tag</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">請從 Telegram 機械人選單開啟此頁面。</p>
  <iframe data-adflow-ad data-placement-id="your-banner-placement-id"
          data-ad-type="banner" width="300" height="250" title="Banner"></iframe>
  <iframe data-adflow-ad data-placement-id="your-native-placement-id"
          data-ad-type="native" width="300" height="250" title="Native"></iframe>
  <script>
    const app = window.Telegram?.WebApp;
    const label = document.getElementById('context');
    if (app?.platform && app.platform !== 'unknown' && app.initData) {
      app.ready();
      if (/[?#&]tgWebApp/.test(location.href)) {
        history.replaceState(null, '', location.pathname);
      }
      label.textContent = 'Telegram · ' + app.platform;
      const sdk = document.createElement('script');
      sdk.src = 'https://assets.revosurge.com/js/adflow.min.js';
      sdk.setAttribute('data-account-id', 'your-account-id');
      sdk.onerror = () => { label.textContent = '無法載入 AdFlow SDK。'; };
      document.head.appendChild(sdk);
    }
  </script>
</body>
</html>
```

確認請求內同時有 Banner 和 Native 兩個廣告欄位。Native 的尺寸指圖片大小，加入文字後卡片可能會更高。請將這次測試記錄為「Telegram 內的 Web Tag 測試」。網頁請求會使用網站網域，適用的投放條件可能與 App 請求不同。

## 讓廣告適應小螢幕 {#adflow-tma-responsive}

寬度為 300 px 的 Banner 在**扣除內邊距及邊框後**仍須有 300 個 CSS 像素的可用寬度。請在 WebView 內檢查實際寬度。如有需要，可縮小外層容器的內邊距，或選用已設定較小尺寸的版位。iframe 的尺寸須與請求尺寸一致。

## 自動載入 Banner {#adflow-tma-auto}

請獨立部署以下完整頁面，毋須再加入手動範例。此版本只省去點按步驟，仍會檢查 Telegram 平台和啟動資料，呼叫 `ready()`，清除網址中的啟動參數，然後載入一次 AdFlow。以一般瀏覽器開啟只會顯示提示，不會發出廣告請求。

```html
<!doctype html>
<html lang="zh-HK">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow TMA</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">請從 Telegram 機械人選單開啟此頁面。</p>
  <iframe data-adflow-ad data-placement-id="your-banner-placement-id"
          width="300" height="250" title="Banner"
          style="display:block;border:0;margin:12px auto"></iframe>
  <script>
    const app = window.Telegram?.WebApp;
    const label = document.getElementById('context');
    if (app?.platform && app.platform !== 'unknown' && app.initData) {
      app.ready();
      if (/[?#&]tgWebApp/.test(location.href)) {
        history.replaceState(null, '', location.pathname);
      }
      label.textContent = 'Telegram · ' + app.platform;
      const sdk = document.createElement('script');
      sdk.src = 'https://assets.revosurge.com/js/adflow-tma.min.js';
      sdk.setAttribute('data-account-id', 'your-account-id');
      sdk.onerror = () => { label.textContent = '無法載入 AdFlow SDK。'; };
      document.head.appendChild(sdk);
    }
  </script>
</body>
</html>
```

## 腳本屬性 {#adflow-tma-script-attrs}

以下 data 屬性支持在 `<script>` 標籤上配置：

| 屬性 | 是否必填 | 默認值 | 說明 |
| --- | --- | --- | --- |
| `data-account-id` | 必填 | — | 賬號 ID |
| `data-server-url` | 可選 | `https://prebid-server.revosurge.com` | Prebid Server 地址 |
| `data-bidder` | 可選 | `revosurge` | Bidder 名稱 |
| `data-timeout` | 可選 | `3000` | S2S 超時時間（毫秒） |
| `data-prebid-url` | 可選 | jsDelivr CDN | 自定義 Prebid.js 地址 |
| `data-debug` | 可選 | — | 只開啟日誌。屬性存在即生效，關閉時請移除。 |

## 廣告位屬性 {#adflow-tma-iframe-attrs}

以下 data 屬性支持在 `<iframe>` 標籤上配置：

| 屬性 | 是否必填 | 默認值 | 說明 |
| --- | --- | --- | --- |
| `data-adflow-ad` | 必填 | — | 標記為廣告位（存在即生效，無需賦值） |
| `data-placement-id` | 必填 | — | 廣告位 ID，從 AdFlow 控制台獲取 |
| `data-floor` | 可選 | — | 單廣告位底價。有效數值將作為 `ortb2Imp.bidfloor` 傳遞。 |
| `data-deal-id` | 可選 | — | 優先交易 ID |
| `width` | 可選 | `320` | 廣告位寬度（像素） |
| `height` | 可選 | `50` | 廣告位高度（像素） |

## 使用 Modern SDK 接入 React 和 Vue {#adflow-tma-tmajssdk}

React 和 Vue 用戶端應用程式請在 `index.html` 中、應用程式入口模組**之前**載入一次 Modern 腳本。現有檔案採用 UMD 格式，透過 `window.AdFlow` 呼叫，沒有原生 ESM 預設匯出。腳本標籤不加 `data-account-id`，由應用程式負責初始化。同頁請勿再載入經典版 AdFlow 腳本。

```html
<script src="https://assets.revosurge.com/js/adflow-tma-modern.js"></script>
```

### 在入口初始化一次 {#adflow-tma-prepare}

範例使用 `@telegram-apps/sdk-react@3.3.9` 或 `@telegram-apps/sdk-vue@2.0.31`，配合 `@telegram-apps/sdk@3.11.8`。將 `prepare.js` 與元件放在同一目錄。Vue 專案將首行的套件名稱換成 `@telegram-apps/sdk-vue`。在用戶端入口、掛載應用程式前匯入一次 `./prepare.js`。

此獨立選單範例透過 `retrieveLaunchParams().tgWebAppPlatform` 讀取平台，在 Telegram 初始化後清除網址查詢參數和片段。已有應用程式請沿用原有初始化流程，保留業務路由參數。介面就緒後獨立呼叫 `miniApp.ready()`，毋須等待廣告回呼。

```js
import { init, miniApp, openLink, retrieveLaunchParams } from '@telegram-apps/sdk-react';

function prepareAdFlow() {
  let params;
  try {
    params = retrieveLaunchParams();
  } catch {
    return false;
  }
  const platform = params.tgWebAppPlatform;
  if (!platform || platform === 'unknown' || !params.tgWebAppData) return false;
  if (!window.AdFlow) throw new Error('AdFlow Modern SDK unavailable');

  init();
  history.replaceState(null, '', location.pathname);
  window.AdFlow.init({ accountId: 'your-account-id', platform, openLink });
  miniApp.ready();
  return true;
}

export const canRequest = prepareAdFlow();
```

::: warning Modern v2.0.0 的同頁多版位限制
以下兩個元件範例任選其一，每頁掛載一個固定版位。如有多個版位，請由父元件等候所有容器就緒後，一次呼叫 `window.AdFlow.requestAds([slotA, slotB])`。分次請求可能夾帶先前的版位，首次沒有出價的容器亦可能保持隱藏。請避免自動重試或反覆掛載來更新廣告。[查看重試排查步驟](./tma-qa#retry)
:::

### React

`AdBanner.jsx` · `<AdBanner placementId="your-banner-placement-id" />`

```jsx
import { useEffect, useRef } from 'react';
import { canRequest } from './prepare.js';

export default function AdBanner({ placementId }) {
  const el = useRef(null);
  const requested = useRef(false);

  useEffect(() => {
    if (!canRequest || !placementId || !el.current || requested.current) return;
    requested.current = true;
    window.AdFlow.requestAds([{
      el: el.current, placementId, width: 300, height: 250
    }]);
  }, [placementId]);

  return canRequest ? <div ref={el} /> : null;
}
```

### Vue 3

`AdBanner.vue` · `<AdBanner placement-id="your-banner-placement-id" />`

```vue
<template>
  <div v-if="canRequest" ref="el"></div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { canRequest } from './prepare.js';

const props = defineProps({ placementId: { type: String, required: true } });
const el = ref(null);

onMounted(() => {
  if (!canRequest || !el.value || !props.placementId) return;
  window.AdFlow.requestAds([{
    el: el.value, placementId: props.placementId, width: 300, height: 250
  }]);
});
</script>
```

### init() 參數

| 參數 | 是否必填 | 類型 | 說明 |
| --- | --- | --- | --- |
| `accountId` | 必填 | string | AdFlow 賬號 ID |
| `serverUrl` | 可選 | string | Prebid Server 地址（默認：`https://prebid-server.revosurge.com`） |
| `platform` | 可選 | string | 使用 `retrieveLaunchParams().tgWebAppPlatform`，例如 `ios` 或 `android`。 |
| `user` | 可選 | object | 供定向及頻率控制使用的 Telegram 用戶資料，範例中省略。 |
| `onReady` | 可選 | function | 每次有效呼叫 `requestAds()` 時觸發一次，早於載入 Prebid。單獨呼叫 `init()` 不會觸發。此回呼無法證明已有出價或顯示廣告。 |
| `openLink` | 可選 | function | 用戶點擊廣告鏈接時調用。傳入 SDK 的 `openLink` |
| `timeout` | 可選 | number | 競價超時（毫秒，默認 `3000`） |
| `debug` | 可選 | boolean | 只開啟詳細日誌，不會隔離流量或計費。 |

### requestAds() 廣告位描述符

| 字段 | 是否必填 | 類型 | 說明 |
| --- | --- | --- | --- |
| `el` | 必填 | HTMLElement | 容器元素，AdFlow 將在其中創建並注入 `<iframe>` |
| `placementId` | 必填 | string | 廣告位 ID，從 AdFlow 控制台獲取 |
| `width` | 可選 | number | 廣告寬度（像素，默認 `320`） |
| `height` | 可選 | number | 廣告高度（像素，默認 `50`） |
| `floor` | 可選 | number | 底價（美元），作為 `ortb2Imp.bidfloor` 傳遞 |
| `dealId` | 可選 | string | 優先交易 ID |
