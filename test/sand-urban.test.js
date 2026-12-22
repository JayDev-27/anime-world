import assert from 'node:assert/strict'
import test from 'node:test'
import { city, roads, outer, addresses, outlying } from '../src/world/naruto/maps/sand/basin.js'
import { houses, ground, advance, destinations } from '../src/world/naruto/maps/sand/route.js'
import { bridges } from '../src/world/naruto/maps/sand/links.js'
import { serviceWorkers } from '../src/world/naruto/maps/sand/life.js'
import { dispatch } from '../src/world/naruto/maps/sand/mission.js'
test('One layout and one government crown retain every old address and travel index', () => {
  assert.equal(new Set(city.map((a) => a.id)).size, city.length)
  assert.equal(city.filter((a) => a.venue || a.open).length, 103)
  assert.equal(city.filter((a) => /Kazekage/.test(a.name)).length, 1)
  assert.equal(houses.filter((a) => a.z >= -65).length, 10)
  assert.equal(new Set(houses.map((a) => a.venue.id)).size, 42)
  const approach = outer.filter((a) => a.z > -80)
  assert.ok(approach.length >= 12 && approach.length <= 32)
  assert.ok(city.length - outlying.length <= 440)
  assert.ok(city.length >= 450 && city.length <= 500)
  assert.equal(addresses.length, 60)
  assert.equal(destinations[48][0], 'Kazekage Residence')
  for (let checkpoint = 0; checkpoint < 107; checkpoint++) {
    const m = dispatch({
      getItem: () =>
        JSON.stringify({ version: 1, checkpoint, phase: 5, seals: 31 }),
    })
    assert.equal(m.data.checkpoint, checkpoint)
    const [, z, x = 0] = destinations[checkpoint]
    assert.equal(ground(x, z), 0, destinations[checkpoint][0])
  }
})
test('Road centerlines and reassigned workers never cross buildings', () => {
  for (const road of roads)
    for (let j = 1; j < road.length; j++) {
      const [x, z] = road[j - 1],
        [u, v] = road[j]
      const n = Math.ceil(Math.hypot(u - x, v - z) * 4)
      for (let k = 0; k <= n; k++)
        assert.equal(ground(x + ((u - x) * k) / n, z + ((v - z) * k) / n), 0)
    }
  for (const [, x, z] of serviceWorkers)
    for (let i = -9; i <= 8; i += 0.05) assert.equal(ground(x, z + i), 0)
})
test('Roof links support crossing, backtracking and walking underneath', () => {
  assert.ok(bridges.length >= 20)
  for (const { a, b } of bridges) {
    for (const [p, q] of [
      [a, b],
      [b, a],
    ]) {
      const next = advance(p.x, p.z, p.h, q.x - p.x, q.z - p.z)
      assert.ok(Math.hypot(next.x - q.x, next.z - q.z) < 0.01)
      assert.equal(next.y, q.h)
    }
    const d = Math.hypot(b.x - a.x, b.z - a.z)
    const mid = (d + a.r - b.r) / 2 / d
    assert.equal(ground(a.x + (b.x - a.x) * mid, a.z + (b.z - a.z) * mid), 0)
  }
})

test('All walk-in houses admit off-center approaches on both sides of the steps', () => {
  for (const a of houses)
    for (const offset of [-1, 0, 1]) {
      let y = 0
      for (let i = 0; i <= 80; i++) {
        const x = a.x - a.entry * (a.r + 2 - i * 0.05)
        const next = ground(x, a.z + offset, y)
        assert.ok(Math.abs(next - y) < 0.1, a.id)
        y = next
      }
      assert.equal(y, 0.24)
    }
})
