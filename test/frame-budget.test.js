import test from 'node:test'
import assert from 'node:assert/strict'
import { ultraBudget } from '../scripts/verify-budget.mjs'

function trip() {
  const sample = (id, lap) => ({
    id,
    lap,
    surface: { width: 1920, height: 1080, backend: 'webgpu' },
    warm: { fps: 37, worstSecond: 30 },
  })
  return {
    quality: 'ultra',
    backend: 'webgpu',
    route: ['street', 'leaf'],
    laps: 2,
    errors: [],
    samples: [sample('street', 1), sample('leaf', 1), sample('leaf', 2)],
  }
}

test('the opening street is sampled once but every destination must return', () => {
  const run = trip()
  assert.deepEqual(ultraBudget(run), [])
  run.samples.pop()
  assert.deepEqual(ultraBudget(run), ['Missing leaf lap 2'])
})

test('an average above 30 cannot conceal a slow second or an empty interval', () => {
  const run = trip()
  run.samples[0].warm.worstSecond = 29.98
  run.samples[2].warm.worstSecond = null
  assert.equal(ultraBudget(run).length, 2)
})

test('a scaled drawing buffer or a lower preset cannot pass the Ultra check', () => {
  const run = trip()
  run.samples[1].surface.width = 1536
  run.quality = 'high'
  run.errors.push('GPU lost')
  assert.equal(ultraBudget(run).length, 3)
})
