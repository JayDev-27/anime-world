import { centres } from '../src/world/naruto/maps/monument.js'
import { roofSeam } from '../src/world/naruto/maps/architecture.js'
import {
  buildings,
  sites,
  free,
  slide,
  nearest,
  bridges,
  groundLevel,
  approach,
} from '../src/world/naruto/maps/city.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { eye, move, random, travel, views, carvingCamera } from '../src/world/naruto/maps/route.js'
import { noise } from '../src/world/naruto/maps/surfaces.js'

test('viewpoints are unique and all walking starts are inside the route', () => {
  assert.equal(new Set(views.map((v) => v.id)).size, views.length)
  for (const {
    at: [x, y, z],
  } of views)
    if (y === eye) assert.deepEqual(move(x, z, 0, 0, 0, 1), [x, z])
})

test('the forest road continues past the old border and the stalls and rear office wall stay solid', () => {
  assert.ok(move(0, 0, 0, 1, 0, 200)[1] > -64)
  assert.ok(move(0, 0, 0, 0, 1, 200)[0] < 4)
  assert.ok(move(0, 0, 0, -1, 0, 119)[1] > 110)
  assert.ok(move(0, 9, 0, 0, 1, 20)[0] > 17)
  assert.deepEqual(move(0, 0, Math.PI, 0, 0, 200), [0, 0])
})

test('motion respects heading, diagonal speed and frame time', () => {
  const [x, z] = move(0, 0, Math.PI / 2, 1, 0, 3)
  assert.ok(Math.abs(x + 3) < 1e-6 && Math.abs(z) < 1e-6)
  for (const hz of [30, 60, 144]) {
    let pos = [0, 0]
    for (let i = 0; i < hz; i++) pos = move(...pos, 0, 1, 1, 4 / hz)
    assert.ok(Math.abs(Math.hypot(...pos) - 4) < 1e-6)
  }
})

test('camera path at four metres per second reverses and repeats continuously', () => {
  for (let i = 0; i < 10; i++) {
    assert.equal(travel(39 * i), 43)
    assert.equal(travel(39 * i + 19.5), -35)
    assert.equal(travel(39 * i + 20), -33)
    assert.ok(Math.abs(travel(39 * i + 38.99) - 43) < 0.041)
  }
})

test('seeded placements and wrapping noise reproduce across reloads', () => {
  const a = random(48),
    b = random(48)
  for (let i = 0; i < 80; i++) assert.equal(a(), b())
  assert.equal(noise(-0.375, 1, 8), noise(7.625, 1, 8))
})

test('hip ribs follow each bend of the eave and meet the raised cap', () => {
  const segments = []
  roofSeam((_, a, b) => segments.push([a, b]), 0, 0, 6, 0, 5, -5, 2, 0.1)
  assert.equal(segments.length, 3)
  assert.deepEqual(segments[0][0], [5, 6.022, -5])
  assert.deepEqual(segments[0][1], segments[1][0])
  assert.deepEqual(segments[1][1], segments[2][0])
  assert.ok(segments[0][1][1] < 6.3)
  assert.deepEqual(segments[2][1], [3, 8.022, -3])
})

test('walk from the main gate to every building door and map destination', () => {
  const seen = new Set(),
    queue = [[0, 75]]
  const key = (x, z) => x * 1024 + z
  seen.add(key(0, 75))
  for (const [x, z] of queue) {
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = x + i,
        Z = z + j,
        k = key(X, Z)
      if (seen.has(k) || !free(X, Z) || !free(x + i * 0.5, z + j * 0.5)) continue
      queue.push([X, Z])
      seen.add(k)
    }
  }
  assert.ok(seen.size > 40000)
  assert.ok(buildings.length >= 93)
  assert.ok(sites.length >= 40)
  assert.equal(new Set(buildings.map((a) => a.id)).size, buildings.length)
  for (const a of [...buildings, ...sites]) {
    const [x, z] = a.door
    assert.ok(free(x, z), a.id + ' blocked')
    assert.ok(seen.has(key(Math.round(x), Math.round(z))), a.id + ' isolated')
    if (a.kind !== 'open') {
      assert.equal(nearest(x, z), a)
      assert.equal(free(a.x, a.z), false, a.id)
    }
  }
})
test('wade off the banks and keep both railings of every arched crossing solid', () => {
  assert.ok(slide(90, 4, 20, 0)[0] > 109)
  for (const z of bridges)
    for (const sign of [-1, 1]) {
      assert.ok(Math.abs(slide(100, z, 0, sign * 5)[1] - z) < 2.6)
      assert.ok(Math.abs(slide(100, z + sign * 5, 0, -sign * 5)[1] - z) > 3)
    }
  for (const z of bridges) {
    assert.ok(slide(90, z, 20, 0)[0] > 109)
    assert.ok(groundLevel(100, z) > 0.8)
  }
})

import { Vector3 } from 'three'
import { roof, flight, flightRoof, nextRoof, roofDescent } from '../src/world/naruto/maps/roofs.js'
test('all roofs have safe landings and a reversible route to the door', () => {
  for (const a of buildings) {
    const [x, z] = a.door
    const position = new Vector3(x, eye + groundLevel(x, z), z)
    const target = nextRoof(position, Math.atan2(x - a.x, z - a.z))
    assert.equal(target?.a.id, a.id, 'from the doorway of ' + a.id)
    const [X, Y, Z] = target.at
    assert.ok(Number.isFinite(Y) && target.free(X, Z), a.id)
    assert.ok(!target.free(X + 18, Z), a.id)
    for (const [from, to] of [
      [null, target],
      [target, null],
    ]) {
      const step = flight(position, from, to)
      let frames = 0,
        peak = 0
      while (!step(1 / 60)) {
        peak = Math.max(peak, position.y)
        assert.ok(++frames < 150)
      }
      assert.ok(peak > Y + 4)
      assert.ok(
        position.distanceTo(new Vector3(...(to ? target.at : [x, eye + groundLevel(x, z), z]))) <
          1e-6,
      )
    }
  }
})
test('rooftop runs respect the tanks and the ridge line', () => {
  const at = (id) => roof(buildings.find((a) => a.id === id))
  const hospital = at('hospital')
  assert.ok(!hospital.free(39, -67))
  assert.ok(!hospital.free(53, -67))
  assert.ok(!at('ichiraku').free(10.3, 18.8))
  assert.ok(!at('shrine').free(164, -78))
  const from = at('post')
  assert.ok(nextRoof(new Vector3(...from.at), 0, from).a !== from.a)
})

test('the summit trail has a continuous route above all five carvings', () => {
  const path = views.find((v) => v.id === 'summit')
  const [x, y, z] = path.at
  assert.ok(path.free(x, z))
  assert.equal(y, path.y + eye)
  for (const sign of [-1, 1]) {
    const [X] = slide(x, z, sign * 250, 0, path.free)
    assert.ok(Math.abs(X) > 86 && Math.abs(X) < 89)
    const [, Z] = slide(x, z, 0, sign * 20, path.free)
    assert.ok(path.free(x, Z))
  }
  const restaurant = roof(buildings.find((a) => a.id === 'ichiraku'))
  assert.ok(restaurant.obstructed(10.3, 18.8))
  assert.ok(!restaurant.obstructed(10.3, 16.46))
})

test('each public approach is walkable and never prompts for another building', () => {
  for (const a of new Set([...buildings, ...sites])) {
    const [x, z] = approach(a)
    assert.ok(free(x, z), a.name + ' is blocked')
    const prompt = nearest(x, z)
    assert.ok(!prompt || prompt === a, a.name + ' faces the wrong entrance')
  }
})

test('the monument panorama projects all five eye centres onto the supplied study', () => {
  const [cx, cy, cz] = carvingCamera(3)
  const z = -151 + 125 * 0.094
  const pixels = 362 / ((cz - z) * Math.tan((24 * Math.PI) / 180))
  for (const [x, y] of centres) {
    assert.ok(Math.abs(1086 + ((x - 1120) * 0.094 - cx) * pixels - x) < 0.001)
    assert.ok(Math.abs(362 - (85 - y * 0.094 - cy) * pixels - y) < 0.001)
  }
})

test('roof cameras clear open edges and respect fixtures beyond walking limits', () => {
  const at = (id) => roof(buildings.find((a) => a.id === id))
  const hospital = at('hospital')
  assert.ok(hospital.obstructed(46, -56.4))
  assert.ok(!hospital.obstructed(49, -56.4))
  for (const x of [39, 53]) assert.ok(hospital.obstructed(x, -67))
  const tower = at('exam-tower')
  const { x, z } = tower.a
  assert.ok(!tower.free(x + 1.6, z + 1.6))
  assert.ok(!tower.obstructed(x + 1.6, z + 1.6))
  assert.ok(tower.obstructed(x - 1.15, z + 0.7))
  for (const deck of [hospital, tower, at('ichiraku'), at('tower')]) {
    assert.ok(!deck.obstructed(deck.at[0], deck.at[2]))
  }
})

test('the same deck receives a free fall from above each of the village roof anchors', () => {
  for (const a of buildings) {
    const [x,y,z] = roof(a).at
    const match = flightRoof(x,z)
    assert.equal(match?.a, a, a.id)
    assert.equal(match.y + eye, y)
    const pos = new Vector3(x,y+16,z)
    const down = roofDescent(pos,match)
    let previous = pos.y
    for (let i=0; i<166; i++) {
      const done = down(1/60)
      assert.ok(pos.y <= previous && pos.y>=y-.00001)
      assert.ok(Math.abs(pos.x-x)+Math.abs(pos.z-z)<.00001)
      previous = pos.y
      if (done) break
    }
    assert.ok(Math.abs(pos.y-y)<.00001, a.id)
  }
  assert.equal(flightRoof(0,32),null)
  assert.equal(flightRoof(46,-54.28),null)
  assert.equal(flightRoof(1,-149.5)?.y,82.5)
})

test('descent off a tank, sign or roof ridge finds an open landing without a camera cut', () => {
  for (const [x,z] of [[39,-67],[53,-67],[46,-57],[-46,-64],[10.3,18.8],[164,-78]]) {
    const deck = flightRoof(x,z)
    assert.ok(deck && !deck.free(x,z), [x,z].join(','))
    for (const rate of [30,60,120]) {
      const pos = new Vector3(x,deck.y+eye+3,z)
      const down = roofDescent(pos,deck)
      const prev = pos.clone()
      for(let i=0;i<rate*3;i++) {
        const done=down(1/rate)
        assert.ok(pos.distanceTo(prev)<25/rate)
        prev.copy(pos)
        if (done) break
      }
      assert.ok(deck.free(pos.x,pos.z) && !deck.obstructed(pos.x,pos.z),deck.a.name)
      assert.ok(Math.abs(pos.y-eye-deck.y)<1e-7)
    }
  }
})
