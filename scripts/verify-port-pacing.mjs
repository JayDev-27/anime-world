/* global process, document, performance, requestAnimationFrame, console */
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

// Compare the browser's own scheduling floor with the actual scene.
// An unpaced run measures capacity in a temporary test process only.
const unpaced = process.argv.includes('--unpaced')
const args = ['--enable-gpu']
if (unpaced) args.push('--disable-gpu-vsync', '--disable-frame-rate-limit')
const browser = await chromium.launch({ channel: 'chrome', args })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 220))
  })
  const report = { browser: browser.version(), mode: unpaced ? 'unpaced' : 'default', samples: [] }
  const dir = process.env.CAPTURE_DIR
  if (dir) await mkdir(dir, { recursive: true })
  async function sample(name, n = 120) {
    const record = await p.evaluate(async (count) => {
      const ts = []
      const canvas = document.querySelector('body>canvas')
      const from = canvas?.dataset.position
      for (let i = 0; i <= count; i++) ts.push(await new Promise(requestAnimationFrame))
      const a = ts
        .slice(1)
        .map((t, i) => t - ts[i])
        .sort((a, b) => a - b)
      const at = (q) => +a[Math.ceil(count * q) - 1].toFixed(2)
      return {
        count,
        from,
        to: canvas?.dataset.position,
        median: at(0.5),
        p95: at(0.95),
        max: at(1),
        over100: a.filter((v) => v > 100).length,
        heapMiB: Math.round(performance.memory.usedJSHeapSize / 1048576),
      }
    }, n)
    console.log(name, record)
    report.samples.push({ name, ...record })
    return record
  }
  await sample('blank', 45)
  await p.goto((process.env.SEA || 'http://localhost:5218/') + '?realm=water-seven')
  await p.waitForSelector('#seaway', { timeout: 30000 })
  report.device = await p.locator('body>canvas').evaluate((c) => {
    const gl = c.getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    }
  })
  console.log(report.device)
  const locs = ['Shipwright Street', 'Market Terrace', 'Grand Canal', 'Shipwright Street']
  for (const [i, loc] of locs.entries()) {
    await p.click('#route')
    await p.getByRole('button', { name: loc, exact: true }).click()
    await p.waitForTimeout(950)
    if (i === 3) await p.keyboard.down('w')
    const sampleName = i === 3 ? 'street walk' : loc
    const row = await sample(sampleName)
    if (i === 3) {
      await p.keyboard.up('w')
      assert.notEqual(row.from, row.to)
    } else if (dir)
      await p.screenshot({
        path: dir + '/' + loc.replaceAll(' ', '-') + '.jpg',
        quality: 95,
        scale: 'css',
      })
  }
  assert.deepEqual(errors, [])
  if (dir) await writeFile(dir + '/' + report.mode + '.json', JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}
