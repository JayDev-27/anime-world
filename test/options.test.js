import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  change,
  defaults,
  legacyKey,
  persist,
  presets,
  resolve,
  restore,
  sanitize,
  storageKey,
} from '../src/entry/options.js'
import { detailTargets, residents } from '../src/world/naruto/character/residents.js'
import { walkers } from '../src/world/naruto/maps/footpaths.js'

function memory(entries = {}) {
  const data = new Map(Object.entries(entries))
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    data,
  }
}

test('fresh players start on the high preset with reduced motion honoured', () => {
  const values = restore(memory(), true)
  assert.equal(values.quality, 'high')
  assert.equal(values.steady, true)
  for (const [k, v] of Object.entries(presets.high)) assert.equal(values[k], v)
})

test('version 1 preferences migrate and keep their controls', () => {
  const storage = memory({
    [legacyKey]: JSON.stringify({
      sensitivity: 150,
      volume: 30,
      invert: true,
      compact: true,
    }),
  })
  const values = restore(storage)
  assert.equal(values.sensitivity, 150)
  assert.equal(values.volume, 30)
  assert.equal(values.invert, true)
  assert.equal(values.compact, true)
  assert.equal(values.quality, defaults.quality)
  assert.ok(persist(storage, values))
  const saved = JSON.parse(storage.getItem(storageKey))
  assert.equal(saved.version, 2)
  assert.equal(restore(storage).sensitivity, 150)
})

test('interrupted or hostile records fall back field by field', () => {
  const torn = memory({ [storageKey]: '{"version":2,"values":{"bloom":4' })
  assert.deepEqual(restore(torn), restore(memory()))
  const odd = memory({
    [storageKey]: JSON.stringify({
      version: 2,
      values: {
        quality: 'custom',
        bloom: 999,
        fov: 'wide',
        shadows: 'cinematic',
        antialias: 6,
        vignette: 1,
      },
    }),
  })
  const values = restore(odd)
  assert.equal(values.quality, 'custom')
  assert.equal(values.bloom, 100)
  assert.equal(values.fov, defaults.fov)
  assert.equal(values.shadows, defaults.shadows)
  assert.equal(values.antialias, defaults.antialias)
  assert.equal(values.vignette, defaults.vignette)
  const full = {
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  }
  assert.equal(persist(full, values), false)
})

test('changing one graphics option becomes custom and a preset restores every field', () => {
  let values = restore(memory())
  values = change(values, 'bloom', 10)
  assert.equal(values.quality, 'custom')
  values = change(values, 'bloom', presets.high.bloom)
  assert.equal(values.quality, 'high')
  values = change(values, 'quality', 'low')
  for (const [k, v] of Object.entries(presets.low)) assert.equal(values[k], v)
  assert.equal(change(values, 'sensitivity', 120).quality, 'low')
  assert.equal(sanitize('renderScale', 63), 65)
  assert.equal(sanitize('unknown', 1), undefined)
})

test('higher character detail reaches further with a larger budget', () => {
  let previous = null
  for (const level of ['low', 'medium', 'high', 'ultra']) {
    const { crowd, view } = resolve({
      ...defaults,
      ...presets[level],
      characterDetail: level,
    })
    assert.ok(crowd.features > crowd.full && crowd.range > crowd.features)
    assert.ok(view > 0)
    if (previous) {
      assert.ok(crowd.full > previous.full)
      assert.ok(crowd.budget > previous.budget)
    }
    previous = crowd
  }
})

test('detail targets rank nearest first, respect the budget and ramp at the edge', () => {
  const targets = detailTargets([5, 40, 29.5, 10, 31, 2], {
    full: 32,
    budget: 3,
  })
  assert.deepEqual(
    targets.map((v) => v > 0),
    [true, false, false, true, false, true],
  )
  assert.equal(targets[0], 1)
  const edge = detailTargets([30], { full: 32, budget: 1 })[0]
  assert.ok(edge > 0 && edge < 1)
})

test('simple and detailed bodies cross-fade instead of swapping', () => {
  const scene = new T.Scene()
  const reveals = []
  const detail = {
    reset() {},
    release() {},
    draw: (at, i, time, speed, scale, colors, reveal) => reveals.push(reveal),
  }
  const bodies = walkers.map((w) => ({
    x: w.x,
    z: w.north + 10,
    yaw: 0,
    clock: 0,
    speed: 1,
  }))
  const step = residents(scene, detail, bodies)
  step.detail = { full: 30, budget: 4, features: 40, range: 80 }
  const camera = new T.Vector3(bodies[0].x, 1.6, bodies[0].z + 6)
  // Detail eases in from the simple body over several frames.
  step(1, camera)
  assert.ok(reveals.length > 0 && reveals.length <= 4)
  const partial = reveals.find((r) => r < 0.99)
  assert.ok(partial > 0)
  const fades = scene.children.filter((m) => m.fades && m.count)
  assert.ok(fades.some((m) => [...m.fades.array.slice(0, m.count)].some((f) => f < 0.99)))
  for (let t = 1.2; t < 3; t += 0.1) step(t, camera)
  reveals.length = 0
  step(3.1, camera)
  assert.ok(reveals.includes(1))
})
