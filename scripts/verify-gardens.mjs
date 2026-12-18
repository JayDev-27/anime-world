/* global process,document,performance,requestAnimationFrame,console */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const root = process.env.SEA || 'http://localhost:5218/'
const dir = process.env.CAPTURE_DIR || 'references/sea/gardens'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 420))
  })
  await p.goto(root + '?realm=water-seven&stop=enies-lobby')
  await p.waitForSelector('#seaway', { timeout: 39000 })
  const canvas = p.locator('body>canvas')
  const point = async () => (await canvas.getAttribute('data-position')).split(',').map(Number)
  assert.deepEqual(await point(), [760, 68])
  const data = {
    browser: browser.version(),
    device: await canvas.evaluate((c) => {
      const gl = c.getContext('webgl2')
      const ex = gl.getExtension('WEBGL_debug_renderer_info')
      return [c.width, c.height, ex && gl.getParameter(ex.UNMASKED_RENDERER_WEBGL)]
    }),
    walks: [],
  }
  const shot = async (name) => {
    await p.waitForTimeout(570)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 95, scale: 'css' })
    console.log(name, await point())
  }
  const go = async (name) => {
    await p.click('#route')
    await p.getByRole('button', { name, exact: true }).click()
    await p.waitForTimeout(530)
  }
  async function walk(key, axis, goal) {
    const start = await point()
    const sign = Math.sign(goal - start[axis])
    await p.keyboard.down('Shift')
    await p.keyboard.down(key)
    try {
      await p.waitForFunction(
        ([axis, sign, goal]) =>
          (Number(document.querySelector('body>canvas').dataset.position.split(',')[axis]) - goal) *
            sign >=
          0,
        [axis, sign, goal],
        { timeout: 29000 },
      )
    } finally {
      await p.keyboard.up(key)
      await p.keyboard.up('Shift')
    }
  }
  async function measure(name) {
    const start = await point()
    await p.keyboard.down('w')
    const sample = await p.evaluate(async () => {
      const times = []
      for (let i = 0; i <= 120; i++) times.push(await new Promise(requestAnimationFrame))
      const ms = times
        .slice(1)
        .map((v, i) => v - times[i])
        .sort((a, b) => a - b)
      return {
        median: +ms[59].toFixed(2),
        p95: +ms[113].toFixed(2),
        max: +ms[119].toFixed(2),
        stalls: ms.filter((v) => v > 100).length,
        heapMiB: Math.round(performance.memory.usedJSHeapSize / 1048576),
      }
    })
    await p.keyboard.up('w')
    const end = await point()
    console.log(name, start, end, sample)
    assert.ok(start[1] - end[1] > 4)
    data.walks.push({ name, start, end, ...sample })
  }
  await shot('gatehouse')
  await walk('d', 0, 769.22)
  await measure('verge')
  await go('Gate Gardens')
  await shot('grass')
  await go('East Orchard')
  await shot('orchard')
  await go('Tower Promenade')
  await walk('w', 1, -258)
  await shot('tower')
  await go('Bridge of Hesitation')
  await walk('w', 1, -320)
  await measure('keep')
  await walk('w', 1, -369)
  await shot('seaward')
  await walk('s', 1, -305)
  await go('Justice Gardens')
  await shot('lawn')
  await p.click('#vista')
  await shot('overview')
  await p.click('#vista')
  await go('Main Gate')
  assert.deepEqual(await point(), [760, 68])
  assert.deepEqual(errors, [])
  await writeFile(dir + '/report.json', JSON.stringify(data, null, 2))
} finally {
  await browser.close()
}
