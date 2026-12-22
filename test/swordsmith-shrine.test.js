import test from 'node:test'
import assert from 'node:assert/strict'
import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
import { nearestStop, chartPoint } from '../src/world/demon-slayer/maps/atlas.js'
import { Scene } from 'three'
import { blocked, ground, clear, stops } from '../src/world/demon-slayer/maps/route.js'
import {
  landing,
  shrine,
  shrineSetting,
  shrineClearing,
} from '../src/world/demon-slayer/maps/shrine.js'

test('Swordsmith arrival faces a flat, open passage from the mountain cabin', () => {
  const { trunks } = buildForest(new Scene(), ground, clear)
  assert.ok(!shrineClearing(-11, 43))
  assert.ok(Math.abs(landing.x - shrine.x - 6.8) < 1e-9)
  assert.ok(Math.abs(landing.z - shrine.z) < 1e-9)
  assert.ok(Math.abs(landing.yaw + Math.PI / 2) < 1e-9)
  for (let x = 0; x >= shrine.x - 3; x -= 0.125)
    for (const offset of [-1, 0, 1]) {
      const z = shrine.z + offset
      assert.equal(blocked(x, z, trunks), false, [x, z].join())
      assert.equal(ground(x, z), shrine.y)
      if (x < -4) assert.ok(shrineClearing(x, z))
    }
  for (const s of [-1, 1]) assert.ok(blocked(shrine.x + 5.63, shrine.z + s * 2.29))
})
test('votive walk places finite instanced geometry at the shared arch', () => {
  const scene = new Scene()
  const tick = shrineSetting(scene)
  for (const n of [0, 0.5, 1]) tick(21, n)
  const root = scene.children[0]
  assert.deepEqual(root.position.toArray(), [shrine.x, shrine.y, shrine.z])
  assert.equal(root.rotation.y, shrine.yaw)
  assert.ok(root.children.length)
  for (const mesh of root.children) assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
})

test('atlas plots all travel stops and the ridge sanctuary', () => {
  for (const [id, , x, z] of stops) {
    assert.equal(nearestStop(x, z)[0], id)
    assert.ok(chartPoint(x, z).every((n) => n > 0 && n < 100))
  }
  assert.equal(nearestStop(landing.x, landing.z)[0], 'shrine')
  assert.equal(nearestStop(-11, 43)[0], 'village')
})
