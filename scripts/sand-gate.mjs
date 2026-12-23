import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

// Walk from the checkpoint through the market, then take a survey reading
// with the existing flight control. No teleport between the two readings.
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('http://localhost:5194/?realm=sand')
  await page
    .getByText(/M +Travel/)
    .first()
    .waitFor()
  const key = (k) => page.keyboard.press(k)
  await key('m')
  await key('2')
  await page.getByText(/Speak with Sentry/).waitFor()
  let z = 49
  for (let i = 0; i < 28 && z > -93; i++) {
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.waitForTimeout(780)
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await key('u')
    const hud = page.getByText(/^DRONE/)
    await hud.waitFor()
    const next = Number((await hud.innerText()).split(/\s+/)[3])
    assert.ok(next < z, 'Stopped at ' + z)
    z = next
    await key('u')
    await hud.waitFor({ state: 'hidden' })
  }
  assert.ok(z < -93)
  await page.screenshot({ path: 'docs/captures/urban/through-street.jpg' })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
