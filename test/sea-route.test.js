import { detailedPort } from '../src/world/one-piece/maps/visibility.js'
import { Group, PerspectiveCamera } from 'three'
import { kit } from '../src/world/one-piece/maps/kit.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  points,
  axis,
  rings,
  streetHeight,
  landing,
  berth,
  waterways,
  stops,
  aboard,
  walkable,
  move,
  bridgeHeight,
  rideSeconds,
  trainX,
} from '../src/world/one-piece/maps/route.js'

test('the promenade connects both banks and Blue Station without walking on water', () => {
  for (const p of points) assert.ok(walkable(p.x, p.z), p.name)
  const p = { ...points[0] }
  const step = (x, z) => {
    move(p, x - p.x, z - p.z)
    assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-6, JSON.stringify(p))
  }
  step(12, 67.8)
  step(12, 38)
  step(-12, 38)
  step(-12, -5)
  step(12, -5)
  step(12, 81)
  step(37, 81)
  step(37, 86)
  assert.ok(aboard(p, 0))
  assert.ok(!aboard(p, 1))
  assert.ok(bridgeHeight(0, 38) > 1.9)
  assert.equal(bridgeHeight(10, 38), 0)
  assert.equal(walkable(0, 22), false)
  assert.equal(walkable(40, 84), false)
  move(p, 0, 20)
  assert.ok(p.z <= 92)
})

test('sea train eases into each terminus and the pier leads to the judicial gate', () => {
  for (const i of [0, 1]) {
    assert.equal(trainX(i, -1), stops[i])
    assert.equal(trainX(i, rideSeconds + 1), stops[1 - i])
    for (let j = 0; j < rideSeconds; j++) {
      assert.ok(Math.abs(trainX(i, j) - trainX(1 - i, rideSeconds - j)) < 1e-6)
    }
  }
  const p = { ...points[4] }
  assert.ok(aboard(p, 1))
  move(p, 0, -80)
  assert.ok(Math.abs(p.z - 6) < 0.01)
  move(p, 0, -254)
  assert.ok(Math.abs(p.z + 248) < 0.01)
  assert.equal(streetHeight(p.x, p.z), 2.54)
  assert.ok(!walkable(778, -58))
  assert.ok(!walkable(770, -202))
  move(p, 0, 334)
  assert.ok(aboard(p, 1))
})

test('both paths beside every spillway ascend to the crown and descend to the quay', () => {
  for (let i = 0; i < 12; i++) {
    const sin = Math.sin((i * Math.PI) / 6),
      cos = Math.cos((i * Math.PI) / 6)
    for (const x of [-8, 8]) {
      const start = { x: 242 * sin + x * cos, z: axis + 242 * cos - x * sin }
      const p = { ...start }
      let prev = 2.54
      for (let k = 0; k < 880; k++) {
        move(p, -0.2 * sin, -0.2 * cos)
        const y = streetHeight(p.x, p.z)
        assert.ok(y >= prev - 0.001 && y - prev < 0.22)
        prev = y
      }
      assert.equal(prev, 94)
      move(p, 176 * sin, 176 * cos)
      assert.ok(Math.hypot(p.x - start.x, p.z - start.z) < 0.01)
    }
  }
})
test('all seven circuits cross the water on stone and exclude buildings and spillways', () => {
  for (const { radius: r, y } of [...rings, { radius: 242, y: 2.54 }]) {
    for (let k = 0; k < 3600; k++) {
      const a = (k * Math.PI) / 1800,
        x = r * Math.sin(a),
        z = axis + r * Math.cos(a)
      assert.ok(walkable(x, z))
      assert.equal(streetHeight(x, z), y)
    }
  }
  assert.ok(!walkable(0, -48))
  assert.ok(!walkable(33, -52))
  assert.ok(!walkable(0, axis))
})
test('three canals have safe launch and exit points on both banks, including under bridges', () => {
  for (const c of waterways)
    for (const s of [-1, 1]) {
      const x = c + s * (c ? 9 : 12)
      assert.equal(landing(x, 24), c)
      for (let z = 3; z <= 74; z += 0.25) {
        const p = berth(x, z)
        assert.ok(p && walkable(p.x, p.z))
        assert.equal(landing(p.x, p.z), c)
        assert.equal(Math.sign(p.x - c), s)
      }
    }
  const p = { x: -110, z: 38 }
  move(p, 220, 0)
  assert.ok(p.x > 109)
})

test('the train approach restores close geometry and fittings on repeated trips', () => {
  const city = new Group()
  const builder = kit(city)
  builder.post(0x222233, 1, 5, 1, 0.23, 0.32, 0.23)
  builder.post(0x666655, 0, 3, 0, 3, 6, 3)
  const detail = builder.finish(true)
  const camera = new PerspectiveCamera()
  const mesh = city.children[0]
  const original = mesh.geometry
  const instanceData = mesh.instanceMatrix
  for (let i = 0; i < 3; i++) {
    camera.position.z = 400
    detail(camera)
    assert.equal(mesh.count, 1)
    assert.ok(mesh.geometry.parameters.radialSegments < original.parameters.radialSegments)
    assert.equal(mesh.instanceMatrix.array[5], 6)
    camera.position.z = 12
    detail(camera)
    assert.equal(mesh.count, 2)
    assert.equal(mesh.geometry, original)
    assert.equal(mesh.instanceMatrix, instanceData)
  }
})

test('the reflected scene restores near fittings before drawing the main view', () => {
  const town = new Group()
  const builder = kit(town)
  builder.post(0x774411, 0, 5, 1, 0.23, 0.32, 0.23)
  builder.post(0x663311, 0, 3, 0, 3, 6, 3)
  const detail = builder.finish(true)
  const camera = new PerspectiveCamera()
  camera.position.set(0, 0.61, 30)
  const mesh = town.children[0]
  const near = mesh.geometry
  detail(camera, true)
  assert.equal(mesh.count, 1)
  assert.notEqual(mesh.geometry, near)
  detail(camera)
  assert.equal(mesh.count, 2)
  assert.equal(mesh.geometry, near)
})

test('the gallery uses the distant skyline without enabling Water Seven street batches', () => {
  const position = { x: 705.25, z: -204 }
  assert.equal(detailedPort(position), false)
  assert.equal(detailedPort({ x: 40, z: 96 }), true)
  assert.equal(detailedPort({ x: 0, z: -500 }), true)
  assert.equal(detailedPort({ x: 760, z: 96 }), false)
  assert.equal(detailedPort({ x: 40, z: 96 }), true)
})
