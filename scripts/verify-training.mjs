/* global window,console */
import process from 'node:process'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { stops } from '../src/world/demon-slayer/maps/route.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1540, height: 890 } })
  const errors = []
  p.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 350))
      errors.push(m.text())
    }
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=training')
  await p.waitForFunction(() => window.valleyStats)
  const images = []
  for (const [id, x, z, yaw] of [
    ...stops.slice(9).map(([k, , a, b, c]) => [k, a, b, c]),
    ['crane', -30, -109, 1.83],
    ['camellia', -11, -106, -1.18],
    ['upper', -19, -149, 0.46],
    ['cascade', -61, -142, 1.22],
    ['garden', -20, -167, -0.06],
    ['cliffs', -49, -143.7, 1.68],
    ['mist-rain', -25, -107, 1.28],
    ['water-night', -10.6, -82.8, -1.36],
    ['hall-night', -21, -163, -0.1],
    ['village-east', 4.4, 26, 0.77],
    ['summit-west', -3.2, 138, -2.83],
  ]) {
    if (stops.some(([name]) => name === id)) {
      await p.click('#explorer .map')
      await p.click('[data-stop="' + id + '"]')
    } else await p.evaluate((args) => window.valleyPose(...args), [x, z, yaw])
    if (id === 'mist-rain' || id === 'hall-night') await p.click('#storm')
    if (id === 'water-night') await p.click('#light')
    if (['mist-rain', 'water-night', 'hall-night'].includes(id)) await p.waitForTimeout(2100)
    await p.waitForFunction(
      ([x, z]) => {
        const s = window.valleyStats()
        return s.x === x && s.z === z && !s.pending
      },
      [x, z],
    )
    await p.waitForTimeout(170)
    const frame = await p.screenshot({
      path: 'references/demon-slayer/training-' + id + '.jpg',
      quality: 93,
    })
    assert.ok(!images.some((f) => frame.equals(f)))
    images.push(frame)
    console.log(id, frame.length)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
