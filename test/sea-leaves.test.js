import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { crown } from '../src/shared/crown.js'
import { random } from '../src/shared/math.js'
import { canopy, quayCanopy } from '../src/world/one-piece/maps/canopy.js'
import { kit } from '../src/world/one-piece/maps/kit.js'

function modes(geometry) {
  const { blade } = geometry.attributes
  const kinds = new Set()
  for (let i = 0; i < blade.count; i++) kinds.add(blade.getZ(i))
  return [...kinds].sort((a, b) => a - b)
}

test('quay shoots retain twig positions and both halves of the original midrib', () => {
  const original = crown(random(774), 13, 24, true, { rng: random(772), extra: 6, twigs: true })
  const close = quayCanopy()
  assert.deepEqual(modes(close), [-1, 0, 1, 2, 5])
  assert.deepEqual(close.index.array, original.index.array)
  const { blade, position } = close.attributes
  const point = (i, attr = position) => new Vector3().fromBufferAttribute(attr, i)
  for (let i = 0; i < blade.count; i++) {
    const kind = blade.getZ(i)
    if (kind <= 1) {
      assert.deepEqual(point(i), point(i, original.attributes.position))
      continue
    }
    assert.deepEqual(point(i), point(i, original.attributes.position))
    assert.deepEqual(point(i), point(i + 4))
    assert.deepEqual(point(i + 3), point(i + 7))
    const ratio = point(i + 1).distanceTo(point(i + 5)) / point(i).distanceTo(point(i + 3))
    assert.ok(ratio > 0.9 && ratio < 1.1)
    for (let j = i; j < i + 8; j++) assert.equal(blade.getZ(j), kind)
    i += 7
  }
})

test('garden scrub retains the same seeded shoots as detail rises', () => {
  const mid = canopy(1)
  const close = canopy(2)
  assert.deepEqual(modes(mid), [-1, 1, 2, 5])
  assert.deepEqual(modes(canopy(0)), [-1])
  assert.deepEqual(close.attributes.position.array, canopy(2).attributes.position.array)
  for (let lobe = 0; lobe < 10; lobe++) {
    for (let j = 0; j < 8 * 6; j++) {
      const a = mid.attributes.blade.getZ(lobe * 60 + 12 + j)
      assert.equal(close.attributes.blade.getZ(lobe * 276 + 42 + j), a)
    }
  }
})

test('a round trip through reflected and distant passes restores the same instanced foliage', () => {
  for (const garden of [true, false]) {
    const group = new Group()
    const k = kit(group, 713, { value: 0 }, null, garden)
    k.part('grove', 0x6aab2f, 0, 0, 0, 1, 1, 1)
    const update = k.finish(true)
    const camera = { position: new Vector3(0, 3, 0) }
    update(camera)
    assert.equal(group.children.length, 1)
    const [mesh] = group.children
    const { geometry, material } = mesh
    assert.ok(material.maskShadowNode)
    assert.ok(modes(geometry).includes(5))
    update(camera, true)
    assert.notEqual(mesh.geometry, geometry)
    camera.position.z = 65
    update(camera)
    assert.deepEqual(modes(mesh.geometry), [-1])
    camera.position.z = 0
    update(camera)
    assert.equal(mesh.geometry, geometry)
    assert.equal(mesh.material, material)
  }
})
