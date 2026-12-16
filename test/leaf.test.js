import { roofSeam } from '../src/leaf/architecture.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { eye, limits, move, random, travel, views } from '../src/leaf/route.js'
import { noise } from '../src/leaf/surfaces.js'

test('viewpoints are unique and all walking starts are inside the route', () => {
  assert.equal(new Set(views.map((v) => v.id)).size, views.length)
  for (const {
    at: [x, y, z],
  } of views)
    if (y === eye) assert.deepEqual(move(x, z, 0, 0, 0, 1), [x, z])
})

test('a long move cannot cross the entrance, stalls or tower steps', () => {
  assert.deepEqual(move(0, 0, 0, 1, -1, 200), [limits.west, limits.north])
  assert.deepEqual(move(0, 0, 0, -1, 1, 200), [limits.east, limits.south])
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
