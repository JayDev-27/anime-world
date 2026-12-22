import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3, Vector4 } from 'three/webgpu'
import { tideMarks } from '../src/world/one-piece/maps/tide-marks.js'
import { strokeHistory } from '../src/world/one-piece/maps/water.js'

test('a turn redirects the bow wash while older stroke samples remain fixed', () => {
  const { trail, axis, update } = strokeHistory()
  const swimmer = new Vector4(-23, 388, 1, 0)
  update(0, swimmer)
  update(0.08, swimmer.set(-23, 387.6, 1, 0.08))
  assert.equal(trail.filter((v) => v.w > 0).length, 1)
  update(0.2, swimmer.set(-23, 387, 1, 0.2))
  assert.deepEqual(axis.toArray(), [0, -1])
  update(0.4, swimmer.set(-22, 387, 1, 0.4))
  assert.deepEqual(axis.toArray(), [1, 0])
  assert.deepEqual(trail[0].toArray(), [-23, 388, 0, 1])
  assert.deepEqual(trail[1].toArray(), [-23, 387, 0.2, 1])
})

test('leaving the water, teleporting or resetting time cannot drag foam into the next scene', () => {
  const { trail, axis, update } = strokeHistory()
  const swimmer = new Vector4(0, 63, 1, 2)
  const originals = trail.slice()
  for (let i = 0; i < 30; i++) update(i / 5, swimmer.set(0, 63 - i, 1, 2 + i / 5))
  assert.ok(trail.every((v, i) => v === originals[i] && v.w === 1))
  for (const [t, x, z] of [
    [5.9, 799, 56],
    [0, 799, 55],
    [8, 799, 54],
  ]) {
    update(t, swimmer.set(x, z, 0, 0))
    assert.equal(trail.filter((v) => v.w > 0).length, 1)
    assert.deepEqual(axis.toArray(), [0, 0])
  }
  update(8.1, swimmer.set(0, 0, 0, -1))
  assert.ok(trail.every((v) => v.w === 0))
})

test('Grand Canal stone and shell batches repeat inside the original pier clearance', () => {
  const scene = new Group()
  const repeat = new Group()
  tideMarks(scene)
  tideMarks(repeat)
  assert.equal(scene.children.length, 2)
  const [stone, shells] = scene.children
  const { position, normal, finish } = stone.geometry.attributes
  assert.deepEqual(position.array, repeat.children[0].geometry.attributes.position.array)
  assert.deepEqual(shells.instanceMatrix.array, repeat.children[1].instanceMatrix.array)
  assert.ok(shells.isInstancedMesh && shells.count > 0)
  assert.equal(position.count, finish.count)
  assert.ok(normal.array.every(Number.isFinite) && finish.array.every(Number.isFinite))
  for (let i = 0; i < position.count; i++) {
    assert.ok(Math.abs(position.getX(i)) >= 8.985)
    assert.ok(position.getY(i) <= 2.181 && position.getY(i) >= -0.321)
    assert.ok(position.getZ(i) > -2 && position.getZ(i) < 77)
  }
  for (let i = 0; i < shells.count; i++) {
    const x = shells.instanceMatrix.array[i * 16 + 12]
    assert.ok(Math.abs(x) > 9.1)
  }
})

test('canal detail returns after mirror and skyline passes without rebuilding', () => {
  const scene = new Group()
  const detail = tideMarks(scene)
  const [stone, shells] = scene.children
  const camera = { position: new Vector3(6.8, 1, 44) }
  function check(mirror, masonry, colonies) {
    detail(camera, mirror)
    assert.equal(stone.visible, masonry)
    assert.equal(shells.visible, colonies)
  }
  check(false, true, true)
  check(true, true, false)
  camera.position.set(0, 44, 45)
  check(true, false, false)
  check(false, true, false)
  camera.position.set(0, 5, 300)
  check(false, false, false)
  camera.position.set(1.6, 4, 67.8)
  check(false, true, true)
})
