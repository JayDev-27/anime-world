import { HalfFloatType, Matrix4, PerspectiveCamera, RenderTarget } from 'three/webgpu'
import { mirrorLens } from '../../../render/mirror.js'
import { onRealmExit } from '../../../shared/realm-life.js'

export function seaMirror(scene, sea) {
  const target = new RenderTarget(896, 504, { type: HalfFloatType })
  const lens = new PerspectiveCamera()
  const reflectLens = mirrorLens(lens)
  const textureMatrix = new Matrix4()
  const project = new Matrix4()
  const uv = new Matrix4().set(0.5, 0, 0, 0.5, 0, -0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1)
  const uniforms = { textureMatrix: { value: textureMatrix }, tDiffuse: { value: target.texture } }
  onRealmExit(() => target.dispose())
  // Finish the reflection before opening the main pass. A nested WebGPU render
  // could otherwise bind the reflection attachment as its own input texture.
  function reflect(renderer, camera) {
    sea.updateWorldMatrix(true, false)
    reflectLens(renderer, camera, 0, project, true)
    textureMatrix.copy(uv).multiply(project).multiply(sea.matrixWorld)
    const previous = renderer.getRenderTarget()
    const visible = sea.visible
    try {
      sea.visible = false
      renderer.setRenderTarget(target)
      renderer.render(scene, lens)
    } finally {
      renderer.setRenderTarget(previous)
      sea.visible = visible
    }
  }
  return { target, reflect, uniforms }
}
