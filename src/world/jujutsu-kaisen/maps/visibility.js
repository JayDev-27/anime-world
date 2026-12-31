import { concealed } from '../../../render/occlusion.js'
import { Box3, Frustum, Matrix4, Vector3 } from 'three/webgpu'
import { halls, towers } from './plan.js'

// Only opaque cores qualify. Leave the station's open ground floor,
// the glazed tower lobbies and the observation floors out of the test.
function core(x, z, w, d, low, high) {
  return new Box3(
    new Vector3(x - w / 2 + 0.2, low + 0.1, z - d / 2 + 0.2),
    new Vector3(x + w / 2 - 0.2, high - 0.1, z + d / 2 - 0.2),
  )
}
const walls = [
  ...towers.map(({ x, z, w, d, h, type }) =>
    core(x, z, w, d, type === 'spire' ? 5 : type === 'platform' ? 4 : 0, h),
  ),
  ...halls.map(([x, z, w, d]) => core(x, z, w, d, 0, 4.4)),
]

export { concealed }

// Bounds remain in district coordinates. Compute the clip matrix once for
// the entire district, including when the 21F camera turns it around.
export function districtVisibility(district, land) {
  const batches = [], crowns = []
  land.updateWorldMatrix(true, true)
  land.traverse((mesh) => {
    if (!mesh.isMesh || mesh.material.transparent) return
    if (mesh.userData.updateCrowns) crowns.push(mesh.userData.updateCrowns)
    const geometry = mesh.isInstancedMesh ? mesh : mesh.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const bounds = geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
    // Sway, flutter and leaf thickness. Door leaves have moving pivots
    // and their shared batch spans the whole map, so leave those alone.
    if (mesh.isInstancedMesh && mesh.geometry.attributes.skin) return
    bounds.expandByScalar(mesh.geometry.attributes.sway?.count ? 0.55 : 0.03)
    batches.push({ mesh, bounds, mirror: mesh.layers.isEnabled(1) })
  })
  const clip = new Matrix4(),
    eye = new Vector3(),
    frustum = new Frustum(),
    candidates = []
  return (camera, layer = 0) => {
    camera.updateWorldMatrix(true, false)
    district.updateWorldMatrix(true, false)
    eye
      .setFromMatrixPosition(camera.matrixWorld)
      .applyMatrix4(clip.copy(district.matrixWorld).invert())
    clip
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(district.matrixWorld)
    frustum.setFromProjectionMatrix(clip, camera.coordinateSystem)
    if (!layer) for (const update of crowns) update(eye)
    candidates.length = 0
    // The reflection pass clips at the waterline. Keep its culling to
    // the actual oblique frustum and never touch the sun's layer (2).
    if (!layer) for (const wall of walls) if (frustum.intersectsBox(wall)) candidates.push(wall)
    for (const { mesh, bounds, mirror } of batches) {
      if (layer && !mirror) continue
      let visible = mesh.count !== 0 && frustum.intersectsBox(bounds)
      if (visible)
        for (const wall of candidates) {
          if (concealed(bounds, wall, eye)) {
            visible = false
            break
          }
        }
      if (visible) mesh.layers.enable(layer)
      else mesh.layers.disable(layer)
    }
  }
}
