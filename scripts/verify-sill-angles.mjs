/* global window,console */
import process from 'node:process'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
import { stats } from './swordsmith-walk.mjs'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage({ viewport: { width: 1320, height: 768 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  for (const [i, along, offset] of [
    [0, 0.3, 1],
    [27, -0.11, -1],
    [28, -0.42, 1],
  ]) {
    await p.evaluate((i) => window.valleyDoor(i), i)
    await p.keyboard.down('w')
    await p.waitForFunction((d) => window.valleyStats().passage < d, along, { timeout: 5000 })
    await p.keyboard.up('w')
    await p.keyboard.down(offset > 0 ? 'd' : 'a')
    await p.waitForTimeout(112)
    await p.keyboard.up(offset > 0 ? 'd' : 'a')
    const paused = await stats(p)
    let start = 0
    for (const angle of [0, 0.72, 1.42, 2.36, 3.14]) {
      await p.mouse.move(630, 428)
      await p.mouse.down()
      await p.mouse.move(630 - offset * (angle - start) * 250, 428, { steps: 6 })
      await p.mouse.up()
      start = angle
      await p.waitForTimeout(90)
      const now = await stats(p)
      assert.equal(now.passage, paused.passage)
      await p.screenshot({ path: 'references/demon-slayer/oblique-' + i + '-' + angle + '.jpg' })
    }
    await p.keyboard.down('w')
    await p.waitForFunction(() => !window.valleyStats().crossing, {}, { timeout: 4500 })
    await p.keyboard.up('w')
    assert.equal((await stats(p)).room, null)
    console.log('reverse', i)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
