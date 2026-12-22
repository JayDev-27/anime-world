import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { traffic, walkers } from '../src/world/naruto/maps/footpaths.js'
import { locomotion } from '../src/world/naruto/character/locomotion.js'
import { slide, free } from '../src/world/naruto/maps/city.js'
import { actionAt, strike, crash, end } from '../src/world/naruto/maps/rescue.js'
import { stage } from '../src/world/naruto/maps/stages.js'

test('a sprint cannot cross a walker, and backing away remains possible', () => {
  const flow = traffic([walkers[0]])
  const a = flow.bodies[0]
  const from = { x: a.x, z: a.z + 3 }
  flow.step(0, from, free)
  const clear = (x, z) => flow.clear(x, z, from)
  const [x, z] = slide(from.x, from.z, 0, -6, clear)
  assert.ok(z - a.z >= 0.68 && z - a.z < 0.91)
  assert.ok(slide(x, z, 0, 3, clear)[1] > z + 2.99)
  assert.ok(flow.clear(x, a.z + 0.22, { x, z: a.z }))
})
test('walkers go around a stationary player or wait when the verge is blocked', () => {
  for (const hz of [10, 30, 60, 120]) {
    const flow = traffic([walkers[0]])
    const a = flow.bodies[0]
    const player = { x: a.x, z: a.z + 2 }
    for (let i = 0; i < 5 * hz; i++) {
      flow.step(1 / hz, player, free)
      assert.ok(Math.hypot(a.x - player.x, a.z - player.z) >= 0.68)
    }
    assert.ok(a.z > player.z + 2)
    const z = a.z
    flow.step(0.1, { x: a.x, z: a.z + 0.25 }, () => false)
    assert.equal(a.z, z)
    flow.step(0.1, null, free)
    assert.ok(a.z > z)
  }
})
test('the rescue hits once, then the wall breaks and the double falls', () => {
  assert.equal(actionAt(0).y, 0)
  assert.equal(actionAt(strike).swing, 1)
  assert.equal(actionAt(strike).x, 0)
  assert.ok(actionAt(crash).x > 3)
  assert.ok(actionAt(crash).y > actionAt(strike).y)
  assert.equal(actionAt(end).fall, 1)
  const scene = new T.Scene()
  const far = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1)
  far.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 300), 5)
  scene.add(far)
  const shot = stage(0, scene)
  assert.equal(far.layers.mask, 0)
  for (const impact of [0, 0.65, strike, crash, end]) {
    shot.update(22, { beat: { id: 'leap' }, age: 3, impact })
    scene.updateMatrixWorld()
    const actor = scene.getObjectByName('annie')
    assert.ok(actor)
    actor.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  shot.dispose()
  assert.equal(scene.children.length, 1)
  assert.equal(far.layers.mask, 1)
})

test('a head-on encounter near Ichiraku clears on either side of the lane', () => {
  for (const hz of [10, 30, 60, 120]) {
    for (const offset of [-0.42, 0, 0.42]) {
      const flow = traffic([{ ...walkers[0], offset: 54 }])
      const a = flow.bodies[0]
      const player = { x: a.x + offset, z: a.z + 0.71 }
      for (let i = 0; i < 4 * hz; i++) {
        flow.step(1 / hz, player, free)
        assert.ok(Math.hypot(a.x - player.x, a.z - player.z) >= 0.68)
        assert.ok(free(a.x, a.z))
      }
      assert.ok(a.z > player.z + 1, 'villager must clear the player at ' + hz + ' Hz')
    }
  }
})

test('sprinting west of Ichiraku passes oncoming traffic without clipping', () => {
  for (const hz of [10, 30, 60, 120]) {
    for (let i = 0; i < 90; i++) {
      // Vary the arrival time of the southbound pedestrian on this five-metre leg.
      const flow = traffic([{ ...walkers[0], offset: 50 + i / 15 }])
      const player = { x: -3, z: 18, y: 1.65 }
      const motor = locomotion((x, z) => free(x, z) && flow.clear(x, z, player))
      flow.step(0, player, free)
      for (let frame = 0; frame < 2 * hz && player.z > 13; frame++) {
        motor.step(player, 1 / hz, 0, 1, 0, true)
        flow.step(1 / hz, player, free)
        const a = flow.bodies[0]
        assert.ok(Math.hypot(player.x - a.x, player.z - a.z) >= 0.68)
      }
      assert.ok(player.z <= 13, 'stalled at ' + hz + ' Hz on approach ' + i)
    }
  }
})

test('cross traffic yields when the player sprints from the apartment to the field', () => {
  for (const hz of [10, 30, 60, 120]) {
    for (const clock of [0, 1.3, 1.4, 1.5, 2]) {
      const flow = traffic(walkers.filter(w => w.x === -55))
      for (const a of flow.bodies) a.clock = clock
      const player = { x: -46, z: 15.96, y: 1.65 }
      const motor = locomotion((x, z) => free(x, z) && flow.clear(x, z, player))
      flow.step(0, player, free)
      for (let frame = 0; frame < hz * 3 && player.x > -60; frame++) {
        motor.step(player, 1 / hz, 0, 0, -1, true)
        flow.step(1 / hz, player, free, motor.motion)
        for (const a of flow.bodies) {
          assert.ok(Math.hypot(player.x - a.x, player.z - a.z) >= 0.68)
        }
      }
      assert.ok(player.x <= -60)
    }
  }
})
