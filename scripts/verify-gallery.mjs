/* global process,console,document,performance,requestAnimationFrame */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = 'references/sea/' + (process.env.DIR || 'gallery-sample')
await mkdir(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 180)))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 520))
  })
  const report = { browser: b.version(), samples: [] }
  async function baseline() {
    await p.goto('about:blank')
    return p.evaluate(async () => {
      const timestamps = []
      for (let i = 0; i <= 90; i++) timestamps.push(await new Promise(requestAnimationFrame))
      const ms = timestamps
        .slice(1)
        .map((t, i) => t - timestamps[i])
        .sort((a, b) => a - b)
      return { median: +ms[44].toFixed(1), p95: +ms[85].toFixed(1) }
    })
  }
  report.before = await baseline()
  await p.goto(
    (process.env.SEA || 'http://localhost:5220/') + '?realm=water-seven&stop=enies-lobby',
  )
  await p.waitForSelector('#seaway', { timeout: 40000 })
  const canvas = p.locator('body>canvas')
  report.gpu = await canvas.evaluate((c) => {
    const gl = c.getContext('webgl2'),
      e = gl.getExtension('WEBGL_debug_renderer_info')
    return [c.width, c.height, e && gl.getParameter(e.UNMASKED_RENDERER_WEBGL)]
  })
  const go = async (name) => {
    await p.click('#route')
    await p.getByRole('button', { name, exact: true }).click()
    await p.waitForTimeout(900)
  }
  const capture = async (name) => {
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 96, scale: 'css' })
  }
  async function measure(name) {
    const stats = await p.evaluate(async () => {
      const c = document.querySelector('body>canvas'),
        start = c.dataset.position
      const ts = []
      do {
        ts.push(await new Promise(requestAnimationFrame))
        if (ts.at(-1) - ts[0] > 20000) throw new Error('Crossing stalled at ' + c.dataset.position)
      } while (ts.length < 151)
      if (ts.length < 3) throw new Error('Segment already passed at ' + c.dataset.position)
      const ms = ts
        .slice(1)
        .map((t, i) => t - ts[i])
        .sort((a, b) => a - b)
      return {
        start,
        end: c.dataset.position,
        intervals: ms.length,
        median: +ms[Math.ceil(ms.length * 0.5) - 1].toFixed(1),
        p95: +ms[Math.ceil(ms.length * 0.95) - 1].toFixed(1),
        max: +ms.at(-1).toFixed(1),
        stalls: ms.filter((m) => m > 100).length,
        heapMiB: Math.round(performance.memory.usedJSHeapSize / 1048576),
      }
    })
    report.samples.push({ name, ...stats })
    console.log(name, JSON.stringify(stats))
  }
  await go('Falls Gallery')
  assert.equal(await canvas.getAttribute('data-third-person'), 'true')
  await measure('Falls Gallery')
  console.log(report.browser, report.gpu, report.before)
  assert.deepEqual(report.gpu.slice(0, 2), [2560, 1440])
  await capture('Gallery')
  assert.deepEqual(errors, [])
  assert.ok(report.samples[0].p95 <= 17, 'Falls Gallery missed the 60 Hz frame budget')
} finally {
  await b.close()
}
