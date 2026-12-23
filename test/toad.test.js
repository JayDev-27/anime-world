import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import { greatToad } from '../src/world/naruto/character/toad.js'
import { limb, lump, solid } from '../src/shared/solid.js'

test('a melted solid is closed and faces outward', () => {
  const s = solid([lump([0, 0, 0], [1, 0.7, 0.8]), limb([0.5, 0, 0], [1.6, 0.2, 0], 0.4, 0.2)])
  const g = s.mesh([-2, -2, -2], [2.4, 2, 2], 0.1)
  const { array } = g.index
  const edges = new Map()
  for (let i = 0; i < array.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const a = array[i + k],
        b = array[i + ((k + 1) % 3)]
      edges.set(a + '>' + b, (edges.get(a + '>' + b) ?? 0) + 1)
    }
  for (const [key, n] of edges) {
    assert.equal(n, 1)
    assert.ok(edges.has(key.split('>').reverse().join('>')), 'open edge ' + key)
  }
  // The signed volume is positive when triangles face outward.
  const [a, b, c] = [0, 0, 0].map(() => new T.Vector3())
  let volume = 0
  for (let i = 0; i < array.length; i += 3) {
    ;[a, b, c].forEach((v, k) => v.fromBufferAttribute(g.attributes.position, array[i + k]))
    volume += a.dot(b.cross(c)) / 6
  }
  assert.ok(volume > 1.8, String(volume))
})

test('the summoned toad is dense, stands on the ground and wears its things', () => {
  const toad = greatToad()
  toad.updateMatrixWorld(true)
  let triangles = 0
  const names = new Set()
  toad.traverse((o) => {
    if (!o.isMesh) return
    names.add(o.name)
    const g = o.geometry
    triangles += (g.index?.count ?? g.attributes.position.count) / 3
    for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v), o.name)
  })
  assert.ok(triangles > 90000 && triangles < 260000, String(triangles))
  for (const part of ['body', 'eye', 'webs', 'mouth', 'coat', 'sash', 'nostril'])
    assert.ok(names.has('toad ' + part), part)
  const box = new T.Box3().setFromObject(toad)
  assert.ok(Math.abs(box.min.y) < 0.15 && box.max.y > 2.8 && box.max.y < 3.4)
})
