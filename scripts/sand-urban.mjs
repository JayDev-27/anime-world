import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 960 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    globalThis.console.error(e)
  })
  const key = (k) => page.keyboard.press(k)
  const shot = async (name) => {
    await page.waitForTimeout(360)
    await page.screenshot({
      path: 'docs/captures/urban/' + name + '.jpg',
      quality: 88,
    })
  }
  await page.goto('http://localhost:5194/?realm=sand&drone')
  await page.getByText(/^DRONE/).waitFor()
  await key('h')
  for (const [k, name] of Object.entries({
    7: 'gate',
    3: 'north',
    'Shift+3': 'approach',
    'Shift+4': 'reveal',
    'Shift+5': 'checkpoint',
    'Shift+6': 'plaza',
    'Shift+7': 'court',
    'Shift+8': 'capital',
    'Shift+9': 'bridge',
  })) {
    await key(k)
    await shot(name)
  }
  await key('f')
  await key('h')
  await key('m')
  await key('d')
  await shot('atlas')
  await key('m')
  await key('o')
  await page.getByText(/Enter Kazekage Residence/).waitFor()
  await key('e')
  await page.getByText(/Main hall/).waitFor()
  await key('q')
  await key('u')
  await page.getByText(/Enter Sand Hospital/).waitFor()
  await key('e')
  await page.getByText(/Main hall/).waitFor()
  await key('q')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
