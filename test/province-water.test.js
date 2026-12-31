import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three/webgpu'
import { roamMotion } from '../src/shared/roam-motion.js'
import { channel, region } from '../src/world/province.js'
import { province, seaLevel } from '../src/world/province-plan.js'
import { world as rest } from '../src/world/solo-leveling/maps/journeys.js'
import { world as islands } from '../src/world/one-piece/maps/journeys.js'

test('Province · the ocean shader uses the actual terrain depth and leaves raised channels independent', () => {
  const plan = province({ seed: 7065, pads: [], coastline: () => -12 })
  channel(plan.site(10, 12, 3), 16, 22, 4)
  const scene = new Scene()
  region(plan, {}).build(scene, { value: 0 }, { night: { value: 0 }, sunDir: new Vector3(0, 1, 0) })
  const surfaces = []
  scene.updateMatrixWorld()
  scene.traverse(mesh => {
    if (!mesh.material?.opacityNode) return
    const constants = new Set()
    mesh.material.opacityNode.traverse(node => {
      if (node.isConstNode) constants.add(node.value)
    })
    surfaces.push({ y: mesh.getWorldPosition(new Vector3()).y, constants })
  })
  const ocean = surfaces.find(s => s.y === seaLevel)
  const canal = surfaces.find(s => s.y === 4)
  assert.ok(ocean && canal)
  for (const value of [seaLevel + 12, plan.terrain.span - plan.terrain.pitch - 1]) {
    assert.ok(ocean.constants.has(value))
    assert.ok(!canal.constants.has(value))
  }
})

test('Province · swimmers cross the atlas and rendered terrain limits both ways on two different beds', () => {
  for (const world of [rest, islands]) {
    const { place, move, body } = roamMotion(world)
    for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
      if (!dx && !dz) continue
      place(dx * 470, dz * 470, 0)
      for (const sign of [1, -1]) {
        const input = { dx: dx * sign, dz: dz * sign, swing: { held: false, x: 0, z: 0 } }
        for (let i = 0; i < 1500; i++) {
          move(1 / 60, input)
          assert.equal(body.swim, 1)
          assert.equal(body.y, seaLevel - 1.13)
        }
        if (sign === 1) assert.ok(Math.max(Math.abs(body.x), Math.abs(body.z)) > 530)
      }
      assert.ok(Math.hypot(body.x - 470 * dx, body.z - 470 * dz) < 1e-6)
    }
  }
})
