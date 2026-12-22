/* global window, console, document */
import process from 'node:process'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 450))
    }
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  for (const i of [0, 2, 12]) {
    await p.evaluate((i) => window.valleyDoor(i), i)
    await p.waitForSelector('#threshold:visible')
    const stats = () => p.evaluate(() => window.valleyStats())
    for (const [key, along] of [
      ['w', 0.37],
      ['s', 1.1],
      ['w', -0.24],
      ['s', 0.12],
      ['w', -1],
      ['s', 2],
    ]) {
      await p.keyboard.down(key)
      await p.waitForFunction(
        ([key, a]) => {
          const v = window.valleyStats()
          if (a === -1) return v.room !== null && !v.crossing
          if (a === 2) return v.room === null && !v.crossing
          return v.crossing && (key === 'w' ? v.passage <= a : v.passage >= a)
        },
        [key, along],
        { timeout: 4500 },
      )
      await p.keyboard.up(key)
      await p.waitForTimeout(55)
      const paused = await stats()
      await p.waitForTimeout(250)
      const after = await stats()
      assert.equal(after.x, paused.x)
      assert.equal(after.z, paused.z)
      assert.equal(after.passage, paused.passage)
      assert.equal(await p.evaluate(() => !!document.querySelector('#screen')), false)
      await p.screenshot({ path: 'references/demon-slayer/sill-' + i + '-' + along + '.jpg' })
      console.log(i, key, along, after.passage, after.room)
    }
  }
  // Turn around on the gallery and leave using forward input.
  await p.evaluate(() => window.valleyDoor(0))
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.valleyStats().room === 0 && !window.valleyStats().crossing)
  await p.keyboard.up('w')
  await p.mouse.move(1030, 410)
  await p.mouse.down()
  await p.mouse.move(245, 410, { steps: 12 })
  await p.mouse.up()
  await p.waitForFunction(() => Math.cos(window.valleyStats().yaw) < -0.99, null, { timeout: 3000 })
  await p.keyboard.down('w')
  await p.waitForFunction(
    () => window.valleyStats().room === null && !window.valleyStats().crossing,
    null,
    { timeout: 4000 },
  )
  await p.keyboard.up('w')
  console.log('Walked forward out of the inn')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
