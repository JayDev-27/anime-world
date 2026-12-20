/* global process,console */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto('http://localhost:5194/?realm=sand&drone')
  await p.getByText(/^DRONE/).waitFor()
  const key = (k) => p.keyboard.press(k)
  await key('h')
  const before = process.argv.includes('before')
  for (let i = 0; i < (before ? 3 : 10); i++) {
    await key('Shift+Digit' + i)
    await p.waitForTimeout(320)
    await p.screenshot({
      path:
        'docs/captures/sand/' + (before ? 'old-' : '') + 'block-' + i + '.jpg',
    })
  }
  assert.deepEqual(errors, [])
  console.log('Inspection captures passed')
} finally {
  await browser.close()
}
