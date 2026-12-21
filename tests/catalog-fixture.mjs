import { createHash } from 'node:crypto'

// Synthetic wire fixtures for browser regression. Production pages never import the test directory.
export function event(name, required = {}, suggested = {}, anonymous = false) {
  const fields = []
  function add(path, value, slot, req = 'required') {
    fields.push({ path, value, slot, req, type: value.constructor.name, desc: { en: path } })
  }
  add('event', name, 'envelope')
  add('timestamp', 1718280000000, 'envelope')
  add('client_user_id', 'user_001', 'identity', anonymous ? 'suggested' : 'required')
  if (anonymous) add('anonymous_id', 'anon', 'identity', 'required_if_no_client_user_id')
  if (name === 'app_install') add('click_id', 'click', 'identity', 'required_if_no_client_user_id')
  for (const [key, value] of Object.entries(required)) add(key, value, 'context')
  for (const [key, value] of Object.entries({ user_agent: 'Test', ...suggested })) add(key, value, 'context', 'suggested')
  return { name, category: 'test', categoryLabel: { en: 'Test' }, fields }
}

const ip = { ip_address: '203.0.113.1' }
const money = { amount: 100, currency: 'INR', transaction_id: 'order' }
const fees = { amount: 100, currency: 'USD', fee_currency: 'USD', fee_amount: 1, product_type: 'futures' }
const kyc = { ...ip, kyc_level: 'basic', jurisdiction: 'IN', verification_method: 'video' }
const examples = {
  'general.core': [
    event('register', ip),
    event('app_install', {}, { ...ip, platform: 'ios' }, true),
    event('app_open', { ...ip, platform: 'ios' }, { app_version: '1', is_first_open: false, session_id: 'id' }, true),
    event('email_verified', { ...ip, email_hash: 'hash' }),
    event('phone_verified', { ...ip, phone_hash: 'hash' }),
    ...['deposit', 'deposit_initiated', 'deposit_failed', 'withdraw', 'withdraw_rejected'].map(name =>
      event(name, { ...ip, ...money, ...(name === 'deposit_failed' ? { failure_reason: 'other' } : {}),
        ...(name === 'withdraw_rejected' ? { rejection_reason: 'other' } : {}) },
      name.startsWith('deposit') ? { payment_method: 'card' } : {})),
  ],
  igaming: [
    event('session_ended', { ...ip, session_id: 'id', duration_minutes: 5 }),
    event('bet', { ...money, bet_result: 'win', bet_result_amount: 90, game_provider: 'test', game_type: 'slot' },
      { ...ip, is_crypto: false, is_free: false }),
    event('bonus_claimed', { ...ip, currency: 'USD', bonus_id: 'id', bonus_value_granted: 10 }, { bonus_type: 'deposit_match' }),
    event('lottery_ticket_settled', { ...money, transaction_id: 'lottery_purchase_001', result_amount: -100, lottery_name: '1 Minute Lottery' }, ip),
  ],
  Crypto: [
    event('kyc_completed', kyc),
    event('kyc_rejected', { ...ip, kyc_level: 'basic', jurisdiction: 'IN', rejection_reason: 'other' }),
    event('trade', { ...ip, ...fees, fee_currency: 'USDT', transaction_id: 'id' }),
    event('trade_daily_summary', { ...ip, ...fees, date: '2024-06-12' }, { trade_count: 2 }),
    event('reward_claimed', { ...ip, reward_id: 'id', reward_type: 'other', amount: 1, currency: 'USD' }, { reward_trigger: 'other' }),
  ],
}
export const fixture = () => ({
  revision: 1,
  presets: Object.entries(examples).map(([presetKey, events]) => ({
    presetKey, activeReleaseVersion: 1, releases: [{ releaseVersion: 1, docsTag: 'recommend', receivingEnabled: true, events }],
  })),
})

export async function mockDocs(page, data = fixture()) {
  const state = { data, fail: false, corrupt: false }
  const body = () => JSON.stringify(state.data)
  await page.route('https://storage.googleapis.com/storage/v1/b/adwave-prod/o/event-catalog%2Findex.json?alt=media', route => {
    const revision = state.data.revision
    const digest = createHash('sha256').update(body()).digest('hex')
    return route.fulfill({ json: { revision, filename: revision + '-' + digest + '.json' } })
  })
  await page.route('https://assets.revosurge.com/event-catalog/*.json', route =>
    route.fulfill({ status: state.fail ? 503 : 200, body: state.corrupt ? '{}' : body(), contentType: 'application/json' }))
  page.setDefaultTimeout(6000)
  return state
}
