import { doorway } from './swordsmith-walk.mjs'
/* global document,console,window,process,performance,requestAnimationFrame */
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { stats, walk, crossRoom } from './swordsmith-walk.mjs'
import { stops } from '../src/world/demon-slayer/maps/route.js'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const p = await b.newPage({ viewport: { width: 1500, height: 880 } })
const errors = []
p.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 300))
})
const dir = 'references/demon-slayer/level-check'
await mkdir(dir, { recursive: true })
const shot = (name) => p.screenshot({ path: dir + '/' + name + '.jpg' })
p.setDefaultTimeout(13000)
try {
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  await p.evaluate(() => window.valleyDoor(0))
  await doorway(p)
  await p.waitForFunction(() => window.valleyStats().room === 0 && !window.valleyStats().crossing)
  await shot('entry')
  for (const level of [1, 2, 1, 0]) {
    const before = await stats(p)
    const up = before.level < level
    const direction = up ? 1 : -1
    if (direction * before.x > 0) await crossRoom(p, direction)
    const key = up ? 'd' : 'a'
    await walk(p, key, -direction * 0.32)
    const paused = await stats(p)
    assert.ok(paused.stairs)
    await p.waitForTimeout(300)
    assert.equal((await stats(p)).y, paused.y)
    await shot((up ? 'climb-' : 'descend-') + level)
    if (level === 2) await shot('climb')
    if (up && level === 1) {
      const orbit = async (offset) => {
        await p.mouse.move(750 - offset / 2, 450)
        await p.mouse.down()
        await p.mouse.move(750 + offset / 2, 450, { steps: 12 })
        await p.mouse.up()
        await p.waitForTimeout(90)
      }
      for (const offset of [393, -393, 786]) {
        await orbit(offset)
        await shot('orbit-' + offset)
        await orbit(-offset)
      }
      assert.ok(Math.abs((await stats(p)).yaw - paused.yaw) < 0.02)
    }
    await p.keyboard.press('e')
    await p.keyboard.press('Space')
    await p.keyboard.press('f')
    await p.waitForTimeout(100)
    assert.equal((await stats(p)).y, paused.y)
    await walk(p, up ? 'a' : 'd', -direction * 0.88)
    assert.ok(((await stats(p)).y - paused.y) * direction < 0)
    await walk(p, key, direction * 2.97)
    assert.equal((await stats(p)).level, level)
    if (up) await shot('landing-' + level)
    console.log('reached', level)
  }
  await doorway(p, false)
  await p.waitForFunction(
    () => !window.valleyStats().crossing && window.valleyStats().room === null,
  )
  await p.evaluate(() => window.valleyDoor(2))
  await p.click('#talk')
  await p.waitForSelector('#speech:visible')
  const initial = await p.textContent('#speech p')
  await p.keyboard.press('1')
  assert.notEqual(await p.textContent('#speech p'), initial)
  await p.waitForTimeout(650)
  await shot('talk')
  await p.keyboard.press('Escape')
  assert.equal(await p.isVisible('#speech'), false)
  const results = []
  for (const [id, , x, z] of stops) {
    await p.click('#explorer .map')
    const result = await p.evaluate(
      async ({ id, x, z }) => {
        const frame = () => new Promise((r) => requestAnimationFrame(r))
        await frame()
        let start = performance.now(),
          last = start,
          first = 0,
          max = 0
        document.querySelector('[data-stop="' + id + '"]').click()
        for (let i = 0; i < 50; i++) {
          await frame()
          const now = performance.now()
          if (i === 0) first = now - start
          max = Math.max(max, now - last)
          last = now
          const s = window.valleyStats()
          if (s.x === x && s.z === z && !s.pending && i > 2)
            return {
              id,
              first: Math.round(first),
              max: Math.round(max),
              settled: Math.round(now - start),
            }
        }
        throw Error('Unsettled ' + id)
      },
      { id, x, z },
    )
    results.push(result)
    console.log(result)
  }
  assert.deepEqual(errors, [])
} finally {
  console.log(errors.slice(0, 2))
  await b.close()
}
