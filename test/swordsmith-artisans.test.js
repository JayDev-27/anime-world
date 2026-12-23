import assert from 'node:assert/strict'
import test from 'node:test'
import { Object3D } from 'three/webgpu'
import { heading, walkingRoute } from '../src/world/demon-slayer/character/artisans.js'
import { blocked, buildings } from '../src/world/demon-slayer/maps/route.js'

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

test('Every smith faces the anvil, whichever side of the street the forge is on', () => {
  const forges = buildings.filter((b) => b.kind === 'forge')
  assert.ok(new Set(forges.map((b) => b.yaw)).size > 1)
  for (const { yaw } of forges) {
    const root = new Object3D()
    root.rotation.y = yaw
    root.rotateY(Math.PI / 2)
    assert.ok(Math.cos(heading(root) - yaw - Math.PI / 2) > 0.999, 'forge turned by ' + yaw)
  }
})
