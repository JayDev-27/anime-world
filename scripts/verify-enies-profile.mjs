/* global process, document, window, console */
import { chromium } from './chrome.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = 'references/sea/enies-profile'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const cdp = await page.context().newCDPSession(page)
  const started = Date.now()
  await page.goto((process.env.SEA || 'http://localhost:5220/') +
    '?realm=water-seven&stop=enies-lobby&time=night&measure')
  await page.locator('#launch').waitFor({ state: 'detached', timeout: 180000 })
  const report = { browser: browser.version(), loadMs: Date.now() - started, samples: [] }
  for (const name of ['Judicial Avenue', 'Falls Gallery', 'Judicial Avenue']) {
    const destination = page.getByRole('button', { name, exact: true })
    if (!(await destination.isVisible())) await page.click('#route')
    if (!(await destination.isVisible())) await page.locator('#route').press('Enter')
    await destination.click()
    await destination.waitFor({ state: 'hidden' })
    await page.waitForTimeout(1500)
    const canvas = page.locator('body>canvas')
    assert.equal(await canvas.getAttribute('data-light'), 'day')
    const from = await canvas.getAttribute('data-position')
    const moving = name === 'Judicial Avenue'
    if (moving) await page.keyboard.down('w')
    const stats = await page.evaluate(() => new Promise((resolve, reject) => {
      const frames = []
      const timer = window.setTimeout(() => reject(new Error('No sustained frame stream')), 60000)
      function collect({ detail }) {
        const t = document.timeline.currentTime ?? detail.time
        if (frames.at(-1)?.t === t) return
        frames.push({ t, detail })
        if (frames.length < 91) return
        window.removeEventListener('realm-frame', collect)
        window.clearTimeout(timer)
        const ms = frames.slice(1).map((f, i) => f.t - frames[i].t).sort((a, b) => a - b)
        const peak = key => Math.max(...frames.map(f => f.detail[key]))
        resolve({
          width: detail.width, height: detail.height,
          medianMs: (ms[44] + ms[45]) / 2, p95Ms: ms[85], maxMs: ms[89],
          over100ms: ms.filter(t => t > 100).length,
          peakDrawCalls: peak('drawCalls'), peakTriangles: peak('triangles'),
          rendererTrackedBytes: peak('total'),
        })
      }
      window.addEventListener('realm-frame', collect)
    }))
    if (moving) await page.keyboard.up('w')
    const to = await canvas.getAttribute('data-position')
    if (moving) assert.ok(Number(to.split(',')[1]) < Number(from.split(',')[1]) - 1)
    const { usedSize } = await cdp.send('Runtime.getHeapUsage')
    report.samples.push({ name, from, to, ...stats, heapBytes: usedSize })
    console.log(name, stats)
    await writeFile(dir + '/timings.json', JSON.stringify(report, null, 2))
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
