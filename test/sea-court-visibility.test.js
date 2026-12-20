import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, PerspectiveCamera, Vector3 } from 'three'
import { courtVisibility, screened, insideLip } from '../src/world/one-piece/maps/courtVisibility.js'
import { courtX } from '../src/world/one-piece/maps/precinct.js'
import { canopy } from '../src/world/one-piece/maps/canopy.js'

test('office culling keeps the street, recessed walk, roof and protruding edges visible', () => {
  const eye = { x: 0, z: -58, y: 4 }
  const tree = { x: 33, z: -58, w: 2, d: 2, top: 8, base: 2.54 }
  assert.equal(screened(eye, tree), true)
  for (const change of [{ x: 13 }, { top: 33 }, { d: 17 }, { base: -7 }])
    assert.equal(screened(eye, { ...tree, ...change }), false)
  assert.equal(screened({ x: 13, y: 4, z: -42 }, { ...tree, x: 13, z: -90 }), false)
})

test('reflection bounds stay wholly inside the void and allow a margin for refraction', () => {
  assert.ok(insideLip(40, -86, 10, 15))
  assert.ok(!insideLip(90, -43, 10, 5))
  assert.ok(!insideLip(90, -128, 35, 0))
  assert.ok(!insideLip(0, 96))
})
test('third person camera turns recalculate local bounds relative to the court', () => {
  const testView = courtVisibility()
  const camera = new PerspectiveCamera(61, 16 / 9, 0.08, 1400)
  camera.position.set(courtX, 4, -46)
  const box = new Box3(new Vector3(-2, 2, -108), new Vector3(2, 11, -99))
  assert.ok(testView(camera).intersectsBox(box))
  camera.rotation.y = Math.PI
  assert.ok(!testView(camera).intersectsBox(box))
})
test('closed crown shares shell corners without dropping triangles or folded leaf tips', () => {
  for (const [level, expected, triangles] of [
    [0, 120, 200],
    [1, 600, 520],
    [2, 2760, 2360],
  ]) {
    const g = canopy(level)
    assert.equal(g.attributes.position.count, expected)
    assert.equal(g.index.count, 3 * triangles)
    assert.ok(g.index.array.every((i) => i < expected))
    g.dispose()
  }
})
