import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { gardens } from '../src/world/one-piece/maps/planting.js'

test('negative street seeds build finite branches, leaves and grass tiles', () => {
  const town = new Group()
  let crowns = 0,
    fruit = 0
  const update = gardens(
    town,
    {
      part(shape, ...attributes) {
        assert.ok(['grove', 'bloom'].includes(shape))
        assert.ok(attributes.every(Number.isFinite))
        if (shape === 'grove') crowns++
        else fruit++
      },
      box(...attributes) {
        assert.ok(attributes.every(Number.isFinite))
      },
    },
    { value: 0 },
  )
  assert.ok(crowns > 0 && fruit > 0)
  for (const mesh of town.children) {
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    if (mesh.isInstancedMesh) assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  }
  const close = new Vector3(9, 4.23, 60)
  const visible = () => town.children.filter((m) => m.isInstancedMesh && m.visible)
  update(close, false)
  const grass = visible().map((m) => m.id)
  assert.ok(grass.length > 0)
  update(close, true)
  assert.equal(visible().length, 0)
  update(new Vector3(0, 280, 26), false)
  assert.equal(visible().length, 0)
  update(close, false)
  assert.deepEqual(
    visible().map((m) => m.id),
    grass,
  )
})
