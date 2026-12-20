import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
import {
  blocked,
  bridges,
  buildings,
  clear,
  floor,
  ground,
  lamps,
  river,
  stops,
  trail,
} from '../src/world/demon-slayer/maps/route.js'

test('Swordsmith travel, village and both river routes are continuous on foot', () => {
  const { trunks } = buildForest(new Scene(), ground, clear)
  const check = (x, z) => assert.ok(!blocked(x, z, trunks), 'Blocked at ' + x + ', ' + z)
  for (const [, , x, z] of stops) check(x, z)
  for (let z = -44; z < 146; z += 0.2) {
    check(trail(z), z)
    assert.ok(Math.abs(floor(trail(z), z) - floor(trail(z + 0.2), z + 0.2)) < 0.16)
  }
  for (let x = -51; x <= 49; x += 0.25) check(x, 0)
  for (let x = 0; x <= 49; x += 0.25) check(x, -28)
  for (let z = -39; z <= 0; z += 0.25) check(49, z)
  for (let z = 0; z <= 7; z += 0.25) check(-49, z)
  for (const z of bridges) {
    assert.ok(blocked(river(z), z + 1.9))
    assert.ok(floor(river(z), z) > ground(river(z), z))
  }
  for (const b of buildings) assert.ok(blocked(b.x, b.z))
  for (const [x, z] of lamps) assert.ok(blocked(x, z))
})
