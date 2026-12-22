import test from 'node:test'
import assert from 'node:assert/strict'
import { render, sounds, surfaces, variants } from '../src/shared/foley.js'

const rate = 22050
const peakOf = (d) => d.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
const energy = (d, a, b) => {
  let sum = 0
  for (let i = Math.floor(a * rate); i < Math.min(d.length, b * rate); i++) sum += d[i] ** 2
  return sum
}
// Zero crossings per second follow how bright a noisy sound is.
const brightness = (d) => {
  let n = 0
  for (let i = 1; i < d.length; i++) if (d[i] > 0 !== d[i - 1] > 0) n += Math.abs(d[i])
  return n / peakOf(d)
}

test('every character sound is clean, level and finished', () => {
  for (const name of sounds)
    for (let v = 0; v < variants; v++) {
      const d = render(name, v, rate)
      assert.ok(d.every(Number.isFinite), name)
      assert.ok(Math.abs(peakOf(d) - 0.9) < 0.001, name + ' peak')
      assert.ok(
        Math.abs(d[0]) < 0.02 && Math.abs(d.at(-1)) < 0.001,
        name + ' starts and ends quiet',
      )
    }
})
test('variants of a sound differ and the same variant repeats', () => {
  for (const name of sounds) {
    const a = render(name, 0, rate)
    assert.deepEqual(a, render(name, 0, rate))
    assert.notDeepEqual(a, render(name, 1, rate))
  }
})
test('floors sound different and landings outlast steps', () => {
  const tone = Object.fromEntries(
    surfaces.map((s) => [s, brightness(render('step-' + s, 0, rate))]),
  )
  assert.ok(tone.sand > tone.wood && tone.stone > tone.earth)
  assert.equal(new Set(Object.values(tone).map((n) => n.toFixed(1))).size, surfaces.length)
  for (const s of surfaces) {
    const step = render('step-' + s, 0, rate)
    assert.ok(energy(step, 0, 0.18) > energy(step, 0.18, 1) * 4, s + ' step is short')
    assert.ok(render('land-' + s, 0, rate).length > step.length)
  }
})
test('a splash hits first and then falls away as spray', () => {
  const d = render('splash', 0, rate)
  assert.ok(energy(d, 0, 0.4) > energy(d, 0.4, 0.8) && energy(d, 0.4, 0.8) > energy(d, 1.2, 1.7))
  assert.ok(energy(d, 1.2, 1.7) > 0)
})
