import test from 'node:test'
import assert from 'node:assert/strict'
import { leapTarget, mantle, nearestBank, plunge } from '../src/shared/mantle.js'
import { rig } from '../src/shared/traveler.js'
import { crossings, walkable, waterways } from '../src/world/one-piece/maps/route.js'
import { covered, leapEntry, swimmable } from '../src/world/one-piece/maps/swim.js'

// Dry ground for z below zero, a kerb to 0.4, water beyond it.
const dry = (x, z) => z < 0
const wet = (x, z) => z > 0.4

test('a swimmer finds the bank in any direction and never one out of reach', () => {
  for (const yaw of [0, 1.5, Math.PI, -2]) {
    const bank = nearestBank(0, 2, yaw, dry)
    assert.ok(bank, String(yaw))
    assert.ok(dry(bank.to.x, bank.to.z))
    assert.ok(bank.edge.z < 0 && bank.edge.z > -0.2)
  }
  assert.equal(nearestBank(0, 9, Math.PI, dry), null)
})

test('a climb refuses a barrier thicker than the traveler can cross', () => {
  assert.ok(nearestBank(0, 2, Math.PI, dry, 4.6, wet))
  const wide = (x, z) => z > 1.8
  assert.equal(nearestBank(0, 2, Math.PI, dry, 4.6, wide), null)
})

test('climbing out starts in the water, ends standing and never jumps', () => {
  const from = { x: 0, y: -1.2, z: 2 },
    top = 1.4
  const bank = nearestBank(from.x, from.z, Math.PI, dry)
  const path = mantle(from, bank, top)
  let last = path.at(0)
  assert.ok(Math.hypot(last.x - from.x, last.y - from.y, last.z - from.z) < 0.02)
  let done = false
  for (let t = 0; t < 6 && !done; t += 1 / 60) {
    const now = path.at(t)
    assert.ok(Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z) < 0.16, String(t))
    done = now.done
    last = now
  }
  assert.ok(done)
  assert.ok(Math.abs(last.y - top) < 1e-6)
  assert.ok(Math.hypot(last.x - bank.to.x, last.z - bank.to.z) < 1e-6)
})

test('a jump becomes a dive only when it heads for water', () => {
  const target = leapTarget(0, -0.5, 0, 1, wet)
  assert.ok(wet(target.x, target.z))
  assert.equal(leapTarget(0, -0.5, 0, -1, wet), null)
  assert.equal(leapTarget(0, -0.5, 0, 0, wet), null)
  const dive = plunge({ x: 0, y: 1, z: -0.5 }, { ...target, y: -1 })
  assert.ok(dive.at(dive.duration / 3).y > 1)
  const end = dive.at(dive.duration)
  assert.ok(end.done && Math.abs(end.y + 1) < 1e-9)
})

test('every canal bridge can be jumped from into open water, with a way back out', () => {
  for (const b of crossings)
    for (const c of waterways)
      for (const x of [-5, 0, 5])
        for (const dz of [-1, 1]) {
          const from = { x: c + x, z: b, yaw: 0 }
          if (!walkable(from.x, from.z)) continue
          const to = leapEntry(from, 0, dz)
          assert.ok(to, `${c + x},${b}`)
          assert.ok(swimmable(to.x, to.z) && !covered(to.x, to.z))
        }
})

test('a resting traveler breathes without dancing', () => {
  const { pose, bones } = rig(376, 'passenger', true)
  const range = (read) => {
    let low = Infinity,
      high = -Infinity
    for (let t = 1; t < 21; t += 1 / 30) {
      pose(t, { x: 0, y: 0, z: 0, yaw: 0, gait: 0, trek: true, task: 'travel' })
      low = Math.min(low, read())
      high = Math.max(high, read())
    }
    return high - low
  }
  assert.ok(range(() => bones.chest.rotation.y) < 0.02)
  assert.ok(range(() => bones.chest.rotation.z) < 0.02)
  assert.ok(range(() => bones.hips.position.x) < 0.01)
  assert.ok(range(() => bones.head.rotation.y) < 0.15)
  const still = range(() => bones.chest.rotation.x)
  assert.ok(still > 0.01 && still < 0.05)
})
