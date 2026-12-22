import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { workshop } from '../src/world/naruto/maps/build.js'
import { indexCrown } from '../src/world/naruto/maps/crown-index.js'
import { crown } from '../src/world/naruto/maps/trees.js'
import { random } from '../src/world/naruto/maps/route.js'
import { behindWall } from '../src/world/naruto/maps/wall-screen.js'
import { portalPin } from '../src/world/naruto/maps/portal-pin.js'
import { sandGate, leafGate } from '../src/world/naruto/maps/crossroads.js'

test('indexed foliage preserves every triangle corner and blade crease at both distances', () => {
  for (const paired of [false, true]) {
    const g = crown(
      random(62),
      12,
      10,
      paired,
      paired ? { rng: random(123), extra: 8, twigs: true } : null,
    )
    const count = g.attributes.position.count
    const raw = g.index ? g.toNonIndexed() : g.clone()
    const indexed = indexCrown(g)
    assert.ok(indexed.attributes.position.count < count)
    const drawn = indexed.toNonIndexed()
    for (const [key, attr] of Object.entries(raw.attributes))
      assert.deepEqual(drawn.attributes[key].array, attr.array)
  }
})

test('wall screens both wings but protects the gate opening, parapet, ends and return trip', () => {
  const eye = new T.Vector3(0, 2, 46)
  const box = new T.Box3(new T.Vector3(60, 0, 80), new T.Vector3(72, 21, 90))
  assert.ok(behindWall(eye, box))
  assert.ok(behindWall(eye, box.clone().translate(new T.Vector3(-132, 0, 0))))
  for (const point of [
    [0, 0, 80],
    [60, 33, 80],
    [60, -10, 80],
    [3000, 10, 80],
    [60, 1, 54],
  ]) {
    assert.equal(behindWall(eye, box.clone().expandByPoint(new T.Vector3(...point))), false)
  }
  assert.equal(behindWall(new T.Vector3(0, 2, 55), box), false)
  assert.equal(behindWall(new T.Vector3(0, 20, 46), box), false)
})

test('portal search and marker use the same return action in both atlases', (t) => {
  const node = () => ({ dataset: {}, style: {}, classList: { add() {} }, setAttribute() {} })
  const old = Object.getOwnPropertyDescriptor(globalThis, 'document')
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'document', old)
    else delete globalThis.document
  })
  globalThis.document = { createElement: node, createElementNS: node }
  for (const gate of [leafGate, sandGate]) {
    let calls = 0
    const { button, pin, tags } = portalPin(gate, () => calls++)
    assert.equal(button.dataset.portal, gate.id)
    assert.equal(pin.dataset.portal, gate.id)
    assert.ok(tags.includes(gate.id + ' portal'))
    button.onclick()
    pin.onclick()
    assert.equal(calls, 2)
  }
})

test('stationary foliage responds to settings and newly finished batches', () => {
  const scene = new T.Scene()
  const shapes = { bush: new T.BoxGeometry(), twig: new T.BoxGeometry() }
  const b = workshop(scene, { shapes, mat: { leaf: new T.MeshLambertMaterial() } })
  const eye = new T.Vector3(0, 0, 0)
  b.part('bush', 'leaf', 0xffffff, 22, 0, 0, 1, 1, 1)
  b.finish()
  b.refine(eye)
  assert.equal(scene.children[0].geometry, shapes.bush)
  b.ranges.foliage = 0.5
  b.refine(eye)
  assert.equal(scene.children[0].geometry, shapes.twig)
  b.part('bush', 'leaf', 0xffffff, 180, 0, 0, 1, 1, 1)
  b.finish()
  b.refine(eye)
  assert.equal(scene.children[1].visible, false)
  b.ranges.view = 2
  b.refine(eye)
  assert.equal(scene.children[1].visible, true)
})
