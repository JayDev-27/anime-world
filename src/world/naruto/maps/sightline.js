import * as T from 'three'
import { behindWall } from './wall-screen.js'
import { leafGate } from './crossroads.js'

// Test the two extremes on each axis against the inscribed aperture. The
// projection of a box is convex, so this never hides a visible corner.
export function behindSeal(eye, { min, max }) {
  const dx = leafGate.x - eye.x
  if (Math.abs(dx) < 0.4 || (dx > 0 ? min.x < leafGate.x + 0.2 : max.x > leafGate.x - 0.2))
    return false
  const a = dx / (min.x - eye.x),
    b = dx / (max.x - eye.x)
  const dy = eye.y - 2.25,
    dz = eye.z - leafGate.z
  const y = Math.max(
    Math.abs(dy + a * (min.y - eye.y)),
    Math.abs(dy + b * (min.y - eye.y)),
    Math.abs(dy + a * (max.y - eye.y)),
    Math.abs(dy + b * (max.y - eye.y)),
  )
  if (y >= 2.3) return false
  const z = Math.max(
    Math.abs(dz + a * (min.z - eye.z)),
    Math.abs(dz + b * (min.z - eye.z)),
    Math.abs(dz + a * (max.z - eye.z)),
    Math.abs(dz + b * (max.z - eye.z)),
  )
  return y * y + z * z < 2.3 ** 2
}

// A shadow/reflection pass must always see the original batches. Keep a
// separate compact buffer for the main view and swap the references back
// immediately after drawing. Buffer uploads only happen on membership change.
export function sightline({ compactInstances = true, stableCoverage = false } = {}) {
  // Keep sample coverage consistent when Metal repacks instanced batches.
  // With opaque alpha every covered sample survives. r188 enables this
  // multisample state only on multisampled targets, never in the mirror.
  function cover(material) {
    if (
      stableCoverage &&
      material &&
      !material.transparent &&
      material.opacity === 1 &&
      !material.alphaMap
    )
      material.alphaToCoverage = true
  }
  const casters = [],
    batches = [],
    edited = []
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    last = new T.Matrix4()
  const transform = new T.Matrix4()
  const eye = new T.Vector3()
  // Use only the solid axis-aligned plaster boxes actually emitted by the
  // builder. Windows on these faces are opaque. Never infer occlusion from
  // a collision footprint, which can include a porch or an open passage.
  const houses = [],
    faces = []
  function building(x, y, z, w, h, d) {
    houses.push(
      new T.Box3(
        new T.Vector3(x - w / 2, y - h / 2, z - d / 2),
        new T.Vector3(x + w / 2, y + h / 2, z + d / 2),
      ),
    )
  }
  function nearbyFaces() {
    faces.length = 0
    for (const house of houses) {
      if (!frustum.intersectsBox(house)) continue
      const { min, max } = house
      const dx = Math.max(min.x - eye.x, 0, eye.x - max.x)
      const dz = Math.max(min.z - eye.z, 0, eye.z - max.z)
      if (dx * dx + dz * dz > 42 * 42) continue
      const across = dx > dz
      const depth = across ? dx : dz
      if (depth < 0.8) continue
      const side = across ? eye.z : eye.x
      const origin = across ? eye.x : eye.z
      const sign = origin < (across ? min.x : min.z) ? 1 : -1
      faces.push({
        across,
        depth,
        sign,
        origin,
        left: ((across ? min.z : min.x) + 0.06 - side) / depth,
        right: ((across ? max.z : max.x) - 0.06 - side) / depth,
        lower: (min.y + 0.06 - eye.y) / depth,
        upper: (max.y - 0.06 - eye.y) / depth,
      })
    }
    faces.sort((a, b) => a.depth - b.depth)
    if (faces.length > 4) faces.length = 4
  }
  function hiddenByHouse({ min, max }) {
    for (const f of faces) {
      const a = f.sign * ((f.across ? min.x : min.z) - f.origin)
      const b = f.sign * ((f.across ? max.x : max.z) - f.origin)
      const near = Math.min(a, b),
        far = Math.max(a, b)
      if (near <= f.depth + 0.1) continue
      const side = f.across ? eye.z : eye.x
      // Contain the entire box inside the four planes from the eye to
      // this one face, including the farther corners on oblique views.
      if ((f.across ? min.z : min.x) - side <= f.left * (f.left > 0 ? far : near)) continue
      if ((f.across ? max.z : max.x) - side >= f.right * (f.right < 0 ? far : near)) continue
      if (min.y - eye.y <= f.lower * (f.lower > 0 ? far : near)) continue
      if (max.y - eye.y >= f.upper * (f.upper < 0 ? far : near)) continue
      return true
    }
    return false
  }
  // Keep bounds contiguous. Trees and brush can account for over a
  // hundred thousand members. One Box3 plus two Vectors per member caused
  // large garbage collections during portal transfers. The small pad covers
  // rounding the outward faces to floats across the full world extent.
  const itemBox = new T.Box3()
  const groupBox = new T.Box3()
  const stride = 12
  function pack(array, i, box) {
    box.min.toArray(array, 6 * i)
    box.max.toArray(array, 6 * i + 3)
  }
  function inView(array, i) {
    itemBox.min.fromArray(array, 6 * i)
    itemBox.max.fromArray(array, 6 * i + 3)
    return visible(itemBox)
  }
  function track(mesh, envelope) {
    cover(mesh.material)
    // The workshop supplies fixed world cells with bounds for all LODs and wind.
    if (mesh.castShadow && mesh.boundingBox) casters.push(mesh)
    if (mesh.count < 2 || !mesh.instanceColor) return
    const count = mesh.count
    const bounds = new Float32Array(count * 6)
    const blocks = count >= 2 * stride ? new Float32Array(Math.ceil(count / stride) * 6) : null
    groupBox.makeEmpty()
    for (let i = 0; i < count; i++) {
      mesh.getMatrixAt(i, transform)
      itemBox.copy(envelope).applyMatrix4(transform).expandByScalar(0.001)
      pack(bounds, i, itemBox)
      if (blocks) {
        groupBox.union(itemBox)
        if ((i + 1) % stride === 0 || i + 1 === count) {
          pack(blocks, Math.floor(i / stride), groupBox)
          groupBox.makeEmpty()
        }
      }
    }
    const indices = compactInstances ? new Int32Array(count).fill(-1) : null
    batches.push({
      mesh,
      count,
      bounds,
      blocks,
      indices,
      source: mesh.instanceMatrix,
      rgb: mesh.instanceColor,
      visible: count,
      valid: false,
    })
  }
  const body = new T.Box3()
  // Occluders use actual opaque walls. An uncompacted view only trims
  // tails at the frustum and seal and keeps the original instance IDs.
  function visible(box, obstacles = compactInstances) {
    return (
      frustum.intersectsBox(box) &&
      !(sealActive && behindSeal(eye, box)) &&
      (!obstacles || (!behindWall(eye, box) && !hiddenByHouse(box)))
    )
  }
  function person({ x, z }) {
    // Include arm swing, contact patch, tall hats and the noodle counter.
    body.min.set(x - 1.45, -0.25, z - 1.45)
    body.max.set(x + 1.45, 2.85, z + 1.45)
    return visible(body, true)
  }
  function prepare(batch) {
    const { count, bounds, blocks, indices, source, rgb } = batch
    // On native WebGPU a change of instance ID can change derivatives on
    // thin edges. Keep the original buffer bindings and trim only a hidden
    // contiguous tail. This preserves draw order and avoids all GPU uploads.
    if (!indices) {
      let end = count
      while (end) {
        const block = Math.floor((end - 1) / stride)
        const begin = block * stride
        if (blocks && !inView(blocks, block)) {
          end = begin
          continue
        }
        while (end > begin && !inView(bounds, end - 1)) end--
        if (end > begin) break
      }
      batch.visible = end
      return
    }
    let n = 0,
      dirty = false
    for (let i = 0; i < count; i++) {
      if (blocks && i % stride === 0 && !inView(blocks, i / stride)) {
        i += stride - 1
        continue
      }
      if (!inView(bounds, i)) continue
      if (indices[n] !== i) dirty = true
      indices[n++] = i
    }
    batch.visible = n
    if (!n || n === count) {
      batch.ready = false
      return
    }
    if (!dirty && batch.ready) return
    batch.matrices ??= source.clone().setUsage(T.DynamicDrawUsage)
    batch.colors ??= rgb.clone().setUsage(T.DynamicDrawUsage)
    for (let k = 0; k < n; k++) {
      batch.matrices.copyAt(k, source, indices[k])
      batch.colors.copyAt(k, rgb, indices[k])
    }
    for (const attr of [batch.matrices, batch.colors]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, n * attr.itemSize)
      attr.needsUpdate = true
    }
    batch.ready = true
  }
  let viewRevision = 0,
    sealActive
  function aim(view, active) {
    view.updateMatrixWorld()
    matrix.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
    if (!matrix.equals(last) || active !== sealActive) {
      last.copy(matrix)
      eye.setFromMatrixPosition(view.matrixWorld)
      frustum.setFromProjectionMatrix(matrix, view.coordinateSystem)
      nearbyFaces()
      viewRevision++
      sealActive = active
    }
  }
  // Large terrain grids share normals across rows. Limit the existing index
  // range without splitting the mesh, duplicating vertices or adding draws.
  const terrain = [],
    shortened = []
  const vertex = new T.Vector3()
  function ground(mesh, columns) {
    cover(mesh.material)
    const g = mesh.geometry,
      stride = columns * 6 * 4
    const blocks = []
    for (let i = 0; i < g.index.count; i += stride) {
      const box = new T.Box3()
      for (let j = i; j < Math.min(i + stride, g.index.count); j++) {
        box.expandByPoint(vertex.fromBufferAttribute(g.attributes.position, g.index.getX(j)))
      }
      blocks.push(box.expandByScalar(0.01))
    }
    terrain.push({ mesh, g, blocks, stride, start: g.drawRange.start, count: g.drawRange.count })
  }
  function screen(view, active) {
    aim(view, active)
    for (const tile of terrain) {
      const { mesh, g, blocks, stride } = tile
      if (!mesh.visible || !frustum.intersectsObject(mesh)) continue
      let first = 0,
        end = blocks.length
      while (first < end && !visible(blocks[first])) first++
      while (end > first && !visible(blocks[end - 1])) end--
      if (first === 0 && end === blocks.length) continue
      shortened.push(tile)
      if (first === end) mesh.visible = false
      else g.setDrawRange(first * stride, Math.min(g.index.count, end * stride) - first * stride)
    }
    for (const batch of batches) {
      const { mesh, count } = batch
      if (!mesh.visible || !mesh.intersectsFrustum(frustum)) continue
      if (batch.valid !== viewRevision) {
        prepare(batch)
        batch.valid = viewRevision
      }
      if (batch.visible === count) continue
      edited.push(batch)
      if (batch.visible === 0) mesh.visible = false
      else if (!compactInstances) mesh.count = batch.visible
      else {
        mesh.instanceMatrix = batch.matrices
        mesh.instanceColor = batch.colors
        mesh.count = batch.visible
      }
    }
  }
  function restore() {
    for (const { mesh, g, start, count } of shortened) {
      mesh.visible = true
      g.setDrawRange(start, count)
    }
    shortened.length = 0
    for (const { mesh, count, source, rgb } of edited) {
      mesh.visible = true
      mesh.instanceMatrix = source
      mesh.instanceColor = rgb
      mesh.count = count
    }
    edited.length = 0
  }
  return { compactInstances, casters, cover, building, ground, track, aim, person, screen, restore }
}
