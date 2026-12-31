import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, MeshBasicMaterial, Vector3 } from 'three/webgpu'
import '../src/world/solo-leveling/maps/index.js'
import { Builder } from '../src/world/jujutsu-kaisen/maps/fitout.js'
import { random } from '../src/shared/terrain-math.js'
import { seed } from '../src/world/solo-leveling/maps/plan.js'
import { coastalTips, islandGroves } from '../src/world/solo-leveling/maps/groves.js'

test('Red Gate and Jeju keep the original six instanced tree budgets and join each folded fan', () => {
  const scene = new Group()
  const material = new MeshBasicMaterial()
  islandGroves(scene, material)
  const budgets = [
    [5644, 15928, 666], [1066, 3188, 0], [190, 560, 0],
    [2264, 5662, 167], [386, 1006, 0], [170, 430, 0],
  ]
  assert.equal(scene.children.length, budgets.length)
  for (const [i, mesh] of scene.children.entries()) {
    const [triangles, vertices, count] = budgets[i]
    const { index, attributes: { position, normal } } = mesh.geometry
    assert.ok(index.count / 3 <= triangles && position.count <= vertices, mesh.name)
    const point = j => new Vector3().fromBufferAttribute(position, index.getX(j))
    const roots = new Set()
    let folds = 0
    for (let j = 0; j + 5 < index.count; j += 3) {
      const root = point(j)
      // Separate faces with opposite edges along the same ridge.
      if (index.getX(j) !== index.getX(j + 3) && root.equals(point(j + 3)) &&
          point(j + 2).equals(point(j + 4))) {
        const a = new Vector3().fromBufferAttribute(normal, index.getX(j))
        const b = new Vector3().fromBufferAttribute(normal, index.getX(j + 3))
        if (a.dot(b) > 0.25 && a.dot(b) < 0.98) {
          if (i === 0) assert.ok(roots.has(root.toArray().join(',')), 'floating spruce tip')
          folds++
        }
      }
      if (i === 0) for (let k = j; k < j + 3; k++) roots.add(point(k).toArray().join(','))
    }
    assert.equal(folds, count, mesh.name)
    mesh.geometry.dispose()
  }
  material.dispose()
})

test('Jeju ridge fans repeat from the seed and start inside the low scrub', () => {
  const patch = id => {
    const k = new Builder()
    coastalTips(k, { x: 0, y: 0.4, z: 0.1, r: 0.91, flat: 0.34 }, 2, 1.02, random(id), 'plain')
    return k.xyz
  }
  for (let id = seed + 801; id < seed + 853; id++) {
    const vertices = patch(id)
    assert.deepEqual(vertices, patch(id))
    assert.notDeepEqual(vertices, patch(id + 1))
    assert.equal(vertices.length, 36)
    for (const i of [0, 18]) {
      const [x, y, z] = vertices.slice(i, i + 3)
      assert.ok(Math.hypot(x, z) < 0.44 && y > 0.28 && y < 0.52)
    }
  }
})
