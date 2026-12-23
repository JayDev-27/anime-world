import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    globalThis.console.error(e)
  })
  const key = (k) => page.keyboard.press(k),
    wait = (text) => page.getByText(text).first().waitFor({ timeout: 15000 })
  async function shot(id) {
    await page.waitForTimeout(350)
    await page.screenshot({ path: 'docs/captures/phase2/' + id + '.jpg' })
  }
  await page.goto('http://localhost:5194/?realm=sand')
  await wait(/M +Travel/)
  for (const [shortcut, name] of [
    ['u', 'hospital'],
    ['o', 'residence'],
  ]) {
    await key(shortcut)
    await wait(/E +Enter/)
    await shot(name)
    await key('f')
    await wait(/Main hall/)
    await shot(name + '-entry')
    await page.keyboard.down('w')
    await wait(/Change floor/)
    await page.keyboard.up('w')
    await key('f')
    await wait(/Upper gallery/)
    await page.keyboard.down('w')
    await page.waitForTimeout(660)
    await page.keyboard.up('w')
    await page.keyboard.down('a')
    await wait(/Ward|Council/)
    await page.keyboard.up('a')
    await shot(name + '-upper')
    if (shortcut === 'o') {
      await key('r')
      await wait(/Defense phase/)
      await shot('terrace')
      for (let i = 0; i < 3; i++) await key('v')
      await key('u')
      await key('Home')
      await page.waitForTimeout(3700)
      await shot('shield')
      await key('u')
    }
    await key('o')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
