import assert from 'node:assert/strict'
import test from 'node:test'
import { heading, stride } from '../src/shared/stroll.js'
import { roamMotion } from '../src/shared/roam-motion.js'

const walker = { from: [0, 0], to: [0, 10], length: 10, rest: 1, way: 1, wait: 0 }
const input = { dx: 0, dz: 0, run: false, rise: 0, jump: false, toggle: false, swing: { x: 0, z: 0, held: false } }

test('a resident who turns to a visitor has stopped walking', () => {
  assert.equal(heading(walker, 2, true), 2)
  assert.equal(heading(walker, 2, false), 0)
})

test('on arrival a resident settles to rest instead of twitching back', () => {
  assert.equal(heading({ ...walker, way: -1, wait: 9 }, 2, false), 1)
})

test('nobody sets off backwards or sideways', () => {
  assert.equal(stride(Math.PI, 0), 0)
  assert.ok(stride(Math.PI / 2, 0) < 1e-9)
  assert.equal(stride(0, 0), 1)
})

const open = { fly: true, floor: () => 0, obstacle: () => -Infinity }

test('people are solid, but never trap a traveler who overlaps them', () => {
  const blocked = (x, z, y) => Math.abs(y) < 1.7 && Math.hypot(x, z - 2) < 0.42
  const m = roamMotion(open, blocked)
  m.place(0, 0, 0)
  for (let i = 0; i < 120; i++) m.move(1 / 60, { ...input, dz: 1 })
  assert.ok(m.body.z < 1.6)
  m.place(0, 2, 0)
  for (let i = 0; i < 120; i++) m.move(1 / 60, { ...input, dz: 1 })
  assert.ok(m.body.z > 4)
})

test('flying up past the lip of a sign never embeds the traveler', () => {
  // A sign from 3 m to 5 m whose edge is 0.1 m from the traveler.
  const sign = {
    ...open,
    obstacle: (x, z, pad, y) => (x > 0.1 - pad && y >= 3 ? 5 : -Infinity),
    ceiling: (x, z, y) => (x > 0.1 && y < 3 ? 3 : Infinity),
  }
  const m = roamMotion(sign)
  m.place(0, 0, 0)
  m.move(1 / 60, { ...input, toggle: true })
  for (let i = 0; i < 60; i++) m.move(1 / 60, { ...input, rise: 1 })
  assert.ok(m.body.y < 3)
  for (let i = 0; i < 30; i++) m.move(1 / 60, { ...input, rise: 1, dx: -1 })
  assert.ok(m.body.x < -1 && m.body.y > 3)
})
