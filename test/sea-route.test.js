import test from 'node:test'
import assert from 'node:assert/strict'
import {
  points,
  stops,
  aboard,
  walkable,
  move,
  bridgeHeight,
  rideSeconds,
  trainX,
} from '../src/sea/route.js'

test('the promenade connects both banks and Blue Station without walking on water', () => {
  for (const p of points) assert.ok(walkable(p.x, p.z), p.name)
  const p = { ...points[0] }
  const step = (x, z) => {
    move(p, x - p.x, z - p.z)
    assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-6, JSON.stringify(p))
  }
  step(12, 67.8)
  step(12, 38)
  step(-12, 38)
  step(-12, -5)
  step(12, -5)
  step(12, 81)
  step(37, 81)
  step(37, 86)
  assert.ok(aboard(p, 0))
  assert.ok(!aboard(p, 1))
  assert.ok(bridgeHeight(0, 38) > 1.9)
  assert.equal(bridgeHeight(10, 38), 0)
  assert.equal(walkable(0, 22), false)
  assert.equal(walkable(40, 84), false)
  move(p, 0, 20)
  assert.ok(p.z <= 92)
})

test('sea train eases into each terminus and the pier leads to the judicial gate', () => {
  for (const i of [0, 1]) {
    assert.equal(trainX(i, -1), stops[i])
    assert.equal(trainX(i, rideSeconds + 1), stops[1 - i])
    for (let j = 0; j < rideSeconds; j++) {
      assert.ok(Math.abs(trainX(i, j) - trainX(1 - i, rideSeconds - j)) < 1e-6)
    }
  }
  const p = { ...points[4] }
  assert.ok(aboard(p, 1))
  move(p, 0, -80)
  assert.ok(p.z >= 21 && p.z < 21.21)
  move(p, 0, 65)
  assert.ok(aboard(p, 1))
})
