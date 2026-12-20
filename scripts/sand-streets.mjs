/* global process, console, performance, requestAnimationFrame, document */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const mode = process.argv[2] || 'after'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1440 },
  })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  await page.goto(
    'http://localhost:5194/?realm=sand&drone&stats&streets=' + mode,
  )
  await page.waitForSelector('body > canvas')
  console.log(
    browser.version(),
    await page.evaluate(() => {
      const gl = document.querySelector('body > canvas').getContext('webgl2')
      return gl.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
      )
    }),
  )
  const key = (k) => page.keyboard.press(k)
  await page.getByText(/^DRONE/).waitFor()
  await key('h')
  for (let i = 0; i < 25; i++) {
    await key(']')
    if (process.argv[3] === 'supplies' && i !== 8 && i !== 24) continue
    if (i === 21 || i === 22 || i === 23) await key('l')
    if (i === 23) {
      await key('t')
      await key('t')
    }
    if (i === 24) {
      if (process.argv[3] !== 'supplies') await key('t')
      for (let j = 0; j < 4; j++) await key('v')
    }
    await page.waitForTimeout(i > 20 ? 2300 : 200)
    if ([0, 7, 9].includes(i))
      console.log(
        i,
        await page.evaluate(async () => {
          const a = []
          let t = performance.now()
          for (let j = 0; j < 90; j++) {
            await new Promise(requestAnimationFrame)
            const now = performance.now()
            a.push(now - t)
            t = now
          }
          a.sort((u, v) => u - v)
          return [
            a[44],
            a[85],
            a[89],
            performance.memory.usedJSHeapSize,
            document.querySelector('canvas').dataset.street,
          ]
        }),
      )
    if (mode === 'slice' && i === 10) break
    await page.screenshot({
      path: 'docs/captures/streets/' + mode + '/' + i + '.jpg',
      quality: 82,
    })
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
