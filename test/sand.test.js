import test from 'node:test'
import assert from 'node:assert/strict'
import { layout, houses, floor, sites } from '../src/sand/route.js'
test('Sand route, walls and stable plots', () => {
  assert.deepEqual(layout(), houses)
  assert.equal(new Set(houses.map((a) => a.id)).size, houses.length)
  for (let z = 182; z >= -35; z -= 0.25) assert.equal(floor(0, z), 0)
  for (const [, z] of sites) assert.equal(floor(0, z), 0)
  for (const a of houses) assert.equal(floor(a.x, a.z), a.h)
  assert.equal(floor(6, 90), Infinity)
})
import { errand } from '../src/sand/life.js'
test('office access and single delivery', () => {
  for (let z = -34; z > -49; z -= 0.1) assert.equal(floor(0, z), 0)
  assert.equal(floor(4, -37), Infinity)
  const talk = errand()
  assert.doesNotMatch(talk('Archivist'), /complete/)
  talk('Courier')
  assert.match(talk('Archivist'), /complete/)
  assert.doesNotMatch(talk('Archivist'), /complete/)
})
import { ground, stops } from '../src/sand/route.js'
import { venues } from '../src/sand/districts.js'
import { flight, fly } from '../src/sand/drone.js'
import { dispatch, duel } from '../src/sand/mission.js'

test('approach and retreat at each public counter', () => {
  for (const [i, v] of venues.entries()) {
    const [, z, x] = stops[i]
    let y = 0
    for (let j = 0; j <= 336; j++) {
      const at = x + v.side * 0.05 * Math.min(j, 336 - j)
      const h = ground(at, z, y)
      assert.ok(Math.abs(h - y) < 0.101, v.name + ' ' + at + ' ' + h)
      y = h
    }
    assert.equal(y, 0)
    assert.equal(ground(v.x + v.side * 1.6, z), Infinity)
    assert.equal(ground(v.x, z), 0.24)
  }
})
test('flight normalizes diagonals, clamps height and uses view heading', () => {
  const p = flight(0, 1, 0)
  fly(p, Math.PI / 2, 1, 1, 0, 10)
  assert.ok(Math.abs(Math.hypot(p.x, p.z) - 10) < 1e-6)
  assert.ok(p.x < 0 && p.z < 0)
  fly(p, 0, 0, 0, -1, 80)
  assert.equal(p.y, 0.2)
})
test('dispatch saves only local progress and handles failed writes', () => {
  let snapshot = 'invalid'
  const storage = {
    getItem: () => snapshot,
    setItem: (k, s) => {
      assert.equal(k, 'aw:sand:dispatch:1')
      snapshot = s
    },
  }
  const q = dispatch(storage)
  for (const name of [
    'Captain',
    'Sentry',
    'Captain',
    'Medic',
    'Artisan',
    'Raider',
    'Captain',
    'Captain',
  ])
    q.speak(name, () => name)
  assert.equal(q.data.stage, 6)
  for (let i = 0; i < 3; i++) q.speak('Trader')
  assert.equal(q.data.coins, 0)
  assert.equal(q.data.dates, 2)
  q.speak('Instructor')
  q.speak('Instructor')
  assert.equal(q.data.coins, 2)
  assert.deepEqual(dispatch(storage).data, q.data)
  storage.setItem = () => {
    throw Error('interrupted')
  }
  q.data.stage = 0
  assert.equal(q.save(), false)
  assert.equal(dispatch(storage).data.stage, 6)
})
test('duel guard, loss and retry', () => {
  const fight = duel()
  fight.update(2, true, false)
  assert.equal(fight.health, 5)
  let result
  for (let i = 0; i < 5; i++) result = fight.update(2, false, false)
  assert.equal(result, 'lost')
  for (let i = 0; i < 5; i++) result = fight.update(0.5, false, true)
  assert.equal(result, 'won')
})
test('Sand assignment keeps traveler slots and the Leaf journal independent', () => {
  const records = new Map([['aw:arrival:male', 'existing']])
  const store = {
    getItem: (k) => records.get(k),
    setItem: (k, s) => records.set(k, s),
  }
  dispatch(store, ':male').speak('Sentry')
  assert.equal(dispatch(store, ':male').data.stage, 1)
  assert.equal(dispatch(store, ':female').data.stage, 0)
  assert.equal(dispatch(store).data.stage, 0)
  assert.equal(records.get('aw:arrival:male'), 'existing')
})
test('west ruins lead to one persistent cache', () => {
  for (let x = 0; x >= -53; x -= 0.1) assert.equal(ground(x, 182), 0)
  assert.equal(ground(-41, 185), Infinity)
  assert.equal(ground(-55, 182), Infinity)
  const map = new Map()
  const store = { getItem: (k) => map.get(k), setItem: (k, s) => map.set(k, s) }
  dispatch(store).speak('Supply cache')
  const q = dispatch(store)
  q.speak('Supply cache')
  assert.equal(q.data.coins, 7)
})
