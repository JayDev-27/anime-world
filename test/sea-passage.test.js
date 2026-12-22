import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import {
  leapEntry,
  dive,
  stroke,
  swimView,
  waterEntry,
  swimmable,
  climb,
  clearOfBoats,
} from '../src/world/one-piece/maps/swim.js'
import { walkable, points } from '../src/world/one-piece/maps/route.js'
import { nearLift } from '../src/world/one-piece/maps/canal.js'
import { barracks, judicialWalk } from '../src/world/one-piece/maps/precinct.js'

test('walking off a bridge, quay or jetty starts a swim; walls and bridge crossings stay dry', () => {
  for (const [x, z] of [
    [1, 66.6],
    [10.01, 18],
    [53, 33],
    [-16, 92],
    [0, -509.4],
    [111, 89],
  ]) {
    const p = { x, z, yaw: 0 }
    const entry = waterEntry(p, null)
    assert.ok(swimmable(entry.x, entry.z))
  }
  assert.ok(!leapEntry({ x: 18, z: 52 }, 0.14, 0))
})
test('the chase camera clears low bridges and a swimming stroke turns, advances and settles', () => {
  const p = { ...points[0] }
  const s = dive(p, null, waterEntry(p))
  const camera = new PerspectiveCamera()
  for (let i = 1; i <= 210; i++) {
    const progress = stroke(p, s, 0, 0.056, 1 / 60, [])
    const f = swimView(camera, p, s, progress, -0.12, [], i / 60)
    assert.ok(Number.isFinite(f.yaw))
    if (p.z > 66 && p.z < 72) assert.ok(camera.position.y < 1.8 && camera.position.y > 0.24)
  }
  assert.ok(s.motion > 0.94 && s.cycle > 9 && Math.cos(s.heading) > 0.95)
  for (let i = 0; i < 70; i++) stroke(p, s, 0, 0, 1 / 60, [])
  assert.ok(s.motion < 0.02)
  const old = s.cycle
  stroke(p, s, 0, 0, 1 / 60, [])
  assert.ok(s.cycle > old)
  assert.ok(climb({ x: 114, z: 88 }))
})
test('water entries clear the Going Merry hull and a trapped swimmer can stroke out', () => {
  // The moored hull boxes around (-45, 98.5): a jump from Dock One quay
  // aimed at (-45, 95.2) lands inside them without the clear step.
  const boats = [{ x: -45, y: 98.5 }]
  const clear = clearOfBoats(-45, 95.2, boats)
  assert.ok(clear && swimmable(clear.x, clear.z), 'entry cleared into open water')
  assert.ok(Math.abs(clear.x - -45) >= 1.16 || Math.abs(clear.z - 98.5) >= 2.94)
  assert.deepEqual(clearOfBoats(-45, 110, boats), { x: -45, z: 110 })
  // Deep inside the moored hull union there is no short splash-out into
  // open water (the quay strip north of her is not swimmable), so a jump
  // aimed through her is cancelled rather than landing across her.
  const hull = [-8, -6, -4, -2, 0, 2, 4, 6, 8].flatMap((v) => [-2, 0, 2].map((u) => ({ x: -45 + v, y: 98.5 - u })))
  assert.equal(clearOfBoats(-45, 95.2, hull), null)
  // Inside the box, steps that reduce penetration are accepted and the
  // swimmer escapes instead of being blocked on every axis.
  const p = { x: -45, z: 98.5, yaw: 0 }
  const state = { elapsed: 99, duration: 1, cycle: 0, motion: 0, heading: 0, entry: 0 }
  for (let i = 0; i < 40; i++) stroke(p, state, 0.64, 0, 1 / 60, boats)
  assert.ok(Math.abs(p.x - -45) >= 1.16, 'stroked out of the hull box to ' + p.x)
  assert.ok(swimmable(p.x, p.z))
})

test('the lift only serves the spillway and the connected central boat channel', () => {
  assert.ok(nearLift(points[3], null))
  assert.ok(nearLift({ z: 3 }, { center: 0 }))
  assert.ok(!nearLift({ z: 3 }, { center: 60 }))
  assert.ok(walkable(8.1, -38))
})
test('judicial avenues are clear between barracks and the bridge has solid edges', () => {
  for (const b of barracks) assert.ok(!judicialWalk(b.x, b.z))
  for (const x of [-70, -49, -28, 0, 28, 49, 70])
    for (let z = -44; z >= -140; z--) assert.ok(judicialWalk(x, z))
  for (let z = 72; z >= -256; z--) assert.ok(judicialWalk(0, z))
  assert.ok(!judicialWalk(6, -191))
})
