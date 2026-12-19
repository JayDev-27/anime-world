import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { addresses } from '../src/sand/basin.js'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const key = (k) => page.keyboard.press(k)
  const wait = (text) =>
    page.getByText(text).first().waitFor({ timeout: 40000 })
  async function shot(name) {
    await page.waitForTimeout(240)
    await page.screenshot({ path: 'docs/captures/phase2/' + name + '.jpg' })
  }
  async function walk(k, text) {
    await page.keyboard.down(k)
    await wait(text)
    await page.keyboard.up(k)
  }
  await page.goto('http://localhost:5194/?realm=sand')
  await wait(/M +Travel/)
  for (const [start, name, target] of [
    ['u', 'critical', /Critical care +E/],
    ['o', 'office', /Kazekage office +E/],
  ]) {
    await key(start)
    await wait(/E +Enter/)
    await key('e')
    await walk('w', /Change floor/)
    await key('e')
    await wait(/Upper gallery/)
    await walk('w', /Middle doors/)
    await walk('a', target)
    await key('k')
    await shot(name)
    await key('k')
    await walk('d', /Middle doors/)
    await walk('w', /Change floor/)
    await key('e')
    await wait(/Main hall/)
    await key('q')
    await wait(/E +Enter/)
  }
  for (const [i, a] of addresses.entries()) {
    if (i < 2) continue
    await key('m')
    await key('d')
    await page
      .getByRole('button', { name: '↳ ' + a.name, exact: true })
      .click({ timeout: 6000 })
    await wait(/E +Enter/)
    await key('e')
    await wait(/Q +Exit/)
    if (i < 13) await shot('site-' + i)
    await key('q')
    await wait(/E +Enter/)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
