import { Plane, Vector3, Vector4, WebGPUCoordinateSystem } from 'three/webgpu'

// Reflect the lens in world space. The clip equation differs between a [0,1]
// WebGPU camera and the [-1,1] projection on the WebGL 2 backend.
export function mirrorLens(mirror) {
  const look = new Vector3()
  const plane = new Plane()
  const clip = new Vector4()
  const corner = new Vector4()
  return (renderer, view, level, transform, flip = false) => {
    view.updateWorldMatrix(true, false)
    mirror.copy(view, false)
    if (renderer.coordinateSystem && renderer.coordinateSystem !== mirror.coordinateSystem) {
      mirror.coordinateSystem = renderer.coordinateSystem
      mirror.updateProjectionMatrix()
    }
    mirror.position.y = 2 * level - view.position.y
    view.getWorldDirection(look)
    look.y *= -1
    if (flip) {
      mirror.up.setFromMatrixColumn(view.matrixWorld, 1)
      mirror.up.y *= -1
    }
    mirror.lookAt(look.add(mirror.position))
    mirror.updateMatrixWorld()
    transform.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    plane.setComponents(0, 1, 0, -level + 0.025).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(...plane.normal, plane.constant)
    const p = mirror.projectionMatrix.elements
    const gpu = mirror.coordinateSystem === WebGPUCoordinateSystem
    corner.set(
      (Math.sign(clip.x) + p[8]) / p[0],
      (Math.sign(clip.y) + p[9]) / p[5],
      -1,
      (1 + p[10]) / p[14],
    )
    const denominator = clip.dot(corner)
    if (Math.abs(denominator) < 1e-6) return
    clip.multiplyScalar((gpu ? 1 : 2) / denominator)
    p[2] = clip.x
    p[6] = clip.y
    p[10] = clip.z + (gpu ? 0 : 1)
    p[14] = clip.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  }
}
