import { loadRig } from '../scripts/headless-models.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, PerspectiveCamera, Vector3 } from 'three'
import { follow, locomotion, blocksView } from '../src/world/one-piece/maps/follow.js'
import { travelerAvatar } from '../src/shared/traveler.js'
import { canopy } from '../src/world/one-piece/maps/canopy.js'
import { courtStops } from '../src/world/one-piece/maps/precinct.js'
import { streetHeight } from '../src/world/one-piece/maps/route.js'

await Promise.all(['male', 'female'].map(loadRig))

test('turning the camera and pushing a wall do not slide the traveler', () => {
  const p = {}
  locomotion(p, 760, 2.54, -83, 0, 0.02)
  assert.equal(p.gait, 0)
  locomotion(p, 760, 2.54, -83.2, 0, 0.02)
  assert.ok(p.stride > 0 && p.run > 0)
  const { stride, yaw } = p
  for (let i = 0; i < 30; i++) locomotion(p, 760, 2.54, -83.2, 1, 0.02)
  assert.equal(p.yaw, yaw)
  assert.equal(p.stride, stride)
  assert.ok(p.gait < 0.001)
  locomotion(p, 760, 3.34, -83.4, 1, 0.02, 0.8)
  assert.equal(p.air, 1)
  assert.equal(p.stride, stride)
  locomotion(p, 760, 2.54, 68, 0, 0.02)
  assert.equal(p.gait, 0)
  assert.ok(p.reset)
})

test('the traveler stays framed at key stops and the camera retracts and recovers by the wall', () => {
  const camera = new PerspectiveCamera(61, 864 / 711, 0.08, 1400)
  for (const p of courtStops.filter((v) =>
    [
      'Inner Gate',
      'Main Gate',
      'Cliff Garden',
      'Court Lookout',
      'East Portico',
      'Judicial Avenue',
      'Falls Gallery',
    ].includes(v.name),
  )) {
    const y = streetHeight(p.x, p.z)
    follow(camera, {}, { ...p, y }, p.yaw, p.pitch, 0.016)
    camera.updateMatrixWorld()
    for (const h of [0.1, 1.94]) {
      const pt = new Vector3(p.x, y + h, p.z).project(camera)
      assert.ok(Math.abs(pt.x) < 0.8 && Math.abs(pt.y) < 1, p.name + ' ' + pt.y)
    }
  }
  const state = {},
    body = { x: 760, y: 2.54, z: -100 }
  follow(camera, state, body, 0, 0, 0.016)
  assert.ok(state.boom > 4)
  body.x = 773.3
  // The arm closes over a few frames. It never jumps to the wall, and the
  // pitch aims with a floored arm so it stays level instead of pitching
  // at the traveler's feet.
  let last = state.boom,
    pitch = camera.rotation.x
  for (let i = 0; i < 24; i++) {
    follow(camera, state, body, Math.PI / 2, 0, 0.016)
    assert.ok(last - state.boom < 0.4)
    assert.ok(Math.abs(camera.rotation.x - pitch) < 0.06, 'pitch step at the wall')
    last = state.boom
    pitch = camera.rotation.x
  }
  assert.ok(state.boom < 1.2 && camera.position.x < 774.24)
  assert.ok(camera.rotation.x > -0.55, 'pitch at the wall: ' + camera.rotation.x)
  const distance = state.boom
  follow(camera, state, body, 0, 0, 0.016)
  assert.ok(state.boom > distance && state.boom < distance + 0.12)
  assert.ok(blocksView({ x: 760, z: -96 }, { x: 760, z: -100 }, 760.2, -97))
  assert.ok(!blocksView({ x: 760, z: -96 }, { x: 760, z: -100 }, 760, -103))
})

for (const slot of ['male', 'female']) test(slot + ' rig is upright after a swim and moves into a room without a duplicate', () => {
  const avatar = travelerAvatar(slot),
    scene = new Group(),
    room = new Group()
  const frame = { x: 0, y: 0, z: 0, yaw: 0, gait: 0, reset: true, stride: 0 }
  function top(parent) {
    // Measure the actual posed mesh bounds, including hair and footwear.
    return new Box3().setFromObject(parent, true).max.y
  }
  avatar(scene, frame, 0)
  const height = top(scene)
  assert.ok(height > 1.55)
  avatar(scene, frame, 1, { cycle: 1, entry: 0, motion: 1 })
  assert.ok(top(scene) < 1)
  avatar(scene, frame, 2)
  assert.ok(Math.abs(top(scene) - height) < 0.12)
  avatar(room, frame, 3)
  assert.equal(scene.children.length, 0)
  assert.equal(room.children.length, 1)
  assert.ok(top(room) > 1.55)
  avatar(room, null, 4)
  assert.equal(room.children[0].visible, false)
})

test('coastal foliage has seeded, folded leaves on both sides of the crown', () => {
  const close = canopy(2),
    mid = canopy(1),
    far = canopy(0)
  assert.ok(close.index.count > mid.index.count && mid.index.count > far.index.count)
  const { blade, position } = close.attributes
  let base = 0,
    top = 0
  for (let i = 0; i < blade.count; i++) {
    if (blade.getZ(i) !== 1) continue
    if (position.getY(i) < 0.23) base++
    if (position.getY(i) > 0.8) top++
  }
  assert.ok(base > 30 && top > 30)
  for (const g of [close, mid, far]) {
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    g.dispose()
  }
})

test('a steep upward look over the court survives flight release and the whole landing', () => {
  const camera = new PerspectiveCamera(61, 16 / 9, 0.08, 1400)
  const chest = new Vector3()
  for (const rate of [30, 60, 120]) {
    const state = {}
    const body = { x: 760, z: -100, flying: true }
    let last
    for (let i = -rate; i <= 2 * rate; i++) {
      body.altitude = 12 * (1 - Math.max(0, Math.min(1, i / rate)))
      body.y = 2.54 + body.altitude
      body.flying = i < 0
      follow(camera, state, body, 0, 1.16, 1 / rate)
      camera.updateMatrixWorld()
      const { x, y } = chest.set(body.x, body.y + 1.03, body.z).project(camera)
      assert.ok(Math.abs(x) < 0.001 && Math.abs(y) < 0.35, 'traveler slipped below frame ' + y)
      assert.ok(chest.set(body.x, body.y, body.z).project(camera).y > -1, 'feet below the pavement shot')
      if (last !== undefined) assert.ok(Math.abs(y - last) < 5 / rate, 'camera snapped at touchdown')
      last = y
    }
    assert.equal(state.orbit, 0)
  }
})
