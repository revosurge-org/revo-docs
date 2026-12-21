export type Lang = 'en' | 'cn' | 'hk'
export type Req = 'required' | 'suggested' | 'optional' | 'required_if_no_client_user_id'
export type Slot = 'envelope' | 'identity' | 'context'
export type FieldType = 'String' | 'Number' | 'Boolean'
export type Scope = 'standard' | 'igaming' | 'crypto'

export interface I18n {
  en: string
  cn?: string
  hk?: string
}

export interface FieldDef {
  path: string
  /** Full alternative input paths. Only slot + path drives request generation. */
  aliases?: string[]
  slot: Slot
  type: FieldType
  req: Req
  value: string | number | boolean
  desc: I18n
  enumValues?: (string | number | boolean)[]
  pii?: boolean
  monetary?: boolean
}

export interface EventDef {
  name: string
  category: string
  categoryLabel: I18n
  description?: I18n
  fields: FieldDef[]
}

export interface Release {
  releaseVersion: number
  docsTag: 'recommend' | 'deprecated' | 'sunset' | null
  receivingEnabled?: boolean | null
  events: EventDef[]
}
export interface Preset {
  presetKey: string
  activeReleaseVersion: number
  releases: Release[]
}
export interface Catalog { revision: number; presets: Preset[] }

const positive = (n: number) => Number.isSafeInteger(n) && n > 0
const safeKey = (s: string) => typeof s === 'string' && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)
  && !['__proto__', 'constructor', 'prototype'].includes(s)
const unique = (items: unknown[]) => new Set(items).size === items.length
function validField(f: FieldDef) {
  return f.path.split('.').every(safeKey) && ['identity', 'context', 'envelope'].includes(f.slot)
    && ['String', 'Number', 'Boolean'].includes(f.type) && typeof f.value === f.type.toLowerCase()
    && ['required', 'suggested', 'optional', 'required_if_no_client_user_id'].includes(f.req)
    && (f.aliases === undefined || (f.slot === 'context' && Array.isArray(f.aliases)
      && f.aliases.every(a => typeof a === 'string' && a.startsWith('context.') && a.split('.').every(safeKey))))
    && typeof f.desc.en === 'string' && (!f.enumValues || (Array.isArray(f.enumValues) && f.enumValues.includes(f.value)))
}
function validPaths(fields: FieldDef[]) {
  if (!fields.some(f => f.aliases?.length)) return unique(fields.map(fieldLocation))
  const paths = fields.flatMap(f => [fieldLocation(f), ...(f.aliases ?? [])])
  const names = new Set(paths)
  return unique(paths) && paths.every(path => {
    const parts = path.split('.')
    while (parts.length > 1) {
      parts.pop()
      if (names.has(parts.join('.'))) return false
    }
    return true
  })
}
function validEvent(e: EventDef) {
  return safeKey(e.name) && typeof e.categoryLabel.en === 'string'
    && Array.isArray(e.fields) && e.fields.every(validField) && validPaths(e.fields)
    && e.fields.some(f => fieldLocation(f) === 'event' && f.value === e.name)
    && e.fields.some(f => fieldLocation(f) === 'timestamp' && f.type === 'Number')
}
function validPreset(p: Preset) {
  return ['general.core', 'igaming', 'crypto'].includes(p.presetKey.toLowerCase())
    && Array.isArray(p.releases) && unique(p.releases.map(r => r.releaseVersion))
    && p.releases.some(r => r.releaseVersion === p.activeReleaseVersion)
    && p.releases.filter(r => r.docsTag === 'recommend').length <= 1
    && p.releases.every(r => positive(r.releaseVersion) && [null, 'recommend', 'deprecated', 'sunset'].includes(r.docsTag)
      && (r.receivingEnabled === undefined || r.receivingEnabled === null || typeof r.receivingEnabled === 'boolean')
      && Array.isArray(r.events) && unique(r.events.map(e => e.name)) && r.events.every(validEvent))
}

// Old unlabelled installations open the active release. Only receiving releases are selectable. A sunset is a boundary, never an onboarding option.
export function readingWindow(preset: Preset) {
  const releases = [...preset.releases].sort((a, b) => b.releaseVersion - a.releaseVersion)
  const recommended = releases.find(r => r.docsTag === 'recommend')
  const top = recommended ?? releases.find(r => r.releaseVersion === preset.activeReleaseVersion && r.docsTag !== 'sunset')
  const sunset = releases.find(r => r.docsTag === 'sunset' && (!top || r.releaseVersion < top.releaseVersion))
  const options = releases.filter(r => top && r.releaseVersion <= top.releaseVersion
    && r.releaseVersion > (sunset?.releaseVersion ?? 0)
    && r.receivingEnabled === true)
  return { recommended, sunset, options }
}

const cache = new Map<string, Catalog>()
export const catalogPrefix = () => new URLSearchParams(location.search).get('catalog') === 'test' ? 'event-catalog/test' : 'event-catalog'
export const lastCatalog = () => cache.get(catalogPrefix())

// R2 can retain a copy of a mutable CDN URL. Revalidate just the pointer at GCS, then fetch one immutable CDN object.
export async function loadCatalog(): Promise<Catalog> {
  const prefix = catalogPrefix()
  const pointer = 'https://storage.googleapis.com/storage/v1/b/adwave-prod/o/' + encodeURIComponent(prefix + '/index.json') + '?alt=media'
  const index = await fetch(pointer, { cache: 'no-store', signal: AbortSignal.timeout(10000) })
  if (!index.ok) throw new Error('Index unavailable')
  const { revision, filename } = await index.json()
  if (!positive(revision) || typeof filename !== 'string' || !new RegExp('^' + revision + '-[0-9a-f]{64}\\.json$').test(filename)) {
    throw new Error('Invalid index')
  }
  const previous = cache.get(prefix)
  if (previous && previous.revision >= revision) return previous
  const response = await fetch('https://assets.revosurge.com/' + prefix + '/' + filename, { signal: AbortSignal.timeout(15000) })
  if (!response.ok) throw new Error('Catalog unavailable')
  const body = await response.arrayBuffer()
  const sha = await crypto.subtle.digest('SHA-256', body)
  const hash = Array.from(new Uint8Array(sha), b => b.toString(16).padStart(2, '0')).join('')
  if (filename !== revision + '-' + hash + '.json') throw new Error('Mismatched catalog')
  const catalog: Catalog = JSON.parse(new TextDecoder().decode(body))
  if (catalog.revision !== revision || !Array.isArray(catalog.presets) || !catalog.presets.length
    || !unique(catalog.presets.map(p => p.presetKey.toLowerCase())) || !catalog.presets.every(validPreset)) {
    throw new Error('Invalid catalog')
  }
  const latest = cache.get(prefix)
  if (latest && latest.revision >= revision) return latest
  cache.set(prefix, catalog)
  return catalog
}

export function groupEvents(events: EventDef[]) {
  const groups = new Map<string, { category: string; label: I18n; events: EventDef[] }>()
  for (const event of events) {
    const { category, categoryLabel } = event
    if (!groups.has(category)) groups.set(category, { category, label: categoryLabel, events: [] })
    groups.get(category)!.events.push(event)
  }
  return [...groups.values()]
}

export const fieldLocation = (f: FieldDef) => f.slot === 'envelope' ? f.path : f.slot + '.' + f.path
export const isRequired = (e: EventDef, f: FieldDef) => f.req === 'required' ||
  (f.req === 'required_if_no_client_user_id' && !e.fields.some(x => fieldLocation(x) === 'identity.client_user_id' && x.req === 'required'))

export function payload(e: EventDef, requiredOnly = false) {
  const data: Record<string, any> = { identity: {}, context: {} }
  for (const f of e.fields) {
    if (requiredOnly && !isRequired(e, f)) continue
    const parts = fieldLocation(f).split('.')
    const key = parts.pop()!
    let parent = data
    for (const part of parts) {
      if (!Object.hasOwn(parent, part)) parent[part] = {}
      parent = parent[part]
    }
    parent[key] = f.value
  }
  return data
}

export const shellQuote = (s: string) => "'" + s.replaceAll("'", "'\\''") + "'"
export function postback(e: EventDef) {
  const parts = [
    'curl --get "$MMP_ORIGIN/v2/pb/$CONNECTION_ID/events"',
    '  --data-urlencode "k=$POSTBACK_KEY"',
    "  --data-urlencode 'dryrun=1'",
    ...(e.fields.some(f => fieldLocation(f) === 'event_id') ? [] : ["  --data-urlencode 'event_id=example-" + e.name + "-001'"]),
    ...e.fields.map(f => '  --data-urlencode ' + shellQuote(fieldLocation(f) + '=' + f.value)),
  ]
  return parts.join(' \\\n')
}
