import { readFileSync } from 'node:fs'
import { mockDocs, event, fixture } from './catalog-fixture.mjs'
import assert from 'node:assert/strict'
import { before, after, test } from 'node:test'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { setTimeout as delay } from 'node:timers/promises'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const origin = 'http://127.0.0.1:4176'
let server
let browser

before(async () => {
  server = spawn(process.execPath, ['node_modules/vitepress/bin/vitepress.js', 'dev', '--host', '127.0.0.1', '--port', '4176', '--strictPort'], { stdio: 'pipe' })
  let output = ''
  server.stdout.on('data', chunk => { output += chunk })
  server.stderr.on('data', chunk => { output += chunk })
  let ready = false
  for (let attempt = 0; attempt < 150; attempt++) {
    if (server.exitCode !== null) throw new Error(output)
    try { ready = (await fetch(origin)).ok } catch { /* Server is starting. */ }
    if (ready) break
    await delay(200)
  }
  assert.ok(ready, `VitePress did not start: ${output}`)
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {})
  })
})

after(async () => {
  await browser?.close()
  server?.kill()
})

const names = ['kyc_completed', 'kyc_rejected', 'trade', 'trade_daily_summary', 'reward_claimed']
const standardFinancialFields = {
  deposit: [],
  deposit_initiated: [],
  deposit_failed: ['failure_reason'],
  withdraw: [],
  withdraw_rejected: ['rejection_reason'],
}

const updatedEventFields = {
  standard: {
    app_install: { required: [], suggested: ['ip_address', 'platform'], identity: ['anonymous_id', 'click_id'] },
    app_open: { required: ['ip_address', 'platform'], suggested: ['app_version', 'is_first_open', 'session_id'], identity: ['anonymous_id'] },
    email_verified: { required: ['ip_address', 'email_hash'] },
    phone_verified: { required: ['ip_address', 'phone_hash'] },
  },
  igaming: {
    session_ended: { required: ['ip_address', 'duration_minutes', 'session_id'] },
  },
  crypto: {
    trade: { required: ['ip_address', 'amount', 'currency', 'fee_amount', 'fee_currency', 'product_type', 'transaction_id'] },
    trade_daily_summary: { required: ['ip_address', 'amount', 'currency', 'date', 'fee_amount', 'fee_currency', 'product_type'], suggested: ['trade_count'] },
    kyc_completed: { required: ['ip_address', 'kyc_level', 'jurisdiction', 'verification_method'] },
    kyc_rejected: { required: ['ip_address', 'kyc_level', 'jurisdiction', 'rejection_reason'] },
    reward_claimed: { required: ['ip_address', 'amount', 'currency', 'reward_id', 'reward_type'], suggested: ['reward_trigger'] },
  },
}
for (const locale of ['en', 'cn', 'hk']) {
  test(`${locale}: Crypto chips generate scoped, typed payloads`, async () => {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
    const page = await context.newPage()
    await mockDocs(page)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const payload = async () => JSON.parse(await page.locator('.epx__code code').innerText())
    try {
      await page.goto(`${origin}/${locale}/tracking/s2s/v3/events-crypto?from=legacy#deposit`)
      await page.waitForURL(`${origin}/${locale}/tracking/events/events-crypto?from=legacy#deposit`)
      await page.locator('.epx__pill').first().waitFor()
      assert.equal(await page.locator('#deposit').count(), 1)
      assert.deepEqual(await page.locator('.epx__pill').allTextContents(), names)
      for (const name of names) {
        await page.locator('.epx__pill').getByText(name, { exact: true }).click()
        const value = await payload()
        assert.equal(value.event, name)
        assert.equal(value.identity.client_user_id, 'user_001')
        assert.equal(typeof value.timestamp, 'number')
        assert.equal(value.context.ip_address, '203.0.113.1')
      }
      await page.locator('.epx__pill').getByText('trade', { exact: true }).click()
      await page.locator('.epx__toggle input').check()
      const trade = await payload()
      assert.deepEqual(Object.keys(trade.context).sort(), ['amount', 'currency', 'fee_amount', 'fee_currency', 'ip_address', 'product_type', 'transaction_id'])
      assert.equal(trade.context.product_type, 'futures')
      assert.equal(typeof trade.context.amount, 'number')
      assert.equal(trade.context.fee_currency, 'USDT')
      await page.locator('.epx__actions button').first().click()
      assert.deepEqual(JSON.parse(await page.evaluate(() => navigator.clipboard.readText())), trade)

      await page.goto(`${origin}/${locale}/tracking/s2s/v3/events-igaming`)
      await page.locator('.epx__pill').getByText('bet', { exact: true }).click()
      const bet = await payload()
      assert.equal(bet.event, 'bet')
      assert.equal(typeof bet.context.amount, 'number')
      assert.equal(typeof bet.context.user_agent, 'string')
      assert.equal(typeof bet.context.is_free, 'boolean')
      assert.equal(typeof bet.context.is_crypto, 'boolean')
      const requiredBetFields = ['amount', 'bet_result', 'bet_result_amount', 'currency', 'game_provider', 'game_type', 'transaction_id']
      assert.deepEqual(Object.keys(bet.context).sort(), [...requiredBetFields, 'ip_address', 'is_crypto', 'is_free', 'user_agent'].sort())
      const gamingEvents = await page.locator('.epx__pill').allTextContents()
      const retiredGamingEvents = [
        'bonus_offered', 'bonus_completed', 'bonus_cashed_out',
        'account_blocked', 'account_unblocked', 'vip_tier_changed',
        'kyc_completed', 'kyc_rejected', ...Object.keys(standardFinancialFields),
      ]
      for (const retired of retiredGamingEvents) {
        assert.ok(!gamingEvents.includes(retired), `${retired} should be absent from the iGaming explorer`)
      }
      await page.locator('.epx__toggle input').check()
      assert.deepEqual(Object.keys((await payload()).context).sort(), requiredBetFields.sort())
      await page.locator('.epx__pill').getByText('bonus_claimed', { exact: true }).click()
      assert.deepEqual(Object.keys((await payload()).context).sort(), [
        'bonus_id', 'bonus_value_granted', 'currency', 'ip_address'
      ])
      await page.locator('.epx__toggle input').uncheck()
      assert.equal((await payload()).context.bonus_type, 'deposit_match')
      assert.deepEqual(errors, [])
    } finally { await context.close() }
  })

  test(`${locale}: Standard financial events use the unified fields`, async () => {
    const page = await browser.newPage()
    await mockDocs(page)
    try {
      await page.goto(`${origin}/${locale}/tracking/events/events-standard`)
      const pills = page.locator('.epx__pill')
      await pills.getByText('register', { exact: true }).waitFor()
      const events = await pills.allTextContents()
      const requiredOnly = page.locator('.epx__toggle input')
      const payload = async () => JSON.parse(await page.locator('.epx__code code').innerText())
      for (const [name, extra] of Object.entries(standardFinancialFields)) {
        assert.ok(events.includes(name), `${name} should be in the Standard explorer`)
        await pills.getByText(name, { exact: true }).click()
        const requiredFields = ['amount', 'currency', 'ip_address', 'transaction_id', ...extra]
        const suggestedFields = name.startsWith('deposit') ? ['user_agent', 'payment_method'] : ['user_agent']
        const full = await payload()
        assert.deepEqual(Object.keys(full.context).sort(), [...requiredFields, ...suggestedFields].sort())
        assert.equal(typeof full.context.amount, 'number')
        await requiredOnly.check()
        const required = await payload()
        assert.equal(required.event, name)
        assert.deepEqual(Object.keys(required.identity), ['client_user_id'])
        assert.deepEqual(Object.keys(required.context).sort(), requiredFields.sort())
        await requiredOnly.uncheck()
      }
    } finally {
      await page.close()
    }
  })

  test(`${locale}: revised catalog events generate matching full and required payloads`, async () => {
    const page = await browser.newPage()
    await mockDocs(page)
    try {
      for (const [scope, events] of Object.entries(updatedEventFields)) {
        await page.goto(`${origin}/${locale}/tracking/events/events-${scope}`)
        const pills = page.locator('.epx__pill')
        const requiredOnly = page.locator('.epx__toggle input')
        const payload = async () => JSON.parse(await page.locator('.epx__code code').innerText())
        for (const [name, { required, suggested = [], identity = ['client_user_id'] }] of Object.entries(events)) {
          await pills.getByText(name, { exact: true }).click()
          const full = await payload()
          assert.deepEqual(Object.keys(full.context).sort(), [...required, ...suggested, 'user_agent'].sort(), name)
          await requiredOnly.check()
          const minimal = await payload()
          assert.equal(minimal.event, name)
          assert.deepEqual(Object.keys(minimal.context).sort(), [...required].sort(), name)
          assert.deepEqual(Object.keys(minimal.identity).sort(), identity, name)
          if (name === 'trade_daily_summary') {
            assert.equal(minimal.context.currency, 'USD')
            assert.equal(minimal.context.fee_currency, 'USD')
            const tradingDayEnd = Date.parse(`${minimal.context.date}T00:00:00Z`) + 86_400_000
            assert.ok(minimal.timestamp >= tradingDayEnd, 'The summary should follow the end of the UTC trading day')
          }
          await requiredOnly.uncheck()
        }
      }
    } finally {
      await page.close()
    }
  })

  test(`${locale}: Standard explorer excludes retired events`, async () => {
    const page = await browser.newPage()
    await mockDocs(page)
    try {
      await page.goto(`${origin}/${locale}/tracking/events/events-standard`)
      const pills = page.locator('.epx__pill')
      await pills.getByText('app_open', { exact: true }).waitFor()
      const eventNames = await pills.allTextContents()
      assert.ok(eventNames.includes('app_install'))
      for (const name of ['app_uninstall', 'push_permission_updated', 'marketing_consent_updated']) {
        assert.ok(!eventNames.includes(name))
        assert.equal(await page.getByRole('heading', { name, exact: true }).count(), 0)
      }
    } finally {
      await page.close()
    }
  })

  test(`${locale}: iGaming explorer generates typed lottery settlement payloads`, async () => {
    const page = await browser.newPage()
    await mockDocs(page)
    try {
      if (locale === 'en') {
        await page.goto(`${origin}/${locale}/tracking/events/events-igaming`)
      } else {
        await page.goto(`${origin}/${locale}/tracking/s2s/overview`)
        const eventLink = page.getByRole('link', { name: 'lottery_ticket_settled', exact: true })
        const eventUrl = new URL(await eventLink.getAttribute('href'), page.url())
        await eventLink.click()
        await page.waitForURL(eventUrl.toString())
        await page.locator(eventUrl.hash).waitFor({ state: 'attached', timeout: 5000 })
      }
      const pills = page.locator('.epx__pill')
      await pills.getByText('bet', { exact: true }).waitFor()
      const lottery = pills.getByText('lottery_ticket_settled', { exact: true })
      assert.equal(await lottery.count(), 1)
      await lottery.click()

      const payload = async () => JSON.parse(await page.locator('.epx__code code').innerText())
      const full = await payload()
      assert.equal(full.event, 'lottery_ticket_settled')
      assert.equal(typeof full.timestamp, 'number')
      assert.equal(typeof full.identity.client_user_id, 'string')
      assert.equal(typeof full.context.ip_address, 'string')
      assert.equal(typeof full.context.user_agent, 'string')

      const exampleCode = page.locator('#lottery-ticket-settled-encoding-example ~ .language-json pre code').first()
      const example = JSON.parse(await exampleCode.textContent())
      assert.equal(example.event, full.event)
      assert.deepEqual(Object.keys(example.identity).sort(), Object.keys(full.identity).sort())
      assert.deepEqual(Object.keys(example.context).sort(), Object.keys(full.context).sort())
      assert.equal(example.context.result_amount, -example.context.amount)

      await page.locator('.epx__toggle input').check()
      const required = await payload()
      assert.deepEqual(Object.keys(required.identity), ['client_user_id'])
      assert.deepEqual(required.context, {
        transaction_id: 'lottery_purchase_001',
        amount: 100,
        currency: 'INR',
        result_amount: -100,
        lottery_name: '1 Minute Lottery',
      })
      assert.equal(await page.locator('#lottery-ticket-settled').count(), 1)
      assert.equal(await page.locator('#lottery-ticket-settled-encoding-example').count(), 1)
    } finally {
      await page.close()
    }
  })
}

test('reading window, sunset links, live refresh, rollback and stale or corrupt responses', async () => {
  const data = fixture()
  const preset = data.presets[1]
  preset.activeReleaseVersion = 7
  preset.releases = ['sunset', 'deprecated', 'sunset', 'deprecated', 'deprecated', 'recommend', null].map((docsTag, i) =>
    ({ releaseVersion: i + 1, docsTag, receivingEnabled: i >= 3, events: [event('order', { ['field_' + (i + 1)]: i + 1 })] }))
  const page = await browser.newPage()
  const state = await mockDocs(page, data)
  try {
    const url = origin + '/en/tracking/events/events-igaming'
    await page.goto(url + '?version=igaming@3')
    await page.locator('.notice').waitFor()
    assert.match(await page.locator('.notice').innerText(), /Support ended.*v3.*v6/)
    assert.equal(await page.locator('.epx').count(), 0)
    await page.locator('.notice button').click()
    const picker = page.locator('.catalog-header .version-picker')
    const trigger = picker.locator('summary')
    const version = trigger.locator('.version-number')
    const options = picker.locator('.version-option')
    assert.equal(await page.locator('.catalog-header h1').getAttribute('id'), 'igaming-events')
    await trigger.press('Enter')
    assert.deepEqual(await options.locator('.version-number').allTextContents(), ['v6', 'v5', 'v4'])
    assert.deepEqual(await options.locator('.version-tag').allTextContents(), ['Recommended', 'Deprecated', 'Deprecated'])
    assert.equal(await picker.locator('.version-option[aria-current="true"] .version-number').innerText(), 'v6')
    await trigger.press('Escape')
    assert.ok(await options.first().isHidden())
    await trigger.press('Enter')
    await options.getByText('v4', { exact: true }).click()
    assert.equal(new URL(page.url()).searchParams.get('version'), 'igaming@4')
    assert.equal(await trigger.locator('.version-tag').innerText(), 'Deprecated')
    assert.match(await page.locator('.notice').innerText(), /Deprecated.*v6/)
    for (const selector of ['.epx__code', '.catalog section table:last-of-type', '.language-json', '.language-bash']) {
      assert.match(await page.locator(selector).last().textContent(), /field_4/)
    }
    const reload = async () => {
      await page.locator('.catalog-header .refresh').click()
      await page.locator('.catalog[aria-busy=false]').waitFor({ state: 'attached' })
    }
    data.revision++
    preset.releases[3].docsTag = 'sunset'
    state.fail = true
    await reload()
    assert.match(await page.getByRole('alert').innerText(), /last complete/)
    state.fail = false
    state.corrupt = true
    await reload()
    assert.match(await page.locator('.epx__code').innerText(), /field_4/)
    state.corrupt = false
    await reload()
    await page.locator('.notice button').click()
    assert.equal(await version.innerText(), 'v6')
    data.revision++
    preset.activeReleaseVersion = 5
    preset.releases[5].docsTag = 'deprecated'
    preset.releases[4].docsTag = 'recommend'
    await reload()
    assert.equal(await version.innerText(), 'v5')
    state.data = fixture()
    await reload()
    assert.equal(await version.innerText(), 'v5')
  } finally { await page.close() }
})

test('only shows receiving releases in the reading window', async () => {
  const data = fixture()
  const preset = data.presets[1]
  preset.activeReleaseVersion = 7
  preset.releases = [
    { releaseVersion: 7, docsTag: 'recommend', receivingEnabled: true, events: [event('order', { field_7: 7 })] },
    { releaseVersion: 6, docsTag: 'deprecated', receivingEnabled: false, events: [event('order', { field_6: 6 })] },
    { releaseVersion: 5, docsTag: null, receivingEnabled: true, events: [event('order', { field_5: 5 })] },
    { releaseVersion: 4, docsTag: null, receivingEnabled: false, events: [event('order', { field_4: 4 })] },
  ]
  const page = await browser.newPage()
  await mockDocs(page, data)
  try {
    await page.goto(origin + '/en/tracking/events/events-igaming')
    const picker = page.locator('.catalog-header .version-picker')
    await picker.locator('summary').press('Enter')
    assert.deepEqual(await picker.locator('.version-option .version-number').allTextContents(), ['v7', 'v5'])
  } finally {
    await page.close()
  }
})

for (const [locale, label] of Object.entries({ en: 'Also accepted', cn: '兼容写法', hk: '相容寫法' })) {
  test(locale + ' shows alternate paths only in the reference table', async () => {
    const page = await browser.newPage()
    try {
      const file = process.env.ALIAS_CATALOG_FILE
      const data = file ? JSON.parse(readFileSync(file, 'utf8')) : fixture()
      const preset = data.presets.find(p => p.presetKey === (file ? 'igaming' : 'general.core'))
      const example = preset.releases.find(r => r.docsTag === 'recommend').events.find(e => e.name === 'deposit_failed')
      const amount = example.fields.find(f => f.path === 'amount')
      if (!file) amount.aliases = ['context.attempted_amount', 'context.old.value']
      assert.deepEqual(amount.aliases, ['context.attempted_amount', 'context.old.value'])
      await mockDocs(page, data)
      await page.goto(origin + '/' + locale + '/tracking/events/events-' + (file ? 'igaming' : 'standard'))
      await page.locator('.epx__pill').getByText('deposit_failed', { exact: true }).click()
      const aliases = await page.locator('.catalog .aliases').innerText()
      assert.ok(aliases.includes(label))
      for (const path of amount.aliases) assert.ok(aliases.includes(path))
      const section = page.locator('section').filter({ has: page.locator('h3 code', { hasText: 'deposit_failed' }) }).last()
      const query = await section.locator('.language-bash code').innerText()
      assert.equal(query.match(/context\.amount=/g)?.length, 1)
      assert.doesNotMatch(query, /attempted_amount|old\.value/)
      const json = JSON.parse(await section.locator('.language-json code').innerText())
      assert.deepEqual(json, JSON.parse(await page.locator('.epx__code code').innerText()))
      assert.equal(json.context.amount, amount.value)
      assert.ok(!('old' in json.context || 'attempted_amount' in json.context))
    } finally { await page.close() }
  })
}
