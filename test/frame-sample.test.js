import assert from 'node:assert/strict'
import test from 'node:test'
import { stats } from '../scripts/frame-sample.mjs'

test('a round trip cannot pass on empty samples or a smooth median hiding a missed refresh', () => {
  assert.equal(stats([0]), null)
  const stamps = Array.from({ length: 121 }, (_, i) => Math.round(i * 10000 / 60) / 10)
  const smooth = stats(stamps)
  assert.equal(smooth.intervals, 120)
  assert.equal(smooth.fps, 60)
  assert.equal(smooth.over60HzBudget, 0)
  stamps.splice(90, 2)
  const stalled = stats(stamps)
  assert.equal(stalled.over60HzBudget, 1)
  assert.equal(stalled.p95, smooth.p95)
  assert.equal(stalled.max, 50)
  assert.ok(stalled.worstSecond <= 58.1)
})
