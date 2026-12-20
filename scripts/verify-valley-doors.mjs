import { doorway } from './swordsmith-walk.mjs'
/* global console, window, process, document */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { flight, walk } from './swordsmith-walk.mjs'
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
  for (const d of doors.slice(
    Number(process.env.FIRST_DOOR ?? 0),
    Number(process.env.END_DOOR ?? doors.length),
  )) {
    const i = d.index
    await p.evaluate((i) => window.valleyDoor(i), i)
    await p.waitForFunction(
      (i) =>
        window.valleyStats().room === null &&
        !document.querySelector('#threshold').hidden &&
        window.valleyStats().x === i,
      d.x,
    )
    await doorway(p)
    await p.waitForFunction(
      (i) => window.valleyStats().room === i && !window.valleyStats().crossing,
      i,
    )
    const before = await stats()
    if (d.building.floors > 1) {
      await walk(p, 'w', before.depth - 0.52)
      await p.screenshot({ path: dir + '/room-' + i + '.jpg' })
      await walk(p, 's', before.z - 0.08)
    } else {
      await p.keyboard.down('w')
      await p.waitForFunction((z) => window.valleyStats().z < z - 0.4, before.z)
      await p.keyboard.up('w')
      await p.screenshot({ path: dir + '/room-' + i + '.jpg' })
    }
    if (process.env.ALL_FLOORS && d.building.floors > 1) {
      const top = d.building.floors - 1
      for (let step = 1; step <= top * 2; step++) {
        const level = top - Math.abs(top - step)
        await flight(p, step <= top ? 1 : -1, true)
        assert.equal((await stats()).room, i)
        if (step <= top) {
          await walk(p, 'w', before.depth - 0.56)
          await p.screenshot({ path: dir + '/upper-' + i + '-' + level + '.jpg' })
          await walk(p, 's', before.z - 0.08)
        }
        console.log('walked', i, level)
      }
    }
    await doorway(p, false)
    await p.waitForFunction(
      () => window.valleyStats().room === null && !window.valleyStats().crossing,
    )
    const after = await stats()
    assert.ok(Math.hypot(after.x - d.x, after.z - d.z) < 0.38)
    console.log(i, d.name, 'returned', after.geometries)
  }
  assert.deepEqual(errors, [])
} finally {
  console.log(errors.slice(0, 2))
  await browser.close()
}
