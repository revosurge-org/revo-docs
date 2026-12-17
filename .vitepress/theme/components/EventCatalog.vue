<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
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
    tags: { recommend: 'Recommended', deprecated: 'Deprecated' },
    field: 'Field', type: 'Type', req: 'Requirement', desc: 'Description',
    required: 'Required', optional: 'Optional', suggested: 'Suggested', required_if_no_client_user_id: 'Required without client_user_id',
    example: 'Request examples', moved: 'For financial events see Standard events.',
  },
  cn: {
    aliases: '兼容写法', version: '阅读版本', refresh: '刷新', loading: '正在加载目录…', error: '刷新失败。',
    retained: '当前显示上次完整加载的目录。', empty: '暂无可查阅版本。',
    ended: '已停止支持', unavailable: '该版本不在可查范围内', use: '查看', preferred: '新接入请使用',
    tags: { recommend: '推荐', deprecated: '已弃用' },
    field: '字段', type: '类型', req: '要求', desc: '说明',
    required: '必填', optional: '可选', suggested: '建议', required_if_no_client_user_id: '缺少 client_user_id 时必填',
    example: '请求示例', moved: '资金事件请查看标准事件。',
  },
  hk: {
    aliases: '相容寫法', version: '閱讀版本', refresh: '重新整理', loading: '正在載入目錄…', error: '更新失敗。',
    retained: '目前顯示上次完整載入的目錄。', empty: '暫無可查閱版本。',
    ended: '已停止支援', unavailable: '該版本不在可查範圍內', use: '查看', preferred: '新接入請使用',
    tags: { recommend: '推薦', deprecated: '已棄用' },
    field: '欄位', type: '類型', req: '要求', desc: '說明',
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
const versionPicker = ref<HTMLDetailsElement>()
const key = computed(() => props.scope === 'standard' ? 'general.core' : props.scope)
const preset = computed(() => catalog.value?.presets.find(p => p.presetKey.toLowerCase() === key.value))
const windowed = computed(() => preset.value ? readingWindow(preset.value) : undefined)
const options = computed(() => windowed.value?.options ?? [])
const id = (n: number) => preset.value!.presetKey + '@' + n
const requestedVersion = computed(() => requested.value.match(/@(\d+)$/)?.[1])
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

function chooseVersion(version: number) {
  select(id(version))
  closeVersionPicker()
  versionPicker.value?.querySelector('summary')?.focus()
}

function closeVersionPicker() {
  if (versionPicker.value) versionPicker.value.open = false
}

function dismissVersionPicker(event: Event) {
  if (versionPicker.value?.open && event.target instanceof Node && !versionPicker.value.contains(event.target)) {
    closeVersionPicker()
  }
}

function onEscape(event: KeyboardEvent) {
  if (!versionPicker.value?.open) return
  event.stopPropagation()
  closeVersionPicker()
  versionPicker.value.querySelector('summary')?.focus()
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
  document.addEventListener('pointerdown', dismissVersionPicker)
  document.addEventListener('focusin', dismissVersionPicker)
  requested.value = new URLSearchParams(location.search).get('version') ?? ''
  catalog.value = lastCatalog()
  await refresh()
  await nextTick()
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', dismissVersionPicker)
  document.removeEventListener('focusin', dismissVersionPicker)
})
</script>

<template>
  <div class="catalog-header">
    <slot name="title" />
    <div class="toolbar">
      <details v-if="options.length" ref="versionPicker" class="version-picker" @keydown.esc="onEscape">
        <summary class="version-trigger">
          <span class="version-label">{{ t.version }}</span>
          <span v-if="selected" class="version-number">v{{ selected.releaseVersion }}</span>
          <span v-else-if="requestedVersion" class="version-number">v{{ requestedVersion }}</span>
          <span v-if="selected?.docsTag && selected.docsTag !== 'sunset'" class="version-tag" :class="selected.docsTag">
            {{ t.tags[selected.docsTag] }}
          </span>
        </summary>
        <div class="version-options">
          <button v-for="r in options" :key="r.releaseVersion" type="button" class="version-option"
            :aria-current="r === selected ? 'true' : undefined" @click="chooseVersion(r.releaseVersion)">
            <span class="version-number">v{{ r.releaseVersion }}</span>
            <span v-if="r.docsTag && r.docsTag !== 'sunset'" class="version-tag" :class="r.docsTag">{{ t.tags[r.docsTag] }}</span>
          </button>
        </div>
      </details>
      <button type="button" class="refresh" :disabled="loading" @click="refresh">{{ loading ? t.loading : t.refresh }}</button>
    </div>
  </div>
  <p v-if="failed" role="alert" class="notice">{{ t.error }} {{ catalog ? t.retained : '' }}</p>
  <p v-if="windowed?.sunset" class="meta">
    {{ t.ended }} <code>v{{ windowed.sunset.releaseVersion }}</code>
  </p>
  <p v-if="requested && !selected && catalog" role="status" class="notice">
    {{ retired ? t.ended : t.unavailable }} <code v-if="requestedVersion">v{{ requestedVersion }}</code>
    <button v-if="options.length" type="button" @click="select('')">{{ t.use }} v{{ options[0].releaseVersion }}</button>
  </p>
  <p v-if="selected?.docsTag === 'deprecated'" class="notice">
    <code>v{{ selected.releaseVersion }}</code> <span class="version-tag deprecated">{{ t.tags.deprecated }}</span>
    <button v-if="windowed?.recommended" type="button" @click="select('')">{{ t.preferred }} v{{ windowed.recommended.releaseVersion }}</button>
  </p>
  <slot />
  <section class="catalog" :aria-busy="loading">
    <p v-if="!requested && !selected && !loading && !failed">{{ t.empty }}</p>
    <template v-if="selected">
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
.catalog-header, .toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.catalog-header { justify-content: space-between; gap: 8px 16px; }
.toolbar { gap: 4px 8px; }
.version-picker { position: relative; }
.version-trigger, .version-option {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.version-picker .version-trigger {
  margin: 0;
  list-style: none;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.version-trigger::-webkit-details-marker { display: none; }
.version-trigger::after {
  content: '';
  width: 6px;
  height: 6px;
  margin: -3px 2px 0 1px;
  border: solid var(--vp-c-text-2);
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}
.version-trigger:hover, .version-picker[open] .version-trigger { border-color: var(--vp-c-brand-1); }
.version-label { color: var(--vp-c-text-2); }
.version-number { font-family: var(--vp-font-family-mono); font-weight: 600; }
.version-options {
  position: absolute;
  z-index: 2;
  inset-inline: 0;
  top: calc(100% + 4px);
  max-height: min(17rem, 45vh);
  overflow-y: auto;
  padding: 4px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-2);
}
.version-option { width: 100%; justify-content: space-between; }
.version-option:hover { background: var(--vp-c-bg-soft); }
.version-option[aria-current="true"] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.version-tag {
  display: inline-block;
  border-radius: 999px;
  padding: 0 7px;
  font-size: 11px;
  font-weight: 600;
  line-height: 20px;
}
.version-tag.recommend { background: var(--vp-c-success-soft); color: var(--vp-c-success-1); }
.version-tag.deprecated { background: var(--vp-c-warning-soft); color: var(--vp-c-warning-1); }
.refresh, .notice button { color: var(--vp-c-brand-1); font-weight: 600; padding: 4px 8px; }
.refresh { min-height: 36px; font-size: 13px; border-radius: 8px; }
.refresh:hover:not(:disabled) { background: var(--vp-c-brand-soft); }
.refresh:disabled { color: var(--vp-c-text-2); cursor: wait; }
.version-trigger:focus-visible, .version-option:focus-visible, .refresh:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}
.aliases { margin-top: 6px; color: var(--vp-c-text-2); font-size: 13px; overflow-wrap: anywhere; }
.meta { color: var(--vp-c-text-2); font-size: 13px; }
.notice { background: var(--vp-c-warning-soft); padding: 12px 16px; border-radius: 8px; }
.catalog [id] { scroll-margin-top: 90px; }
.catalog pre { padding: 18px 22px; overflow-x: auto; }
</style>
