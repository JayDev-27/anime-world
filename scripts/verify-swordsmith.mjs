/* global process, console, window, requestAnimationFrame, document, performance */
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { stops } from '../src/world/demon-slayer/maps/route.js'
await mkdir('references/demon-slayer', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 230))
  })
  await page.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  const ready = () => page.waitForFunction(() => window.valleyStats)
  await ready()
  console.log(
    browser.version(),
    await page.evaluate(() => {
      const canvas = document.querySelector('body > canvas')
      const gl = canvas.getContext('webgl2')
      const info = gl.getExtension('WEBGL_debug_renderer_info')
      return [canvas.width, canvas.height, info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)]
    }),
  )
  const sample = async (count) =>
    page.evaluate(async (n) => {
      const frames = []
      let last
      for (let i = 0; i <= n; i++) {
        const now = await new Promise((r) => requestAnimationFrame(r))
        if (last) frames.push(now - last)
        last = now
      }
      frames.sort((a, b) => a - b)
      return {
        median: frames[Math.floor(n / 2)],
        p95: frames[Math.ceil(0.95 * n) - 1],
        max: frames[n - 1],
        heap: performance.memory?.usedJSHeapSize,
        ...window.valleyStats(),
      }
    }, count)
  for (const phase of ['day', 'dusk']) {
    if (phase === 'dusk') {
      await page.click('#light')
      await page.waitForTimeout(2300)
    }
    for (const [id, , x, z] of stops) {
      await page.click('#route')
      await page.click('[data-stop="' + id + '"]')
      await page.waitForFunction(
        ([a, b]) => window.valleyStats().x === a && window.valleyStats().z === b,
        [x, z],
      )
      await page.screenshot({
        path: 'references/demon-slayer/' + id + '-' + phase + '.jpg',
        quality: 90,
      })
    }
    console.log(phase, await sample(12))
  }
  await page.reload()
  await ready()
  assert.equal(await page.textContent('#light'), 'Daylight')
  assert.equal((await sample(3)).x, 31)
  await page.click('#route')
  await page.click('[data-stop="village"]')
  for (const key of ['w', 's']) {
    await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    await page.keyboard.press('Space')
    const report = await sample(210)
    await page.keyboard.up(key)
    await page.keyboard.up('Shift')
    console.log(key, report)
    if (key === 'w') assert.ok(report.z < 25)
    else assert.ok(report.z > 26)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
