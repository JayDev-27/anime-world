import * as T from 'three'
import { random } from './route.js'
import { materials } from './surfaces.js'

export const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
export const color = (hex, s = 1) => new T.Color(hex).multiplyScalar(s)
export function geometry(points, indices, uv, colors) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  if (indices) g.setIndex(indices)
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

// Batch repeated parts by material and geometry. Split longer streets into
// chunks so that walls behind the player do not consume vertex work.
export function workshop(scene, shared) {
  const mat = shared?.mat ?? materials(),
    rng = random(83),
    batches = new Map()
  const ranges = []
  const shapes = shared?.shapes ?? {
    box: new T.BoxGeometry(),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    pipe: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    ball: new T.SphereGeometry(0.5, 12, 8),
    rock: new T.DodecahedronGeometry(0.5, 0),
  }
  const cells = {
    near: 24,
    far: 48,
    canopy: 16,
    bush: 24,
    fern: 18,
    grass: 18,
    bloom: 18,
    tuft: 18,
    oldTrunk: 34,
  }
  const transform = new T.Object3D()
  function part(shape, material, tint, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    const cell = cells[shape]
    const chunk = cell
      ? Math.floor(x / cell) + 'x' + Math.floor(z / cell)
      : Math.abs(x) > 25
        ? Math.floor(x / 72) + 'x' + Math.floor(z / 72)
        : Math.abs(x) < 30
          ? Math.floor(z / 40)
          : 'outer'
    const key = shape + '-' + material + '-' + chunk
    if (!batches.has(key)) batches.set(key, { shape, material, items: [] })
    transform.position.set(x, y, z)
    transform.rotation.set(rx, ry, rz, 'YXZ')
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    batches.get(key).items.push([transform.matrix.clone(), color(tint)])
  }
  function box(t, x, y, z, w, h, d, m = 'plain', ry = 0, rx = 0, rz = 0) {
    part('box', m, t, x, y, z, w, h, d, ry, rx, rz)
  }
  function drum(t, x, y, z, r, h, m = 'plain') {
    part('drum', m, t, x, y, z, r * 2, h, r * 2)
  }
  function beam(t, from, to, width, m = 'plain') {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to)
    const mid = a.clone().lerp(b, 0.5),
      dir = b.sub(a)
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
      'YXZ',
    )
    part(
      'pipe',
      m,
      t,
      mid.x,
      mid.y,
      mid.z,
      width,
      mid.distanceTo(a) * 2,
      width,
      rot.y,
      rot.x,
      rot.z,
    )
  }
  function mesh(g, m, cast = true) {
    const obj = new T.Mesh(g, m)
    obj.castShadow = cast
    obj.receiveShadow = true
    scene.add(obj)
    return obj
  }
  function finish() {
    // InstancedMesh caches its sphere across geometry swaps. Enclose every
    // possible replacement once, including the breeze displacement.
    const variants = {
      oldTrunk: ['farTrunk'],
      bush: ['twig'],
      near: ['middle', 'far', 'sparse'],
      canopy: ['lookout', 'middle', 'sparse'],
      far: ['middle', 'sparse'],
    }
    const spheres = {}

    for (const { items, shape, material } of batches.values()) {
      const obj = new T.InstancedMesh(shapes[shape], mat[material], items.length)
      for (let i = 0; i < items.length; i++) {
        obj.setMatrixAt(i, items[i][0])
        obj.setColorAt(i, items[i][1])
      }
      if (variants[shape]) {
        if (!spheres[shape]) {
          const local = new T.Sphere()
          for (const id of [shape, ...variants[shape]]) {
            const g = shapes[id]
            if (!g.boundingSphere) g.computeBoundingSphere()
            local.union(g.boundingSphere)
          }
          spheres[shape] = local
        }
        obj.boundingSphere = new T.Sphere()
        const temp = new T.Sphere()
        for (const [matrix] of items)
          obj.boundingSphere.union(temp.copy(spheres[shape]).applyMatrix4(matrix))
        obj.boundingSphere.radius += 0.5
      } else obj.computeBoundingSphere()
      if (cells[shape]) {
        const bounds = new T.Box3().makeEmpty()
        for (const [matrix] of items)
          bounds.expandByPoint(new T.Vector3().setFromMatrixPosition(matrix))
        ranges.push({ obj, shape, bounds })
      }
      obj.castShadow =
        material !== 'cedar' &&
        material !== 'light' &&
        shape !== 'grass' &&
        shape !== 'fern' &&
        shape !== 'bloom' &&
        shape !== 'tuft'
      // Fixed instances live in world coordinates. Their parent still
      // propagates transforms when an interior or sector moves.
      obj.matrixAutoUpdate = false
      obj.receiveShadow = true
      scene.add(obj)
    }
    batches.clear()
  }
  // Change the shared geometry pointer only. Avoid user-visible allocation
  // churn when fast travel crosses several cells in a single frame.
  function refine(position) {
    for (const { obj, shape, bounds } of ranges) {
      const d = bounds.distanceToPoint(position)
      if (shape === 'oldTrunk') {
        obj.geometry = d < 79 ? shapes.oldTrunk : shapes.farTrunk
      } else if (shape === 'tuft') {
        obj.visible = d < 45
      } else if (shape === 'fern' || shape === 'grass' || shape === 'bloom') {
        obj.visible = d < (shape === 'grass' ? 47 : 62)
      } else if (shape === 'bush') {
        obj.visible = d < 103
        obj.geometry = d < 27 ? shapes.bush : shapes.twig
      } else if (shape === 'near') {
        obj.geometry =
          d < 34 ? shapes.near : d < 70 ? shapes.middle : d < 125 ? shapes.far : shapes.sparse
      } else if (shape === 'canopy' && d < 19) {
        obj.geometry = shapes.lookout
      } else obj.geometry = d < 50 ? shapes.middle : d < 93 ? shapes.far : shapes.sparse
    }
  }
  return {
    refine,
    scene,
    mat,
    shapes,
    rng,
    mesh,
    part,
    box,
    drum,
    beam,
    finish,
    pick: (xs) => xs[Math.floor(rng() * xs.length)],
  }
}
