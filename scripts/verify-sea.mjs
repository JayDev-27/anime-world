/* global console, document, performance, requestAnimationFrame, process */
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const captures = process.env.CAPTURE_DIR
if (captures) await mkdir(captures, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 230))
  })
  console.log(browser.version())
  await p.goto((process.env.SEA || 'http://localhost:5173/') + '?realm=water-seven')
  const canvas = p.locator('body>canvas')
  await p.locator('#seaway').waitFor({ timeout: 30000 })
  async function shot(id) {
    await p.waitForTimeout(420)
    if (captures)
      await p.screenshot({ path: captures + '/' + id + '.jpg', quality: 90, scale: 'css' })
  }
  const time = async (id) =>
    console.log(
      id,
      await p.evaluate(async () => {
        const ts = []
        for (let i = 0; i < 91; i++) ts.push(await new Promise(requestAnimationFrame))
        const a = ts
          .slice(1)
          .map((x, i) => x - ts[i])
          .sort((a, b) => a - b)
        return [
          a[44],
          a[85],
          a.at(-1),
          a.filter((v) => v > 100).length,
          Math.round(performance.memory.usedJSHeapSize / 1048576),
        ]
      }),
    )
  await shot('start')
  await p.click('#vista')
  await shot('panorama')
  await p.click('#travel')
  await time('canal')
  await p.keyboard.down('Shift')
  for (const [code, axis, n] of [
    ['d', 0, 12],
    ['s', 1, 87],
    ['d', 0, 36],
  ]) {
    await p.keyboard.down(code)
    await p.waitForFunction(
      ([axis, n]) => +document.querySelector('body>canvas').dataset.position.split(',')[axis] >= n,
      [axis, n],
      { timeout: 14000 },
    )
    await p.keyboard.up(code)
  }
  await p.keyboard.up('Shift')
  console.log('station', await canvas.getAttribute('data-position'))
  await shot('platform')
  for (const stop of [1, 0]) {
    await p.click('#travel', { timeout: 5000 })
    await p.waitForTimeout(11500)
    await shot('ride' + stop)
    await time('ride')
    await p.waitForFunction(
      (n) => +document.querySelector('body>canvas').dataset.stop === n,
      stop,
      { timeout: 65000 },
    )
    await shot('arrival' + stop)
    if (stop) {
      await p.reload()
      await p.locator('#seaway').waitFor()
      assert.equal(await canvas.getAttribute('data-stop'), '1')
      await p.keyboard.down('w')
      await p.waitForTimeout(2200)
      await p.keyboard.up('w')
      await shot('gate')
      await p.click('#route')
      await p.getByRole('button', { name: 'Judicial Pier' }).click()
    }
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('#route')
  await p.getByRole('button', { name: 'Grand Canal' }).click()
  await shot('mobile')
  console.log(errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
