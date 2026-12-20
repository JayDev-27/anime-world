/* global console, window, process, document */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { doors } from '../src/world/demon-slayer/maps/interiors.js'
const dir = 'references/demon-slayer/roundtrip'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const p = await browser.newPage({ viewport: { width: 1232, height: 720 } })
p.setDefaultTimeout(20000)
const errors = []
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 450))
})
p.on('pageerror', (e) => errors.push(e.stack.slice(0, 320)))
const stats = () => p.evaluate(() => window.valleyStats())
try {
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  for (const d of doors) {
    const i = d.index
    await p.evaluate((i) => window.valleyDoor(i), i)
    await p.waitForFunction(
      (i) =>
        window.valleyStats().room === null &&
        !document.querySelector('#threshold').hidden &&
        window.valleyStats().x === i,
      d.x,
    )
    await p.keyboard.press('e')
    await p.waitForFunction(
      (i) => window.valleyStats().room === i && !window.valleyStats().crossing,
      i,
    )
    const before = await stats()
    await p.keyboard.down('w')
    await p.waitForFunction((z) => window.valleyStats().z < z - 0.37, before.z)
    await p.keyboard.up('w')
    await p.screenshot({ path: dir + '/room-' + i + '.jpg' })
    await p.click('#threshold')
    await p.waitForFunction(
      () => window.valleyStats().room === null && !window.valleyStats().crossing,
    )
    const after = await stats()
    assert.ok(Math.hypot(after.x - d.x, after.z - d.z) < 0.01)
    console.log(i, d.name, 'returned', after.geometries)
  }
  assert.deepEqual(errors, [])
} finally {
  console.log(errors.slice(0, 2))
  await browser.close()
}
