import test from 'node:test'
import assert from 'node:assert/strict'
import { pace } from '../src/entry/pace.js'

// Run the title for a while on a device that needs `cost` ms for each drawing.
function run(cost, loading, length = 20000) {
  const draw = pace()
  let now = 0
  let count = 0
  while (now < length) {
    const drew = draw(now, loading)
    count += drew
    now += drew ? Math.max(16, cost) : 16
  }
  return (count * cost) / length
}

test('the meadow animates every frame on a device that keeps up', () => {
  const draw = pace()
  for (let now = 0; now < 5000; now += 16) assert.equal(draw(now, true), true)
})

test('a struggling device spends its time on loading, not on the meadow', () => {
  assert.ok(run(400, true) < 0.2)
  assert.ok(run(2000, true) < 0.4)
})

test('the meadow is never held back once the title is ready', () => {
  assert.ok(run(400, false) > 0.95)
  const draw = pace()
  draw(0, true)
  assert.equal(draw(900, true), false)
  assert.equal(draw(916, false), true)
})
