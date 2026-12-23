/* global window,console */
import process from 'node:process'
// Plays the Clover Kingdom: walk, talk, take a grimoire, fly, land, swim, map.
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { placed, rooms, within } from '../src/world/black-clover/maps/plan.js'

const shots = process.env.SHOTS
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const p = await b.newPage({ viewport: { width: 1600, height: 900 } })
p.setDefaultTimeout(20000)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
const stats = () => p.evaluate(() => window.kingdomStats())
const pose = (...a) => p.evaluate((a) => window.kingdomPose(...a), a)
const key = (k) => p.keyboard.press(k, { delay: 60 })
const shot = (name) => shots && p.screenshot({ path: `${shots}/clover-${name}.jpg`, quality: 88 })
const hold = async (k, ms) => {
  await p.keyboard.down(k)
  await p.waitForTimeout(ms)
  await p.keyboard.up(k)
}
try {
  // Come through the gate: the portal is behind and the kingdom ahead.
  await p.goto(
    (process.env.CLOVER || 'http://localhost:5174/') +
      '?realm=black-clover&gate=clover&traveler=male',
  )
  await p.waitForFunction(() => window.kingdomStats, null, { timeout: 90000 })
  await p.waitForTimeout(1500)
  const start = await stats()
  assert.ok(start.z > -704, 'arrives south of the gate')
  await shot('arrival')
  await hold('KeyW', 1500)
  const walked = await stats()
  assert.ok(walked.z > start.z + 3, 'forward leads away from the portal')

  // A resident answers.
  await pose(5.1 - 1.7, -346, -Math.PI / 2)
  await p.waitForFunction(() => window.kingdomStats().near === 'grocer')
  await key('f')
  await p.waitForFunction(() => window.kingdomStats().conversation === 'grocer')
  await p.waitForTimeout(1200)
  await shot('talk')
  const line = await p.textContent('#speech p')
  await key('1')
  assert.notEqual(await p.textContent('#speech p'), line)
  await key('Escape')
  assert.equal((await stats()).conversation, null)

  // Walk in through a door and out again, in every kind of building.
  const doors = ['church', 'school', 'cathedral', 'knights', 'parliament', 'kira', 'common', 'dawn']
  const homes = [...new Set(rooms.filter((r) => r.home).map((r) => r.home.style))]
  for (const r of [
    ...doors.map((id) => rooms.find((r) => r.id === id)),
    ...homes.map((style) => rooms.find((r) => r.home?.style === style && !r.gaps[0][0])),
  ]) {
    const [, at, , depth] = r.gaps[0]
    const name = r.id ?? r.home.style
    const out = placed(r, at, r.d / 2 + depth + 1.6)
    await pose(...out, r.yaw)
    await p.waitForTimeout(500)
    await p.keyboard.down('KeyW')
    const inside = await p
      .waitForFunction(
        ([x, z, sin, cos, line]) => {
          const s = window.kingdomStats()
          return (s.x - x) * sin + (s.z - z) * cos < line
        },
        [r.x, r.z, Math.sin(r.yaw), Math.cos(r.yaw), r.d / 2 - 0.7],
        { timeout: 6000 },
      )
      .catch(() => null)
    await p.keyboard.up('KeyW')
    assert.ok(inside, `walks into ${name}`)
    const s = await stats()
    assert.equal(within(s.x, s.z)?.room.kind, r.kind)
    if (r.id) await shot('in-' + name)
    await pose(...placed(r, at, r.d / 2 - 0.7), r.yaw + Math.PI)
    await p.waitForTimeout(300)
    await p.keyboard.down('KeyW')
    const left = await p
      .waitForFunction(
        ([x, z, sin, cos, line]) => {
          const s = window.kingdomStats()
          return (s.x - x) * sin + (s.z - z) * cos > line
        },
        [r.x, r.z, Math.sin(r.yaw), Math.cos(r.yaw), r.d / 2 + depth + 0.3],
        { timeout: 6000 },
      )
      .catch(() => null)
    await p.keyboard.up('KeyW')
    assert.ok(left, `walks out of ${name}`)
  }

  // Knock somebody down. They come back on their feet, in the same spot.
  const bodies = () =>
    p.evaluate(() => {
      const list = []
      window.kingdomScene.traverse((o) => {
        if (!o.isSkinnedMesh || !o.visible || !o.parent.visible) return
        const m = o.parent.matrixWorld.elements
        list.push([m[12], m[13], m[14], m[5]].map((v) => +v.toFixed(2)))
      })
      return list
    })
  await pose(5.1 - 1.7, -346, -Math.PI / 2)
  await p.waitForFunction(() => window.kingdomStats().near === 'grocer')
  const spotOf = async () => (await bodies()).find(([x, , z]) => Math.hypot(x - 5.1, z + 346) < 1.6)
  const stood = await spotOf()
  assert.ok(stood[3] > 0.9)
  for (let i = 0; i < 4; i++) {
    await key('x')
    await p.waitForTimeout(420)
    if (((await spotOf())?.[3] ?? 1) < 0.5) break
    await p.mouse.click(800, 450)
    await p.waitForTimeout(500)
  }
  await shot('fallen')
  await pose(5.1 - 9, -346, -Math.PI / 2)
  await p.waitForTimeout(15500)
  assert.deepEqual(await spotOf(), stood, 'the grocer stands again where they stood')
  await shot('risen')

  // The tower gives out one grimoire.
  await pose(56, -694, 2)
  await p.waitForSelector('#receive:not([hidden])')
  await key('f')
  await p.waitForFunction(() => window.kingdomStats().grimoire)
  await p.waitForTimeout(700)
  await shot('grimoire-falls')
  await p.waitForTimeout(3200)
  await shot('grimoire')

  // Attack: the shared combat works on foot.
  await pose(0, -386, Math.PI)
  await p.mouse.click(800, 450)
  await p.waitForTimeout(260)
  await shot('strike')
  await p.waitForTimeout(1200)

  // Broom: up, along, down again.
  await key('b')
  await p.waitForFunction(() => window.kingdomStats().flying)
  await hold('Space', 1500)
  const high = await stats()
  assert.ok(high.y > 46, 'climbs with Space, at ' + high.y)
  await p.keyboard.down('KeyW')
  await p.waitForTimeout(1800)
  await shot('broom')
  await p.keyboard.up('KeyW')
  const along = await stats()
  assert.ok(Math.hypot(along.x - high.x, along.z - high.z) > 14, 'flies forward')
  await pose(0, -386, Math.PI, 0.1, 50)
  await key('b')
  await p.waitForFunction(() => !window.kingdomStats().flying)
  assert.ok(Math.abs((await stats()).y - 40) < 0.4, 'lands on the street')

  // A wall stops a broom that flies into it.
  await pose(60, -200, Math.PI, 0.1, 62)
  await p.keyboard.down('KeyW')
  await p.waitForTimeout(3500)
  await p.keyboard.up('KeyW')
  await shot('wall')
  const wall = await stats()
  assert.ok(Math.hypot(wall.x, wall.z) > 165, 'the city wall is solid from the air')

  // The sea.
  await pose(225, 372, Math.PI)
  await p.keyboard.down('KeyW')
  await p.waitForFunction(() => window.kingdomStats().swim > 0.8)
  await p.waitForTimeout(900)
  await shot('swim')
  await p.keyboard.up('KeyW')

  // Map opens, travels, and closes.
  await key('m')
  await p.waitForSelector('#ridge-atlas:not([hidden])')
  await p.waitForTimeout(500)
  await shot('map')
  await p.click('[data-stop=castle]')
  await p.waitForFunction(() => Math.abs(window.kingdomStats().z + 24) < 1)
  await p.waitForTimeout(700)

  // Night.
  await p.click('#light', { force: true })
  await p.waitForTimeout(3600)
  await shot('night-castle')
  await pose(0, -386, Math.PI)
  await p.waitForTimeout(1500)
  await shot('night-street')
  await key('v')
  await p.waitForTimeout(900)
  await shot('first-person')
  assert.deepEqual(errors, [])
  console.log('clover ok', JSON.stringify(await stats()))
} catch (e) {
  await shot('failure')
  console.log(errors.slice(0, 4))
  throw e
} finally {
  await b.close()
}
