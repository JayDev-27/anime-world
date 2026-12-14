import test from 'node:test'
import assert from 'node:assert/strict'
import { terrainTile } from '../src/terrain.js'
import { checkSeam } from '../scripts/trial.js'

test('a real crossing checks the visible geometry and rejects cracks and missing neighbours', () => {
  const from = { x: 1, z: -5 }
  const to = { x: 2, z: -5 }
  const a = terrainTile(from.x, from.z)
  const b = terrainTile(to.x, to.z, 2)
  const stream = { surfaceAt: x => x === from.x ? a : b }
  assert.equal(checkSeam(stream, from, to), true)
  assert.equal(checkSeam(stream, to, from), true)
  assert.equal(checkSeam({ surfaceAt: () => null }, from, to), false)
  assert.equal(checkSeam(stream, from, { x: 3, z: -5 }), false)
  const p = b.attributes.position
  const y = p.getY(0)
  p.setY(0, y + 0.001)
  assert.equal(checkSeam(stream, from, to), false)
  p.setY(0, y)
  b.attributes.normal.setY(0, NaN)
  assert.equal(checkSeam(stream, from, to), false)
})
