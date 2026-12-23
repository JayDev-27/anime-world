import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { femaleTitan } from '../src/world/attack-on-titan/character/annie.js'

const root = new T.Group()
femaleTitan(root)
const meshes = []
root.traverse((o) => o.isMesh && meshes.push(o))
const sculpted = meshes.filter((m) => m.geometry.attributes.fibre)

test('the Titan is sculpted from finite muscle surfaces', () => {
  assert.ok(sculpted.length > 15, sculpted.length)
  for (const { name, geometry } of sculpted)
    for (const key of ['position', 'normal', 'color', 'fibre'])
      assert.ok(geometry.attributes[key].array.every(Number.isFinite), name + ' ' + key)
})

test('muscle normals are unit length, so the wet shine stays even', () => {
  const n = new T.Vector3()
  for (const { name, geometry } of sculpted) {
    const { normal } = geometry.attributes
    let bad = 0
    for (let i = 0; i < normal.count; i++)
      if (Math.abs(n.fromBufferAttribute(normal, i).length() - 1) > 0.02) bad++
    assert.ok(bad / normal.count < 0.002, `${name} ${bad}`)
  }
})

test('one Titan stays within its triangle budget', () => {
  const sum = meshes.reduce((n, { geometry: g }) => {
    return n + (g.index?.count ?? g.attributes.position.count) / 3
  }, 0)
  assert.ok(sum > 200000 && sum < 400000, sum)
})

test('a second Titan reuses the sculpted surfaces', () => {
  const twin = new T.Group()
  femaleTitan(twin)
  const known = new Set(sculpted.map((m) => m.geometry))
  twin.traverse((o) => {
    if (o.isMesh && o.geometry.attributes.fibre) assert.ok(known.has(o.geometry), o.name)
  })
})
