/* global process, console, window, document, performance, requestAnimationFrame */
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { stops } from '../src/world/demon-slayer/maps/route.js'

// Use the same stop order on a new page and on two warm circuits.
// The first callback can precede presentation. Check both the visible queue
// and the destination coordinates, then compare the submitted geometry.
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await page.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await page.waitForFunction(() => window.valleyStats && !window.valleyStats().pending)
  const readyMs = await page.evaluate(() => Math.round(performance.now()))
  let first
  for (let round = 1; round <= 3; round++) {
    const report = await page.evaluate(async (stops) => {
      const rows = []
      const frame = () => new Promise(requestAnimationFrame)
      for (const [key, , x, z] of stops) {
        await frame()
        const start = performance.now()
        let last = start,
          firstMs,
          maxMs = 0,
          frames = 0,
          state
        do {
          if (!frames) document.querySelector('[data-stop="' + key + '"]').click()
          await frame()
          const now = performance.now()
          firstMs ??= now - start
          maxMs = Math.max(now - last, maxMs)
          last = now
          state = window.valleyStats()
          if (++frames > 80) throw Error('Unsettled ' + key)
        } while (state.pending || state.x !== x || state.z !== z)
        rows.push({
          key,
          frames,
          firstMs: Math.round(firstMs),
          maxMs: Math.round(maxMs),
          settledMs: Math.round(last - start),
          triangles: state.triangles,
        })
      }
      const { geometries, textures } = window.valleyStats()
      return { rows, geometries, textures, heap: performance.memory?.usedJSHeapSize }
    }, stops)
    console.log(JSON.stringify({ round, readyMs, ...report }))
    first ??= report
    for (const [i, row] of report.rows.entries()) {
      assert.equal(row.triangles, first.rows[i].triangles, row.key)
      assert.equal(row.frames, 1, row.key)
    }
    assert.equal(report.geometries, first.geometries)
    assert.equal(report.textures, first.textures)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
