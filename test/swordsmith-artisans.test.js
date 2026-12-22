import assert from 'node:assert/strict'
import test from 'node:test'
import { walkingRoute } from '../src/world/demon-slayer/character/artisans.js'
import { blocked } from '../src/world/demon-slayer/maps/route.js'

test('Street walkers yield to someone standing on either lane, clear the lamp row and return', () => {
  for (const x of [-2.15, 2.15]) {
    const player = { x, z: 12 }
    let near = false
    let avoid = 0
    for (let frame = 0; frame < 1400; frame++) {
      const route = walkingRoute(0, frame / 10, player, avoid)
      avoid = route.avoid
      assert.ok(!blocked(route.x, route.z))
      assert.ok(Math.abs(route.x) < 3.2)
      assert.ok(Math.hypot(route.x - x, route.z - 12) > 0.94)
      if (route.avoid) near = true
    }
    assert.ok(near)
    assert.equal(avoid, 0)
  }
})
