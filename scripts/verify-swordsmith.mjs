import { doorway } from './swordsmith-walk.mjs'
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
  // Use spatial endpoints so a slow outward frame cannot lengthen only one leg.
  const sample = async (count, route = null) =>
    page.evaluate(
      async ([limit, route]) => {
        const frames = []
        let last
        for (let i = 0; i <= limit; i++) {
          const now = await new Promise((r) => requestAnimationFrame(r))
          if (last) frames.push(now - last)
          last = now
          if (route && frames.length) {
            const { x, z } = window.valleyStats()
            if (
              (route === 'w' && z <= 7) ||
              (route === 's' && z >= 37) ||
              (route === 'd' && x >= 0.55) ||
              (route === 'a' && x <= -0.55)
            )
              break
          }
        }
        const n = frames.length
        frames.sort((a, b) => a - b)
        return {
          samples: n,
          median: frames[Math.floor(n / 2)],
          p95: frames[Math.ceil(0.95 * n) - 1],
          max: frames[n - 1],
          heap: performance.memory?.usedJSHeapSize,
          ...window.valleyStats(),
        }
      },
      [count, route],
    )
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
  const restored = await sample(3)
  assert.deepEqual([restored.x, restored.z], stops.at(-1).slice(2, 4))
  await page.click('#route')
  await page.click('[data-stop="village"]')
  for (const key of ['w', 's']) {
    await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    await page.keyboard.press('Space')
    const report = await sample(900, key)
    await page.keyboard.up(key)
    await page.keyboard.up('Shift')
    console.log(key, report)
    if (key === 'w') assert.ok(report.z <= 7)
    else assert.ok(report.z >= 37)
  }
  await page.click('#storm')
  await page.waitForTimeout(3200)
  await page.keyboard.down('w')
  console.log('rain', await sample(180))
  await page.keyboard.up('w')
  await page.reload()
  await ready()
  assert.equal(await page.textContent('#storm'), 'Clear')
  await page.evaluate(() => window.valleyDoor(0))
  await doorway(page)
  await page.waitForFunction(
    () => window.valleyStats().room === 0 && !window.valleyStats().crossing,
  )
  for (const key of ['d', 'a']) {
    await page.keyboard.down(key)
    await page.waitForFunction(() => window.valleyStats().stairs)
    const report = await sample(900, key)
    console.log('stairs-' + key, report)
    assert.ok(report.stairs)
    await page.waitForFunction((key) => {
      const { x, stairs } = window.valleyStats()
      return !stairs && (key === 'd' ? x > 2.9 : x < -2.9)
    }, key)
    await page.keyboard.up(key)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
