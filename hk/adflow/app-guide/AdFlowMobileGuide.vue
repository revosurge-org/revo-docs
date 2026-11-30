<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { contentLinks, examples, initialisation, routes, sdkDocs } from './content.mjs';
import '../../../cn/adflow/app-guide/guide.css';

defineProps({ faqUrl: { type: String, default: contentLinks.faq } });

const routeId = ref('gam');
const format = ref('banner');
const platform = ref('android');
const copyFeedback = ref('');
const root = ref(null);

const formats = [
  { id: 'banner', name: 'Banner' },
  { id: 'native', name: 'Native' },
  { id: 'pop', name: 'Pop', guidance: 'Android／iOS 待驗證獨立 Pop 版位。' },
  { id: 'push', name: 'Push', guidance: '網頁接入，原生 App 待評估。' },
  { id: 'in-page-push', name: 'In-page Push', guidance: 'Android／iOS 待驗證獨立版位和 App 內可關閉的廣告卡片。' },
];
const active = computed(() => routes.find(({ id }) => id === routeId.value));
const activeFormat = computed(() => formats.find(({ id }) => id === format.value));
const docs = computed(() => sdkDocs[routeId.value][format.value][platform.value]);
const sdkSetup = computed(() => routeId.value === 'gam' ? sdkDocs.gma[platform.value] : sdkDocs.setup[platform.value]);
const rawCode = computed(() => {
  if (routeId.value === 'gam-prebid' && format.value === 'native') {
    return examples.gamPrebidNative[platform.value];
  }
  const key = routeId.value === 'prebid'
    ? (format.value === 'native' ? 'prebidNative' : 'prebidBanner')
    : routeId.value;
  return examples[key][platform.value];
});
const exampleLabel = computed(() => routeId.value !== 'prebid' && format.value === 'native' ? 'GAM 測試容器核心範例' : '加載廣告核心範例');
const legacyViews = {
  'pbm-render-gam-only': ['gam', 'banner'],
  'pbm-render-gam-prebid': ['gam-prebid', 'banner'],
  'pbm-render-prebid-banner': ['prebid', 'banner'],
  'pbm-render-prebid-native': ['prebid', 'native'],
  'pbm-banner': ['prebid', 'banner'],
  'pbm-gam': ['gam-prebid', 'banner'],
};
const renderLegacyAnchors = Object.keys(legacyViews);
const guideOnlyAnchors = ['pbm-prerequisites', 'pbm-reference-app-setup', 'pbm-reference-app-rendering', 'pbm-reference-app-source', 'pbm-reference-app', 'pbm-install', 'pbm-init', 'pbm-complete-example', '原生-banner-完整範例', '完整-pbs-請求'];

function selectRoute(id) {
  routeId.value = id;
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
    copyFeedback.value = '已複製範例代碼';
  } catch {
    copyFeedback.value = '自動複製不可用，請選中代碼手動複製';
  }
}

async function restoreView() {
  let fragment = location.hash.slice(1);
  try { fragment = decodeURIComponent(fragment); } catch { return; }
  const choice = Object.hasOwn(legacyViews, fragment) ? legacyViews[fragment] : null;
  if (choice) {
    selectRoute(choice[0]);
    selectFormat(choice[1]);
    await nextTick();
  } else if (activeFormat.value.guidance && guideOnlyAnchors.includes(fragment)) {
    selectFormat('banner');
    await nextTick();
  }
  if (!fragment || !root.value) return;
  const target = document.getElementById(fragment);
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
      <h2 id="af-integration-flow" tabindex="-1">接入流程<a class="header-anchor" href="#af-integration-flow" aria-label="接入流程的連結"></a></h2>
      <div class="af-toolbar af-guide-controls">
        <div class="af-control-group">
          <span id="af-route-label" class="af-control-label">接入方式</span>
          <div class="af-segments" role="group" aria-labelledby="af-route-label" @keydown="buttonsKey">
            <button v-for="item in routes" :key="item.id" type="button" :data-route="item.id" :aria-pressed="routeId === item.id" @click="selectRoute(item.id)">{{ item.name }}</button>
          </div>
        </div>
        <div class="af-control-group">
          <span id="af-format-label" class="af-control-label">廣告格式</span>
          <div class="af-segments" role="group" aria-labelledby="af-format-label" @keydown="buttonsKey">
            <button v-for="item in formats" :key="item.id" type="button" :data-format="item.id" :aria-pressed="format === item.id" @click="selectFormat(item.id)">{{ item.name }}</button>
          </div>
        </div>
      </div>
      <div aria-live="polite">
        <p v-if="activeFormat.guidance" class="af-format-guidance">{{ activeFormat.guidance }} <a href="#pbm-web-formats">查看網頁接入</a>。</p>
      </div>

      <template v-if="!activeFormat.guidance">
        <section class="af-subsection" aria-labelledby="pbm-reference-app-setup">
          <span id="pbm-prerequisites" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-setup" tabindex="-1">配置與發起請求<a class="header-anchor" href="#pbm-reference-app-setup" aria-label="配置與發起請求的連結"></a></h3>
          <ol class="af-flow af-setup" aria-label="配置與發起請求步驟" :data-route="active.id">
            <li v-for="([name, detail], index) in active.setup" :key="name">
              <span class="af-step" aria-hidden="true">{{ index + 1 }}</span>
              <strong>{{ name }}</strong>
              <span class="af-step-copy">{{ detail }}</span>
            </li>
          </ol>
        </section>

        <section class="af-subsection" aria-labelledby="pbm-reference-app-rendering">
          <span v-for="id in renderLegacyAnchors" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-rendering" tabindex="-1">請求與渲染<a class="header-anchor" href="#pbm-reference-app-rendering" aria-label="請求與渲染的連結"></a></h3>
          <div class="af-render-pane" :data-route="active.id" :data-format="format">
            <ol class="af-flow af-render" aria-label="請求與渲染步驟" :class="{ 'af-three': active.render[format].length === 3 }">
              <li v-for="[name, detail] in active.render[format]" :key="name">
                <strong>{{ name }}</strong>
                <span class="af-step-copy">{{ detail }}</span>
              </li>
            </ol>
            <p class="af-note">{{ active.note[format] }}</p>
          </div>
        </section>

        <section class="af-subsection" aria-labelledby="pbm-reference-app-source">
          <span v-for="id in ['pbm-reference-app', 'pbm-install', 'pbm-init', 'pbm-complete-example', '原生-banner-完整範例', '完整-pbs-請求']" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-source" tabindex="-1">安裝與代碼範例<a class="header-anchor" href="#pbm-reference-app-source" aria-label="安裝與代碼範例的連結"></a></h3>
          <div class="af-toolbar">
            <div class="af-segments af-platforms" role="group" aria-label="選擇範例平台" @keydown="buttonsKey">
              <button type="button" :aria-pressed="platform === 'android'" @click="selectPlatform('android')">Android</button>
              <button type="button" :aria-pressed="platform === 'ios'" @click="selectPlatform('ios')">iOS</button>
            </div>
            <span class="af-context">{{ active.name }} / {{ activeFormat.name }}</span>
          </div>
          <div class="af-examples">
            <div class="af-example">
              <h4>安裝與初始化</h4>
              <div class="af-example-body">
                <template v-if="routeId === 'gam'">
                  <p>使用你的 GAM App ID 安裝並初始化 Google Mobile Ads SDK。<a :href="sdkSetup">打開該平台的安裝範例</a>。</p>
                </template>
                <template v-else>
                  <p>用對接時確認的 Prebid Mobile SDK 版本安裝。<a :href="sdkSetup">查看依賴與最低系統版本</a>。在 App 啓動時初始化一次。</p>
                  <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(initialisation[platform])">複製代碼</button></div><pre tabindex="0"><code>{{ initialisation[platform] }}</code></pre></div>
                </template>
              </div>
            </div>
            <div class="af-example">
              <h4>{{ exampleLabel }}</h4>
              <div class="af-example-body">
                <p>以下片段從該平台 SDK 完成初始化、版位參數已準備好開始。<a :href="docs">查看完整官方範例</a>。</p>
                <p v-if="routeId !== 'prebid' && format === 'native'">下方展示測試容器的加載方式。官方連結是結構化 Native 的參考，需按項目鏈路確認。</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">複製代碼</button></div><pre tabindex="0"><code>{{ rawCode.trim() }}</code></pre></div>
              </div>
            </div>
            <div class="af-example">
              <h4>使用 AdFlow 測試 App 聯合測試</h4>
              <div class="af-example-body">
                <p>用當前平台的測試構建打開對應路徑。測試 App 可傳 Placement ID，正式 SDK 接入使用對接方提供的 Config ID。<template v-if="format === 'banner'">橫幅按<a :href="contentLinks.size">版位與素材尺寸</a>配置。</template></p>
                <p>需要排查時，記錄環境、廣告位、App 包名、時間和去識別化 request ID。有 GAM 的路線也記錄回傳的素材或訂單項。</p>
              </div>
            </div>
          </div>
          <div class="af-live" aria-live="polite">{{ copyFeedback }}</div>
        </section>
      </template>
    </section>

    <section class="af-section" aria-labelledby="pbm-testing">
      <h2 id="pbm-testing" tabindex="-1">測試與常見問答<a class="header-anchor" href="#pbm-testing" aria-label="測試與常見問答的連結"></a></h2>
      <div class="af-details-list">
        <details>
          <summary>App 里看不到廣告</summary>
          <div class="af-details-body"><p>先確認 App 實際傳送請求及廣告位配置。僅 GAM 路線從 GAM 回傳和素材開始查。有 Prebid 的路線先核 PBS 是否出價，再看 GAM 是否選中素材或 App 是否完成渲染。可見展示後再核對曝光和計量。</p></div>
        </details>
        <details>
          <summary>為什麼一直收不到競價</summary>
          <div class="af-details-body"><p>請核對 PBS 地址、Account ID、Config ID、廣告格式和尺寸，以及該版位是否有可投需求。無出價時，把發生時間和去識別化 request ID 發給對接工程師核查。</p></div>
        </details>
      </div>
      <p class="af-faq-link"><a :href="faqUrl">查看行動裝置 App 常見問答</a></p>
    </section>
  </div>
</template>
