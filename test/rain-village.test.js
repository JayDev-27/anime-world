import assert from 'node:assert/strict'
import test from 'node:test'
import { roamMotion } from '../src/shared/roam-motion.js'
import { world } from '../src/world/naruto/maps/journeys.js'
import { street } from '../src/world/naruto/maps/rain/iron.js'
import { flood } from '../src/world/naruto/maps/rain/canals.js'
import { rainStops } from '../src/world/naruto/maps/rain/network.js'

const swing = { held: false, x: 0, z: 0 }
function walk(x, z, y = street, hz = 60) {
  const m = roamMotion(world)
  m.place(x, z, 0, y)
  const { body } = m
  return (u, v, target = street, wade = false) => {
    const dist = () => Math.hypot(u - body.x, v - body.z)
    let frames = hz * (dist() / 2 + 2)
    while (dist() > 0.01 && frames-- > 0) {
      const f = Math.min(hz / 4.8, 1 / dist())
      m.move(1 / hz, { dx: (u - body.x) * f, dz: (v - body.z) * f, swing })
      if (!wade) assert.ok(body.swim < 0.05, 'Unexpected swim at ' + JSON.stringify(body))
    }
    assert.ok(dist() < 0.02, 'Cannot reach ' + [u, v] + ' from ' + JSON.stringify(body))
    for (let i = 0; i < hz; i++) m.move(1 / hz, { dx: 0, dz: 0, swing })
    assert.ok(Math.abs(body.y - target) < 0.05, [u, v] + ' floor ' + body.y + ' expected ' + target)
    return { ...body }
  }
}

test('Every new Rain stop has headroom, contact and a distinct arrival name', () => {
  for (const [id, , x, z, , , level] of rainStops) {
    const y = world.floor(x, z, level)
    assert.ok(Math.abs(y - level) < 0.02, id)
    assert.ok(y + 1.78 < world.ceiling(x, z, y), id)
    assert.ok(world.obstacle(x, z, 0.32, y) <= y + 0.44, id)
    assert.equal(world.stops.filter(row => row[0] === id).length, 1)
  }
})

test('Cross the port, rescue hall and flood stairs at walking speed in both directions', () => {
  for (const hz of [30, 60, 120]) {
    const go = walk(220, 194, street, hz)
    go(98, 194)
    go(220, 194)
    go(342, 194, flood)
    go(220, 194)
  }
})

test('Walk north through both cuts in the old port, through the base and back to the east spillway', () => {
  const go = walk(220, 194)
  for (const x of [184, 256]) {
    go(x, 194)
    go(x, 141)
    go(220, 141)
    go(220, 67)
    go(278, 67)
    go(278, 112)
    go(342, 112)
    go(342, 194, flood)
    go(220, 194)
  }
})

test('Reach the gallery by the switchback stairs and descend without flight', () => {
  const go = walk(220, 110)
  go(194, 110)
  go(194, 61, street + 10)
  go(188, 61, street + 10)
  go(188, 91, street + 20)
  go(220, 91, street + 20)
  go(188, 91, street + 20)
  go(188, 61, street + 10)
  go(194, 61, street + 10)
  go(194, 110)
  go(220, 110)
})

test('The west bank has a walkable route and swimming stairs', () => {
  const go = walk(98, 194)
  go(125, 194)
  assert.ok(go(125, 224, -3.13, true).swim > 0.9)
  go(125, 194, street, true)
  go(125, 153)
  go(111, 153)
  go(111, 110)
  go(220, 110)
})

test('Flight can land at every new stop and on high walkable caps', () => {
  const m = roamMotion(world)
  for (const [id, , x, z, yaw, , level] of [...rainStops,
    ['shelter crown', '', 249, 67, 0, 0, street + 44],
    ['sluice roof', '', 99, 186, 0, 0, street + 14.86],
    ['aerial', '', 220, 61, 0, 0, street + 142.58]]) {
    m.place(x, z, yaw, level)
    for (let j = 0; j < 128; j++) {
      m.move(1 / 60, { dx: 0, dz: 0, toggle: j === 0, rise: j < 49 ? 1 : -1, swing })
      if (j === 27) assert.ok(m.body.flying && m.body.y > level + 0.5, id)
    }
    assert.equal(m.body.flying, false, id)
    assert.ok(Math.abs(level - m.body.y) < 0.01, id + ' landed at ' + m.body.y)
  }
})

test('New local guides stand in the clear at their real floor level', () => {
  for (const [name, x, z, , expected] of world.people.filter(([id]) => ['Sachi', 'Ren', 'Kiyo', 'Gen'].includes(id))) {
    const y = world.floor(x, z, expected)
    assert.ok(Math.abs(y - expected) < 0.01, name)
    assert.ok(world.obstacle(x, z, 0.49, y) <= y + 0.44, name)
  }
})
