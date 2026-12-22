import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { doors, openHouse } from '../src/world/demon-slayer/maps/interiors.js'
import { anchors, portalStep, portalPoint } from '../src/world/demon-slayer/maps/threshold.js'
import { landmarks } from '../src/world/demon-slayer/maps/landmarks.js'
import { sites, blocked, clear, ground } from '../src/world/demon-slayer/maps/route.js'

test('each open panel aligns with a walkable landing and a reversible manual crossing', () => {
  for (const door of doors) {
    const house = openHouse(door)
    const room = house.rooms[0]
    const { inner, outer, width, depth } = anchors(door, room)
    const landing = inner.clone()
    landing.z -= depth
    assert.ok(width > 1)
    assert.ok(Math.abs(Math.hypot(outer.x - door.x, outer.z - door.z) - 2.04) < 1e-6)
    assert.equal(house.surface(landing.x, landing.z, 0)?.y, 0)
    const d = { ...door, ...anchors(door, room) }
    const inside = portalStep(d, false, outer.x, outer.z, -d.dx * 0.23, -d.dz * 0.23)
    assert.equal(inside.room, true)
    assert.ok(Math.abs(inside.along + 0.23) < 1e-6)
    const hold = portalStep(d, true, inside.x, inside.z, 0, 0)
    assert.equal(hold.x, inside.x)
    assert.equal(hold.z, inside.z)
    const retreat = portalStep(d, true, hold.x, hold.z, 0, 0.52)
    assert.equal(retreat.room, false)
    const back = portalPoint(d, false, retreat.x, retreat.z)
    assert.ok(Math.abs(back.along - 0.29) < 1e-6)
    assert.ok(Math.abs(back.across) < 1e-6)
    house.dispose()
  }
})

test('landmarks reserve collision and foliage space and emit light at their world locations', () => {
  for (const [x, z] of sites) {
    assert.equal(blocked(x, z), true)
    assert.equal(clear(x, z, 0.15), false)
  }
  const scene = new Scene()
  const tick = landmarks(scene)
  tick(12, 1, { x: 0, z: 81 }, 1)
  for (const mesh of scene.children)
    assert.ok(
      (mesh.instanceMatrix ?? mesh.geometry.attributes.position).array.every(Number.isFinite),
    )
  const halos = scene.children.find((m) => m.isInstancedMesh && m.material.isNodeMaterial && m.material.fragmentNode && m.material.uniforms?.dusk)
  const points = Array.from({ length: halos.count }, (_, i) =>
    new Vector3().fromArray(halos.instanceMatrix.array, 16 * i + 12),
  )
  for (const z of [29, 3, -23]) assert.ok(points.some((p) => p.z === z && p.y > 4))
  assert.ok(points.some((p) => p.z > 142 && p.y > ground(4.1, 146.7)))
})
