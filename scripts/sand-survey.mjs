import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const key = (k) => page.keyboard.press(k)
  const shot = async (name) => {
    await page.waitForTimeout(350)
    await page.screenshot({ path: 'docs/captures/phase2/' + name + '.jpg' })
  }
  await page.goto('http://localhost:5194/?realm=sand&drone')
  await page.getByText(/^DRONE/).waitFor()
  await key('h')
  for (const [i, name] of [
    'basin',
    'pass',
    'canyon',
    'lane',
    'clinic-road',
    'ruins',
    'cave',
    'avenue',
    'skyline',
  ].entries()) {
    await key(String(i))
    await shot(name)
  }
  for (let i = 0; i < 3; i++) {
    await key('Shift+' + i)
    await shot('dome-' + i)
  }
  await key('Home')
  await key('l')
  await page.waitForTimeout(1600)
  await shot('sunset')
  await key('v')
  await key('v')
  await page.keyboard.down('z')
  await shot('air')
  await page.keyboard.down('x')
  await page.waitForTimeout(1000)
  await page.keyboard.up('x')
  await page.keyboard.up('z')
  await key('f')
  await key('h')
  await page
    .getByText(/Sand shield/)
    .first()
    .waitFor({ timeout: 5000 })
  await key('v')
  await key('o')
  await shot('aftermath')
  await key('m')
  await key('d')
  await page.getByRole('button', { name: /Amber Well/ }).click()
  await shot('dunes')
  await key('l')
  await page.waitForTimeout(1600)
  await shot('night')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
