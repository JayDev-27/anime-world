import test from 'node:test'
import assert from 'node:assert/strict'
import { terrainTile, tileSize, steps } from '../src/terrain.js'
import { heightAt, seed } from '../src/valley.js'

// Compare the segments actually used by triangles, not just coincident vertices.
function edges(geometry) {
  const { position, normal, color } = geometry.attributes
  const point = i => [position, normal, color].flatMap(attr => [attr.getX(i), attr.getY(i), attr.getZ(i)])
  const indices = geometry.index.array
  const boundary = new Map()
  let area = 0
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.subarray(i, i + 3)
    const twice = (position.getZ(b) - position.getZ(a)) * (position.getX(c) - position.getX(a)) -
      (position.getX(b) - position.getX(a)) * (position.getZ(c) - position.getZ(a))
    assert.ok(twice > 0)
    area += twice / 2
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      if (!boundary.delete(v + ',' + u)) boundary.set(u + ',' + v, [u, v])
    }
  }
  assert.equal(area, tileSize ** 2)
  assert.equal(boundary.size, 4 * tileSize)
  return [...boundary.values()].map(([a, b]) => [point(a), point(b)])
}

function side(boundary, axis, value) {
  const along = axis === 0 ? 2 : 0
  const order = (a, b) => a[along] - b[along]
  const segments = boundary.filter(pair => pair.every(p => p[axis] === value))
  assert.equal(segments.length, tileSize)
  return segments.map(pair => pair.sort(order)).sort((a, b) => order(a[0], b[0]))
}

test('all LOD pairs share identical indexed edges, normals and colours in X and Z', () => {
  const centre = steps.map((_, i) => edges(terrainTile(-1, -3, i)))
  const east = steps.map((_, i) => edges(terrainTile(0, -3, i)))
  const south = steps.map((_, i) => edges(terrainTile(-1, -2, i)))
  for (const a of centre) {
    for (const b of east) assert.deepEqual(side(a, 0, 0), side(b, 0, 0))
    for (const b of south) assert.deepEqual(side(a, 2, -64), side(b, 2, -64))
  }
})

test('interior detail drops with distance and the seed survives different load orders', () => {
  const a = terrainTile(2, -5)
  const b = terrainTile(2, -5, 1)
  const c = terrainTile(2, -5, 2)
  assert.ok(a.index.count > b.index.count && b.index.count > c.index.count)
  const again = terrainTile(2, -5)
  for (const key of ['position', 'color', 'normal']) {
    assert.deepEqual(again.attributes[key].array, a.attributes[key].array)
    assert.ok(a.attributes[key].array.every(Number.isFinite))
  }
  assert.notDeepEqual(terrainTile(2, -5, 0, seed + 1).attributes.position.array, a.attributes.position.array)
  assert.ok(heightAt(0, 0) < 0)
  for (const x of [-16, 10, 16]) assert.ok(Math.abs(heightAt(x, -16) - 1.5) < 1e-6)
})
