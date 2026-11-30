<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { contentLinks, examples, initialisation, routes, sdkDocs } from './content.mjs';
import './guide.css';

defineProps({ faqUrl: { type: String, default: contentLinks.faq } });

const routeId = ref('gam');
const format = ref('banner');
const platform = ref('android');
const copyFeedback = ref('');
const root = ref(null);

const pendingFormats = [
  { id: 'pop', name: 'Pop', guidance: 'Android／iOS 待验证独立 Pop 版位。',
    checks: ['确认两端是否有独立的 App Pop 版位，以及适用的接入方式。', '确认用户触发条件、展示位置、关闭方式及落地页跳转。', '拿到测试构建后核对展示、曝光、点击及无填充行为。'] },
  { id: 'push', name: 'Push', guidance: '原生 App 待评估。',
    checks: ['确认 Android／iOS 平台政策及用户授权要求。', '评估原生投递方式及是否存在对应 App 版位。', '通过评估后再定义投递、展示、点击和失败验收。'] },
  { id: 'in-page-push', name: 'In-page Push', guidance: 'Android／iOS 待验证独立版位和 App 内可关闭的广告卡片。',
    checks: ['分别确认 Android／iOS 的独立版位、接入路线和素材字段。', '验证 App 内卡片的渲染、关闭、落地页及无填充行为。', '对照实际卡片展示核对曝光和点击回调。'] },
];
const hasGam = computed(() => routeId.value !== 'prebid');
const hasPbs = computed(() => routeId.value !== 'gam');
const formats = computed(() => [
  { id: 'banner', name: 'Banner', scope: hasGam.value ? 'GAM 广告容器' : 'Prebid SDK 渲染' },
  { id: 'native', name: 'Native', scope: hasGam.value ? '300×250 GAM 测试容器' : 'App 绑定素材并注册曝光／点击' },
  ...(hasGam.value ? [] : [{ id: 'interstitial', name: '插屏', scope: 'Prebid 通用示例' }]),
  ...pendingFormats,
]);
const active = computed(() => routes.find(({ id }) => id === routeId.value));
const activeFormat = computed(() => formats.value.find(({ id }) => id === format.value));
const docs = computed(() => hasGam.value && format.value === 'native'
  ? 'https://developers.google.com/ad-manager/mobile-ads-sdk/' + platform.value + '/native'
  : sdkDocs[routeId.value][format.value][platform.value]);
const sdkSetup = computed(() => sdkDocs.setup[platform.value]);
const rawCode = computed(() => {
  if (format.value === 'interstitial') return examples.interstitial[platform.value];
  if (routeId.value === 'gam-prebid' && format.value === 'native') {
    return examples.gamPrebidNative[platform.value];
  }
  const key = routeId.value === 'prebid'
    ? (format.value === 'native' ? 'prebidNative' : 'prebidBanner')
    : routeId.value;
  return examples[key][platform.value];
});
const exampleLabel = computed(() => routeId.value !== 'prebid' && format.value === 'native' ? 'GAM 测试容器核心示例' : '加载广告核心示例');
const formatLinks = {
  'pbm-interstitial': ['prebid', 'interstitial'],
  'pbm-native': ['prebid', 'native'],
  'pbm-web-formats': ['prebid', 'pop'],
  'pbm-pop': ['prebid', 'pop'],
  'pbm-push': ['prebid', 'push'],
  'pbm-in-page-push': ['prebid', 'in-page-push'],
  'pbm-inpage-push': ['prebid', 'in-page-push'],
};
const legacyViews = {
  'pbm-render-gam-only': ['gam', 'banner'],
  'pbm-render-gam-prebid': ['gam-prebid', 'banner'],
  'pbm-render-prebid-banner': ['prebid', 'banner'],
  'pbm-render-prebid-native': ['prebid', 'native'],
  'pbm-banner': ['prebid', 'banner'],
  'pbm-gam': ['gam-prebid', 'banner'],
};
const renderLegacyAnchors = Object.keys(legacyViews);
const guideOnlyAnchors = ['pbm-prerequisites', 'pbm-reference-app-setup', 'pbm-reference-app-rendering', 'pbm-reference-app-source', 'pbm-reference-app', 'pbm-install', 'pbm-init', 'pbm-complete-example', '原生-banner-完整示例', '完整-pbs-请求'];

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
  } else if ((activeFormat.value.guidance || format.value === 'interstitial') && guideOnlyAnchors.includes(fragment)) {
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
            <button v-for="item in formats" :key="item.id" type="button" :data-format="item.id" :aria-pressed="format === item.id" @click="selectFormat(item.id)">{{ item.name }}<small v-if="item.scope">{{ item.scope }}</small></button>
          </div>
        </div>
      </div>
      <section v-if="activeFormat.guidance" class="af-subsection" aria-labelledby="af-pending-format">
        <h3 id="af-pending-format">{{ activeFormat.name }} · App 核验步骤</h3>
        <p class="af-format-guidance" role="status">{{ activeFormat.guidance }}</p>
        <ol class="af-flow af-render af-three">
          <li v-for="(check, index) in activeFormat.checks" :key="check">
            <strong>{{ ['版位与配置', '请求与展示', '测试与取证'][index] }}</strong>
            <span class="af-step-copy">{{ check }}</span>
          </li>
        </ol>
      </section>

      <section v-else-if="format === 'interstitial'" class="af-subsection" aria-labelledby="pbm-interstitial">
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
        </section>

        <section class="af-subsection" aria-labelledby="pbm-reference-app-rendering">
          <span v-for="id in renderLegacyAnchors" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-rendering" tabindex="-1">请求与渲染<a class="header-anchor" href="#pbm-reference-app-rendering" aria-label="请求与渲染的链接"></a></h3>
          <div class="af-render-pane" :data-route="active.id" :data-format="format">
            <ol class="af-flow af-render" aria-label="请求与渲染步骤" :class="{ 'af-three': active.render[format].length === 3 }">
              <li v-for="[name, detail] in active.render[format]" :key="name">
                <strong>{{ name }}</strong>
                <span class="af-step-copy">{{ detail }}</span>
              </li>
            </ol>
            <p class="af-note">{{ active.note[format] }}</p>
          </div>
        </section>

        <section class="af-subsection" aria-labelledby="pbm-reference-app-source">
          <span v-for="id in ['pbm-reference-app', 'pbm-install', 'pbm-init', 'pbm-complete-example', '原生-banner-完整示例', '完整-pbs-请求']" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
          <h3 id="pbm-reference-app-source" tabindex="-1">安装与代码示例<a class="header-anchor" href="#pbm-reference-app-source" aria-label="安装与代码示例的链接"></a></h3>
          <div class="af-toolbar">
            <div class="af-segments af-platforms" role="group" aria-label="选择示例平台" @keydown="buttonsKey">
              <button type="button" :aria-pressed="platform === 'android'" @click="selectPlatform('android')">Android</button>
              <button type="button" :aria-pressed="platform === 'ios'" @click="selectPlatform('ios')">iOS</button>
            </div>
            <span class="af-context">{{ active.name }} / {{ activeFormat.name }}</span>
          </div>
          <div class="af-examples">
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
              <h4>{{ exampleLabel }}</h4>
              <div class="af-example-body">
                <p>以下片段从该平台 SDK 完成初始化、版位参数已准备好开始。<a :href="docs">{{ hasGam && format === 'native' ? 'Google 原生对象方案，需单独确认' : '查看完整官方示例' }}</a>。</p>
                <p v-if="routeId !== 'prebid' && format === 'native'">将 GAM 容器与广告单元配置为 300×250，并关联能在该容器内展示的素材。</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">复制代码</button></div><pre tabindex="0"><code>{{ rawCode.trim() }}</code></pre></div>
              </div>
            </div>
            <div class="af-example">
              <h4>使用 AdFlow 测试 App 联调</h4>
              <div class="af-example-body">
                <p><span v-if="hasPbs">打开 <strong>Prebid · Ad test</strong> 并选择当前模式。填 PBS 地址、Account ID 和对应的 Config ID。内部测试 App 支持对接方确认后的 Placement ID 模式。</span><span v-else>打开 <strong>GAM only · Ad test</strong>，填写 GAM 广告单元路径和尺寸，点击 Load。</span><span v-if="routeId === 'gam-prebid'"> 再填匹配的 GAM 广告单元路径，点击 Load。</span><span v-if="routeId === 'prebid'"> 点击 Load 后查看 SDK 回调和实际渲染。</span><template v-if="format === 'banner'">横幅按<a :href="contentLinks.size">版位与素材尺寸</a>配置。</template></p>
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

    <section class="af-section" aria-labelledby="pbm-testing">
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
