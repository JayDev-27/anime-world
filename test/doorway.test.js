import test from 'node:test'
import assert from 'node:assert/strict'
import { leafGeometry, walkOut, walkThrough } from '../src/shared/doorway.js'
import { doorSpec as leafDoor } from '../src/world/naruto/maps/doors.js'
import { doorSpec as sandDoor, civicSpecs } from '../src/world/naruto/maps/sand/doors.js'
import { doorSpec as seaDoor } from '../src/world/one-piece/maps/doors.js'
import { insideKeelhouse, keelhouse } from '../src/world/one-piece/maps/keelhouse-plot.js'
import { civicDoors } from '../src/world/one-piece/maps/precinct.js'
import { buildings, free } from '../src/world/naruto/maps/city.js'
import { obstruction } from '../src/world/naruto/maps/sand/collision.js'
import { walkable } from '../src/world/one-piece/maps/route.js'
import { addresses } from '../src/world/one-piece/maps/access.js'
import { city } from '../src/world/one-piece/maps/city.js'
import { Scene } from 'three/webgpu'

const spec = {
  x: 4,
  y: 2,
  z: -3,
  dx: 0,
  dz: 1,
  w: 1.5,
  h: 2.6,
  style: 'panel',
  paint: 0x884422,
  trim: 0x221100,
  metal: 0xddaa44,
}

test('a crossing walks without a jump and passes only through an open door', () => {
  for (const from of [
    { x: 4, z: 0 },
    { x: 5.9, z: -1.8 },
    { x: 1.2, z: 2 },
  ]) {
    const path = walkThrough(spec, from)
    let last = path.at(0)
    assert.ok(Math.hypot(last.x - from.x, last.z - from.z) < 1e-9)
    for (let t = 0; t <= path.total + 0.01; t += 1 / 120) {
      const now = path.at(t)
      assert.ok(Math.hypot(now.x - last.x, now.z - last.z) < 0.056)
      assert.ok(now.open >= last.open)
      if (now.z < spec.z + 0.9) assert.equal(now.open, 1)
      last = now
    }
    assert.ok(last.done && last.veil)
    assert.ok(Math.abs(last.x - spec.x) < 1e-6 && last.z < spec.z)
  }
})

test('leaving walks back out to the same doorstep and climbs down any sill', () => {
  const raised = { ...spec, y: 2.6, rise: 0.6, clear: 2.25 }
  const out = walkOut(raised)
  const first = out.at(0),
    last = out.at(out.total)
  assert.ok(first.z < spec.z && last.z > spec.z + 1)
  assert.ok(Math.abs(first.rise - 0.6) < 1e-9)
  assert.equal(last.rise, 0)
  assert.ok(Math.abs(first.ground - 2) < 1e-9)
})

test('the two leaves mirror each other and keep outward faces', () => {
  for (const style of ['panel', 'glazed', 'lattice', 'slat', 'studded']) {
    const volume = [-1, 1].map((side) => {
      const g = leafGeometry({ ...spec, style }, side)
      const p = g.attributes.position.array
      let v = 0
      for (let i = 0; i < p.length; i += 9) {
        const [a, b, c, d, e, f, m, n, o] = p.slice(i, i + 9)
        v += (a * (e * o - f * n) - b * (d * o - f * m) + c * (d * n - e * m)) / 6
      }
      g.computeBoundingBox()
      assert.ok(side < 0 ? g.boundingBox.min.x > -0.01 : g.boundingBox.max.x < 0.01)
      assert.ok(g.boundingBox.max.y < spec.h + 0.05)
      return v
    })
    assert.ok(volume[0] > 0)
    assert.ok(Math.abs(volume[0] - volume[1]) < 1e-4)
  }
})

test('every enterable building has a door that faces the street', () => {
  const doors = [
    ...buildings.map(leafDoor).filter(Boolean),
    ...civicSpecs(),
    ...civicDoors.map(seaDoor),
    sandDoor({ id: 'x', x: 0, z: 0, r: 5, yaw: 1 }),
  ]
  assert.ok(doors.length > 150)
  for (const d of doors) {
    for (const key of ['x', 'y', 'z', 'w', 'h']) assert.ok(Number.isFinite(d[key]), key)
    assert.ok(Math.abs(Math.hypot(d.dx, d.dz) - 1) < 1e-9)
    assert.ok(d.w > 1 && d.h > 1.8)
  }
})

test('the Keelhouse steps are solid and the quay around them is not', () => {
  assert.ok(insideKeelhouse(keelhouse.x + 7.5, keelhouse.z))
  assert.ok(insideKeelhouse(keelhouse.x + 7.1, keelhouse.z + 2.05))
  assert.ok(!insideKeelhouse(keelhouse.x + 8.3, keelhouse.z))
  assert.ok(!insideKeelhouse(keelhouse.x + 7.5, keelhouse.z + 3.5))
})

test('control returns on open ground outside every door', () => {
  const directory = addresses()
  const before = globalThis.document
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    city(new Scene(), { value: 0 }, directory)
  } finally {
    if (before) globalThis.document = before
    else delete globalThis.document
  }
  const whole = new Set()
  const groups = {
    leaf: [buildings.map(leafDoor).filter(Boolean), free],
    sand: [civicSpecs(), (x, z) => !obstruction(x, z, 0, whole)],
    // Rear doors over the outer channel cannot be reached on foot.
    sea: [
      [...directory.doors, ...civicDoors]
        .filter((d) =>
          Array.from({ length: 35 }, (_, i) => i / 10).some((v) =>
            walkable(d.x + d.dx * v, d.z + d.dz * v),
          ),
        )
        .map(seaDoor),
      walkable,
    ],
  }
  for (const [realm, [doors, open]] of Object.entries(groups)) {
    const shut = doors.filter((d) => {
      const path = walkOut(d)
      const { x, z } = path.at(path.total)
      return !open(x, z)
    })
    assert.deepEqual(
      shut.map((d) => [d.x, d.z].map(Math.round).join()),
      [],
      `${realm}: ${shut.length} of ${doors.length}`,
    )
  }
})
