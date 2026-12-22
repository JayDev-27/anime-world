/* global window,console */
import process from 'node:process'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 600))
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=bell')
  await p.waitForFunction(() => window.valleyStats)
  for (const phase of ['clear', 'dusk', 'rain']) {
    if (phase !== 'clear') {
      await p.click(phase === 'rain' ? '#storm' : '#light')
      await p.waitForTimeout(2500)
    }
    for (const [n, x, z, a] of [
      ['belfry', 46, -120.44, -1.37],
      ['valley', 50, -120.55, 1.49],
      ['curve', 26, -119.6, -1.68],
      ['hall', -22, -159, 0.05],
      ['weave', -31.4, -130.6, 1.26],
      ['bloom', -9.5, -109.4, -1.78],
      ['rapids', -59, -141.9, 1.42],
    ]) {
      await p.evaluate((args) => window.valleyPose(...args), [x, z, a])
      await p.waitForFunction(
        ([x, z]) => {
          const s = window.valleyStats()
          return s.x === x && s.z === z && !s.pending
        },
        [x, z],
      )
      await p.waitForTimeout(140)
      await p.screenshot({
        path: 'references/demon-slayer/side-' + n + '-' + phase + '.jpg',
        quality: 94,
      })
      console.log(n, phase)
      assert.deepEqual(errors, [])
    }
  }
} finally {
  await b.close()
}
