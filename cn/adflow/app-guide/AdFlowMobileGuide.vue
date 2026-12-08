<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { admob, contentLinks, examples, initialisation, routes, sdkDocs } from './content.mjs';
import { admobAdapters } from './admob-adapter.mjs';
import './guide.css';

defineProps({ faqUrl: { type: String, default: contentLinks.faq } });

const routeId = ref('gam');
const format = ref('banner');
const platform = ref('android');
const copyFeedback = ref('');
const root = ref(null);

const hasGam = computed(() => routeId.value !== 'prebid');
const hasPbs = computed(() => routeId.value !== 'gam');
const formats = computed(() => [
  { id: 'banner', name: 'Banner'},
  { id: 'native', name: 'Native'},
  ...(hasGam.value ? [] : [{ id: 'interstitial', name: '插屏'}]),
]);
const active = computed(() => routes.find(({ id }) => id === routeId.value));
const activeFormat = computed(() => formats.value.find(({ id }) => id === format.value));
const docs = computed(() => routeId.value === 'admob' ? '' : hasGam.value && format.value === 'native'
  ? 'https://developers.google.com/ad-manager/mobile-ads-sdk/' + platform.value + '/native'
  : sdkDocs[routeId.value][format.value][platform.value]);
const sdkSetup = computed(() => sdkDocs.setup[platform.value]);
const rawCode = computed(() => {
  if (routeId.value === 'admob') return admob.examples[format.value][platform.value];
  if (format.value === 'interstitial') return examples.interstitial[platform.value];
  if (routeId.value === 'gam-prebid' && format.value === 'native') {
    return examples.gamPrebidNative[platform.value];
  }
  const key = routeId.value === 'prebid'
    ? (format.value === 'native' ? 'prebidNative' : 'prebidBanner')
    : routeId.value;
  return examples[key][platform.value];
});
const formatLinks = {
  'pbm-interstitial': ['prebid', 'interstitial'],
  'pbm-native': ['prebid', 'native'],
};
const legacyViews = {
  'admob-mediation': ['admob', 'banner'],
  'admob-integration': ['admob', 'banner'],
  'pbm-render-gam-only': ['gam', 'banner'],
  'pbm-render-gam-prebid': ['gam-prebid', 'banner'],
  'pbm-render-prebid-banner': ['prebid', 'banner'],
  'pbm-render-prebid-native': ['prebid', 'native'],
  'pbm-banner': ['prebid', 'banner'],
  'pbm-gam': ['gam-prebid', 'banner'],
};
const renderLegacyAnchors = Object.keys(legacyViews);
const guideOnlyAnchors = ['pbm-prerequisites', 'pbm-reference-app-setup', 'pbm-reference-app-rendering', 'pbm-reference-app-source', 'pbm-reference-app', 'pbm-install', 'pbm-init'];

function selectRoute(id) {
  routeId.value = id;
  if (id !== 'prebid' && format.value === 'interstitial') format.value = 'banner';
  copyFeedback.value = '';
}

function selectFormat(id) {
  format.value = id;
  copyFeedback.value = '';
}

function selectPlatform(id) {
  platform.value = id;
  copyFeedback.value = '';
}

function buttonsKey(event) {
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const buttons = [...event.currentTarget.querySelectorAll('button')];
  const index = buttons.indexOf(event.target);
  if (index < 0) return;
  const delta = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
  let next = (index + delta + buttons.length) % buttons.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = buttons.length - 1;
  event.preventDefault();
  buttons[next].focus();
  buttons[next].click();
}

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code.trim());
    copyFeedback.value = '已复制示例代码';
  } catch {
    copyFeedback.value = '自动复制不可用，请选中代码手动复制';
  }
}

async function restoreView() {
  let fragment = location.hash.slice(1);
  try { fragment = decodeURIComponent(fragment); } catch { return; }
  const views = { ...legacyViews, ...formatLinks };
  const choice = Object.hasOwn(views, fragment) ? views[fragment] : null;
  if (choice) {
    selectRoute(choice[0]);
    selectFormat(choice[1]);
    await nextTick();
  } else if (format.value === 'interstitial' && guideOnlyAnchors.includes(fragment)) {
    selectFormat('banner');
    await nextTick();
  }
  if (!fragment || !root.value) return;
  const target = Object.hasOwn(formatLinks, fragment) && fragment !== 'pbm-interstitial'
    ? root.value.querySelector('button[data-format=' + choice[1] + ']')
    : document.getElementById(fragment);
  if (target && root.value.contains(target)) target.scrollIntoView({ block: 'start' });
}

onMounted(() => {
  restoreView();
  window.addEventListener('hashchange', restoreView);
});
onUnmounted(() => window.removeEventListener('hashchange', restoreView));
</script>

<template>
  <div ref="root" class="af-guide">
    <section class="af-section af-integration" aria-labelledby="af-integration-flow">
      <span id="af-mobile-choose" class="af-legacy" aria-hidden="true"></span>
      <h2 id="af-integration-flow" tabindex="-1">接入流程<a class="header-anchor" href="#af-integration-flow" aria-label="接入流程的链接"></a></h2>
      <div class="af-toolbar af-guide-controls">
        <div class="af-control-group">
          <span id="af-route-label" class="af-control-label">接入方式</span>
          <div class="af-segments" role="group" aria-labelledby="af-route-label" @keydown="buttonsKey">
            <button v-for="item in routes" :key="item.id" type="button" :data-route="item.id" :aria-pressed="routeId === item.id" @click="selectRoute(item.id)">{{ item.name }}</button>
          </div>
        </div>
        <div class="af-control-group">
          <span id="af-format-label" class="af-control-label">广告格式</span>
          <div class="af-segments" role="group" aria-labelledby="af-format-label" @keydown="buttonsKey">
            <button v-for="item in formats" :key="item.id" type="button" :data-format="item.id" :aria-pressed="format === item.id" @click="selectFormat(item.id)">{{ item.name }}</button>
          </div>
        </div>
      </div>
      <section v-if="format === 'interstitial'" class="af-subsection" aria-labelledby="pbm-interstitial">
        <h3 id="pbm-interstitial" tabindex="-1">插屏（Prebid 通用示例）</h3>
        <p>接入前请向 RevoSurge 确认是否有适用于目标平台的 AdFlow 插屏版位和 Config ID。先加载插屏，收到加载成功回调后再展示。Android／iOS 真机支持范围待确认。</p>
        <div class="af-toolbar">
          <div class="af-segments af-platforms" role="group" aria-label="选择插屏示例平台" @keydown="buttonsKey">
            <button type="button" :aria-pressed="platform === 'android'" @click="selectPlatform('android')">Android</button>
            <button type="button" :aria-pressed="platform === 'ios'" @click="selectPlatform('ios')">iOS</button>
          </div>
        </div>
        <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">复制代码</button></div><pre tabindex="0"><code>{{ rawCode }}</code></pre></div>
        <div class="af-live" aria-live="polite">{{ copyFeedback }}</div>
      </section>

      <template v-else>
        <section class="af-subsection" aria-labelledby="pbm-reference-app-setup">
          <span id="pbm-prerequisites" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-setup" tabindex="-1">配置与发起请求<a class="header-anchor" href="#pbm-reference-app-setup" aria-label="配置与发起请求的链接"></a></h3>
          <ol class="af-flow af-setup" aria-label="配置与发起请求步骤" :data-route="active.id">
            <li v-for="([name, detail], index) in active.setup" :key="name">
              <span class="af-step" aria-hidden="true">{{ index + 1 }}</span>
              <strong>{{ name }}</strong>
              <span class="af-step-copy">{{ detail }}</span>
            </li>
          </ol>
          <p v-if="routeId === 'admob'">在 AdMob 后台打开对应平台和格式的聚合组，添加 Custom Event，并将 Class Name 填为 App 注册的 AdFlow adapter 类名，Parameter 填为 AdFlow Placement ID。 <a href="https://support.google.com/admob/answer/3083407?hl=zh-cn">查看 AdMob 官方配置说明</a></p>
        </section>

        <section class="af-subsection" aria-labelledby="pbm-reference-app-source">
          <span id="pbm-reference-app-rendering" class="af-legacy" aria-hidden="true"></span>
          <span v-for="id in renderLegacyAnchors" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
          <span v-for="id in ['pbm-reference-app', 'pbm-install', 'pbm-init']" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-source" tabindex="-1">安装与代码示例<a class="header-anchor" href="#pbm-reference-app-source" aria-label="安装与代码示例的链接"></a></h3>
          <div class="af-toolbar">
            <div class="af-segments af-platforms" role="group" aria-label="选择示例平台" @keydown="buttonsKey">
              <button type="button" :aria-pressed="platform === 'android'" @click="selectPlatform('android')">Android</button>
              <button type="button" :aria-pressed="platform === 'ios'" @click="selectPlatform('ios')">iOS</button>
            </div>
            <span class="af-context">{{ active.name }} / {{ activeFormat.name }}</span>
          </div>
          <div v-if="routeId === 'admob'" class="af-examples admob-examples">
            <div class="af-example">
              <h4>{{ admob.labels[0] }}</h4>
              <div class="af-example-body">
                <p>{{ admob.labels[1] }}</p>
                <div class="af-code"><div><span>{{ admob.initialisationTitle }}</span><button type="button" @click="copyCode(admob.initialisation[platform])">复制代码</button></div><pre tabindex="0"><code>{{ admob.initialisation[platform] }}</code></pre></div>
              </div>
            </div>
            <div class="af-example">
              <h4>{{ admob.labels[2] }}</h4>
              <div class="af-example-body">
                <p>{{ admob.labels[3] }} {{ admob.formats[format] }}</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">复制代码</button></div><pre tabindex="0"><code>{{ rawCode }}</code></pre></div>
              </div>
            </div>
          <div class="af-example">
              <h4>AdFlow Custom Event adapter</h4>
              <div class="af-example-body">
                <p>AdMob 把映射中的 Parameter 传给 adapter。填写 YOUR_ADFLOW_PLACEMENT_ID 时，请替换为 AdFlow 版位 ID；将 YOUR_ADFLOW_ACCOUNT_ID 配在 App 的 adapter 或构建配置中。同账号新增版位时，已有 adapter 可复用。App 通过 Prebid Mobile 发请求，网页接入才加载 adflow.js。</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(admobAdapters[format][platform])">复制代码</button></div><pre tabindex="0"><code>{{ admobAdapters[format][platform] }}</code></pre></div>
                <p>发起广告请求前，先使用 PBS 地址初始化 Prebid Mobile。Banner 监听器负责把已加载的视图交给 AdMob；Native 示例中的 createNativeRequest 和 completeNativeLoad 由 App 实现，分别声明素材字段以及映射素材或回报无填充。两种格式均通过 AdMob 提供的事件代理回传展示和点击。</p>
              </div>
            </div>
          </div>
          <div v-else class="af-examples">
            <div class="af-example">
              <h4>安装与初始化</h4>
              <div class="af-example-body">
                <p v-if="hasGam">从 GAM 管理员获取对应平台的 GAM App ID 和广告单元路径。<template v-if="platform === 'android'">在 AndroidManifest.xml 的 application 内设置 <code>com.google.android.gms.ads.APPLICATION_ID</code>。</template><template v-else>在 Info.plist 中设置 <code>GADApplicationIdentifier</code>。</template>启动时初始化 Google Mobile Ads SDK，再在测试页加载与广告单元、订单项和素材尺寸匹配的容器。<a :href="sdkDocs.gma[platform]">查看 Google SDK 初始化说明</a>。</p>
                <template v-if="hasPbs">
                  <p>从 RevoSurge 对接人获取同一环境的 PBS 地址、Account ID 和该广告格式的 Config ID。先初始化并检查回调，再用所选版位的 Config ID 加载广告。<a :href="sdkSetup">查看 Prebid SDK 安装说明</a>。</p>
                  <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(initialisation[platform])">复制代码</button></div><pre tabindex="0"><code>{{ initialisation[platform] }}</code></pre></div>
                </template>
              </div>
            </div>
            <div class="af-example">
              <h4>加载广告代码示例</h4>
              <div class="af-example-body">
                <p>以下片段从该平台 SDK 完成初始化、版位参数已准备好开始。<a :href="docs">{{ hasGam && format === 'native' ? 'Google 原生对象方案，需单独确认' : '查看完整官方示例' }}</a>。</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">复制代码</button></div><pre tabindex="0"><code>{{ rawCode.trim() }}</code></pre></div>
              </div>
            </div>
            <div class="af-example">
              <h4>使用 AdFlow 测试 App 联调</h4>
              <div class="af-example-body">
                <p><span v-if="hasPbs">打开 <strong>Prebid · Ad test</strong> 并选择当前模式。填 PBS 地址、Account ID 和对应的 Config ID。内部测试 App 支持对接方确认后的 Placement ID 模式。</span><span v-else>打开 <strong>GAM only · Ad test</strong>，填写 GAM 广告单元路径和尺寸，点击 Load。</span><span v-if="routeId === 'gam-prebid'"> 再填匹配的 GAM 广告单元路径，点击 Load。</span><span v-if="routeId === 'prebid'"> 点击 Load 后查看 SDK 回调和实际渲染。</span></p>
                <p><template v-if="hasGam">测试 App 的 GAM 依赖封装版本为 react-native-google-mobile-ads 17.4.0。</template><template v-if="hasPbs">测试 App 两端源码锁定 Prebid Mobile 3.4.1。</template><template v-if="platform === 'android'">Android 本地模块构建记录为 API 24。向对接人获取 APK，或从测试 App 仓库运行 <code>npm ci</code> 和 <code>npm run build:android</code>，然后执行 <code>adb install -r builds/rsaftest-app.apk</code>。</template><template v-else>iOS 本地 Prebid 模块声明最低 iOS 16.4。获取模拟器归档，或运行 <code>npm ci</code> 和 <code>npm run build:ios</code>，解压后用 <code>xcrun simctl install booted &lt;App.app&gt;</code> 安装。真机需单独签名。</template></p>
                <p>待确认正式测试包的构建号、实际原生 GMA 依赖锁定版本、App 最低系统版本及真机覆盖范围。</p>
                <p>需要排查时，记录环境、广告位、App 包名、时间和脱敏 request ID。有 GAM 的路线也记录返回的素材或订单项。</p>
              </div>
            </div>
          </div>
          <div class="af-live" aria-live="polite">{{ copyFeedback }}</div>
        </section>
      </template>
    </section>

    <section v-if="routeId !== 'admob'" class="af-section" aria-labelledby="pbm-testing">
      <h2 id="pbm-testing" tabindex="-1">测试与常见问答<a class="header-anchor" href="#pbm-testing" aria-label="测试与常见问答的链接"></a></h2>
      <div class="af-details-list">
        <details>
          <summary>App 里看不到广告</summary>
          <div class="af-details-body"><p>先确认 App 实际发送请求及广告位配置。仅 GAM 路线从 GAM 返回和素材开始查。有 Prebid 的路线先核 PBS 是否出价，再看 GAM 是否选中素材或 App 是否完成渲染。可见展示后再核对曝光和计量。</p></div>
        </details>
        <details>
          <summary>为什么一直收不到竞价</summary>
          <div class="af-details-body"><p>请核对 PBS 地址、Account ID、Config ID、广告格式和尺寸，以及该版位是否有可投需求。无出价时，把发生时间和脱敏 request ID 发给对接工程师核查。</p></div>
        </details>
      </div>
      <p class="af-faq-link"><a :href="faqUrl">查看移动端 App 常见问答</a></p>
    </section>
  </div>
</template>
