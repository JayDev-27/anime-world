import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { buildVillage } from '../src/village.js'
import { district, floorAt, move, spawn, starts } from '../src/walk.js'
import { rooms, facade, cap, stairTop } from '../src/districts.js'

function reach(walker, x, z) {
  move(walker, x - walker.x, z - walker.z)
  assert.ok(Math.hypot(walker.x - x, walker.z - z) < 1e-6, `Blocked before ${x}, ${z}`)
  assert.equal(floorAt(walker.x, walker.z), walker.y)
}

test('each place starts on its named surface and neighbouring fronts vary reproducibly', () => {
  for (const { id, name } of starts) {
    const p = spawn(id)
    assert.ok(Number.isFinite(p.y))
    assert.equal(district(p), name)
  }
  for (let z = -24; z < 24; z += 8) {
    assert.deepEqual(facade(1, z), facade(1, z))
    assert.notDeepEqual(facade(1, z), facade(1, z + 8))
  }
  assert.deepEqual(spawn('unknown'), spawn('market'))
})

test('walk the street, both shop aisles, bridge and yard without warping', () => {
  const p = spawn('market')
  reach(p, 10, p.z)
  for (const z of [8, 0]) {
    reach(p, 10, z)
    reach(p, 16, z)
    assert.equal(p.y, 1.62)
    reach(p, 10, z)
  }
  reach(p, -16, 0)
  assert.equal(district(p), 'Training yard')
  reach(p, 10, 0)
})

test('long moves stop at doors, tables, shelves, rails and banks, sliding along the free axis', () => {
  for (const { z } of rooms) {
    const p = spawn('market')
    reach(p, 10, z + 1.6)
    move(p, 40, 0)
    assert.ok(p.x < 11.4)
    reach(p, 10, z)
    reach(p, 16, z)
    move(p, 0, 10)
    assert.ok(p.z < z + 1)
    reach(p, 16, z)
    move(p, 40, 0)
    assert.ok(p.x > 17.5 && p.x < 17.7)
  }
  const p = spawn('bridge')
  move(p, 2, -20)
  assert.ok(p.z > -1.09 && p.z < -1 && p.x > 3.49)
  reach(p, 9, 0)
  reach(p, 9, -8)
  move(p, 50, 0)
  assert.ok(p.x < 11.4)
  move(p, -50, 0)
  assert.ok(p.x >= 8)
})

test('the back stair joins the sloped roofs in both directions, with crossings only on the boards', () => {
  const p = spawn('market')
  const route = [[9.2, -29.5], [21, -29.5], [21, -15], [16, -15], [16, -7], [16, -25]]
  for (const [x, z] of route) {
    reach(p, x, z)
    if (z === -15 && x === 21) assert.equal(p.y, stairTop)
    if (x === 16) assert.equal(p.y, cap)
  }
  reach(p, 14, -25)
  move(p, 0, 20)
  assert.ok(p.z < -20.4)
  move(p, -20, 0)
  assert.ok(p.x >= 12.55 && p.x < 12.64)
  reach(p, 16, p.z)
  for (const [x, z] of route.reverse()) reach(p, x, z)
  reach(p, 9.2, 5.7)
})

test('built doorways provide clearance for a 2.1 m opening and both 1.7 m aisles', () => {
  const scene = new T.Scene()
  buildVillage(scene, new T.MeshStandardMaterial())
  const matrix = new T.Matrix4()
  const bounds = new T.Box3()
  const corridors = rooms.flatMap(({ z }) => [
    new T.Box3(new T.Vector3(11.45, 1.63, z - 1), new T.Vector3(13.5, 3.72, z + 1)),
    new T.Box3(new T.Vector3(13.5, 1.63, z - 0.3), new T.Vector3(17, 3.32, z + 0.3))
  ])
  for (const mesh of scene.children) {
    mesh.geometry.computeBoundingBox()
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix)
      bounds.copy(mesh.geometry.boundingBox).applyMatrix4(matrix)
      for (const corridor of corridors) {
        assert.ok(!corridor.intersectsBox(bounds), `Obstruction at ${bounds.getCenter(new T.Vector3()).toArray()}`)
      }
    }
  }
})
