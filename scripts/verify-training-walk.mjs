/* global window,console,document */
import process from 'node:process'
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { stats, doorway, flight } from './swordsmith-walk.mjs'
import { doors } from '../src/world/demon-slayer/maps/interiors.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1272, height: 760 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 240))
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  await p.evaluate(() => window.valleyPose(-20, -44, 0))
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  for (const z of [-65, -85, -111, -136, -158]) {
    await p.waitForFunction((z) => window.valleyStats().z < z, z, { timeout: 20000 })
    console.log('north road', z, (await stats(p)).y)
  }
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  for (const d of doors.slice(27)) {
    await p.evaluate((i) => window.valleyDoor(i), d.index)
    await p.waitForFunction((x) => window.valleyStats().x === x, d.x)
    await doorway(p)
    const before = await stats(p)
    assert.equal(before.room, d.index)
    await p.screenshot({ path: 'references/demon-slayer/house-' + d.building.id + '.jpg' })
    if (d.building.floors > 1) {
      await flight(p, 1, true)
      await p.screenshot({ path: 'references/demon-slayer/gallery-' + d.building.id + '.jpg' })
      await flight(p, -1, true)
    }
    await doorway(p, false)
    const after = await stats(p)
    assert.ok(Math.hypot(after.x - d.x, after.z - d.z) < 0.45)
    console.log('home', d.name, d.building.floors)
  }
  await p.evaluate(() => window.valleyDoor(30))
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.valleyStats().passage < -0.1)
  await p.keyboard.up('w')
  await p.keyboard.press('m')
  await p.click('[data-stop="falls"]')
  await p.waitForFunction(() => !window.valleyStats().crossing && window.valleyStats().x === -55)
  assert.equal(await p.evaluate(() => document.querySelector('#valley aside').hidden), true)
  assert.deepEqual(errors, [])
  console.log('Mid-sill travel passed')
} finally {
  await browser.close()
}
