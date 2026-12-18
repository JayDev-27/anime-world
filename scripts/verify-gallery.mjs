/* global process,console,document,performance,requestAnimationFrame */
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = 'references/sea/' + (process.env.DIR || 'gallery-sample')
await mkdir(dir, { recursive: true })
const b = await chromium.launch({
  channel: 'chrome',
  headless: !process.env.HEADED,
  args: ['--enable-gpu'],
})
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 180)))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 520))
  })
  const report = { browser: b.version(), headed: !!process.env.HEADED, samples: [] }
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
  async function measure(name, goal) {
    const stats = await p.evaluate(async (goal) => {
      const c = document.querySelector('body>canvas'),
        start = c.dataset.position
      const ts = []
      do {
        ts.push(await new Promise(requestAnimationFrame))
        if (c.dataset.thirdPerson !== 'true')
          throw new Error('Lost third person at ' + c.dataset.position)
        if (ts.at(-1) - ts[0] > 20000) throw new Error('Crossing stalled at ' + c.dataset.position)
      } while (goal ? +c.dataset.position.split(',')[1] > goal : ts.length < 151)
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
    }, goal)
    report.samples.push({ name, ...stats })
    console.log(name, JSON.stringify(stats))
  }
  for (let i = 1; i <= 2; i++) {
    await go('Falls Gallery')
    assert.equal(await canvas.getAttribute('data-third-person'), 'true')
    await measure('Falls Gallery ' + i)
    if (i === 1) await capture('Gallery')
    await go('East Arcade')
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    const reach = (z) =>
      p.waitForFunction(
        (goal) => +document.querySelector('body>canvas').dataset.position.split(',')[1] < goal,
        z,
        { timeout: 24000 },
      )
    await reach(-202)
    await measure('Gallery descent ' + i, -225)
    await reach(-229)
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    if (i === 1) await capture('Garden')
  }
  report.after = await baseline()
  await writeFile(dir + '/timings.json', JSON.stringify(report, null, 2))
  console.log(report.browser, report.gpu, report.before, report.after)
  assert.deepEqual(report.gpu.slice(0, 2), [2560, 1440])
  assert.deepEqual(errors, [])
  assert.ok(
    report.samples.every((row) => row.p95 <= 17),
    'Gallery route missed the 60 Hz frame budget',
  )
} finally {
  await b.close()
}
