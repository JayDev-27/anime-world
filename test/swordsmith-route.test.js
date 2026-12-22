import { doors, nearDoor } from '../src/world/demon-slayer/maps/interiors.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
import {
  blocked,
  bridges,
  gateCamera,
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

test('every door connects to the village street through collision-free walking cells', () => {
  const { trunks } = buildForest(new Scene(), ground, clear)
  // Half-metre grid. Index nearby trees to avoid scanning the entire forest per cell.
  const cells = new Map()
  for (const tree of trunks) {
    const ix = Math.floor(tree.x / 4),
      iz = Math.floor(tree.z / 4)
    for (let i = ix - 1; i <= ix + 1; i++)
      for (let j = iz - 1; j <= iz + 1; j++) {
        const key = i * 1000 + j
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(tree)
      }
  }
  const pending = [[0, 38]]
  const seen = new Set()
  const reached = new Set()
  for (let i = 0; i < pending.length; i++) {
    const [x, z] = pending[i]
    if (Math.abs(x) > 66 || z < -192 || z > 162) continue
    const id = x * 1000 + z
    if (seen.has(id)) continue
    seen.add(id)
    if (blocked(x, z, cells.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)))) continue
    const door = nearDoor(x, z)
    if (door) reached.add(door.index)
    if (reached.size === doors.length) break
    pending.push([x - 0.5, z], [x + 0.5, z], [x, z - 0.5], [x, z + 0.5])
  }
  assert.deepEqual(
    doors.filter((d) => !reached.has(d.index)).map((d) => d.index),
    [],
  )
})

test('training terraces, west ravine and every courtyard connect on foot', () => {
  const homes = buildings.filter((b) => b.id)
  assert.equal(homes.length, 9)
  const { trunks } = buildForest(new Scene(), ground, clear)
  function segment(x, z, a, b) {
    const count = Math.ceil(Math.hypot(a - x, b - z) * 8)
    let y = floor(x, z)
    for (let i = 0; i <= count; i++) {
      const u = x + ((a - x) * i) / count,
        v = z + ((b - z) * i) / count
      assert.ok(!blocked(u, v, trunks), 'Obstruction at ' + u + ', ' + v)
      const h = floor(u, v)
      assert.ok(Math.abs(y - h) < 0.2, 'Discontinuous grade at ' + u + ', ' + v)
      y = h
    }
  }
  segment(-20, -44, -20, -168)
  segment(-20, -143, -64, -143)
  for (const b of homes) {
    const d = doors.find((d) => d.building === b)
    if (b.id === 'estate') segment(-20, -168, d.x, d.z)
    else segment(-20, b.z, d.x, d.z)
    const sx = Math.sin(b.yaw),
      cz = Math.cos(b.yaw)
    assert.ok(blocked(b.x + sx * 16 + cz * 4, b.z + cz * 16 - sx * 4))
    assert.ok(blocked(b.x + sx * 11.1 + cz * 4.7, b.z + cz * 11.1 - sx * 4.7))
    assert.ok(Math.abs(ground(d.x, d.z) - b.y - 0.03) < 0.01)
  }
})

test('camera clears suspended lamps at both rotated gates and the audience hall', () => {
  for (const b of buildings.filter((site) => site.id)) {
    const x = b.x + 16.47 * Math.sin(b.yaw)
    const z = b.z + 16.47 * Math.cos(b.yaw)
    assert.equal(gateCamera(x, z), false)
    for (const side of [-2.21, 2.21])
      assert.ok(gateCamera(x + side * Math.cos(b.yaw), z - side * Math.sin(b.yaw)))
  }
})
