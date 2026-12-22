import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { cliffStrips, landscape } from '../src/world/naruto/maps/landscape.js'
import { summit } from '../src/world/naruto/maps/route.js'
import { workshop } from '../src/world/naruto/maps/build.js'
import { crossings, stream, trees, trail, exam, grade } from '../src/world/naruto/maps/exam-ground.js'
import { free, slide, groundLevel, nearest } from '../src/world/naruto/maps/city.js'
import { grove } from '../src/world/naruto/maps/trees.js'
import { walkers, along } from '../src/world/naruto/maps/footpaths.js'
import { stepAt, residents } from '../src/world/naruto/character/residents.js'

test('one continuous gate approach, blocked trunks and an accessible perimeter', () => {
  assert.equal(exam.gates, 44)
  for (let z = 66; z < 167; z += 0.25) assert.ok(free(trail(z), z), 'blocked at ' + z)
  const [x, z] = slide(133, 66, 0, 99)
  assert.equal(nearest(x, z).id, 'exam-tower')
  assert.ok(Math.abs(slide(x, z, 0, -99)[1] - 66) < 0.001)
  for (const t of trees) assert.ok(!free(t.x, t.z))
  for (const side of [-1, 1]) assert.ok(free(exam.x + side * exam.r, exam.z))
  assert.ok(free(133, 284))
  assert.equal(grade(133, 79), groundLevel(133, 77))
})
test('stream crossing decks match walk height and keep railings solid', () => {
  for (const x of crossings) {
    const z = stream(x)
    assert.ok(slide(x, z - 8, 0, 16)[1] > z + 7.99)
    assert.ok(slide(x, z + 8, 0, -16)[1] < z - 7.99)
    assert.ok(!free(x + 2, stream(x + 2)))
    assert.ok(Math.abs(groundLevel(x, z) - grade(x, z) - 0.48) < 1e-7)
  }
})
test('foot traffic rounds its turns without walking into buildings or teleporting', () => {
  for (const path of walkers) {
    let a = along(path, 0, {}),
      b = {}
    for (let d = 0.25; d < path.lap + 0.5; d += 0.25) {
      along(path, d / path.speed, b)
      assert.ok(free(b.x, b.z))
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.251)
      ;[a, b] = [b, a]
    }
  }
  const stance = stepAt(0.22, 1.22, {})
  const later = stepAt(0.32, 1.22, {})
  assert.equal(stance.y, later.y)
  assert.ok(Math.abs(stance.z - later.z - 0.122) < 1e-6)
  assert.ok(stepAt(0.75, 1.22, {}).y > stance.y)
})
test('crowd batches release their visible instances on travel and reuse buffers on return', () => {
  const scene = new T.Scene()
  const draw = residents(scene)
  const camera = new T.Vector3(0, 1.65, 12)
  draw(10, camera)
  const counts = scene.children.map((obj) => obj.count)
  assert.ok(counts.every((n) => n > 0))
  draw(10, new T.Vector3(133, 1.65, 181))
  assert.ok(scene.children.every((obj) => !obj.visible && obj.count === 0))
  draw(10, camera)
  assert.deepEqual(
    scene.children.map((obj) => obj.count),
    counts,
  )
})
test('foliage detail returns when backtracking and reduces distant triangles', (t) => {
  const scene = new T.Scene()
  const shared = {
    shapes: { pipe: new T.CylinderGeometry() },
    mat: { leaf: new T.MeshLambertMaterial(), wood: new T.MeshLambertMaterial() },
  }
  const b = workshop(scene, shared)
  grove(b)
  b.finish()
  const count = () =>
    scene.children.reduce(
      (sum, m) =>
        sum +
        (m.visible && m.material === b.mat.leaf
          ? (m.count * (m.geometry.index ?? m.geometry.attributes.position).count) / 3
          : 0),
      0,
    )
  const full = count()
  const street = new T.Vector3(0, 1.65, 32)
  b.refine(street)
  const near = count()
  b.refine(new T.Vector3(133, 41, 181))
  const distant = count()
  assert.ok(distant < near && near < full)
  t.diagnostic(JSON.stringify({ full, near, distant }))
  b.refine(street)
  assert.equal(count(), near)
})

test('the summit camera sees over the upper cliff and the walkable strip stays level', () => {
  const scene = new T.Scene()
  const b = workshop(scene, {
    mat: { earth: new T.MeshStandardMaterial(), rock: new T.MeshStandardMaterial() },
    shapes: {},
  })
  landscape(b)
  const edge = scene.getObjectByName('Summit ledge')
  edge.material.side = T.DoubleSide
  const ray = new T.Raycaster()
  const eye = new T.Vector3(...summit.at)
  ray.set(eye, new T.Vector3(...summit.to).sub(eye).normalize())
  assert.equal(ray.intersectObject(edge).length, 0)
  const down = new T.Vector3(0, -1, 0)
  for (const x of [-88, -44, 1, 44, 88])
    for (const z of [-156, -152, -149]) {
      ray.set(new T.Vector3(x, summit.y + 5, z), down)
      const [hit] = ray.intersectObject(edge)
      assert.ok(hit && Math.abs(hit.point.y - summit.y) < 0.001)
    }
})

test('cliff strips preserve the original triangles and cull only outside the camera', () => {
  const source = new T.PlaneGeometry(100, 10, 11, 3)
  const strips = cliffStrips(source, 11, 4)
  assert.equal(strips.length, 3)
  const triangles = (g) => {
    const a = g.index.array, out = []
    for (let i = 0; i < a.length; i += 3) out.push(a.slice(i, i + 3).join(','))
    return out
  }
  assert.deepEqual(strips.flatMap(triangles).sort(), triangles(source).sort())
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 100)
  camera.position.z = 10
  camera.updateMatrixWorld()
  const frustum = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  for (const g of strips) {
    for (const [name, attr] of Object.entries(source.attributes)) assert.equal(g.attributes[name], attr)
    for (const i of g.index.array) {
      const p = new T.Vector3().fromBufferAttribute(source.attributes.position, i)
      assert.ok(g.boundingBox.containsPoint(p))
      assert.ok(g.boundingSphere.distanceToPoint(p) < 1e-6)
    }
  }
  assert.deepEqual(strips.map(g => frustum.intersectsSphere(g.boundingSphere)), [false, true, false])
})

test('tree cell bounds cover every rotated LOD with wind padding regardless of insertion order', () => {
  const positions = [[1, 1], [21, 1], [1, 21], [21, 21]]
  for (const points of [positions, [...positions].reverse()]) {
    const scene = new T.Scene()
    const shapes = {
      bush: new T.BoxGeometry(1, 1, 1),
      twig: new T.BoxGeometry(2, 1, 1).translate(0, 2, 0),
    }
    const b = workshop(scene, { shapes, mat: { leaf: new T.MeshLambertMaterial() } })
    for (const [x, z] of points) b.part('bush', 'leaf', 0xffffff, x, 0, z, 1, 1, 1, 0.3)
    b.finish()
    const [cell] = scene.children
    assert.equal(cell.count, points.length)
    const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 5)
    function visible(x, z) {
      camera.position.set(x, 1, z + 2)
      camera.updateMatrixWorld()
      const clip = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      const frustum = new T.Frustum().setFromProjectionMatrix(clip)
      assert.ok(frustum.intersectsObject(cell))
      return cell.intersectsFrustum(frustum)
    }
    assert.equal(visible(11, 11), false)
    for (const [x, z] of points) assert.ok(visible(x, z))
    scene.position.x = 50
    scene.updateMatrixWorld()
    assert.ok(visible(51, 1))
    for (const shape of Object.values(shapes)) {
      for (let i = 0; i < cell.count; i++) {
        const matrix = new T.Matrix4()
        cell.getMatrixAt(i, matrix)
        const sphere = shape.boundingSphere.clone().applyMatrix4(matrix)
        const reach = sphere.center.distanceTo(cell.boundingSphere.center) + sphere.radius
        assert.ok(reach + 0.5 <= cell.boundingSphere.radius + 1e-6)
      }
    }
  }
})

test('the south bridge skips the avenue until it enters the camera', () => {
  const scene = new T.Scene()
  const b = workshop(scene, {
    mat: { earth: new T.MeshStandardMaterial(), rock: new T.MeshStandardMaterial() },
    shapes: {},
  })
  landscape(b)
  const road = scene.children.find(o => o.geometry.index?.count === 160 * 260 * 6)
  const camera = new T.PerspectiveCamera(48, 16 / 9, 0.075, 1100)
  camera.position.set(100, 1.65, 35)
  function view(x, z) {
    camera.lookAt(x, 0, z)
    camera.updateMatrixWorld()
    return new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
  }
  const north = view(100, -55)
  assert.ok(north.intersectsObject(road))
  assert.equal(road.intersectsFrustum(north), false)
  assert.ok(road.intersectsFrustum(view(0, 0)))
  assert.ok(road.intersectsFrustum(view(10, -60)))
  scene.position.x = 100
  scene.updateMatrixWorld()
  assert.ok(road.intersectsFrustum(north))
})

test('branch bounds reject empty space without hiding a rotated limb or moved grove', () => {
  const scene = new T.Scene()
  const stem = new T.CylinderGeometry(0.42, 0.5, 1, 16, 3)
  const b = workshop(scene, {
    shapes: { stem },
    mat: { trunk: new T.MeshStandardMaterial() },
  })
  for (const x of [-210, -150]) b.beam(0x544236, [x, 0, 16], [x, 9, 20], 0.6, 'trunk')
  b.finish()
  const [group] = scene.children
  assert.equal(group.count, 2)
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 5)
  function visible(x, z) {
    camera.position.set(x, 8, z)
    camera.updateMatrixWorld()
    const frustum = new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    assert.ok(frustum.intersectsObject(group))
    return group.intersectsFrustum(frustum)
  }
  assert.equal(visible(-180, 40), false)
  assert.ok(visible(-150, 24))
  scene.position.z = 20
  scene.updateMatrixWorld()
  assert.ok(visible(-210, 44))
})
