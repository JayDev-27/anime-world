import test from 'node:test'
import assert from 'node:assert/strict'
import { DirectionalLight, FogExp2, HemisphereLight, Scene } from 'three/webgpu'
import { uniform } from 'three/tsl'
import { roamMotion } from '../src/shared/roam-motion.js'
import { world } from '../src/world/solo-leveling/maps/index.js'
import { places, landExtent, sea, seabed, vertex } from '../src/world/solo-leveling/maps/plan.js'
import { climateBands, weather } from '../src/world/solo-leveling/maps/climate.js'

test('Solo · every outer seabed cell is flat at the projected depth', () => {
  for (const [x, z, radius] of places) {
    const extent = landExtent(radius)
    for (const edge of [extent - 4, extent]) {
      for (let u = -extent; u <= extent; u += 4) {
        for (const v of [-edge, edge]) {
          assert.equal(vertex(x + u, z + v), seabed)
          assert.equal(vertex(x + v, z + u), seabed)
        }
      }
    }
  }
})

test('Solo · swim across every island side and corner and return at constant depth', () => {
  const motion = roamMotion(world)
  const { body } = motion
  for (const [x, z, radius] of places) {
    const extent = landExtent(radius)
    for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
      if (!dx && !dz) continue
      const startX = x + dx * (extent - 8)
      const startZ = z + dz * (extent - 8)
      motion.place(startX, startZ, 0)
      for (const sign of [1, -1]) {
        const input = { dx: dx * sign, dz: dz * sign, swing: { held: false, x: 0, z: 0 } }
        for (let i = 0; i < 400; i++) {
          motion.move(1 / 60, input)
          assert.equal(body.y, sea - 1.13)
          assert.equal(body.swim, 1)
        }
        if (sign === 1) assert.ok(Math.max(Math.abs(body.x - x), Math.abs(body.z - z)) > extent + 8)
      }
      assert.ok(Math.hypot(body.x - startX, body.z - startZ) < 1e-6)
    }
  }
})

test('Solo · local weather and haze drop out at sea between Seoul and the snowfield', () => {
  const scene = new Scene()
  const update = weather(scene, uniform(0))
  const flurry = scene.children[0]
  const fog = new FogExp2(world.fog, world.density)
  const sun = new DirectionalLight()
  const hemi = new HemisphereLight()
  const climate = climateBands({ fog, sun, hemi })
  for (const night of [0, 1]) {
    for (const x of [300, 300.01, 900, 300]) {
      const body = { x, y: sea - 1.13, z: 0 }
      update(body)
      climate(body, { night })
      assert.equal(flurry.visible, false)
      assert.equal(fog.density, world.density)
      assert.equal(fog.color.getHex(), world.fog)
      assert.equal(sun.intensity, 1)
    }
    update({ x: 806, y: sea - 1.13, z: 0 })
    assert.equal(flurry.visible, true)
  }
})
