/* global console, requestAnimationFrame, performance, process */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1440 },
  })
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await page.goto('http://localhost:5194/?realm=sand&drone')
  const key = (k) => page.keyboard.press(k)
  const hud = page.getByText(/^DRONE/)
  await hud.waitFor()
  await key('h')
  await page.waitForTimeout(400)
  await page.screenshot({
    path: 'docs/captures/sand/' + (process.argv[2] || 'drone') + '.jpg',
  })
  console.log(
    await page.evaluate(async () => {
      const a = []
      let last = performance.now()
      for (let i = 0; i < 120; i++) {
        await new Promise(requestAnimationFrame)
        const t = performance.now()
        a.push(t - last)
        last = t
      }
      a.sort((a, b) => a - b)
      return [a[59], a[113], a[119]]
    }),
  )
  await key('h')
  await page.keyboard.down('e')
  await page.waitForTimeout(450)
  await page.keyboard.up('e')
  assert.doesNotMatch(await hud.innerText(), /330\.0/)
  await key('Home')
  await page.getByText(/330\.0/).waitFor()
  await key('u')
  await page
    .getByText(/M +Travel/)
    .waitFor({ timeout: 2000 })
    .catch(() =>
      page
        .getByText(/Travel/)
        .first()
        .waitFor(),
    )
  await key('m')
  await key('3')
  await page.getByText(/Speak with Courier/).waitFor()
  await key('u')
  await hud.waitFor()
  await key('u')
  await page.getByText(/Speak with Courier/).waitFor()
} finally {
  await browser.close()
}
