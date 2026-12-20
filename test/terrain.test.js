import test from 'node:test'
import assert from 'node:assert/strict'
import { tile } from '../src/world/naruto/maps/terrain.js'

test('adjacent tiles share a continuous elevation profile', () => {
  const left = tile().attributes.position
  const right = tile(64).attributes.position
  for (let row = 0; row < 97; row++) {
    const y = left.getY(row * 97 + 96)
    assert.ok(Number.isFinite(y))
    assert.equal(y, right.getY(row * 97))
  }
})
