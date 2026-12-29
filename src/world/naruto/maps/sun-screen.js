import { Box3, Frustum, Matrix4, Plane, Vector3 } from 'three'

// Extrude the receiver frustum towards the sun. A caster at p can affect
// the view only if p - t * sun is inside every plane for some t >= 0.
// Each positive slope supplies an upper bound on t. Pair it with each
// negative slope (a lower bound) to form the silhouette planes. This also
// preserves offscreen occluders for the rays between the eye and a surface.
export function sunVolume() {
  const frustum = new Frustum()
  const clip = new Matrix4()
  const planes = Array.from({ length: 16 }, () => new Plane())
  const corner = new Vector3()
  // Cover minor camera drift while the lens settles at the entrance.
  const drift = 2
  let count = 0
  function aim(view, sun, margin) {
    clip.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
    frustum.setFromProjectionMatrix(clip, view.coordinateSystem, view.reversedDepth)
    count = 0
    for (const a of frustum.planes) {
      const upper = a.normal.dot(sun)
      if (upper < 0) continue
      planes[count++].copy(a).constant += margin + drift
      if (!upper) continue
      for (const b of frustum.planes) {
        const lower = b.normal.dot(sun)
        if (lower >= 0) continue
        const p = planes[count]
        p.normal.copy(a.normal).multiplyScalar(-lower).addScaledVector(b.normal, upper)
        if (p.normal.lengthSq() < 1e-12) continue
        p.constant = b.constant * upper - a.constant * lower
        p.normalize().constant += margin + drift
        count++
      }
    }
  }
  function intersects({ min, max }) {
    for (let i = 0; i < count; i++) {
      const { x, y, z } = planes[i].normal
      corner.set(x < 0 ? min.x : max.x, y < 0 ? min.y : max.y, z < 0 ? min.z : max.z)
      if (planes[i].distanceToPoint(corner) < 0) return false
    }
    return true
  }
  function covers(view) {
    // The corners determine the entire convex view. A more distant turn,
    // zoom or cut must refresh the cache before sampling it.
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      corner.set(x, y, z).unproject(view)
      for (const plane of frustum.planes) if (plane.distanceToPoint(corner) < -drift) return false
    }
    return true
  }
  return { aim, intersects, covers }
}

// Three draws the light recursively while drawing the camera. Each pass
// needs its own visibility, instance buffers and terrain index ranges.
export function villageViews(scene, light, sight, forest) {
  const volume = sunVolume()
  const sun = new Vector3()
  const box = new Box3()
  const hidden = []
  const lens = new Matrix4(), pose = new Matrix4()
  const { shadow } = light
  let eye, portal, limit, partial = false
  function screen() {
    forest.screen(eye.position)
    sight.screen(eye, portal)
  }
  function restore() {
    sight.restore()
    forest.restore()
    for (const mesh of hidden) mesh.visible = true
    hidden.length = 0
  }
  function stale(view, reflection = false) {
    if (!partial) return false
    if (reflection) return true
    view.updateMatrixWorld()
    return !(pose.equals(view.matrixWorld) && lens.equals(view.projectionMatrix)) && !volume.covers(view)
  }
  scene.onBeforeRender = (renderer, world, camera) => {
    if (camera !== shadow.camera) {
      // Other views, including story cuts, must never reuse a cropped map.
      if (stale(camera)) shadow.needsUpdate = true
      return
    }
    restore()
    partial = !!eye && limit
    if (!partial) return
    pose.copy(eye.matrixWorld)
    lens.copy(eye.projectionMatrix)
    sun.setFromMatrixColumn(camera.matrixWorld, 2).normalize()
    // Allow for PCF taps, depth and normal bias, and floating point error.
    const texel = Math.max(
      (camera.right - camera.left) / shadow.mapSize.x,
      (camera.top - camera.bottom) / shadow.mapSize.y,
    )
    const pad = texel * (shadow.radius + 2) + shadow.normalBias + Math.abs(shadow.bias) * camera.far
    volume.aim(eye, sun, pad)
    for (const mesh of sight.casters) {
      if (!mesh.visible || volume.intersects(box.copy(mesh.boundingBox).applyMatrix4(mesh.matrixWorld)))
        continue
      mesh.visible = false
      hidden.push(mesh)
    }
  }
  scene.onAfterRender = (renderer, world, camera) => {
    if (camera !== shadow.camera) return
    restore()
    if (eye) screen()
  }
  function begin(view, active, singleViewWait) {
    eye = view
    portal = active
    limit = singleViewWait
    screen()
  }
  function end() {
    restore()
    eye = undefined
  }
  return { begin, end, stale }
}
