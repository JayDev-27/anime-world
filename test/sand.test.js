import test from 'node:test'
import assert from 'node:assert/strict'
import { layout, houses, floor, sites } from '../src/world/naruto/maps/sand/route.js'
test('Sand route, walls and stable plots', () => {
  assert.deepEqual(layout(), houses)
  assert.equal(new Set(houses.map((a) => a.id)).size, houses.length)
  for (let z = 362; z >= -35; z -= 0.25) assert.equal(floor(0, z), 0)
  for (const [, z, x = 0] of sites) assert.equal(floor(x, z), 0)
  for (const a of houses) assert.equal(floor(a.x, a.z), a.h)
  assert.equal(floor(6, 90), Infinity)
})
import { errand } from '../src/world/naruto/maps/sand/life.js'
test('office access and single delivery', () => {
  for (let z = -34; z > -49; z -= 0.1) assert.equal(floor(sites[4][2], z), 0)
  assert.equal(floor(sites[4][2] + 4, -37), Infinity)
  const talk = errand()
  assert.doesNotMatch(talk('Archivist'), /complete/)
  talk('Courier')
  assert.match(talk('Archivist'), /complete/)
  assert.doesNotMatch(talk('Archivist'), /complete/)
})
import { ground, stops } from '../src/world/naruto/maps/sand/route.js'
import { venues } from '../src/world/naruto/maps/sand/districts.js'
import { flight, fly } from '../src/world/naruto/maps/sand/drone.js'
import { dispatch, duel } from '../src/world/naruto/maps/sand/mission.js'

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
  for (let x = 0; x >= -53; x -= 0.1) assert.equal(ground(x, 362), 0)
  assert.equal(ground(-41, 365), Infinity)
  assert.equal(ground(-55, 362), Infinity)
  const map = new Map()
  const store = { getItem: (k) => map.get(k), setItem: (k, s) => map.set(k, s) }
  dispatch(store).speak('Supply cache')
  const q = dispatch(store)
  q.speak('Supply cache')
  assert.equal(q.data.coins, 7)
})

import { population, sample, dayLength } from '../src/world/naruto/maps/sand/routine.js'
import { annexes, destinations, inside } from '../src/world/naruto/maps/sand/route.js'
import { roofShapes, vault } from '../src/world/naruto/maps/sand/roofs.js'
import { Group, PerspectiveCamera } from 'three'
import { kit } from '../src/world/naruto/maps/sand/kit.js'
test('vault geometry stays fixed across silhouette and detail transitions', () => {
  const group = new Group()
  const k = kit(group, 713, undefined, null, false, 40, roofShapes())
  const a = houses.find((a) => a.dome)
  vault(k, a, 0xee9977, 0x447777)
  const refine = k.finish(true)
  const dome = group.children.find((m) => m.userData.form === 'vault')
  const geometry = dome.geometry
  geometry.computeBoundingBox()
  assert.ok(geometry.boundingBox.min.y >= -1e-6)
  const camera = new PerspectiveCamera()
  for (const d of [2, 34, 52, 54, 82, 150, 20]) {
    camera.position.set(0, 0, d)
    refine(camera)
    assert.equal(dome.geometry, geometry)
    assert.equal(dome.count, 1)
  }
  assert.ok(ground(a.x, a.z, a.h) > a.h + 1)
})
test('four addresses per district plus ten avenue interiors and clear entry paths in both directions', () => {
  assert.equal(annexes.length, 34)
  assert.equal(destinations.length, 113)
  assert.equal(new Set(destinations.map((d) => d[0])).size, 113)
  for (const [i, a] of annexes.entries()) {
    const [name, z, x] = destinations[i + 13]
    assert.equal(name, a.venue.name)
    let y = 0
    const steps = Math.round(Math.abs(x - a.x) * 20)
    for (let j = 0; j <= steps * 2; j++) {
      const u = x + ((a.x - x) * Math.min(j, steps * 2 - j)) / steps
      const next = ground(u, z, y)
      assert.ok(Math.abs(next - y) < 0.101, name)
      y = next
      if (j === steps) assert.equal(inside(u, y, z)?.name, name)
    }
    assert.equal(y, 0)
  }
})
test('full daily routes avoid walls, furnishings and discontinuities at shift changes', () => {
  const people = population()
  assert.equal(new Set(people.map((p) => p.id)).size, 56)
  for (const p of people) {
    let prev = sample(p, 0)
    for (let n = 1; n <= dayLength * 10; n++) {
      const now = sample(p, n / 10)
      assert.ok(
        Math.hypot(now.x - prev.x, now.z - prev.z) < 0.16,
        p.id + ' time ' + n / 10,
      )
      assert.ok(ground(now.x, now.z) < 0.4, p.id + ' blocked ' + n / 10)
      prev = now
    }
    assert.equal(sample(p, 320).task, p.guard ? 'night patrol' : 'resting')
  }
  const merchant = people.find((p) => p.role === 'Vendor')
  assert.equal(sample(merchant, 120).task, 'trading')
  assert.equal(sample(merchant, 120, 1).task, 'sheltering')
})
import { advance, stairHomes } from '../src/world/naruto/maps/sand/route.js'
test('all exterior staircases connect to the roof and back at running speed', () => {
  assert.equal(stairHomes.length, 4)
  for (const a of stairHomes) {
    const route = [
      [9.4, 4],
      [9.4, -6.25],
      [7.2, -6.25],
      [7.2, 3.65],
      [3.2, 3.65],
      [2.4, 2.75],
    ]
    let x = a.x + a.side * 9.4,
      z = a.z + 4,
      y = 0
    for (const sequence of [route, [...route].reverse()]) {
      for (const [u, v] of sequence) {
        const tx = a.x + u * a.side,
          tz = a.z + v,
          n = Math.ceil(Math.hypot(tx - x, tz - z) / 0.55)
        const dx = (tx - x) / n,
          dz = (tz - z) / n
        for (let i = 0; i < n; i++) {
          const next = advance(x, z, y, dx, dz, false)
          x = next.x
          z = next.z
          const height = ground(x, z, next.y)
          assert.ok(
            Math.abs(height - y) <= 0.41,
            a.id + ' ' + u + ' ' + v + ' ' + height + ' ' + y,
          )
          y = height
        }
        assert.ok(Math.hypot(x - tx, z - tz) < 0.01)
      }
      assert.equal(y, sequence === route ? a.h : 0)
    }
  }
})
import { jobs, activity } from '../src/world/naruto/maps/sand/activities.js'
test('shop and training challenges reset, time out, and pay once per address across reloads', () => {
  const map = new Map(),
    store = { getItem: (k) => map.get(k), setItem: (k, v) => map.set(k, v) }
  const q = dispatch(store)
  const work = jobs(q)
  for (const { venue: v } of houses) {
    if (!activity(v)) continue
    work.begin(v)
    assert.match(work.update(v, 10), /Try again/)
    work.begin(v)
    assert.match(work.update(v, 0, '?'), /Try again/)
    work.begin(v)
    work.update(null, 0)
    assert.equal(work.active, false)
    work.begin(v)
    const old = q.data.coins
    for (const c of activity(v)[1]) work.update(v, 0.5, c)
    assert.equal(q.data.coins, old + 1)
    const loaded = dispatch(store),
      repeat = jobs(loaded)
    repeat.begin(v)
    for (const c of activity(v)[1]) repeat.update(v, 0.5, c)
    assert.equal(loaded.data.coins, old + 1)
  }
})
import { roomStream } from '../src/world/naruto/maps/sand/stream.js'
test('room attachments load on approach, retain shared shapes, and release instance buffers', () => {
  const scene = new Group(),
    rooms = roomStream(scene)
  const a = annexes[0]
  rooms.update({ x: 0, y: 2, z: 362 })
  assert.equal(scene.children.length, 0)
  for (const room of annexes) {
    rooms.update({ x: room.x - 8 * room.entry, y: 1.65, z: room.z })
    assert.ok(scene.getObjectByName(room.venue.id)?.children.length)
  }
  rooms.update({ x: a.x, y: 1.65, z: a.z })
  const before = scene.getObjectByName(a.venue.id)
  const shape = before.children[0].geometry
  let released = 0
  for (const mesh of before.children)
    mesh.addEventListener('dispose', () => released++)
  rooms.update({ x: a.x, y: 1.65, z: a.z + 3 })
  assert.equal(before, scene.getObjectByName(a.venue.id))
  rooms.update({ x: 0, y: 60, z: 0 })
  assert.equal(scene.children.length, 0)
  assert.equal(released, before.children.length)
  rooms.update({ x: a.x, y: 2, z: a.z })
  assert.equal(scene.getObjectByName(a.venue.id).children[0].geometry, shape)
  rooms.clear()
  assert.equal(scene.children.length, 0)
})
