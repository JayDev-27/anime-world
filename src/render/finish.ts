import {
  ACESFilmicToneMapping,
  AgXToneMapping,
  NeutralToneMapping,
  HalfFloatType,
  Color,
  Matrix4,
  DepthTexture,
  RenderPipeline,
  RenderTarget,
  Vector2,
  Vector3,
  WebGLCoordinateSystem,
  type WebGPURenderer,
  type PerspectiveCamera,
  type DirectionalLight,
  type Scene,
} from 'three/webgpu'
import { onRealmExit } from '../shared/realm-life.js'
import { travelerShadow, type Caster } from './traveler-shadow.ts'
import { profile } from './telemetry.ts'
import { optics } from './optics.js'
import { still, stillQuality, expose } from './still.ts'
import { gradeCube } from './grade.ts'

export type Quality = {
  cinematic?: boolean
  samples: number
  shadowSize: number
  softShadows: boolean
  occlusion: boolean
  haze: boolean
  sharpen: number
  exposure: number
  grain: boolean
  vignette: boolean
  bloom: number
  grading: number
  steady?: boolean
  motionBlur?: boolean
  depthOfField?: boolean
  focus?: number
}
type Draw = (target: RenderTarget) => void
type ShadowPolicy = { autoUpdate?: boolean; needsUpdate?: boolean }

function toneMapping() {
  const test = new URLSearchParams(location.search).get('tone')
  if (test === 'agx') return AgXToneMapping
  if (test === 'aces') return ACESFilmicToneMapping
  return NeutralToneMapping
}

export function finish(renderer: WebGPURenderer, valley = false) {
  const report = profile(renderer)
  const size = new Vector2()
  const cube = gradeCube()
  const shadow = travelerShadow(renderer)
  const tone = toneMapping()
  const policy = renderer.shadowMap as ShadowPolicy
  const previous = new Matrix4()
  const inverse = new Matrix4()
  const current = new Matrix4()
  const remap = new Matrix4().makeScale(1, 1, 2).setPosition(0, 0, -1)
  const white = new Color(0xffede0)
  const eye = new Vector3()
  const suns = new WeakMap<Scene, DirectionalLight | null>()
  let world: Scene | undefined
  let signature: string | undefined
  let lightMap: DepthTexture | null | undefined
  let target: RenderTarget
  let pipeline: RenderPipeline
  let settings: Quality
  let requested: Quality
  let revision = -1
  let effects: ReturnType<typeof optics>
  let last = 0
  renderer.info.autoReset = false
  const release = () => {
    if (lightMap !== undefined) {
      pipeline.dispose()
      effects.dispose()
    }
    target?.dispose()
    lightMap = undefined
  }
  onRealmExit(() => {
    release()
    cube.texture.dispose()
    shadow.dispose()
  })

  function configure(request: Quality) {
    requested = request
    revision = still.revision
    const q = stillQuality(request)
    if (settings?.shadowSize !== q.shadowSize || settings?.softShadows !== q.softShadows) {
      renderer.shadowMap.enabled = q.shadowSize > 0
      policy.needsUpdate = true
    }
    const key = [
      q.samples,
      q.occlusion,
      q.haze,
      q.sharpen > 0,
      q.bloom > 0,
      q.motionBlur,
      q.depthOfField,
      q.cinematic,
    ].join('/')
    if (signature !== key) {
      signature = key
      release()
      // WebGPU supports single-sample and 4× targets. The highest mode adds
      // spatial edge filtering on shader edges, with no temporal history.
      target = new RenderTarget(1, 1, {
        type: HalfFloatType,
        samples: q.samples >= 4 ? 4 : 0,
        depthTexture: new DepthTexture(1, 1),
      })
      target.texture.name = 'Realm · linear HDR'
    }
    cube.update(q.grading)
    settings = q
    if (lightMap !== undefined) setUniforms(q)
  }

  function updateLens(q: Quality, depth: DepthTexture | null) {
    lightMap = depth
    effects = optics(target, cube.texture, tone, valley, q, depth, shadow)
    pipeline = new RenderPipeline(renderer, effects.node)
    // The lens has already encoded the display signal for spatial AA.
    pipeline.outputColorTransform = false
  }

  function setUniforms(q: Quality) {
    effects.grain.value = Number(q.grain && !q.steady)
    effects.corners.value = Number(q.vignette)
    effects.exposure.value = q.exposure
    effects.sharpen.value = q.sharpen
    effects.focus.value = q.focus ?? 4.8
    if (effects.halo) effects.halo.strength.value = q.bloom * 0.23
  }

  function draw(
    scene: Scene,
    view: PerspectiveCamera,
    custom?: Draw,
    night = 0,
    rain = 0,
    caster?: Caster,
  ) {
    if (revision !== still.revision) configure(requested)
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    if (!suns.has(scene))
      suns.set(
        scene,
        (scene.getObjectByProperty('isDirectionalLight', true) as DirectionalLight) ?? null,
      )
    const light = suns.get(scene)
    if (light) {
      if (light.castShadow && settings.shadowSize > 0) {
        const edge = settings.shadowSize
        const radius = settings.softShadows ? 2.6 : 1.6
        if (light.shadow.mapSize.x !== edge || light.shadow.radius !== radius) {
          light.shadow.mapSize.set(edge, edge)
          light.shadow.radius = radius
          light.shadow.needsUpdate = true
        }
      }
      light.shadow.autoUpdate = policy.autoUpdate !== false
      if (policy.needsUpdate) light.shadow.needsUpdate = true
    }
    const strength = shadow.project(caster, light, !!settings.cinematic)
    renderer.setRenderTarget(target)
    try {
      if (custom) custom(target)
      else renderer.render(scene, view)
      if (light) policy.needsUpdate = false
    } finally {
      renderer.setRenderTarget(null)
    }
    const map =
      settings.haze && renderer.shadowMap.enabled && light?.castShadow && scene.fog
        ? (light.shadow.map?.depthTexture ?? null)
        : null
    if (lightMap !== map) {
      if (lightMap !== undefined) {
        pipeline.dispose()
        effects.dispose()
      }
      updateLens(settings, map)
      setUniforms(settings)
    }
    const now = performance.now()
    const e = effects
    e.size.value.copy(size)
    e.nearFar.value.set(view.near, view.far)
    e.turn.value.setFromMatrix4(view.matrixWorld)
    e.fov.value.set(1 / view.projectionMatrix.elements[0], 1 / view.projectionMatrix.elements[5])
    e.strength.value = strength
    e.night.value = night
    e.rain.value = rain
    e.clock.value = settings.steady ? 0 : now * 0.001
    if (settings.motionBlur) {
      current.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
      const cut = world !== scene || now - last > 100 || eye.distanceToSquared(view.position) > 2.25
      if (cut) previous.copy(current)
      inverse.copy(current).invert()
      if (renderer.coordinateSystem === WebGLCoordinateSystem) inverse.multiply(remap)
      e.projection.value.multiplyMatrices(previous, inverse)
      previous.copy(current)
    }
    last = now
    world = scene
    view.getWorldPosition(eye)
    e.eye.value.copy(eye)
    if (light) {
      e.sun.value.copy(light.position).sub(light.target.position).normalize()
      e.warm.value.copy(light.color).multiplyScalar(1.05)
      if (e.shafts) {
        e.shafts.matrix.value.copy(light.shadow.matrix)
        e.shafts.energy.value = scene.userData.sunless ? 0 : light.intensity / 3.45
      }
    }
    const fog = scene.fog
    e.fog.value = fog ? ('isFogExp2' in fog ? 0.0007 : 0.0014) : 0
    // Daylight whitens distant air. A scene without a sky keeps its own dark,
    // with no sun to warm its haze and no lift in its shadows.
    e.dark.value = scene.userData.sunless ? 1 : 0
    if (fog && scene.userData.sunless) e.warm.value.copy(fog.color)
    if (fog) e.haze.value.copy(fog.color).lerp(white, scene.userData.sunless ? 0 : 0.18)
    pipeline.render()
    report?.(view)
    if (still.capture) expose(renderer.domElement as HTMLCanvasElement)
  }
  return { configure, draw }
}
