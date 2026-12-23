import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { cherryGrove, sakura } from '../src/world/naruto/maps/sakura.js'

const trees = [0, 1, 2].map((level) => sakura(911, level))
const count = (g) => g.index.count / 3

test('every level of a cherry is finite and gets lighter with distance', () => {
  for (const g of trees)
    for (const name of ['position', 'color', 'normal', 'bloomUV'])
      assert.ok(g.attributes[name].array.every(Number.isFinite), name)
  assert.ok(count(trees[0]) > 100000 && count(trees[0]) < 220000, count(trees[0]))
  assert.ok(count(trees[1]) < count(trees[0]) / 2)
  assert.ok(count(trees[2]) < count(trees[1]) / 2)
})

test('levels keep one silhouette, so a swap does not pop', () => {
  const size = trees.map((g) => {
    g.computeBoundingBox()
    return g.boundingBox.getSize(new T.Vector3())
  })
  for (const s of size.slice(1))
    for (const axis of ['x', 'y']) assert.ok(Math.abs(s[axis] - size[0][axis]) < 0.5, axis)
  assert.ok(size[0].x > size[0].y * 0.8, 'the crown spreads')
})

test('the grove details only the trees near the camera', () => {
  const scene = new T.Scene()
  const step = cherryGrove(scene, [
    { x: 0, z: 0, h: 10 },
    { x: 200, z: 0, h: 10 },
  ])
  const size = () =>
    scene.children.filter((o) => o.name === 'sakura').map((o) => o.geometry.index.count)
  const petals = scene.getObjectByName('sakura-petals')
  step(1, new T.Vector3(4, 1.7, 0))
  const here = size()
  assert.ok(here[0] > here[1] * 4)
  assert.ok(petals.visible)
  assert.ok([...petals.instanceMatrix.array].every(Number.isFinite))
  step(2, new T.Vector3(196, 1.7, 0))
  assert.ok(size()[1] > size()[0] * 4)
  step(3, new T.Vector3(0, 1.7, 400))
  assert.equal(petals.visible, false)
})
