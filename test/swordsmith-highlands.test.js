import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PerspectiveCamera,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Scene,
  Vector3,
} from 'three'
import { highlands, mountainCell } from '../src/world/demon-slayer/maps/highlands.js'
import { clear, blocked, floor, ground, stops } from '../src/world/demon-slayer/maps/route.js'

test('The four old borders and mountain stops admit continuous walking', () => {
  const samples = [
    [-97, 0],
    [97, 0],
    [0, 178],
    [0, -101],
  ]
  for (const [, , x, z] of stops.filter(([id]) => id === 'overlook' || id === 'crown')) {
    samples.push([x, z])
    assert.ok(floor(x, z) > 50)
  }
  for (const [x, z] of samples)
    for (let d = -1; d <= 1; d += 0.125) {
      assert.ok(!blocked(x + d, z + d))
      assert.equal(ground(x + d, z + d), floor(x + d, z + d))
    }
})

test('Near terrain triangles support the feet, including negative world coordinates', () => {
  const mesh = new Mesh(mountainCell(-2, -1), new MeshBasicMaterial({ side: DoubleSide }))
  for (const [x, z] of [
    [-112.81, -26.76],
    [-112.35, -26.35],
    [-99.05, -12.7],
    [-149.21, -41.08],
  ]) {
    const ray = new Raycaster(new Vector3(x, 180, z), new Vector3(0, -1, 0))
    const [hit] = ray.intersectObject(mesh)
    assert.ok(Math.abs(hit.point.y - floor(x, z)) < 0.00001)
  }
})

test('Terrain edges retain identical heights and normals as detail changes', () => {
  function edge(g) {
    const { position: p, normal: n } = g.attributes
    const out = []
    for (let i = 0; i < p.count; i++)
      if (p.getX(i) === 160) out.push([p.getZ(i), p.getY(i), n.getX(i), n.getY(i), n.getZ(i)])
    return out.sort((a, b) => a[0] - b[0])
  }
  const near = edge(mountainCell(1, 0))
  assert.equal(near.length, 81)
  assert.deepEqual(near, edge(mountainCell(2, 0, 4)))
})

test('Backtracking retains local terrain, far travel releases stale geometry', () => {
  const scene = new Scene()
  const update = highlands(scene, new MeshBasicMaterial())
  update({ x: 0, z: 0 })
  let released = 0
  const count = scene.children.length
  for (const mesh of scene.children) mesh.geometry.addEventListener('dispose', () => released++)
  update({ x: -1, z: -1 })
  assert.equal(released, 0)
  update({ x: 1520, z: -1280 })
  assert.equal(released, count)
  assert.equal(scene.children.length, count)
  assert.ok(scene.getObjectByName('Highlands 19,-16'))
})

test('the bell path, cherry gate and northern descent have bounded grades with a clear walking lane', () => {
  const camera = new PerspectiveCamera(57, 16 / 9, 0.06, 450)
  const forest = buildForest(new Scene(), ground, clear, camera)
  for (const [x, z, dx, dz, length, limit] of [
    [-20, -120, 1, 0, 68, 0.86],
    [48, -120, 0, -1, 100, 0.54],
    [-20, -53, 0, -1, 108, 0.85],
  ]) {
    let y = ground(x, z)
    for (let i = 0; i <= length; i++) {
      const a = x + i * dx,
        b = z + i * dz
      if (i % 10 === 0) {
        camera.position.set(a, y + 2, b)
        forest(i, 0)
      }
      const next = ground(a, b)
      assert.ok(Math.abs(next - y) < limit, 'grade at ' + a + ',' + b)
      assert.ok(!blocked(a, b, forest.trunks), 'obstruction at ' + a + ',' + b)
      y = next
    }
  }
})
