import { createHash } from 'node:crypto'
import { wardRoutes, sample } from '../src/world/naruto/maps/sand/routine.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { terraces } from '../src/world/naruto/maps/sand/terraces.js'
import { advance, ground } from '../src/world/naruto/maps/sand/route.js'
import { city, dome, roads } from '../src/world/naruto/maps/sand/basin.js'
import { contactField } from '../src/world/naruto/maps/sand/surface.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
test('Every overlook is reachable by stair and ramp without moving any street prop', () => {
  const { blocked } = plan()
  for (const a of terraces) {
    for (const u of [-4, 0, 4]) {
      const d = a.run / 2 + 1
      const x = a.x + u * a.c + d * a.s,
        z = a.z - u * a.s + d * a.c
      assert.equal(ground(x, z), 0)
      const end = advance(x, z, 0, -2 * d * a.s, -2 * d * a.c, false, blocked)
      assert.equal(end.y, a.h, JSON.stringify(a))
      assert.ok(
        Math.hypot(end.x - x + 2 * d * a.s, end.z - z + 2 * d * a.c) < 0.001,
      )
    }
  }
  const entry = advance(dome.x, dome.z + 42, 0, 0, -13, false, blocked)
  assert.equal(entry.y, 1.28)
})
test('Exterior occlusion covers every surveyed lot and fades outside town', () => {
  const map = contactField()
  assert.equal(map[0], 0)
  for (const { x, z } of city)
    assert.ok(map[Math.round(z + 1140) * 1280 + Math.round(x + 640)] > 125)
})
test('Expanded lots match the revised radial survey, dimensions and street widths', () => {
  const survey = [
    city.map((a) => [a.id, a.x, a.z, a.r, a.h, a.yaw]),
    roads.map((r) => [r.width, r]),
  ]
  // ARM and x64 differ in the last bits of generated road coordinates.
  // Compare the whole survey at 1e-8 precision without rounding gameplay data.
  const snapshot = JSON.stringify(survey, (_, value) =>
    typeof value === 'number' ? Number(value.toFixed(8)) : value,
  )
  assert.equal(
    createHash('sha256').update(snapshot).digest('hex'),
    '2099203ad33fff0046eb68b3fbf5b95078c9b00438881e6ac0a0fac146862918',
  )
})
test('Existing guards cover one crossing in every ward', () => {
  const guards = wardRoutes().filter((p) => p.roof)
  assert.equal(guards.length, 12)
  assert.equal(new Set(guards.map((p) => p.roof.a.ward)).size, 12)
  for (const guard of guards) {
    assert.ok(guard.guard)
    for (let t = 0; t < 360; t += 3) {
      const { x, y, z } = sample(guard, t)
      assert.equal(y, guard.roof.a.h)
      assert.equal(ground(x, z, y), y)
    }
  }
})

test('Expanded buildings fill the wards while retaining alley clearance', () => {
  const area = city.reduce((sum, a) => sum + Math.PI * a.r ** 2, 0)
  assert.ok(area > 150000 && area < 155000)
  const lots = city.filter(a => a.ward !== undefined)
  assert.ok(lots.length > 350)
  for (const a of lots) {
    for (const b of city) {
      if (a === b) continue
      const gap = Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r
      assert.ok(gap >= 3.29, `${a.id} to ${b.id} leaves ${gap} m`)
    }
  }
})
