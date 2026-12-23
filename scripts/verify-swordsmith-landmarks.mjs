/* global window,console,document */
import process from 'node:process'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1560, height: 900 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 360))
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  const frames = []
  for (const [name, x, z, yaw] of [
    ['cut', -2.5, 90, 1.19],
    ['charcoal', 1.5, 143.4, -2.5],
    ['prayers', -47, 9.5, -2.61],
    ['bath', 55.1, -30.6, 0.34],
    ['gate', 0.5, 54, 0.06],
    ['range', 120, 62, 1.09],
    ['heights', -112, -26, -1.77],
    ['lane', 1, 24, 0.13],
    ['forge', 2, -6, -1.31],
    ['twilight', 1, 2, 0.35],
    ['market', -1, 33, -0.21],
    ['drizzle', 28, 0, -1.31],
    ['flurry', -1, 143, 3.39],
  ]) {
    await p.evaluate((args) => window.valleyPose(...args), [x, z, yaw])
    if (name === 'twilight' || name === 'flurry') await p.click('#light')
    if (name === 'drizzle') await p.click('#storm')
    if (['twilight', 'drizzle', 'flurry'].includes(name)) await p.waitForTimeout(1250)
    await p.waitForFunction(
      ([x, z]) => {
        const v = window.valleyStats()
        return v.x === x && v.z === z && !v.pending && document.querySelector('canvas')
      },
      [x, z],
    )
    await p.waitForTimeout(160)
    const frame = await p.screenshot({
      path: 'references/demon-slayer/' + name + '.jpg',
      quality: 93,
    })
    assert.ok(!frames.some((f) => frame.equals(f)))
    frames.push(frame)
    console.log(name, frame.length)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
