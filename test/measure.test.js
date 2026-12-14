import test from 'node:test'
import assert from 'node:assert/strict'
import { gpuTimer, summary } from '../scripts/measure.js'

test('nearest-rank percentiles preserve the sample order and distinguish empty samples', () => {
  const samples = Array.from({ length: 20 }, (_, i) => 20 - i)
  assert.deepEqual(summary(samples), { count: 20, median: 10, p95: 19, max: 20 })
  assert.equal(samples[0], 20)
  assert.equal(summary([]), null)
})

test('unavailable GPU timers produce no timing estimate', async () => {
  const timer = gpuTimer({ getExtension: () => null })
  assert.equal(timer.begin(), false)
  assert.equal(await timer.finish(), null)
})

test('discard disjoint results and release queries without waiting on unfinished work', async () => {
  let disjoint = false
  let allocated = 0
  const deleted = []
  const gl = {
    getExtension: () => ({}),
    createQuery: () => ++allocated,
    beginQuery() {},
    endQuery() {},
    getParameter: () => disjoint,
    QUERY_RESULT_AVAILABLE: 1, QUERY_RESULT: 2,
    getQueryParameter: (id, field) => field === 1 ? id !== 1 : id * 1e6,
    deleteQuery: id => deleted.push(id)
  }
  const timer = gpuTimer(gl)
  const sample = () => { assert.ok(timer.begin()); timer.end() }
  sample()
  sample()
  assert.deepEqual(deleted, [])
  disjoint = true
  sample()
  assert.deepEqual(deleted, [1, 2])
  disjoint = false
  sample()
  disjoint = true
  const frame = globalThis.requestAnimationFrame
  try {
    globalThis.requestAnimationFrame = callback => callback()
    assert.deepEqual(await timer.finish(), { count: 1, median: 3, p95: 3, max: 3 })
    assert.deepEqual(deleted, [1, 2, 3, 4])
  } finally {
    if (frame) globalThis.requestAnimationFrame = frame
    else delete globalThis.requestAnimationFrame
  }
})
