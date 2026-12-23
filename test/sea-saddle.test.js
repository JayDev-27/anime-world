import test from 'node:test'
import assert from 'node:assert/strict'
import { canalWater, sailing } from '../src/world/one-piece/maps/access.js'
import { driftAt, laneAt } from '../src/world/one-piece/maps/harbour.js'
import {
  ashore,
  bankSpot,
  callSpot,
  gap,
  haulIn,
  hop,
  nearest,
  overside,
  seat,
} from '../src/world/one-piece/maps/saddle.js'
import { landing, streetHeight, walkable } from '../src/world/one-piece/maps/route.js'
import { dive, moorings, passable, stroke } from '../src/world/one-piece/maps/swim.js'
import { railEnds } from '../src/world/one-piece/maps/shallows.js'
import { service } from '../src/world/one-piece/maps/express.js'

test('lane, loose and moored bulls never swim through each other', () => {
  for (const center of [-60, 0, 60])
    for (let i = 0; i < 180; i++) {
      const a = (i * Math.PI) / 90
      const lane = laneAt(center, 1, a)
      for (let j = 0; j < 180; j += 3) {
        const b = (j * Math.PI) / 90
        assert.ok(gap(lane, driftAt(center, b)) > 0, `loose ${center} ${a} ${b}`)
        assert.ok(gap(lane, laneAt(center, -1, b)) > 0, `lanes ${center} ${a} ${b}`)
      }
      if (!center)
        for (const [x, z, yaw] of moorings)
          for (const s of [-1, 1]) assert.ok(gap(laneAt(0, s, a), { x, z, yaw }) > 0)
    }
})

test('a rider bumps into other bulls, slides along them and can always pull away', () => {
  const other = { x: 0, z: 30, yaw: 0 }
  const p = { x: 0.3, z: 45, yaw: 0 }
  for (let i = 0; i < 200; i++) sailing({}, p, 0.2, 0, [other])
  assert.ok(gap(p, other) >= 0 && p.z > 34)
  // Turning on the spot beside one pushes the two apart.
  Object.assign(p, { x: 2.6, z: 30, yaw: 0 })
  for (let i = 0; i < 160; i++) {
    p.yaw += 0.02
    sailing({}, p, 0, 0, [other])
  }
  assert.ok(gap(p, other) > -0.15)
  const before = gap(p, other)
  p.yaw = Math.atan2(other.x - p.x, other.z - p.z)
  for (let i = 0; i < 20; i++) sailing({}, p, 0.2, 0, [other])
  assert.ok(gap(p, other) > before + 1)
})

test('stepping ashore is a leap onto real ground, and far from land the rider slips into the water', () => {
  let banks = 0
  for (const [x, z] of [
    [7, 50],
    [-7, 20],
    [-55.5, 50],
    [55.5, 28],
    [-20, 96.5],
  ])
    for (const yaw of [0, 1.6, 3.1]) {
      const to = ashore({ x, z, yaw })
      assert.ok(to && walkable(to.x, to.z), `${x},${z}`)
      assert.equal(to.y, streetHeight(to.x, to.z))
      const path = hop({ x, y: seat, z }, to)
      assert.ok(path.duration > 0.6 && path.duration < 2)
      let last = path.at(0)
      for (let t = 0; t <= path.duration + 0.02; t += 0.02) {
        const now = path.at(t)
        // No jump between frames: the traveler is carried, never teleported.
        assert.ok(Math.hypot(now.x - last.x, now.z - last.z) < 0.35)
        assert.ok(Math.abs(now.y - last.y) < 0.35)
        last = now
      }
      assert.ok(last.done && Math.abs(last.x - to.x) + Math.abs(last.y - to.y) < 1e-9)
      banks++
    }
  assert.equal(banks, 15)
  for (const p of [
    { x: 0, z: 141, yaw: 0 },
    { x: 300, z: 250, yaw: 1 },
    { x: 0, z: 85, yaw: 0 },
    { x: -60, z: 85, yaw: 0 },
  ]) {
    assert.equal(ashore(p), null)
    const water = overside(p, passable)
    assert.ok(water && passable(water.x, water.z))
  }
})

test('swimmers can climb onto a bull beside them or call one anywhere in open water', () => {
  const bull = { x: 4.6, z: 30, yaw: Math.PI }
  assert.equal(nearest({ x: 2.6, z: 31 }, [bull]), bull)
  assert.equal(nearest({ x: -2, z: 31 }, [bull]), null)
  for (const [x, z] of [
    [0, 40],
    [-60, 30],
    [60, 50],
    [0, 86],
    [0, 130],
    [300, 250],
    [960, -123],
  ])
    for (const heading of [0, 1.2, 3, 4.6]) {
      const at = callSpot({ x, z }, heading, [])
      assert.ok(at && canalWater(at.x, at.z), `${x},${z}`)
      const path = haulIn({ x, z }, at)
      const end = path.at(path.duration)
      assert.ok(Math.hypot(end.x - at.x, end.z - at.z) < 1e-6 && Math.abs(end.y - seat) < 1e-6)
    }
  // It never surfaces inside another bull.
  const at = callSpot({ x: 0, z: 40 }, 0, [{ x: 2.1, z: 40, yaw: 0 }])
  assert.ok(gap(at, { x: 2.1, z: 40, yaw: 0 }) > 0)
  // From the bank the bull waits beside the rider, clear of those moored there.
  const moored = moorings.map(([x, z, yaw]) => ({ x, z, yaw }))
  for (const [x, z] of [
    [12, 60],
    [-12, 54],
    [-51, 30],
    [69, 24],
  ]) {
    const center = landing(x, z)
    const spot = bankSpot({ x, z, yaw: 0 }, center, moored)
    assert.ok(spot && moored.every((b) => gap(spot, b) > 0))
    assert.equal(Math.sign(spot.x - center), Math.sign(x - center))
  }
})

test('a moored bull stops a swimmer only while it is there', () => {
  const [x, z, yaw] = moorings[2]
  const swim = (boats) => {
    const p = { x: x + 3, z }
    const state = dive(p, null, { ...p })
    state.duration = 0
    for (let i = 0; i < 120; i++) stroke(p, state, -0.05, 0, 1 / 30, boats)
    return p.x - x
  }
  assert.ok(swim([{ x, y: z, yaw }]) > 1.1)
  assert.ok(swim([]) < 0)
})

test('the rails begin clear of the canal arch and still carry the whole train', () => {
  assert.equal(railEnds[0], 10)
  // The rear engine wheels of an arriving train run nearest the end.
  let nose = Infinity
  for (let t = 0; t <= 27; t += 0.1) nose = Math.min(nose, service(1, t).engine - 10)
  assert.ok(nose > railEnds[0], String(nose))
  for (let x = -5; x <= 5; x += 0.5) assert.ok(canalWater(x, 96))
})
