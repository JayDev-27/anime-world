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
    wait = (text) => page.getByText(text).first().waitFor({ timeout: 45000 })
  const shot = (name) =>
    page.screenshot({ path: 'docs/captures/phase2/' + name + '.jpg' })
  await page.goto('http://localhost:5194/?realm=sand')
  await wait(/M +Travel/)
  for (let i = 0; i < 5; i++) await key('v')
  await key('y')
  await wait(/5 seals remaining/)
  await shot('ravine')
  await page.keyboard.down('w')
  for (let i = 0; i < 5; i++) {
    await wait(/Release seal/)
    await key('f')
    await wait(
      i === 4 ? /Barrier open/ : new RegExp(4 - i + ' seals remaining'),
    )
  }
  await page.keyboard.down('Shift')
  await wait(/Hall of the Watcher/)
  await page.keyboard.up('w')
  await key('k')
  await page.waitForTimeout(200)
  await shot('ritual')
  await key('k')
  await page.keyboard.down('w')
  await wait(/100 constructs/)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await shot('arena')
  await key('o')
  await page.reload()
  await wait(/Rescue expedition/)
  await key('y')
  await wait(/Barrier open/)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
