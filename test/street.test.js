import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { traffic, walkers } from '../src/leaf/footpaths.js'
import { slide, free } from '../src/leaf/city.js'
import { actionAt, strike, crash, end } from '../src/story/rescue.js'
import { stage } from '../src/story/stages.js'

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
