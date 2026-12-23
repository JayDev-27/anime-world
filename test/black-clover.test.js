import assert from 'node:assert/strict'
import test from 'node:test'
import * as plan from '../src/world/black-clover/maps/plan.js'

const { barred, blocked, ground, lots, places, roads, stops, way } = plan

test('every stop of the kingdom stands on open ground', () => {
  for (const s of [...stops, plan.gate]) assert.ok(!barred(s.x, s.z, 0.6), s.id ?? 'gate')
})
test('every road can be walked from end to end without a wall or a cliff', () => {
  for (const { name, line } of roads)
    for (let i = 0; i + 1 < line.length; i++)
      for (let t = 0; t < 1; t += 0.1) {
        const x = plan.lerp(line[i][0], line[i + 1][0], t),
          z = plan.lerp(line[i][1], line[i + 1][1], t)
        // The path ends at the door of a landmark, never inside a house.
        assert.ok(!blocked(x, z, 0.4), `${name} at ${x.toFixed(0)}, ${z.toFixed(0)}`)
        assert.ok(plan.grade(x, z) < 1.1, `${name} is a cliff at ${x.toFixed(0)}, ${z.toFixed(0)}`)
      }
})
test('houses keep off the roads and off each other', () => {
  for (const [i, a] of lots.entries()) {
    assert.ok(way(a.x, a.z).d > 2.6, `${a.style} on a road at ${a.x | 0}, ${a.z | 0}`)
    for (const b of lots.slice(i + 1))
      assert.ok(
        Math.hypot(a.x - b.x, a.z - b.z) > 6.4,
        `${a.style} at ${a.x | 0}, ${a.z | 0} meets ${b.style} at ${b.x | 0}, ${b.z | 0}`,
      )
  }
})
test('places keep the map of the kingdom: height falls from the castle to Hage and the sea', () => {
  const at = (id) => ground(places[id].x, places[id].z)
  const city = ground(100, 0)
  assert.ok(at('castle') > city && city > at('kikka') && at('kikka') > at('nean'))
  assert.ok(at('nean') > at('hage'))
  assert.ok(ground(235, 420) < plan.sea)
  assert.ok(lots.length > 450)
})
test('the ground has no holes and matches the grid it is drawn from', () => {
  for (const v of plan.field) assert.ok(Number.isFinite(v))
  for (const [x, z] of [
    [0, 0],
    [30, -300],
    [-300, 90],
  ])
    assert.ok(Math.abs(ground(x, z) - plan.field[(z / 3 + 288) * 577 + x / 3 + 288]) < 0.001)
})
