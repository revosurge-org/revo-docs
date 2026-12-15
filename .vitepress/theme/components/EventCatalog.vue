<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef } from 'vue'
import EventPayloadExplorer from './EventPayloadExplorer.vue'
import {
  fieldLocation, groupEvents, lastCatalog, loadCatalog, payload, postback, readingWindow,
  type Catalog, type I18n, type Lang, type Scope
} from '../utils/event-catalog'

const props = defineProps<{ scope: Scope; lang: Lang }>()
const text = {
  en: {
    aliases: 'Also accepted', version: 'Reading version', refresh: 'Refresh', loading: 'Loading catalog…', error: 'Refresh failed.',
    retained: 'Showing the last complete catalog.', empty: 'No supported version available.',
    ended: 'Support ended for', unavailable: 'Version unavailable', use: 'Open', preferred: 'For new integrations, use',
    active: 'Active release', field: 'Field', type: 'Type', req: 'Requirement', desc: 'Description',
    required: 'Required', optional: 'Optional', suggested: 'Suggested', required_if_no_client_user_id: 'Required without client_user_id',
    example: 'Request examples', moved: 'For financial events see Standard events.',
  },
  cn: {
    aliases: '兼容写法', version: '阅读版本', refresh: '刷新', loading: '正在加载目录…', error: '刷新失败。',
    retained: '当前显示上次完整加载的目录。', empty: '暂无可查阅版本。',
    ended: '已停止支持', unavailable: '该版本不在可查范围内', use: '查看', preferred: '新接入请使用',
    active: '生效版本', field: '字段', type: '类型', req: '要求', desc: '说明',
    required: '必填', optional: '可选', suggested: '建议', required_if_no_client_user_id: '缺少 client_user_id 时必填',
    example: '请求示例', moved: '资金事件请查看标准事件。',
  },
  hk: {
    aliases: '相容寫法', version: '閱讀版本', refresh: '重新整理', loading: '正在載入目錄…', error: '更新失敗。',
    retained: '目前顯示上次完整載入的目錄。', empty: '暫無可查閱版本。',
    ended: '已停止支援', unavailable: '該版本不在可查範圍內', use: '查看', preferred: '新接入請使用',
    active: '生效版本', field: '欄位', type: '類型', req: '要求', desc: '說明',
    required: '必填', optional: '可選', suggested: '建議', required_if_no_client_user_id: '缺少 client_user_id 時必填',
    example: '請求範例', moved: '資金事件請查看標準事件。',
  },
}
const t = computed(() => text[props.lang])
const tr = (v: I18n) => v[props.lang] ?? v.en
const catalog = shallowRef<Catalog>()
const loading = ref(true)
const failed = ref(false)
const requested = ref('')
const key = computed(() => props.scope === 'standard' ? 'general.core' : props.scope)
const preset = computed(() => catalog.value?.presets.find(p => p.presetKey.toLowerCase() === key.value))
const windowed = computed(() => preset.value ? readingWindow(preset.value) : undefined)
const options = computed(() => windowed.value?.options ?? [])
const id = (n: number) => preset.value!.presetKey + '@' + n
const selected = computed(() => requested.value
  ? options.value.find(r => id(r.releaseVersion) === requested.value)
  : options.value[0])
const retired = computed(() => preset.value?.releases.some(r => id(r.releaseVersion) === requested.value && r.docsTag === 'sunset'))
const anchor = (name: string) => name.replace(/[ _]+/g, '-')
const financial = ['deposit', 'withdraw', 'deposit_initiated', 'deposit_failed', 'withdraw_rejected']

function select(value: string) {
  requested.value = value
  const url = new URL(location.href)
  if (value) url.searchParams.set('version', value)
  else url.searchParams.delete('version')
  history.replaceState(history.state, '', url)
}

async function refresh() {
  loading.value = true
  failed.value = false
  try {
    catalog.value = await loadCatalog()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
onMounted(async () => {
  requested.value = new URLSearchParams(location.search).get('version') ?? ''
  catalog.value = lastCatalog()
  await refresh()
  await nextTick()
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
</script>

<template>
  <section class="catalog" :aria-busy="loading">
    <div class="toolbar">
      <label v-if="options.length">
        {{ t.version }}
        <select :value="selected ? id(selected.releaseVersion) : ''" @change="select(($event.target as HTMLSelectElement).value)">
          <option v-if="!selected" value="" disabled>{{ requested }}</option>
          <option v-for="r in options" :key="r.releaseVersion" :value="id(r.releaseVersion)">
            {{ id(r.releaseVersion) }}{{ r.docsTag ? ' · ' + r.docsTag : '' }}
          </option>
        </select>
      </label>
      <button type="button" :disabled="loading" @click="refresh">{{ loading ? t.loading : t.refresh }}</button>
    </div>
    <p v-if="failed" role="alert">{{ t.error }} {{ catalog ? t.retained : '' }}</p>
    <div v-if="preset" class="meta">
      {{ t.active }} <code>{{ id(preset.activeReleaseVersion) }}</code>
      <span v-if="windowed?.sunset"> · {{ t.ended }} <code>{{ id(windowed.sunset.releaseVersion) }}</code> (sunset)</span>
    </div>
    <p v-if="requested && !selected && catalog" role="status" class="notice">
      {{ retired ? t.ended : t.unavailable }} <code>{{ requested }}</code>{{ retired ? ' (sunset)' : '' }}
      <button v-if="options.length" @click="select('')">{{ t.use }} {{ id(options[0].releaseVersion) }}</button>
    </p>
    <p v-else-if="!selected && !loading && !failed">{{ t.empty }}</p>
    <template v-if="selected">
      <p v-if="selected.docsTag === 'deprecated'" class="notice">
        {{ id(selected.releaseVersion) }} · deprecated
        <button v-if="windowed?.recommended" @click="select('')">{{ t.preferred }} {{ id(windowed.recommended.releaseVersion) }}</button>
      </p>
      <EventPayloadExplorer :key="id(selected.releaseVersion)" :events="selected.events" :lang="lang" />
      <section v-for="group in groupEvents(selected.events)" :key="group.category">
        <h2 :id="anchor(group.category)">{{ tr(group.label) }}</h2>
        <section v-for="event in group.events" :key="event.name">
          <h3 :id="anchor(event.name)">
            <a :href="'#' + anchor(event.name)"><code>{{ event.name }}</code></a>
          </h3>
          <p v-if="event.description">{{ tr(event.description) }}</p>
          <table>
            <thead><tr><th>{{ t.field }}</th><th>{{ t.type }}</th><th>{{ t.req }}</th><th>{{ t.desc }}</th></tr></thead>
            <tbody>
              <tr v-for="f in event.fields" :key="fieldLocation(f)">
                <td>
                  <code>{{ fieldLocation(f) }}</code>
                  <div v-if="f.aliases?.length" class="aliases">
                    {{ t.aliases }}
                    <div v-for="alias in f.aliases" :key="alias"><code>{{ alias }}</code></div>
                  </div>
                </td>
                <td>{{ f.type }}</td><td>{{ t[f.req] }}</td>
                <td>{{ tr(f.desc) }} <code v-if="f.enumValues">{{ f.enumValues.join(' · ') }}</code></td>
              </tr>
            </tbody>
          </table>
          <span :id="anchor(event.name) + '-example'"></span>
          <h4 :id="anchor(event.name) + '-encoding-example'">{{ t.example }} · {{ event.name }}</h4>
          <div class="language-json"><span class="lang">S2S v3</span><pre><code>{{ JSON.stringify(payload(event), null, 2) }}</code></pre></div>
          <div class="language-bash"><span class="lang">Postback v2</span><pre><code>{{ postback(event) }}</code></pre></div>
        </section>
      </section>
      <div v-if="scope !== 'standard' && !selected.events.some(e => e.name === 'deposit')">
        <span v-for="name in financial.filter(n => !selected?.events.some(e => e.name === n))" :key="name" :id="anchor(name)"></span>
        <a :href="'/' + lang + '/tracking/events/events-standard#financial'">{{ t.moved }}</a>
      </div>
    </template>
  </section>
</template>

<style scoped>
.toolbar, .toolbar label { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.toolbar { justify-content: space-between; background: var(--vp-c-bg-soft); padding: 14px 16px; border-radius: 10px; }
.catalog select { appearance: auto; background: var(--vp-c-bg); padding: 6px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; }
.catalog button { color: var(--vp-c-brand-1); font-weight: 600; padding: 4px 8px; }
.aliases { margin-top: 6px; color: var(--vp-c-text-2); font-size: 13px; overflow-wrap: anywhere; }
.meta { color: var(--vp-c-text-2); font-size: 13px; margin: 8px 0 18px; }
.notice, [role="alert"] { background: var(--vp-c-warning-soft); padding: 12px 16px; border-radius: 8px; }
.catalog [id] { scroll-margin-top: 90px; }
.catalog pre { padding: 18px 22px; overflow-x: auto; }
</style>
