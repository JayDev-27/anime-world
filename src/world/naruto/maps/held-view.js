import * as T from 'three/webgpu'
import { texture, screenUV, positionGeometry, vec4 } from 'three/tsl'
import { onRealmExit } from '../../../shared/realm-life.js'

// Cache the HDR backdrop and depth during fixed outdoor story shots.
// Moving cameras, village exploration and interior scenes render normally.
const views = new WeakMap()
export function holdView(world, actors) {
  views.set(world, actors)
  return () => views.delete(world)
}

export function heldView(renderer) {
  let cached,
    actors,
    valid = false,
    still = 0
  const projection = new T.Matrix4(),
    cameraWorld = new T.Matrix4()
  const staticMeshes = [],
    liveMeshes = []
  const color = texture(new T.Texture(), screenUV)
  const depth = texture(new T.DepthTexture(1, 1), screenUV)
  const material = new T.NodeMaterial()
  material.vertexNode = vec4(positionGeometry.xy, 0, 1)
  material.fragmentNode = color
  material.depthNode = depth.x
  material.depthFunc = T.AlwaysDepth
  material.blending = T.NoBlending
  const copy = new T.QuadMesh(material)
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), copy.material)
  plane.frustumCulled = false
  plane.renderOrder = -1000
  function blit(from, to) {
    color.value = from.texture
    depth.value = from.depthTexture
    renderer.setRenderTarget(to)
    copy.render(renderer)
  }
  function reset() {
    if (cached) {
      cached.dispose()
      cached = null
    }
    material.needsUpdate = true
    actors = null
    valid = false
    still = 0
    staticMeshes.length = liveMeshes.length = 0
  }
  function draw(scene, camera, target) {
    const current = views.get(scene)
    if (actors && actors !== current) reset()
    if (!current) return false
    camera.updateMatrixWorld()
    if (
      !actors ||
      renderer.shadowMap.needsUpdate ||
      !camera.matrixWorld.equals(cameraWorld) ||
      !projection.equals(camera.projectionMatrix) ||
      (cached && (cached.width !== target.width || cached.height !== target.height))
    ) {
      actors = current
      cameraWorld.copy(camera.matrixWorld)
      projection.copy(camera.projectionMatrix)
      valid = false
      still = 0
      cached?.setSize(target.width, target.height)
      return false
    }
    if (++still < 3) return false

    try {
      if (!valid) {
        staticMeshes.length = liveMeshes.length = 0
        for (const node of scene.children) {
          if (node === actors || node.userData.live) continue
          node.traverseVisible((o) => {
            if (!o.isMesh) return
            const nearLeaf =
              o.geometry.getAttribute('blade') &&
              o.boundingSphere?.distanceToPoint(camera.position) < 38
            if (nearLeaf || o.material?.uniforms?.clouds) liveMeshes.push(o)
            else staticMeshes.push(o)
          })
        }
        cached ??= new T.RenderTarget(target.width, target.height, {
          type: T.HalfFloatType,
          depthTexture: new T.DepthTexture(target.width, target.height),
        })
        const stageMeshes = []
        actors.traverseVisible((o) => {
          if (o.isMesh || o.isPoints || o.isLine) stageMeshes.push(o)
        })
        // Retain the shot's light sources when capturing the background.
        liveMeshes.push(...stageMeshes)
        const live = scene.children.filter((node) => node.userData.live && node.visible)
        for (const o of [...liveMeshes, ...live]) o.visible = false
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
        blit(target, cached)
        for (const o of [...stageMeshes, ...live]) o.visible = true
        liveMeshes.length -= stageMeshes.length
        valid = true
      }
      for (const o of liveMeshes) o.visible = true
      for (const o of staticMeshes) o.visible = false
      // Restore colour and depth before opaque geometry in the same
      // render. A separate copy pass would resolve multisampling twice.
      color.value = cached.texture
      depth.value = cached.depthTexture
      scene.add(plane)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      return true
    } finally {
      for (const o of liveMeshes) o.visible = true
      for (const o of staticMeshes) o.visible = true
      plane.removeFromParent()
    }
  }
  onRealmExit(() => {
    reset()
    material.dispose()
    plane.geometry.dispose()
  })
  return { draw, reset }
}
