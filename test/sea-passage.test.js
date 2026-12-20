import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { stepsOff, dive, stroke, swimView, waterEntry, swimmable, climb } from '../src/world/one-piece/maps/swim.js'
import { walkable, points } from '../src/world/one-piece/maps/route.js'
import { nearLift } from '../src/world/one-piece/maps/canal.js'
import { barracks, judicialWalk } from '../src/world/one-piece/maps/precinct.js'

test('walking off a bridge, quay or jetty starts a swim; walls and bridge crossings stay dry', () => {
  for (const [x, z, dx, dz] of [
    [1, 66.6, 0, -0.17],
    [10.01, 18, -0.11, 0],
    [53, 33, 0.1, 0],
    [-16, 92, 0, 0.2],
    [0, -509.4, 0, -0.2],
    [111, 89, 0.12, 0],
  ]) {
    const p = { x, z, yaw: 0 }
    assert.ok(stepsOff(p, dx, dz))
    const entry = waterEntry(p, null)
    assert.ok(swimmable(entry.x, entry.z))
  }
  assert.ok(!stepsOff(points[0], 0.12, 0))
  assert.ok(!stepsOff({ x: 18, z: 52 }, 0.14, 0))
  assert.ok(!stepsOff({ x: 40, z: 83.42 }, 0, 0.14))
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
