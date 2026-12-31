import * as T from 'three'
import { random } from './route.js'
import { materials } from './surfaces.js'

import { color } from '../../../shared/geometry.js'
export { color, geometry, tau } from '../../../shared/geometry.js'
const up = new T.Vector3(0, 1, 0)

// Batch repeated parts by material and geometry. Split longer streets into
// chunks so that walls behind the player do not consume vertex work.
export function workshop(scene, shared, sight) {
  const mat = shared?.mat ?? materials(),
    rng = random(83),
    batches = new Map()
  // A refinement can swap a cutout branch for either solid LOD.
  sight?.cover?.(mat.sprays)
  sight?.cover?.(mat.leafSolid)
  sight?.cover?.(mat.leafCrown)
  const lods = []
  const leafTypes = new WeakMap()
  function foliageMaterial(g) {
    if (g.hasAttribute('leaf') && mat.sprays) return mat.sprays
    if (!mat.leafSolid) return mat.leaf
    if (!leafTypes.has(g)) {
      const blade = g.getAttribute('blade')
      let result = mat.leafSolid
      for (let i = 0; blade && i < blade.count; i++) {
        if (blade.getZ(i) > 0.5) {
          result = mat.leaf
          break
        }
        if (blade.getZ(i) < -0.5) result = mat.leafCrown
      }
      leafTypes.set(g, result)
    }
    return leafTypes.get(g)
  }
  const shapes = shared?.shapes ?? {
    box: new T.BoxGeometry(),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    pipe: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    // Tree limbs: the taper is linear and the bark is shaded per pixel.
    // Intermediate rings add coplanar faces without changing the outline.
    stem: new T.CylinderGeometry(0.42, 0.5, 1, 16, 1),
    ball: new T.SphereGeometry(0.5, 12, 8),
    rock: new T.DodecahedronGeometry(0.5, 0),
  }
  const cells = {
    pine: 32,
    near: 24,
    far: 48,
    canopy: 16,
    bush: 24,
    fern: 18,
    runner: 24,
    grass: 18,
    bloom: 18,
    floret: 18,
    flowers: 18,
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
    if (sight && m === 'plaster' && !ry && !rx && !rz && w >= 4 && h >= 3 && d >= 4)
      sight.building(x, y, z, w, h, d)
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
    sight?.cover?.(obj.material)
    scene.add(obj)
    return obj
  }
  function finish() {
    lastEye.set(NaN, NaN, NaN)
    // InstancedMesh caches its sphere across geometry swaps. Enclose every
    // possible replacement once, including the breeze displacement.
    const variants = {
      oldTrunk: ['farTrunk'],
      pine: ['pineMid', 'pineFar'],
      bush: ['twig'],
      near: ['middle', 'far', 'sparse'],
      canopy: ['lookout', 'middle', 'sparse'],
      far: ['middle', 'sparse'],
    }
    const spheres = {}
    const envelopes = {}
    const box = new T.Box3()

    for (const { items, shape, material } of batches.values()) {
      // Every geometry drawn with the leaf material needs blade coordinates;
      // zeros mark solid parts that the leaf shader leaves uncut.
      const g = shapes[shape]
      if (material === 'leaf' && !g.getAttribute('blade'))
        g.setAttribute(
          'blade',
          new T.Float32BufferAttribute(g.getAttribute('position').count * 3, 3),
        )
      const obj = new T.InstancedMesh(
        g,
        material === 'leaf' ? foliageMaterial(g) : mat[material],
        items.length,
      )
      if (material === 'leaf' && mat.leafDepth) obj.customDepthMaterial = mat.leafDepth
      for (let i = 0; i < items.length; i++) {
        obj.setMatrixAt(i, items[i][0])
        obj.setColorAt(i, items[i][1])
      }
      if (variants[shape]) {
        if (!spheres[shape]) {
          const local = new T.Sphere()
          const envelope = new T.Box3()
          for (const id of [shape, ...variants[shape]]) {
            const g = shapes[id]
            if (!g.boundingSphere) g.computeBoundingSphere()
            local.union(g.boundingSphere)
            if (!g.boundingBox) g.computeBoundingBox()
            envelope.union(g.boundingBox)
          }
          spheres[shape] = local
          // Local wind travel scales with instance size and blade height.
          const pad = material === 'leaf' ? 0.05 * Math.max(0, envelope.max.y) + 0.006 : 0
          envelopes[shape] = envelope.expandByScalar(pad)
        }
        // A cell can straddle the frustum even when every tree is outside.
        // Keep the normal broad phase and test the padded LOD envelopes only
        // for surviving multi-instance cells. No per-frame allocations.
        const members = []
        const matrix = new T.Matrix4()
        obj.boundingSphere = new T.Sphere()
        obj.boundingBox = new T.Box3()
        for (let i = 0; i < obj.count; i++) {
          obj.getMatrixAt(i, matrix)
          obj.boundingBox.union(box.copy(envelopes[shape]).applyMatrix4(matrix))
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
              if (frustum.intersectsSphere(world.copy(member).applyMatrix4(this.matrixWorld)))
                return true
            return false
          }
        }
      } else obj.computeBoundingSphere()
      if (!variants[shape] && material !== 'leaf' && obj.count > 1) {
        // Long streets and branch groups have spheres extending far beyond
        // the geometry. Reject that empty space with a transformed box.
        obj.computeBoundingBox()
        const world = new T.Box3()
        obj.intersectsFrustum = function (frustum) {
          return (
            frustum.intersectsObject(this) &&
            frustum.intersectsBox(world.copy(this.boundingBox).applyMatrix4(this.matrixWorld))
          )
        }
      }
      if (cells[shape]) {
        const bounds = new T.Box3().makeEmpty()
        for (const [matrix] of items)
          bounds.expandByPoint(new T.Vector3().setFromMatrixPosition(matrix))
        lods.push({ obj, shape, bounds, foliage: material === 'leaf' })
      }
      obj.castShadow =
        material !== 'cedar' &&
        material !== 'light' &&
        shape !== 'grass' &&
        shape !== 'fern' &&
        shape !== 'flowers' &&
        shape !== 'bloom' &&
        shape !== 'floret' &&
        shape !== 'tuft'
      // Fixed instances live in world coordinates. Their parent still
      // propagates transforms when an interior or sector moves.
      obj.matrixAutoUpdate = false
      if (
        sight &&
        (variants[shape] ||
          ['box', 'stem', 'pipe', 'drum', 'tuft', 'ball', 'rock', 'fern'].includes(shape))
      ) {
        if (!g.boundingBox) g.computeBoundingBox()
        const bounds =
          envelopes[shape] ??
          g.boundingBox.clone().expandByScalar(material === 'leaf' ? 0.18 : 0.012)
        sight.track(obj, bounds)
      }
      // Populate depth with opaque streets and walls before evaluating
      // expensive cutout blades. The sky occupies the final opaque slot.
      if (material === 'leaf' || material === 'cedar') obj.renderOrder = 1
      obj.receiveShadow = true
      sight?.cover?.(obj.material)
      scene.add(obj)
    }
    batches.clear()
  }
  // Change the shared geometry pointer only. Avoid user-visible allocation
  // churn when fast travel crosses several cells in a single frame.
  const ranges = shared?.ranges ?? { view: 1, foliage: 1 }
  const lastEye = new T.Vector3(NaN, NaN, NaN)
  let lastView, lastFoliage
  function refine(position) {
    const v = ranges.view,
      f = ranges.foliage
    if (lastView === v && lastFoliage === f && lastEye.equals(position)) return
    lastEye.copy(position)
    lastView = v
    lastFoliage = f
    for (const { obj, shape, bounds, foliage } of lods) {
      const previous = obj.geometry
      const d = bounds.distanceToPoint(position)
      if (shape === 'oldTrunk') {
        obj.geometry = d < 79 * f ? shapes.oldTrunk : shapes.farTrunk
      } else if (shape === 'flowers') {
        obj.visible = d < 34 * f
      } else if (shape === 'tuft') {
        obj.visible = d < 45 * v
      } else if (shape === 'runner' || shape === 'fern' || shape === 'grass' || shape === 'floret' || shape === 'bloom') {
        obj.visible = d < (shape === 'grass' ? 47 : 62) * v
      } else if (shape === 'pine') {
        obj.geometry = d < 32 * f ? shapes.pine : d < 95 * f ? shapes.pineMid : shapes.pineFar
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
      if (foliage && previous !== obj.geometry) obj.material = foliageMaterial(obj.geometry)
    }
  }
  return {
    refine,
    sight,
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
