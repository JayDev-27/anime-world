import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  leafGate,
  sandGate,
  approachGate,
} from '../src/world/naruto/maps/crossroads.js'
import { free, groundLevel } from '../src/world/naruto/maps/city.js'
import { gateMotion } from '../src/world/naruto/maps/gates.js'
import { advance } from '../src/world/naruto/maps/sand/route.js'
import { traversal } from '../src/world/naruto/maps/sand/collision.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { fringe, fringeBlocked } from '../src/world/naruto/maps/sand/fringe.js'
import { clearance } from '../src/world/naruto/maps/sand/chase.js'

test('Leaf market cross street and arrival camera clear the village walls', () => {
  const arrival = approachGate(leafGate),
    gates = gateMotion()
  assert.ok(Math.abs(arrival.x + 4.2) < 1e-9)
  const check = (x, z) => {
    assert.ok(free(x, z) && gates.clear(x, z), [x, z].join())
    assert.equal(groundLevel(x, z), 0)
  }
  for (let z = 32; z <= 46; z += 0.125) check(0, z)
  for (let x = 0; x >= -13; x -= 0.125) check(x, 46)
  for (let z = 43; z <= 49; z += 0.125) check(-11, z)
})
test('Fringe to village and back at sprint speed clears props and never crosses the portal', () => {
  const world = traversal({ broken: new Set() }, plan())
  const start = approachGate(sandGate)
  assert.ok(Math.abs(start.z - 384.2) < 1e-9)
  assert.equal(
    clearance(
      start.x,
      start.y,
      start.z,
      start.yaw,
      world.blocked,
      world.sample,
    ),
    4.2,
  )
  for (const x of [-1, 0, 1]) {
    let p = { ...start, x }
    for (const end of [49, start.z, sandGate.z]) {
      while (Math.abs(p.z - end) > 0.001) {
        const dz = Math.max(-1.74, Math.min(1.74, end - p.z))
        const next = advance(
          p.x,
          p.z,
          p.y,
          0,
          dz,
          false,
          world.blocked,
          world.sample,
        )
        assert.ok(Math.abs(next.z - p.z - dz) < 0.0001, String(p.z))
        p = next
      }
    }
  }
  assert.ok(fringeBlocked(7, 367))
})
test('The forest renders at arrival and culls on return to the city', () => {
  const scene = new T.Scene(),
    update = fringe(scene),
    camera = new T.PerspectiveCamera()
  for (const z of [387, -500, 387]) {
    camera.position.set(0, 2, z)
    update(camera, 0)
    assert.equal(scene.children[0].visible, z === 387)
  }
  assert.ok(
    scene.children[0].children.every((m) =>
      m.instanceMatrix.array.every(Number.isFinite),
    ),
  )
})
