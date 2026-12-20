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
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const key = (k) => page.keyboard.press(k)
  const wait = (text) =>
    page.getByText(text).first().waitFor({ timeout: 15000 })
  const shot = (name) =>
    page.screenshot({
      path: 'docs/captures/streets/routes/' + name + '.jpg',
      quality: 87,
    })
  await page.goto('http://localhost:5194/?realm=sand&drone')
  await wait(/^DRONE/)
  await key('h')
  await shot('aerial')
  await key('h')
  await key('f')
  await key('m')
  await key('2')
  await wait(/Speak with Sentry/)
  await page.keyboard.down('d')
  await page.keyboard.down('w')
  await wait(/Read orders/)
  await page.keyboard.up('d')
  await page.keyboard.up('w')
  await key('e')
  await wait(/Watch dispatch/)
  await shot('orders')
  await key('n')
  await wait(/Wind audio on/)
  await key('m')
  await key('3')
  await wait(/Speak with Courier/)
  await page.waitForTimeout(1100)
  await key('n')
  await wait(/Wind audio muted/)
  await key('m')
  await key('2')
  await wait(/Speak with Sentry/)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
