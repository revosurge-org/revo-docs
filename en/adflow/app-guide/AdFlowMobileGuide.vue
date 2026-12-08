<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { admob, contentLinks, examples, initialisation, routes, sdkDocs } from './content.mjs';
import { admobAdapters } from '../../../cn/adflow/app-guide/admob-adapter.mjs';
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
];
const active = computed(() => routes.find(({ id }) => id === routeId.value));
const activeFormat = computed(() => formats.find(({ id }) => id === format.value));
const docs = computed(() => routeId.value === 'admob' ? '' : sdkDocs[routeId.value][format.value][platform.value]);
const sdkSetup = computed(() => routeId.value === 'gam' ? sdkDocs.gma[platform.value] : sdkDocs.setup[platform.value]);
const rawCode = computed(() => {
  if (routeId.value === 'admob') return admob.examples[format.value][platform.value];
  if (routeId.value === 'gam-prebid' && format.value === 'native') {
    return examples.gamPrebidNative[platform.value];
  }
  const key = routeId.value === 'prebid'
    ? (format.value === 'native' ? 'prebidNative' : 'prebidBanner')
    : routeId.value;
  return examples[key][platform.value];
});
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
    copyFeedback.value = 'Example code copied';
  } catch {
    copyFeedback.value = 'Clipboard unavailable. Select and copy the code manually.';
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
      <h2 id="af-integration-flow" tabindex="-1">Integration workflow<a class="header-anchor" href="#af-integration-flow" aria-label="Link to integration workflow"></a></h2>
      <div class="af-toolbar af-guide-controls">
        <div class="af-control-group">
          <span id="af-route-label" class="af-control-label">Integration method</span>
          <div class="af-segments" role="group" aria-labelledby="af-route-label" @keydown="buttonsKey">
            <button v-for="item in routes" :key="item.id" type="button" :data-route="item.id" :aria-pressed="routeId === item.id" @click="selectRoute(item.id)">{{ item.name }}</button>
          </div>
        </div>
        <div class="af-control-group">
          <span id="af-format-label" class="af-control-label">Ad format</span>
          <div class="af-segments" role="group" aria-labelledby="af-format-label" @keydown="buttonsKey">
            <button v-for="item in formats" :key="item.id" type="button" :data-format="item.id" :aria-pressed="format === item.id" @click="selectFormat(item.id)">{{ item.name }}</button>
          </div>
        </div>
      </div>
      <section class="af-subsection" aria-labelledby="pbm-reference-app-setup">
        <span id="pbm-prerequisites" class="af-legacy" aria-hidden="true"></span>
        <h3 id="pbm-reference-app-setup" tabindex="-1">Configuration and requests<a class="header-anchor" href="#pbm-reference-app-setup" aria-label="Link to configuration and requests"></a></h3>
        <ol class="af-flow af-setup" aria-label="Configuration and request steps" :data-route="active.id">
          <li v-for="([name, detail], index) in active.setup" :key="name">
            <span class="af-step" aria-hidden="true">{{ index + 1 }}</span>
            <strong>{{ name }}</strong>
            <span class="af-step-copy">{{ detail }}</span>
          </li>
        </ol>
        <p v-if="routeId === 'admob'">In AdMob, open the mediation group for the matching platform and format and add a Custom Event. Set Class Name to the registered AdFlow adapter class and Parameter to the AdFlow Placement ID. <a href="https://support.google.com/admob/answer/3083407?hl=en">See the official AdMob setup guide</a></p>
      </section>

      <section class="af-subsection" aria-labelledby="pbm-reference-app-source">
        <span id="pbm-reference-app-rendering" class="af-legacy" aria-hidden="true"></span>
        <span v-for="id in renderLegacyAnchors" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
        <span v-for="id in ['pbm-reference-app', 'pbm-install', 'pbm-init']" :id="id" :key="id" class="af-legacy" aria-hidden="true"></span>
        <h3 id="pbm-reference-app-source" tabindex="-1">Setup and code examples<a class="header-anchor" href="#pbm-reference-app-source" aria-label="Link to setup and code examples"></a></h3>
        <div class="af-toolbar">
          <div class="af-segments af-platforms" role="group" aria-label="Select an example platform" @keydown="buttonsKey">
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
                <div class="af-code"><div><span>{{ admob.initialisationTitle }}</span><button type="button" @click="copyCode(admob.initialisation[platform])">Copy code</button></div><pre tabindex="0"><code>{{ admob.initialisation[platform] }}</code></pre></div>
              </div>
            </div>
            <div class="af-example">
              <h4>{{ admob.labels[2] }}</h4>
              <div class="af-example-body">
                <p>{{ admob.labels[3] }} {{ admob.formats[format] }}</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">Copy code</button></div><pre tabindex="0"><code>{{ rawCode }}</code></pre></div>
              </div>
            </div>
          <div class="af-example">
              <h4>AdFlow Custom Event adapter</h4>
              <div class="af-example-body">
                <p>AdMob passes the mapping Parameter to the adapter. Replace YOUR_ADFLOW_PLACEMENT_ID with the AdFlow placement ID and configure YOUR_ADFLOW_ACCOUNT_ID in the app adapter or build configuration. Reuse the adapter for new placements under the same account. The app requests ads through Prebid Mobile. Web pages load adflow.js.</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(admobAdapters[format][platform])">Copy code</button></div><pre tabindex="0"><code>{{ admobAdapters[format][platform] }}</code></pre></div>
                <p>Initialize Prebid Mobile with the PBS endpoint before requesting an ad. The Banner listener hands the loaded view to AdMob. Implement createNativeRequest to declare Native assets, and completeNativeLoad to map the assets or report no fill. Forward impressions and clicks through the AdMob event delegate for each format.</p>
              </div>
            </div>
          </div>
          <div v-else class="af-examples">
          <div class="af-example">
            <h4>Installation and initialization</h4>
            <div class="af-example-body">
              <template v-if="routeId === 'gam'">
                <p>Install and initialize the Google Mobile Ads SDK with your GAM App ID. <a :href="sdkSetup">View installation instructions for this platform</a>.</p>
              </template>
              <template v-else>
                <p>Install the Prebid Mobile SDK version confirmed for your integration. <a :href="sdkSetup">Review dependencies and minimum OS versions</a>. Initialize the SDK once at app startup.</p>
                <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(initialisation[platform])">Copy code</button></div><pre tabindex="0"><code>{{ initialisation[platform] }}</code></pre></div>
              </template>
            </div>
          </div>
          <div class="af-example">
            <h4>Ad loading example</h4>
            <div class="af-example-body">
              <p>These snippets assume the SDK is initialized and placement parameters are ready. <a :href="docs">View the complete official example</a>.</p>
              <div class="af-code"><div><span>{{ platform === 'android' ? 'Kotlin' : 'Swift' }}</span><button type="button" @click="copyCode(rawCode)">Copy code</button></div><pre tabindex="0"><code>{{ rawCode.trim() }}</code></pre></div>
            </div>
          </div>
          <div class="af-example">
            <h4>Verify with the AdFlow test app</h4>
            <div class="af-example-body">
              <p>Open the matching integration path in the platform’s test build. The test app accepts a Placement ID. Use the Config ID supplied by your integration contact in production. </p>
              <p>When troubleshooting, record the environment, placement, app bundle, time, and redacted request ID. For GAM integrations, record the returned creative or line item as well.</p>
            </div>
          </div>
        </div>
        <div class="af-live" aria-live="polite">{{ copyFeedback }}</div>
      </section>
    </section>

    <section v-if="routeId !== 'admob'" class="af-section" aria-labelledby="pbm-testing">
      <h2 id="pbm-testing" tabindex="-1">Testing and FAQ<a class="header-anchor" href="#pbm-testing" aria-label="Link to testing and FAQ"></a></h2>
      <div class="af-details-list">
        <details>
          <summary>Why is the app slot blank?</summary>
          <div class="af-details-body"><p>Confirm the app sent a request and used the intended placement configuration. For GAM only, check the GAM response and creative. For Prebid, check the PBS bid first, then check the GAM creative selection or app rendering. Verify impression tracking after the ad is visible.</p></div>
        </details>
        <details>
          <summary>Why am I not receiving bids?</summary>
          <div class="af-details-body"><p>Check the PBS URL, Account ID, Config ID, ad format, sizes, and whether eligible demand exists for the placement. For a no-bid, send the timestamp and redacted request ID to your integration contact.</p></div>
        </details>
      </div>
      <p class="af-faq-link"><a :href="faqUrl">View the Mobile App FAQ</a></p>
    </section>
  </div>
</template>
