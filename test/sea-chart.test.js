import test from 'node:test'
import assert from 'node:assert/strict'
import {
  bearing,
  charts,
  destinations,
  fit,
  initialChart,
  project,
  zoom,
} from '../src/world/one-piece/maps/chart.js'
import { walkable, points } from '../src/world/one-piece/maps/route.js'

test('the chart covers every existing destination plus three gates, and only lands on solid ground', () => {
  assert.equal(destinations.length, points.length + 3)
  for (const d of destinations) {
    if (!d.landing) {
      assert.equal(d.id, 'ocean')
      continue
    }
    assert.ok(walkable(d.landing.x, d.landing.z), d.name)
    assert.equal(d.stop, Number(d.x > 600))
    if (d.kind === 'Portal')
      assert.ok(Math.abs(Math.hypot(d.landing.x - d.x, d.landing.z - d.z) - 6.8) < 1e-9)
    for (const [w, h] of [
      [844, 620],
      [340, 378],
    ]) {
      const v = fit(charts[d.stop], w, h)
      const { x, y } = project(v, d)
      assert.ok(x > 0 && x < w && y > 0 && y < h, d.name)
      zoom(v, 2, x, y)
      const after = project(v, d)
      assert.ok(Math.abs(x - after.x) + Math.abs(y - after.y) < 1e-6)
    }
  }
})
test('north-up headings, remote swimmer and journeys', () => {
  assert.deepEqual([0, -Math.PI / 2, Math.PI, Math.PI / 2].map(bearing), [0, 90, 180, 270])
  assert.equal(initialChart({ x: 760, z: 70, stop: 1 }), 1)
  assert.equal(initialChart({ x: 390, z: 85, stop: 0 }), 2)
  assert.equal(initialChart({ x: 40, z: 96, stop: 0, atSea: true }), 2)
})

test('the full chart keeps the player in frame even beyond the islands', () => {
  for (const player of [
    { x: -628, z: -248 },
    { x: 1184, z: -128 },
    { x: 0, z: -900 },
    { x: -23, z: 388 },
  ]) {
    const v = fit(charts[2], 342, 429, player)
    const { x, y } = project(v, player)
    assert.ok(x >= 14 && x < v.width - 14 && y >= 14 && y < v.height - 14)
  }
})

test('tree edges and shaded lobes keep finite normals and colours at all three detail levels', async () => {
  const { canopy } = await import('../src/world/one-piece/maps/canopy.js')
  let triangles = 0
  for (const level of [0, 1, 2]) {
    const g = canopy(level)
    for (const { array } of Object.values(g.attributes)) assert.ok(array.every(Number.isFinite))
    assert.ok(g.attributes.color.array.every((c) => c >= 0))
    assert.ok(g.index.count > triangles)
    triangles = g.index.count
    g.dispose()
  }
})
