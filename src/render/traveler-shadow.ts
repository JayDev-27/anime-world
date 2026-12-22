import {
  DepthTexture,
  DoubleSide,
  LessEqualCompare,
  LinearFilter,
  Matrix4,
  MeshBasicNodeMaterial,
  OrthographicCamera,
  RenderTarget,
  Vector3,
  WebGLCoordinateSystem,
  type DirectionalLight,
  type Object3D,
  type WebGPURenderer,
} from 'three/webgpu'

type Anchor = { x: number; y: number; z: number }
export type Caster = { object: Object3D; anchor?: Anchor }

// Keep the broad static daylight map intact. A second, tightly framed depth
// pass captures the actual animated silhouette, including skinning, without
// changing the actor, the skeleton, or any of the object's own materials.
export function travelerShadow(renderer: WebGPURenderer) {
  const lens = new OrthographicCamera(-2.15, 2.15, 2.15, -2.15, 0.15, 14)
  lens.coordinateSystem = renderer.coordinateSystem
  lens.updateProjectionMatrix()
  const transform = new Matrix4()
  const depth = new DepthTexture(320, 320)
  depth.name = 'Traveler · moving shadow'
  depth.minFilter = depth.magFilter = LinearFilter
  depth.compareFunction = LessEqualCompare
  const target = new RenderTarget(320, 320, { depthTexture: depth })
  const override = new MeshBasicNodeMaterial({ colorWrite: false, side: DoubleSide })
  const middle = new Vector3()
  const toSun = new Vector3()
  const remap = new Matrix4().set(
    0.5,
    0,
    0,
    0.5,
    0,
    -0.5,
    0,
    0.5,
    0,
    0,
    renderer.coordinateSystem === WebGLCoordinateSystem ? 0.5 : 1,
    renderer.coordinateSystem === WebGLCoordinateSystem ? 0.5 : 0,
    0,
    0,
    0,
    1,
  )
  const silhouette: NonNullable<ReturnType<WebGPURenderer['getRenderObjectFunction']>> = (
    object,
    scene,
    camera,
    geometry,
    material,
    group,
    lights,
    clip,
  ) => {
    if (material.transparent && !material.alphaTest) return
    renderer.renderObject(
      object,
      scene,
      camera,
      geometry,
      override,
      group,
      lights,
      clip,
      'traveler-shadow',
    )
  }

  // Allocate once, including on a first-person or overhead start. Untouched
  // depth is never sampled when there is no visible caster.
  renderer.initRenderTarget(target)
  function project(
    caster: Caster | undefined,
    light: DirectionalLight | null | undefined,
    cinematic: boolean,
  ) {
    if (!caster || !light?.castShadow || !renderer.shadowMap.enabled || !caster.object.visible)
      return 0
    for (let owner = caster.object.parent; owner; owner = owner.parent) if (!owner.visible) return 0
    if (caster.anchor) middle.set(caster.anchor.x, caster.anchor.y, caster.anchor.z)
    else caster.object.getWorldPosition(middle)
    middle.y += 0.91
    toSun.subVectors(light.position, light.target.position).normalize()
    if (toSun.y <= 0.05) return 0
    const size = cinematic ? 768 : 320
    target.setSize(size, size)
    lens.position.copy(middle).addScaledVector(toSun, 6)
    lens.lookAt(middle)
    lens.updateMatrixWorld()
    transform.copy(remap).multiply(lens.projectionMatrix).multiply(lens.matrixWorldInverse)
    const saved = renderer.getRenderObjectFunction()
    const previous = renderer.getRenderTarget()
    try {
      renderer.setRenderObjectFunction(silhouette)
      renderer.setRenderTarget(target)
      renderer.render(caster.object, lens)
    } finally {
      renderer.setRenderTarget(previous)
      renderer.setRenderObjectFunction(saved)
    }
    return Math.min(1, light.intensity / 2.5)
  }
  return {
    depth,
    transform,
    project,
    dispose() {
      target.dispose()
      override.dispose()
    },
  }
}
