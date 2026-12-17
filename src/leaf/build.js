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
  const lods = []
  const shapes = shared?.shapes ?? {
    box: new T.BoxGeometry(),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    pipe: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    // Tree limbs: round, slightly tapered and split along their length so
    // the bark shader has vertices to bend light across.
    stem: new T.CylinderGeometry(0.42, 0.5, 1, 16, 3),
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
      m === 'trunk' ? 'stem' : 'pipe',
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
      // Every geometry drawn with the leaf material needs blade coordinates;
      // zeros mark solid parts that the leaf shader leaves uncut.
      const g = shapes[shape]
      if (material === 'leaf' && !g.getAttribute('blade'))
        g.setAttribute(
          'blade',
          new T.Float32BufferAttribute(g.getAttribute('position').count * 3, 3),
        )
      const obj = new T.InstancedMesh(g, mat[material], items.length)
      if (material === 'leaf' && mat.leafDepth) obj.customDepthMaterial = mat.leafDepth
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
        // A cell can straddle the frustum even when every tree is outside.
        // Keep the normal broad phase and test the padded LOD envelopes only
        // for surviving multi-instance cells. No per-frame allocations.
        const members = []
        const matrix = new T.Matrix4()
        obj.boundingSphere = new T.Sphere()
        for (let i = 0; i < obj.count; i++) {
          obj.getMatrixAt(i, matrix)
          const member = spheres[shape].clone().applyMatrix4(matrix)
          obj.boundingSphere.union(member)
          member.radius += 0.5
          members.push(member)
        }
        obj.boundingSphere.radius += 0.5
        if (members.length > 1) {
          const world = new T.Sphere()
          obj.intersectsFrustum = function (frustum) {
            if (!frustum.intersectsObject(this)) return false
            for (const member of members)
              if (frustum.intersectsSphere(world.copy(member).applyMatrix4(this.matrixWorld))) return true
            return false
          }
        }
      } else obj.computeBoundingSphere()
      if (shape === 'stem') {
        // Branch groups spread along the ground, so their spheres extend
        // well beyond the trees. Keep the sphere test and reject empty space
        // with a second test against the transformed instance bounds.
        obj.computeBoundingBox()
        const world = new T.Box3()
        obj.intersectsFrustum = function (frustum) {
          return frustum.intersectsObject(this) &&
            frustum.intersectsBox(world.copy(this.boundingBox).applyMatrix4(this.matrixWorld))
        }
      }
      if (cells[shape]) {
        const bounds = new T.Box3().makeEmpty()
        for (const [matrix] of items)
          bounds.expandByPoint(new T.Vector3().setFromMatrixPosition(matrix))
        lods.push({ obj, shape, bounds })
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
  const ranges = shared?.ranges ?? { view: 1, foliage: 1 }
  function refine(position) {
    const v = ranges.view,
      f = ranges.foliage
    for (const { obj, shape, bounds } of lods) {
      const d = bounds.distanceToPoint(position)
      if (shape === 'oldTrunk') {
        obj.geometry = d < 79 * f ? shapes.oldTrunk : shapes.farTrunk
      } else if (shape === 'tuft') {
        obj.visible = d < 45 * v
      } else if (shape === 'fern' || shape === 'grass' || shape === 'bloom') {
        obj.visible = d < (shape === 'grass' ? 47 : 62) * v
      } else if (shape === 'bush') {
        obj.visible = d < 103 * v
        obj.geometry = d < 27 * f ? shapes.bush : shapes.twig
      } else if (shape === 'near') {
        obj.geometry =
          d < 34 * f
            ? shapes.near
            : d < 70 * f
              ? shapes.middle
              : d < 125 * f
                ? shapes.far
                : shapes.sparse
      } else if (shape === 'canopy' && d < 19 * f) {
        obj.geometry = shapes.lookout
      } else obj.geometry = d < 50 * f ? shapes.middle : d < 93 * f ? shapes.far : shapes.sparse
    }
  }
  return {
    refine,
    ranges,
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
