import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { femaleTitan } from '../src/world/attack-on-titan/character/annie.js'
import { plaster } from '../src/world/naruto/maps/fracture.js'
import { actionAt, strike, end } from '../src/world/naruto/maps/rescue.js'
import { limb } from '../src/world/attack-on-titan/character/titan-motion.js'
import { stage } from '../src/world/naruto/maps/stages.js'

test('the planted feet stay fixed as weight transfers and the knuckles reach the interception', () => {
  const scene = new T.Scene(),
    pose = femaleTitan(scene)
  const point = (name) => scene.getObjectByName(name).getWorldPosition(new T.Vector3())
  pose(0, 1, 0)
  const feet = ['ankle1', 'ankle-1'].map(point)
  for (const hz of [24, 60, 120]) {
    for (let i = 0; i < hz * end; i++) {
      const t = i / hz
      pose(20 + t, 1, actionAt(t).swing, t)
      for (const [j, id] of ['ankle1', 'ankle-1'].entries())
        assert.ok(point(id).distanceTo(feet[j]) < 0.001)
    }
    const player = actionAt(strike)
    pose(7, 1, player.swing, strike)
    const hand = point('striking-fist')
    assert.ok(hand.distanceTo(new T.Vector3(player.x, player.y + 1.12, player.z)) < 0.53)
  }
})
test('both arm segments retain length even with a goal beyond reach', () => {
  const start = new T.Vector3(0, 6.8, 0)
  const middle = new T.Vector3()
  const upper = new T.Object3D(),
    lower = new T.Object3D()
  for (const target of [new T.Vector3(-1, 8, 2), new T.Vector3(2, 1, 5)]) {
    limb(start, target, middle, upper, lower, 2.12, -1, -0.6, -0.68)
    assert.ok(Math.abs(start.distanceTo(middle) - 2.12) < 1e-7)
    assert.ok(Math.abs(target.distanceTo(middle) - 2.12) < 1e-7)
  }
})
test('the plaster cells cover the complete wall without missing tiles and repeat across loads', () => {
  const cells = plaster()
  assert.deepEqual(cells, plaster())
  let area = 0
  for (const { polygon } of cells) {
    assert.ok(polygon.length >= 3)
    polygon.forEach(([x, y], i) => {
      const [u, v] = polygon[(i + 1) % polygon.length]
      area += (x * v - u * y) * 0.5
    })
  }
  assert.ok(Math.abs(area - 3.88 * 3.69) < 0.00001)
})
test('smoke, wall and rig release all attached resources when the rescue ends', () => {
  const scene = new T.Scene()
  const shot = stage(0, scene)
  const allocated = new Set()
  scene.traverse((o) => {
    for (const p of [o.material, o.geometry, o.isInstancedMesh ? o : null]) {
      if (!p || allocated.has(p)) continue
      allocated.add(p)
      p.addEventListener('dispose', () => allocated.delete(p))
    }
  })
  shot.update(4, { beat: { id: 'leap' }, age: 3, impact: 2.32 })
  assert.ok(scene.getObjectByName('market-breakaway'))
  shot.dispose()
  assert.equal(allocated.size, 0)
  assert.equal(scene.children.length, 0)
})

test('guard fingers close during the swing and reset on replay', () => {
  const scene = new T.Scene()
  const pose = femaleTitan(scene)
  const curl = () => scene.getObjectByName('tip2').rotation.x
  pose(0, 1, 0)
  const open = curl()
  pose(1, 1, actionAt(strike).swing, strike)
  assert.ok(curl() > open + 0.5)
  pose(0, 1, 0)
  assert.equal(curl(), open)
})
