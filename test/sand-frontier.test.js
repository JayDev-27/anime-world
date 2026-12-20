import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { match, stepMatch, cast } from '../src/world/naruto/maps/sand/clash.js'
import { gap, relief } from '../src/world/naruto/maps/sand/basin.js'
import { frontier, sandTile } from '../src/world/naruto/maps/sand/frontier.js'
import { advance, ground } from '../src/world/naruto/maps/sand/route.js'
import { drift } from '../src/world/naruto/maps/sand/west.js'

test('the former four borders can be crossed both ways on the rendered surface', () => {
  for (const [x, z, dx, dz] of [
    [1496, 0, 7, 0],
    [-1496, 0, -7, 0],
    [0, 996, 0, 7],
    [0, -1996, 0, -7],
  ]) {
    const a = advance(x, z, ground(x, z), dx, dz, false)
    assert.ok(Math.hypot(a.x - x - dx, a.z - z - dz) < 0.001)
    const back = advance(a.x, a.z, ground(a.x, a.z), -dx, -dz, false)
    assert.ok(Math.hypot(back.x - x, back.z - z) < 0.001)
    assert.ok(Number.isFinite(ground(x + dx * 3000, z + dz * 3000)))
  }
})
test('negative tiles meet exactly and the collision plane matches both triangles', () => {
  const a = sandTile(-10, 9),
    b = sandTile(-9, 9)
  for (const key of ['position', 'color', 'normal']) {
    const l = a.attributes[key],
      r = b.attributes[key]
    for (let i = 0; i <= 32; i++) {
      const u = new T.Vector3().fromBufferAttribute(l, i * 33 + 32)
      const v = new T.Vector3().fromBufferAttribute(r, i * 33)
      assert.ok(u.equals(v))
    }
  }
  const mesh = new T.Mesh(a)
  for (const [x, z] of [
    [-2559, 2306],
    [-2554, 2311],
  ]) {
    const [hit] = new T.Raycaster(
      new T.Vector3(x, 40, z),
      new T.Vector3(0, -1, 0),
    ).intersectObject(mesh)
    assert.ok(Math.abs(hit.point.y + 0.014 - relief(x, z)) < 0.00001)
  }
})
test('teleporting drops distant buffers and restores deterministic terrain', () => {
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xffffff, 0.00195)
  const update = frontier(scene, () => {})
  update({ position: { x: 0, z: 0 } })
  let released = 0
  const count = scene.children.length
  for (const mesh of scene.children)
    mesh.geometry.addEventListener('dispose', () => released++)
  update({ position: { x: 32000, z: -24000 } })
  assert.equal(released, count)
  update({ position: { x: 0, z: 0 } })
  assert.equal(scene.children.length, count)
})
test('the approach is grounded and the lookout supports do not seal the pass', () => {
  for (let x = -72; x <= 72; x++)
    for (const z of [164, 217]) assert.equal(drift(x, z), 0)
  for (let z = 55; z <= 313; z++) assert.equal(ground(0, z), 0)
  for (const z of [84, 172, 254])
    for (const side of [-1, 1])
      assert.equal(ground(side * (gap(z) - 1.05), z), Infinity)
})
function run(m, n, dir = 0, shield = false) {
  for (let i = 0; i < n; i++) stepMatch(m, 1 / 60, dir, shield)
}
test('a warning locks the strike position, guard mitigates it and dodging avoids it', () => {
  for (const [dir, guard, hp] of [
    [0, false, 76],
    [0, true, 97],
    [1, false, 100],
  ]) {
    const m = match()
    run(m, 104)
    run(m, 60, dir, guard)
    assert.equal(m.hp, hp)
  }
})
test('Eclipse needs three landed hits, casts respect cooldowns and matches terminate', () => {
  const m = match()
  assert.equal(cast(m, 3), false)
  for (const i of [0, 1, 2, 3]) {
    assert.equal(cast(m, i), true)
    assert.equal(cast(m, i), false)
    run(m, 68)
  }
  assert.equal(m.enemy, 42)
  assert.equal(m.hits, 0)
  for (const i of [0, 1, 0]) {
    assert.ok(cast(m, i))
    run(m, 68)
  }
  assert.equal(m.result, 'Victory')
  const lost = match()
  run(lost, 900)
  assert.equal(lost.result, 'Defeated')
  assert.equal(cast(lost, 0), false)
})

test('flight reveals distant rings incrementally and cancels pending builds on landing', () => {
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xffffff, 0.00195)
  const update = frontier(scene, () => {})
  const camera = { position: { x: 0, z: 362 } }
  update(camera)
  const core = scene.children.length
  for (let i = 0; i < 110; i++) {
    const before = scene.children.length
    scene.fog.density = 0.00079
    update(camera)
    assert.ok(scene.children.length - before <= 6)
    if (i === 0) assert.ok(scene.fog.density > 0.00079)
  }
  assert.equal(scene.fog.density, 0.00079)
  assert.ok(scene.children.length > core * 3)
  scene.fog.density = 0.00195
  update(camera)
  assert.ok(scene.children.length < 2 * core)
  assert.ok(
    scene.children.every(
      (m) => Math.hypot(m.userData.tx, m.userData.tz - 1) <= 8,
    ),
  )
})

test('the rival changes sides, rises for the third strike and leaves safe ground outside the quake', () => {
  const m = match()
  run(m, 100)
  assert.ok(m.rivalX < -2)
  run(m, 160)
  assert.ok(m.rivalX > 2)
  run(m, 186)
  assert.ok(m.leap > 2)
  assert.equal(m.target, 0)
  const dodge = { ...m, ready: [...m.ready] }
  run(m, 35)
  run(dodge, 35, 1)
  assert.equal(dodge.hp - m.hp, 36)
  assert.equal(m.leap, 0)
})

test('the suspended crossing leaves the trail clear and both ends meet the towers', async () => {
  const { crossing } = await import('../src/world/naruto/maps/sand/crossing.js')
  const scene = new T.Scene()
  crossing(scene)
  const extents = new T.Box3().setFromObject(scene)
  const half = gap(254) - 1.05
  assert.ok(extents.min.y > 7)
  assert.ok(extents.min.x < -half && extents.max.x > half)
  assert.ok(extents.min.z < 254 && extents.max.z > 254)
  assert.equal(ground(0, 254), 0)
})

test('moving during a cast preserves its launch point and follows the opponent at impact', () => {
  const m = match()
  run(m, 20, -1)
  const origin = m.x
  assert.ok(cast(m, 2))
  run(m, 45, 1)
  assert.notEqual(m.x, origin)
  assert.equal(m.burst.origin, origin)
  assert.equal(m.burst.art, 2)
  assert.equal(m.burst.x, m.rivalX)
})
