/* global document, window, performance, requestAnimationFrame, KeyboardEvent */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { argv } from 'node:process'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import console from 'node:console'
import { legs } from './village-route.mjs'

// The atlas supplies position feedback only. Travel through the keyboard
// handlers, including acceleration, crowds, opening doors and collision.
async function walk(points) {
  const held = new Set()
  function key(code, on) {
    if (held.has(code) === on) return
    const key = code === 'ShiftLeft' ? 'Shift' : code.slice(-1).toLowerCase()
    window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key }))
    if (on) held.add(code)
    else held.delete(code)
  }
  const here = document.querySelector('#here')
  const canvas = document.querySelector('body > canvas')
  const gates = new Set()
  const times = []
  let last, x, z
  try {
    for (const [tx, tz] of points) {
      let best = Infinity, progress = performance.now()
      while (true) {
        const t = await new Promise(requestAnimationFrame)
        if (last) times.push(t - last)
        last = t
        gates.add(canvas.dataset.mainGate)
        const m = here.transform.baseVal.getItem(0).matrix
        x = m.e
        z = m.f
        const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz)
        if (d < 0.21) break
        if (d < best - 0.06) {
          best = d
          progress = t
        }
        if (t - progress > 6000) throw Error('Blocked at ' + [x, z] + ' toward ' + [tx, tz])
        key('ShiftLeft', d > 1.35)
        key('KeyW', dz < -0.14)
        key('KeyS', dz > 0.14)
        key('KeyD', dx > 0.14)
        key('KeyA', dx < -0.14)
      }
    }
    return { x, z, gates: [...gates], times, heap: performance.memory?.usedJSHeapSize }
  } finally {
    for (const code of held) key(code, false)
  }
}

const dir = 'docs/captures/village-walk'
const save = argv.includes('--capture')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  if (save) await mkdir(dir, { recursive: true })
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(server.resolvedUrls.local[0] + '?view=gate&hero=naruto')
  const canvas = page.locator('body > canvas')
  await page.waitForSelector('canvas[data-main-gate=shut]', { timeout: 60000 })
  const resolution = await canvas.evaluate(c => [c.width, c.height])
  await page.mouse.move(640, 270)
  await page.mouse.down()
  await page.mouse.move(640, 380, { steps: 5 })
  await page.mouse.up()
  const results = []
  for (const [name, points] of Object.entries(legs)) {
    const result = await page.evaluate(walk, points)
    results.push({ name, ...result })
    console.log(name, result.x, result.z, result.gates)
    if (save) await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 86, scale: 'css' })
  }
  assert.deepEqual(results[0].gates, ['shut', 'moving', 'open'])
  assert.ok(results[1].gates.includes('shut'))
  assert.deepEqual(errors, [])
  const times = results.flatMap(r => r.times).sort((a, b) => a - b)
  const percentile = q => times[Math.floor((times.length - 1) * q)]
  const report = {
    chrome: browser.version(), resolution, frames: times.length,
    median: percentile(0.5), p95: percentile(0.95), max: times.at(-1),
  }
  console.log(report)
  if (save) await writeFile(dir + '/checks.json', JSON.stringify({ ...report, results }))
} finally {
  await browser?.close()
  await server.close()
}
