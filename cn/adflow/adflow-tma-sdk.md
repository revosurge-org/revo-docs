---
title: Telegram Mini App 接入指南
description: 在 Telegram 小程序接入 300 × 250 Banner，配置机器人菜单，在手机上核对竞价请求、素材展示和曝光记录。
---

# Telegram Mini App 接入指南 {#adflow-tma-sdk}

在 Telegram 小程序（TMA）中展示 Banner，请使用 **AdFlow TMA SDK**。它从 `Telegram.WebApp` 读取平台信息，关闭 Cookie 同步，并通过 `Telegram.WebApp.openLink()` 打开支持的广告外链。如需同时测试 Banner 和 Native，请在[单独的页面使用 Web Tag](#adflow-tma-web)。

::: warning 发请求前先确认测试隔离
请使用独立的测试账号、测试广告位和 Telegram 测试身份。打开自动加载页或手动请求广告前，先向支持团队确认测试流量已与正式投放和计费隔离。`data-debug` 和 Modern 的 `debug` 只开启日志，请求仍可能携带 `test: 0`。未确认隔离时，只使用离线模拟回包。

清理网址后，请求体里仍可能包含用户信息。分享截图前，请遮盖 `initData`、`user.ext.telegram_user_id` 等身份字段，以及 Cookie、令牌和 IP 地址。
:::

## 1. 准备 Banner 广告位 {#adflow-tma-usage}

1. 在 AdFlow 测试网站下[创建广告位](./create-placement)或选择已有的 Banner，复制账号 ID 和广告位 ID。下面以 **300 × 250** 为例。
2. 准备一个你可以发布的 HTTPS 地址，例如 `https://example.com/tma`。将下方示例中的两个占位符替换为同一账号下的实际 ID，发布后确认最终打开的页面和域名。
3. 每个页面只加载一种 AdFlow SDK。TMA 脚本初始化时会扫描页面上已有的 `iframe[data-adflow-ad]`。动态挂载的组件可参考 [React 和 Vue 示例](#adflow-tma-tmajssdk)。

## 2. 添加测试页 {#adflow-tma-example}

示例先加载 [Telegram 官方脚本](https://core.telegram.org/bots/webapps#initializing-mini-apps)，以便在加载 AdFlow 前判断启动环境。若页面只在 Telegram 内运行，TMA SDK 也可以自动加载该脚本。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow TMA</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">请从 Telegram 机器人的菜单打开本页。</p>
  <button id="request" disabled>请求 Banner</button>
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
        sdk.onerror = () => { label.textContent = 'AdFlow SDK 加载失败。'; };
        document.head.appendChild(sdk);
      }, { once: true });
    }
  </script>
</body>
</html>
```

示例页在普通浏览器中禁用按钮，在 Telegram 内每次打开页面只允许发起一轮竞价。这个限制由示例代码实现。涉及用户身份时，请在[服务端校验 Telegram 启动数据](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)。

这个独立测试页在 Telegram 初始化后清除网址的查询参数和片段，避免把启动参数带入广告请求。若应用依赖这些信息做路由，请保留路由所需字段，只移除 Telegram 启动参数。

## 3. 绑定 Telegram 机器人 {#adflow-tma-bot}

1. 打开 [@BotFather](https://t.me/BotFather)，使用已有测试机器人，或发送 `/newbot`，按提示设置名称和用户名。请妥善保管 Bot Token，不要把它写进网页。
2. 发送 `/setmenubutton`，选择机器人，按提示填写已发布的 HTTPS 地址和按钮名称，例如 **AdFlow Test**。也可在 **Bot Settings → Menu Button** 配置。[查看 Telegram 菜单按钮说明](https://core.telegram.org/bots/webapps#launching-mini-apps-from-the-menu-button)
3. 在 iPhone 或 Android 手机的 Telegram 里进入机器人对话，首次使用时按提示点击 **Start**，再点击 **AdFlow Test**。如需通过 `https://t.me/your_bot?startapp` 启动，请另外配置 [Main Mini App](https://core.telegram.org/bots/webapps#launching-the-main-mini-app)。

## 4. 在手机上核对一次请求 {#adflow-tma-verify}

如需查看请求，请用 USB 连接可信电脑，按 [Telegram 真机调试说明](https://core.telegram.org/bots/webapps#debug-mode-for-mini-apps)打开 WebView 调试，测试结束后关闭调试。

- **iPhone** — 在 Telegram 中连点 10 次设置图标，开启 **Allow Web View Inspection**。在手机上启动小程序，然后在 Mac 的 Safari「开发」菜单中选择手机和对应页面。
- **Android** — 在手机上开启 USB 调试。在 Telegram 设置页底部长按版本号两次，开启 **Enable WebView Debug**。在手机上启动小程序，用电脑上的 Chrome 打开 `chrome://inspect/#devices`，选择对应的 WebView。

确认页面显示 `Telegram · ios` 或 `Telegram · android`。打开 **Network** 面板，点击一次「请求 Banner」，记下时间和时区。手边没有电脑时，可记录平台、广告位和时间，保存截图，请支持团队协助核对请求。

| 检查项 | 如何确认 |
| --- | --- |
| 请求 | 找到 `/openrtb2/auction`，记录请求顶层的 `id` 和目标广告位的 `imp[].id`。核对 `app.ext.telegram.platform`、广告位 ID、`imp[].banner` 和请求尺寸。 |
| 出价 | 在响应中查找 `seatbid[].bid[].impid` 与目标 `imp[].id` 相同的出价。仅凭 HTTP 200 无法确认有出价。 |
| 展示 | 在手机上确认素材出现在目标位置且完整可见。仅看到赢标通知或空白 iframe 还不足以确认展示。 |
| 曝光 | 每个预期的曝光追踪器应各收到一次上报。若账号已开放[报表](./reports)，请等数据处理完成后核对广告位、时间范围和时区。看不到报表入口时，请将这些信息交给支持团队。 |

默认竞价方的广告位 ID 可在 `imp[].ext.prebid.bidder.revosurge.placementId` 中核对。用 `imp[].id` 匹配本轮出价，再用脱敏的请求 `id`、广告位和时间请支持团队关联曝光事件。仅凭赢标通知无法确认报表入账或计费。

调试时，在 `appendChild(sdk)` 前给 AdFlow 脚本加上 `data-debug` 属性（`sdk.setAttribute('data-debug', '')`），在 Console 中查找 `[AdFlow TMA]` 日志，用 `window.__adflowTMA.slots` 检查识别到的广告位。上线前移除调试属性。遇到异常请查看 [Telegram Mini App 常见问答](./tma-qa)。

## 用 Web Tag 对照测试 Banner 和 Native {#adflow-tma-web}

TMA 脚本 v1.0.0 会为每个广告位构造 Banner 请求。添加 `data-ad-type="native"` 也不会切换格式。要验证 Telegram WebView 能否展示原生卡片，请在**另一个 HTTPS 页面**使用以下 [Web Tag](./adflow-sdk#adflow-type-native) 代码。分别填入 Banner 和 Native 的广告位 ID，再将测试机器人的菜单指向该页面。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow Web Tag</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">请从 Telegram 机器人的菜单打开本页。</p>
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
      sdk.onerror = () => { label.textContent = 'AdFlow SDK 加载失败。'; };
      document.head.appendChild(sdk);
    }
  </script>
</body>
</html>
```

检查请求中是否同时包含 Banner 和 Native 两种格式。Native 的尺寸指图片尺寸，卡片加上文字后可能更高。请把结果记为「Telegram 内的 Web Tag 测试」。Web 请求会携带网站域名，适用的投放条件可能与 App 请求不同。

## 小屏幕上如何放下完整广告 {#adflow-tma-responsive}

展示 300 像素宽的 Banner 时，扣除内边距和边框后，容器仍需留出 300 个 CSS 像素。请在 WebView 中检查实际宽度。若空间不足，可减小外层内边距或改用已配置的小尺寸广告位。iframe 的宽高应与请求尺寸一致。

## 自动加载 Banner {#adflow-tma-auto}

将下面的完整页面单独部署，不要叠加到手动示例上。它只省去点击步骤。页面仍会检查 Telegram 平台和启动数据，调用 `ready()`，清理网址中的启动参数，然后加载一次 AdFlow。普通浏览器打开时只显示提示，不发广告请求。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>AdFlow TMA</title>
  <script src="https://telegram.org/js/telegram-web-app.js?65"></script>
</head>
<body>
  <p id="context">请从 Telegram 机器人的菜单打开本页。</p>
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
      sdk.onerror = () => { label.textContent = 'AdFlow SDK 加载失败。'; };
      document.head.appendChild(sdk);
    }
  </script>
</body>
</html>
```

## 脚本属性 {#adflow-tma-script-attrs}

以下 data 属性支持在 `<script>` 标签上配置：

| 属性 | 是否必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data-account-id` | 必填 | — | 账号 ID |
| `data-server-url` | 可选 | `https://prebid-server.revosurge.com` | Prebid Server 地址 |
| `data-bidder` | 可选 | `revosurge` | Bidder 名称 |
| `data-timeout` | 可选 | `3000` | S2S 超时时间（毫秒） |
| `data-prebid-url` | 可选 | jsDelivr CDN | 自定义 Prebid.js 地址 |
| `data-debug` | 可选 | — | 只开启日志。属性存在即生效，关闭时请移除。 |

## 广告位属性 {#adflow-tma-iframe-attrs}

以下 data 属性支持在 `<iframe>` 标签上配置：

| 属性 | 是否必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `data-adflow-ad` | 必填 | — | 标记为广告位（存在即生效，无需赋值） |
| `data-placement-id` | 必填 | — | 广告位 ID，从 AdFlow 控制台获取 |
| `data-floor` | 可选 | — | 单广告位底价。有效数值将作为 `ortb2Imp.bidfloor` 传递。 |
| `data-deal-id` | 可选 | — | 优先交易 ID |
| `width` | 可选 | `320` | 广告位宽度（像素） |
| `height` | 可选 | `50` | 广告位高度（像素） |

## 使用 Modern SDK 接入 React 和 Vue {#adflow-tma-tmajssdk}

React 和 Vue 客户端应用请在 `index.html` 中、应用入口模块**之前**加载一次 Modern 脚本。当前文件采用 UMD 格式，通过 `window.AdFlow` 调用，没有原生 ESM 默认导出。脚本标签上不加 `data-account-id`，由应用负责初始化。同页不要再加载经典版 AdFlow 脚本。

```html
<script src="https://assets.revosurge.com/js/adflow-tma-modern.js"></script>
```

### 在入口初始化一次 {#adflow-tma-prepare}

示例使用 `@telegram-apps/sdk-react@3.3.9` 或 `@telegram-apps/sdk-vue@2.0.31`，底层为 `@telegram-apps/sdk@3.11.8`。将 `prepare.js` 与组件放在同一目录。Vue 项目把第一行的包名换成 `@telegram-apps/sdk-vue`。在客户端入口、挂载应用前导入一次 `./prepare.js`。

这个独立菜单示例通过 `retrieveLaunchParams().tgWebAppPlatform` 读取平台，在 Telegram 初始化后清除网址的查询参数和片段。已有应用请复用现有初始化流程，保留业务路由参数。界面就绪后单独调用 `miniApp.ready()`，无需等待广告回调。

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

::: warning Modern v2.0.0 的同页多版位限制
以下两种组件示例任选一种，每页挂载一个固定广告位。若有多个广告位，请由父组件等待所有容器就绪后，一次调用 `window.AdFlow.requestAds([slotA, slotB])`。分次请求可能带上之前的广告位，首次无出价的容器也可能保持隐藏。请避免自动重试或通过反复挂载刷新广告。[查看重试排查步骤](./tma-qa#retry)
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

### init() 参数

| 参数 | 是否必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `accountId` | 必填 | string | AdFlow 账号 ID |
| `serverUrl` | 可选 | string | Prebid Server 地址（默认：`https://prebid-server.revosurge.com`） |
| `platform` | 可选 | string | 使用 `retrieveLaunchParams().tgWebAppPlatform`，如 `ios` 或 `android`。 |
| `user` | 可选 | object | 用于定向和频控的可选 Telegram 用户信息，示例中省略。 |
| `onReady` | 可选 | function | 每次有效调用 `requestAds()` 时触发一次，早于 Prebid 加载。单独调用 `init()` 不触发。此回调不能证明已出价或展示。 |
| `openLink` | 可选 | function | 用户点击广告链接时调用。传入 SDK 的 `openLink` |
| `timeout` | 可选 | number | 竞价超时（毫秒，默认 `3000`） |
| `debug` | 可选 | boolean | 只开启详细日志，不隔离流量或计费。 |

### requestAds() 广告位描述符

| 字段 | 是否必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `el` | 必填 | HTMLElement | 容器元素，AdFlow 将在其中创建并注入 `<iframe>` |
| `placementId` | 必填 | string | 广告位 ID，从 AdFlow 控制台获取 |
| `width` | 可选 | number | 广告宽度（像素，默认 `320`） |
| `height` | 可选 | number | 广告高度（像素，默认 `50`） |
| `floor` | 可选 | number | 底价（美元），作为 `ortb2Imp.bidfloor` 传递 |
| `dealId` | 可选 | string | 优先交易 ID |
