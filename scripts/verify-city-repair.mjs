/* global window, document, requestAnimationFrame, performance */
import { chromium } from './chrome.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import process from 'node:process'
import console from 'node:console'

const base = (process.env.ORIGIN || 'http://127.0.0.1:5174').replace(/\/$/, '')
const dest = process.env.SHOTS || 'references/review-uncanon/city'
await mkdir(dest, { recursive: true })
const views = {
  'jujutsu-kaisen': [
    ['maple', -22.286, -14, 0, -0.26],
    ['oak', 11.895, 48.47, 0, -0.2],
    ['grove', 11.895, 62.47, 0, -0.09],
    ['oak-side', 4.1, 42.47, -Math.PI / 2, -0.28],
    ['distant', 11.895, 85, 0, -0.08],
    ['return', 11.895, 48.47, 0, -0.2],
    ['shibuya', 102, 24, 0, -0.13],
  ],
  'my-hero-academia': [
    ['gate', 0,102,0,-0.18], ['east', 110,90,0.76,0.21,3,19],
    ['west', -130,60,0.79,0.2,3,29], ['gamma', 18,-121,0,0.14,3,18],
    ['drive', 0,149,Math.PI,0.17,3,21], ['city',86,240,Math.PI/2,0.12,3,12],
    ['usj',256,128,0,0.23,3,35], ['end',0,322,Math.PI,0.24,3,31],
    ['skyline',-20,190,0,0.55,3,153], ['quad',-12,13,Math.PI,0.58,3,112],
    ['rear',6,-136,Math.PI,-0.03,3,27], ['elevated',145,205,2.5,0.48,3,98],
    ['block', 0,58,0,-0.39],
    ['corner', 171,102,0.65,0.32,3,42], ['return-west',-249,35,-Math.PI/2,-0.02],
    ['track-west',-219,16,0,0.15,3,12], ['hall',0,8,Math.PI,0,25],
    ['south-crossing',86,264,0,0.05], ['crossroads', 258,151,0.2,0.31,3,30],
  ],
}
const browser = await chromium.launch({ executablePath: process.env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'] })
const report = { views: {}, errors: [] }
try {
  for (const realm of (process.env.REALMS?.split(',') ?? Object.keys(views))) {
    const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1 })
    await page.routeWebSocket('**/*', () => {})
    page.on('pageerror', error => report.errors.push(String(error)))
    page.on('console', m => { if (m.type() === 'error') report.errors.push(m.text().slice(0, 380)) })
    await page.goto(base + '/?realm=' + realm + '&measure=1', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => (window.jjkPose || window.roamPose) && !document.querySelector('#launch'), null, { timeout: 90000 })
    for (const [label, ...pose] of views[realm]) {
      await page.evaluate(p => (window.jjkPose ?? window.roamPose)(...p), pose)
      await page.waitForTimeout(1020)
      const stats = await page.evaluate(() => {
        const c = document.querySelector('body>canvas')
        return { ...((window.jjkStats ?? window.roamStats)()), width: c.width, height: c.height, backend: c.dataset.backend }
      })
      assert.equal(stats.width, 2560)
      assert.equal(stats.height, 1440)
      await page.screenshot({ path: dest + '/' + label + '.jpg', quality: 92 })
      console.log(label, stats.draws, stats.triangles, stats.y)
      report.views[label] = stats
    }
    if (process.argv.includes('--measure')) {
      await page.evaluate(p => (window.jjkPose ?? window.roamPose)(...p), views[realm][0].slice(1))
      await page.waitForTimeout(1200)
      await page.keyboard.down('a')
      const sample = await page.evaluate(async () => {
        const ms = []
        let prev
        while (ms.length < 128) {
          const t = await new Promise(requestAnimationFrame)
          if (prev) ms.push(t - prev)
          prev = t
        }
        ms.sort((a,b) => a-b)
        return { median: ms[64], p95: ms[121], worst: ms.at(-1), heap: performance.memory?.usedJSHeapSize }
      })
      await page.keyboard.up('a')
      report[realm] = sample
      console.log(realm, sample)
    }
    await page.close()
  }
} finally {
  await browser.close()
  await writeFile(dest + '/checks.json', JSON.stringify(report, null, 2))
}
assert.deepEqual(report.errors, [])
