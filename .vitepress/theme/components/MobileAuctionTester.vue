<script setup>
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'

const messages = {
  cn: ['生成的请求代码', '运行测试', '复制代码', '已复制', '请求结果', '请求失败。请检查网络、浏览器控制台及 PBS 的跨域许可，也可在终端运行生成的命令。', '广告格式', '尺寸（宽×高）', '测试中…', '请填完必填字段。网页测试需使用 HTTPS URL，Banner 尺寸需为正整数。', '出价数', '复制失败，请手动选择代码复制。'],
  hk: ['產生的請求程式碼', '執行測試', '複製程式碼', '已複製', '請求結果', '請求失敗。請檢查網絡、瀏覽器主控台與 PBS 的跨來源許可，也可在終端機執行產生的指令。', '廣告格式', '尺寸（寬×高）', '測試中…', '請填寫必填欄位。網頁測試需使用 HTTPS URL，Banner 尺寸需為正整數。', '出價數', '複製失敗，請手動選取程式碼複製。'],
  en: ['Generated request code', 'Run test', 'Copy code', 'Copied', 'Request result', 'Request failed. Check your network, browser console, and PBS cross-origin policy, or run the generated command in a terminal.', 'Ad format', 'Size (width × height)', 'Testing…', 'Fill in the required fields. Web tests require an HTTPS URL, and Banner dimensions must be positive integers.', 'Bids', 'Copy failed. Select and copy the code manually.'],
}

const { localeIndex } = useData()
const labels = computed(() => messages[localeIndex.value] || messages.en)
const sectionTitles = {
  cn: { settings: '配置参数', code: '代码预览', result: '测试状态', idle: '等待测试' },
  hk: { settings: '設定參數', code: '程式碼預覽', result: '測試狀態', idle: '等待測試' },
  en: { settings: 'Configuration', code: 'Code preview', result: 'Test status', idle: 'Waiting for test' },
}
const titles = computed(() => sectionTitles[localeIndex.value] || sectionTitles.en)
const endpoint = 'https://prebid-server.revosurge.com/openrtb2/auction'
const account = ref('')
const placement = ref('')
const bundle = ref('')
const siteUrl = ref('')
const format = ref('banner')
const width = ref(300)
const height = ref(250)
const busy = ref(false)
const copied = ref(false)
const copyFailed = ref(false)
const result = ref(null)
const failed = ref(false)

const web = computed(() => ['pop', 'push', 'inpage-push'].includes(format.value))
const page = computed(() => {
  try {
    const url = new URL(siteUrl.value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url
  } catch {
    // The URL can be incomplete while the user is typing.
  }
  return null
})
const valid = computed(() => Boolean(account.value && placement.value &&
  (web.value ? page.value : bundle.value) &&
  (format.value !== 'banner' || [width.value, height.value].every(value => Number.isSafeInteger(value) && value > 0))))

watch([account, placement, bundle, siteUrl, format, width, height], () => {
  copied.value = false
  copyFailed.value = false
  result.value = null
  failed.value = false
})

const webAssets = {
  push: [
    { id: 100, required: 0, title: { len: 80 } },
    { id: 400, required: 0, data: { type: 1, len: 80 } },
    { id: 300, required: 0, img: { type: 1, w: 192, h: 192, wmin: 192, hmin: 192 } },
    { id: 200, required: 0, img: { type: 3, w: 492, h: 328, wmin: 492, hmin: 328 } },
  ],
  'inpage-push': [
    { id: 1, required: 1, title: { len: 80 } },
    { id: 2, required: 0, img: { type: 1, w: 192, h: 192 } },
    { id: 3, required: 1, img: { type: 3, w: 492, h: 328, wmin: 492, hmin: 328 } },
    { id: 4, required: 0, data: { type: 2, len: 160 } },
  ],
}

function buildRequest(id) {
  const selected = format.value
  const assets = webAssets[selected]
  const native = {
    ver: '1.2',
    context: 1,
    plcmttype: assets ? 3 : 1,
    ...(assets && { plcmtcnt: 1 }),
    ...(selected === 'push' && { privacy: 1 }),
    assets: assets || [
      { id: 1, required: 1, title: { len: 80 } },
      { id: 2, required: 1, img: { type: 3, w: 300, wmin: 300, h: 250, hmin: 250 } },
      { id: 3, data: { type: 2, len: 160 } },
      { id: 4, data: { type: 1, len: 80 } },
      { id: 5, data: { type: 12, len: 40 } },
    ],
    ...(selected !== 'push' && { eventtrackers: [{ event: 1, methods: [1] }] }),
  }

  return {
    id,
    test: 1,
    tmax: 2000,
    ...(web.value
      ? { site: { page: page.value?.href || siteUrl.value, domain: page.value?.hostname, publisher: { id: account.value } } }
      : { app: { bundle: bundle.value, publisher: { id: account.value } } }),
    imp: [{
      id: '1',
      secure: 1,
      ...(selected === 'native' || assets
        ? { native: { ver: '1.2', request: JSON.stringify(native) } }
        : { banner: { format: [{ w: selected === 'pop' ? 1 : width.value, h: selected === 'pop' ? 1 : height.value }] } }),
      ext: { type: selected === 'inpage-push' ? 'push' : selected, prebid: { bidder: { revosurge: { placementId: placement.value } } } },
    }],
    ext: { prebid: { debug: true, channel: { name: web.value ? 'web' : 'app' } } },
  }
}

const code = computed(() => [
  "curl --silent --show-error -i " + endpoint,
  "  -H 'Content-Type: application/json'",
  "  --data-binary @- <<'OPENRTB'",
].join(' ' + String.fromCharCode(92, 10)) + '\n' +
  JSON.stringify(buildRequest('mobile-auction-test'), null, 2) + '\nOPENRTB')

async function copyCode() {
  copied.value = false
  copyFailed.value = false
  try {
    await navigator.clipboard.writeText(code.value)
    copied.value = true
  } catch {
    copyFailed.value = true
  }
}

async function runTest() {
  if (busy.value || !valid.value) return
  busy.value = true
  result.value = null
  failed.value = false
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify(buildRequest(crypto.randomUUID())),
    })
    const body = await response.text()
    let bids = null
    try {
      const parsed = JSON.parse(body)
      bids = (parsed?.seatbid ?? []).reduce((sum, seat) => sum + (seat.bid?.length ?? 0), 0)
    } catch {
      if (response.status === 204) bids = 0
    }
    result.value = { status: response.status, body, bids }
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="mobile-tester">
    <h4 class="section-title">{{ titles.settings }}</h4>
    <form @submit.prevent="runTest">
      <fieldset :disabled="busy">
        <label>Account ID<input v-model.trim="account" placeholder="AC_…" required></label>
        <label>Placement ID<input v-model.trim="placement" placeholder="PL_…" required></label>
        <label v-if="web" class="inventory">Web URL<input v-model.trim="siteUrl" type="url" placeholder="https://example.com/" required></label>
        <label v-else class="inventory">App Bundle<input v-model.trim="bundle" placeholder="com.example.app" required></label>
        <label>{{ labels[6] }}
          <select v-model="format">
            <option value="banner">Banner (App)</option>
            <option value="native">Native (App)</option>
            <option value="pop">Pop (Web)</option>
            <option value="push">Push (Web)</option>
            <option value="inpage-push">In-page Push (Web)</option>
          </select>
        </label>
        <div v-if="format === 'banner'" class="dimensions">
          <label><span>{{ labels[7] }}</span><input v-model.number="width" type="number" min="1" step="1" required aria-label="Width"></label>
          <span aria-hidden="true">×</span>
          <input v-model.number="height" type="number" min="1" step="1" required aria-label="Height">
        </div>
        <span v-else-if="format === 'native'">300 × 250</span>
        <button type="submit" :disabled="!valid || busy">{{ busy ? labels[8] : labels[1] }}</button>
      </fieldset>
      <p v-if="!valid" class="form-hint">{{ labels[9] }}</p>
    </form>
    <h4 class="section-title">{{ titles.code }}</h4>
    <div class="card">
      <div class="preview-heading">
        <strong>{{ labels[0] }}</strong>
        <button type="button" class="copy-button" :disabled="!valid" @click="copyCode">{{ copied ? labels[3] : labels[2] }}</button>
      </div>
      <p v-if="copyFailed" role="status">{{ labels[11] }}</p>
      <pre class="code-block"><code>{{ code }}</code></pre>
    </div>
    <h4 class="section-title">{{ titles.result }}</h4>
    <div class="card" aria-live="polite">
      <p v-if="busy">{{ labels[8] }}</p>
      <p v-else-if="failed">{{ labels[5] }}</p>
      <template v-else-if="result">
        <p><strong>{{ labels[4] }}</strong> · HTTP {{ result.status }}<template v-if="result.bids !== null"> · {{ labels[10] }} {{ result.bids }}</template></p>
        <pre v-if="result.body" class="code-block"><code>{{ result.body }}</code></pre>
      </template>
      <p v-else>{{ titles.idle }}</p>
    </div>
  </div>
</template>

<style scoped>
.mobile-tester {
  min-width: 0;
}
.section-title {
  margin: 28px 0 16px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 18px;
  font-weight: 600;
}
fieldset {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: end;
  gap: 16px;
  max-width: 536px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.inventory {
  grid-column: 1 / -1;
}
label, .dimensions {
  display: grid;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.dimensions {
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
}
.dimensions label {
  display: contents;
}
.dimensions label span {
  grid-column: 1 / -1;
}
input, select {
  width: 100%;
  min-width: 0;
  height: 42px;
  padding: 0 12px;
  border: 1px solid color-mix(in srgb, var(--vp-c-text-3), var(--vp-c-divider) 58%);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: 400 14px var(--vp-font-family-mono);
}
select {
  appearance: auto;
  font-family: var(--vp-font-family-base);
}
input:focus-visible, select:focus-visible, button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
button {
  justify-self: start;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 8px;
  background: #3c56c9;
  color: white;
  font-size: 14px;
  font-weight: 600;
}
button:disabled {
  opacity: .55;
  cursor: not-allowed;
}
.form-hint {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.card {
  min-width: 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
.card p {
  margin: 0;
}
.preview-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.copy-button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 13px;
}
.code-block {
  max-height: 320px;
  overflow: auto;
  margin: 14px 0 0;
  padding: 16px 20px;
  border-radius: 8px;
  background: #1e1e2e;
  color: #cdd6f4;
  font: 400 13px/1.7 var(--vp-font-family-mono);
}
.code-block code {
  padding: 0;
  background: none;
  color: inherit;
  font: inherit;
}
@media (max-width: 540px) {
  fieldset {
    grid-template-columns: minmax(0, 1fr);
  }
  .card {
    padding: 14px;
  }
}
</style>
