import test from 'node:test'
import assert from 'node:assert/strict'
import { clearance } from '../src/world/naruto/maps/sand/chase.js'

test('the outdoor lens clears the arrival, retracts at walls and ignores props below the roof', () => {
  const clear = () => false
  assert.equal(clearance(0, 0, 362, 0, clear), 4.2)
  const wall = clearance(0, 0, 0, 0, clear, (x, z) => (z > 2 ? Infinity : 0))
  assert.ok(wall > 1.5 && wall < 2)
  const prop = (x, z, y) => x > 0.7 && y < 2
  assert.ok(clearance(0, 0, 0, Math.PI / 2, prop, () => 0) < 1.15)
  assert.equal(
    clearance(0, 6, 0, Math.PI / 2, prop, () => 0),
    4.2,
  )
})
