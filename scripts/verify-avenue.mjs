/* global process,console,document,performance,requestAnimationFrame */
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = 'references/sea/' + (process.env.DIR || 'avenue-final')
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
  async function measure(name, goal) {
    if (goal) await p.keyboard.down('w')
    const stats = await p.evaluate(async (goal) => {
      const c = document.querySelector('body>canvas'),
        start = c.dataset.position
      const ts = []
      do {
        ts.push(await new Promise(requestAnimationFrame))
        if (ts.at(-1) - ts[0] > 20000) throw new Error('Crossing stalled at ' + c.dataset.position)
      } while (goal ? Number(c.dataset.position.split(',')[1]) > goal : ts.length < 151)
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
    if (goal) await p.keyboard.up('w')
    report.samples.push({ name, ...stats })
    console.log(name, JSON.stringify(stats))
  }
  for (const [i, n] of [
    'Judicial Avenue',
    'Courthouse',
    'Court Lookout',
    'Judicial Avenue',
  ].entries()) {
    await go(n)
    if (i < 3) await capture(n.replaceAll(' ', '-'))
    await measure(n, n === 'Judicial Avenue' ? -59 : null)
  }
  await go('East Arcade')
  await capture('East-Arcade')
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  async function reach(z) {
    await p.waitForFunction(
      (goal) => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < goal,
      z,
      { timeout: 20000 },
    )
  }
  await reach(-149)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await p.waitForSelector('#hail', { timeout: 3000 })
  await p.keyboard.press('f')
  await p.waitForSelector('.exchange:not([hidden])')
  const speaker = await p.locator('.exchange small').innerText()
  assert.match(speaker, /court reporter/i)
  await p.waitForTimeout(640)
  await capture('Reporter')
  await p.keyboard.press('2')
  await p.waitForTimeout(490)
  await p.keyboard.press('Escape')
  await p.keyboard.down('Shift')
  await measure('Reporter to stairway', -175)
  await p.keyboard.down('w')
  await reach(-182)
  await p.keyboard.up('w')
  await capture('Stairway')
  await p.keyboard.down('w')
  await reach(-202)
  await p.keyboard.up('w')
  await capture('Promenade')
  await measure('Gallery descent', -225)
  await p.keyboard.down('w')
  await reach(-229)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  report.crossing = await canvas.getAttribute('data-position')
  console.log('Crossed', report.crossing, speaker)
  for (const dir of ['East', 'West']) {
    await go(dir + ' Portico')
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    await reach(-53)
    await p.keyboard.up('w')
    await capture(dir + '-Walk')
    for (let n = 0; n < 3; n++) await measure(dir + ' covered walk ' + (n + 1), -78 - 25 * n)
    await p.keyboard.down('w')
    await reach(-134)
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    const [x, z] = (await canvas.getAttribute('data-position')).split(',').map(Number)
    assert.ok(Math.abs(Math.abs(x - 760) - 13.35) < 0.01 && z < -134)
  }
  await go('Falls Gallery')
  await capture('Falls-Gallery')
  await measure('Falls Gallery', false)
  await go('Judicial Avenue')
  await measure('Return', -59)
  report.after = await baseline()
  console.log('blank', report.before, report.after)
  console.log('errors', errors.slice(0, 3))
  assert.deepEqual(errors, [])
  await writeFile(dir + '/timings.json', JSON.stringify(report, null, 2))
} finally {
  await b.close()
}
