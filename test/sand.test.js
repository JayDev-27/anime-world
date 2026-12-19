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
