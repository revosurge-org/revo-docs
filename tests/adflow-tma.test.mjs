import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test, before, after } from 'node:test'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const origin = 'https://mini-app.test'
let browser

before(async () => {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {})
  })
})
after(async () => { await browser?.close() })

// Test the actual snippets. No ad code or Telegram user data leaves the browser.
for (const locale of ['en', 'cn', 'hk']) {
  const guide = readFileSync(new URL('../' + locale + '/adflow/adflow-tma-sdk.md', import.meta.url), 'utf8')
  for (const section of ['example', 'auto', 'web']) {
    test(locale + '/TMA ' + section + ' gates the SDK and clears launch parameters before loading it', async () => {
      const sample = guide.split('{#adflow-tma-' + section + '}')[1]?.split('\n## ')[0]
        .match(/\x60{3}html\n([\s\S]*?)\n\x60{3}/)?.[1]
      assert.ok(sample)
      const context = await browser.newContext({ offline: true, serviceWorkers: 'block' })
      try {
        for (const [platform, initData, allowed] of [['unknown', '', false], ['unknown', 'test', false],
          ['ios', '', false], ['ios', 'test', true], ['android', 'test', true]]) {
          const page = await context.newPage()
          const errors = []
          page.on('pageerror', error => errors.push(error.message))
          const scripts = []
          await page.route('**/*', route => {
            const url = new URL(route.request().url())
            if (url.origin === origin && url.pathname === '/test') {
              return route.fulfill({ contentType: 'text/html', body: sample })
            }
            if (url.origin === 'https://telegram.org' && url.pathname === '/js/telegram-web-app.js') {
              const data = JSON.stringify({ platform, initData })
              return route.fulfill({ contentType: 'application/javascript',
                body: 'window.Telegram = {WebApp: {...' + data + ', ready() {}}}' })
            }
            if (url.origin === 'https://assets.revosurge.com') {
              scripts.push(url.pathname)
              return route.fulfill({ contentType: 'application/javascript', body: 'window.sdkLocation = location.href' })
            }
            return route.abort()
          })
          await page.goto(origin + '/test?tgWebAppVersion=8.0#tgWebAppData=fake')
          if (section === 'example') {
            const button = page.locator('#request')
            assert.equal(await button.isEnabled(), allowed)
            assert.equal(scripts.length, 0)
            await button.evaluate(el => { el.click(); el.click() })
          }
          if (allowed) {
            await page.waitForFunction(() => window.sdkLocation, null, { timeout: 2500 })
            assert.equal(await page.evaluate(() => window.sdkLocation), origin + '/test')
            assert.deepEqual(scripts, [section === 'web' ? '/js/adflow.min.js' : '/js/adflow-tma.min.js'])
          } else {
            assert.deepEqual(scripts, [])
            assert.equal(await page.locator('script[data-account-id]').count(), 0)
          }
          assert.deepEqual(errors, [])
          await page.close()
        }
      } finally {
        await context.close()
      }
    })
  }
}
