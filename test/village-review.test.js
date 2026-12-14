import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { walkCircuit } from '../scripts/village-walk.js'
import { buildVillage } from '../src/village.js'
import { district, eyeHeight, floorAt, spawn } from '../src/walk.js'

const village = new T.Scene()
buildVillage(village, new T.MeshStandardMaterial())

test('the full review walk returns to the market with head clearance on both banks and every roof', () => {
  const heads = []
  const visited = new Set()
  let last
  for (const { pose } of walkCircuit()) {
    assert.equal(pose.y, floorAt(pose.x, pose.z))
    visited.add(district(pose))
    heads.push(new T.Vector3(pose.x, pose.y + eyeHeight, pose.z))
    last = pose
  }
  assert.ok(heads.length > 2500)
  assert.deepEqual([...visited], [
    'Market lane', 'Pottery', 'Tea house', 'River bridge', 'West bank',
    'Training yard', 'Cedar row', 'Back stair', 'Roof walk'
  ])
  const start = spawn('market')
  assert.ok(Math.hypot(last.x - start.x, last.z - start.z) < 1e-5)

  // Broad phase in world space, then check in the instance's own frame.
  // A world-aligned box alone would include open air above pitched roofs.
  const matrix = new T.Matrix4()
  const bounds = new T.Box3()
  const point = new T.Vector3()
  const padding = new T.Vector3()
  for (const mesh of village.children) {
    mesh.geometry.computeBoundingBox()
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix)
      padding.setFromMatrixScale(matrix)
      padding.set(0.1 / padding.x, 0.1 / padding.y, 0.1 / padding.z)
      const local = mesh.geometry.boundingBox.clone().expandByVector(padding)
      bounds.copy(local).applyMatrix4(matrix)
      matrix.invert()
      const hit = heads.find(p => bounds.containsPoint(p) && local.containsPoint(point.copy(p).applyMatrix4(matrix)))
      assert.ok(!hit, `Camera obstruction at ${hit?.toArray()} near ${bounds.getCenter(point).toArray()}`)
    }
  }
})

test('bridge, tower, houses and training court are visible from the planned sightlines', () => {
  const lines = [
    ['tea to court', [13, 0], [-16, 2.1, 0]],
    ['court to curtain', [-16, 0], [12, 3.89, 0]],
    ['upstream', [0, 0], [0, 0.1, -26]],
    ['bridge to tower', [0, 0], [-15, 16.5, -15]],
    ['bridge to homes', [0, 0], [12, 6.3, -16]],
    ['market to cedar row', [10, 10], [10, 3, -24]],
    ['roofs to tower', [16, -16], [-15, 16.5, -16]],
    ['roofs to court', [16, -16], [-16, 2.1, 0]]
  ]
  for (const [label, [x, z], target] of lines) {
    const origin = new T.Vector3(x, floorAt(x, z) + eyeHeight, z)
    const direction = new T.Vector3(...target).sub(origin)
    const distance = direction.length()
    const ray = new T.Raycaster(origin, direction.normalize(), 0, distance)
    const [hit] = ray.intersectObjects(village.children)
    assert.ok(!hit, `${label} obstructed at ${hit?.point.toArray()}`)
  }
})
