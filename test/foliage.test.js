import test from 'node:test'
import assert from 'node:assert/strict'
import { crown } from '../src/world/naruto/maps/trees.js'
import { random } from '../src/world/naruto/maps/route.js'

// Seven closed icosahedron lobes of 20 unshared triangles.
const lobes = 7 * 60

test('every crown vertex carries blade coordinates for the leaf shader', () => {
  const g = crown(random(1), 3, 4, true, { rng: random(2), extra: 2, twigs: true })
  const blade = g.getAttribute('blade')
  assert.equal(blade.count, g.getAttribute('position').count)
  const kinds = new Set()
  for (let i = 0; i < blade.count; i++) kinds.add(blade.getZ(i))
  // Inner lobes, twigs and leaf cards.
  assert.deepEqual([...kinds].sort(), [-1, 0, 1])
  for (let i = 0; i < blade.count; i++) {
    if (blade.getZ(i) !== 1) continue
    assert.ok(Math.abs(blade.getX(i)) <= 1)
    assert.ok(blade.getY(i) === 0 || blade.getY(i) === 1)
  }
})

test('distant crowns spend one triangle per leaf and close ones a folded blade', () => {
  const flat = crown(random(1), 3, 4).getAttribute('position').count
  const folded = crown(random(1), 3, 4, true)
  assert.equal(flat, lobes + 3 * 4 * 3)
  assert.equal(folded.index.count, lobes + 3 * 4 * 12)
  assert.equal(folded.attributes.position.count, lobes + 3 * 4 * 8)
})

test('extra leaves leave the main stream, and tree placement, untouched', () => {
  const plain = random(9),
    rich = random(9)
  crown(plain, 5, 6, true)
  crown(rich, 5, 6, true, { rng: random(3), extra: 4, twigs: true })
  assert.equal(plain(), rich())
})

test('both halves of a folded leaf face the same way', () => {
  const g = crown(random(4), 1, 1, true).toNonIndexed()
  const p = g.getAttribute('position')
  const normal = (i) => {
    const a = [p.getX(i), p.getY(i), p.getZ(i)],
      b = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)],
      c = [p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)]
    const u = b.map((v, k) => v - a[k]),
      v = c.map((x, k) => x - a[k])
    return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  }
  const n = g.getAttribute('normal')
  const outward = [n.getX(lobes), n.getY(lobes), n.getZ(lobes)]
  for (let t = 0; t < 4; t++) {
    const f = normal(lobes + t * 3)
    assert.ok(f[0] * outward[0] + f[1] * outward[1] + f[2] * outward[2] > 0, `triangle ${t}`)
  }
})

test('a folded blade shares face corners without smoothing its crease or losing twigs', () => {
  const g = crown(random(9), 1, 1, true, { rng: random(1), extra: 0, twigs: true })
  const { position, normal } = g.attributes
  const order = Array.from(g.index.array.slice(lobes, lobes + 12), i => i - lobes)
  assert.deepEqual(order, [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6])
  const triple = (attr, i) => attr.array.slice(i * 3, i * 3 + 3)
  assert.deepEqual(triple(position, lobes), triple(position, lobes + 4))
  assert.notDeepEqual(triple(normal, lobes), triple(normal, lobes + 4))
  assert.equal(g.index.count, lobes + 12 + 2 * 3 * 6)
  assert.equal(position.count, lobes + 8 + 2 * 3 * 4)
  assert.ok(g.index.array.every(i => i < position.count))
})
