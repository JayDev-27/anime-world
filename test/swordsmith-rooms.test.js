import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene } from 'three'
import { buildings, blocked, clear, ground } from '../src/world/demon-slayer/maps/route.js'
import { nearDoor, doors, furnish } from '../src/world/demon-slayer/maps/interiors.js'
import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
test('All Swordsmith entries have a usable threshold, a furnished room and a clear exit', () => {
  const { trunks } = buildForest(new Scene(), ground, clear)
  assert.equal(doors.length, 36)
  const camera = new PerspectiveCamera()
  for (const d of doors) {
    assert.equal(d.building, buildings[d.index])
    assert.equal(blocked(d.x, d.z, trunks), false, d.name)
    assert.equal(nearDoor(d.x, d.z), d)
    const room = furnish(d)
    for (let z = room.spawn; z >= 0; z -= 0.13) assert.ok(!room.blocked(0, z), d.name)
    assert.ok(room.blocked(0, d.building.d / 2))
    const instances = []
    room.scene.traverse((mesh) => {
      if (mesh.isInstancedMesh) instances.push(mesh)
    })
    assert.ok(instances.length > 0)
    for (const light of [0, 1]) {
      camera.position.set(1, 2, room.spawn + 3)
      room.update(camera, 42, light)
      assert.ok(instances.every((m) => m.instanceMatrix.array.every(Number.isFinite)))
    }
    let releases = 0
    for (const m of instances) m.addEventListener('dispose', () => releases++)
    room.dispose()
    assert.equal(releases, instances.length)
  }
})
