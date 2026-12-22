import { lightLevels } from '../../../render/daylight.ts'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { ease, buildings } from './route.js'

// Periodic procedural lattice used for cloud shapes and the edge of the moon.
// One filtered sample replaces four hash evaluations per octave.
function turbulence() {
  const data = new Uint8Array(256 * 256)
  let seed = 421
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    data[i] = seed >>> 24
  }
  const map = new T.DataTexture(data, 256, 256, T.RedFormat)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.needsUpdate = true
  return map
}

// A height field only for the built-up valley. Drops outside it wrap freely
// around the camera. Avoid streaks sliding through the covered thresholds.
function roofMap() {
  const cover = new Uint8Array(256 * 512)
  for (const b of buildings) {
    for (let i = Math.floor(b.x - b.rx); i <= Math.ceil(b.x + b.rx); i++)
      for (let j = Math.floor(b.z - b.rz); j <= Math.ceil(b.z + b.rz); j++) {
        const k = (j + 256) * 256 + i + 128
        cover[k] = Math.max(cover[k], Math.ceil(b.y + b.floors * 3.2))
      }
  }
  const map = new T.DataTexture(cover, 256, 512, T.RedFormat)
  map.needsUpdate = true
  return map
}

function precipitation(uniforms, snow) {
  const geometry = new T.InstancedBufferGeometry().copy(
    snow ? new T.IcosahedronGeometry(1) : new T.OctahedronGeometry(1),
  )
  geometry.instanceCount = snow ? 1050 : 2450
  const seed = new Float32Array(geometry.instanceCount * 4)
  let state = 127
  for (let i = 0; i < seed.length; i++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    seed[i] = state / 4294967296
  }
  geometry.setAttribute('drop', new T.InstancedBufferAttribute(seed, 4))
  const layer = new T.Mesh(
    geometry,
    !snow
      ? nodes.precipitationRain({ uniforms, transparent: true, depthWrite: false })
      : nodes.precipitationSnow({ uniforms, transparent: true, depthWrite: false }),
  )
  layer.frustumCulled = false
  layer.name = snow ? 'Cedar slope snow' : 'Valley rain'
  return layer
}

export function weather(scene, camera) {
  const fog = new T.FogExp2(0xb5e3ff, 0.007)
  scene.fog = fog
  const solar = new T.Vector3(),
    lunar = new T.Vector3()
  const uniforms = {
    time: { value: 0 },
    night: { value: 0 },
    storm: { value: 0 },
    winter: { value: 0 },
    lattice: { value: turbulence() },
    roof: { value: roofMap() },
    haze: { value: fog.color },
    solar: { value: solar },
    lunar: { value: lunar },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 20),
    nodes.mountainSky({ side: T.BackSide, depthWrite: false, uniforms }),
  )
  // Write sky last among opaque surfaces so the depth test skips covered pixels.
  sky.renderOrder = 100
  sky.frustumCulled = false
  const sun = new T.DirectionalLight(0xffda99, 2)
  const hemi = new T.HemisphereLight(0xfff5e8, 0xc0aaa0, 1.55)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    bottom: -32,
    top: 32,
    near: 0.5,
    far: 170,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.032
  sun.shadow.bias = -0.0002
  const snow = precipitation(uniforms, true)
  const rain = precipitation(uniforms, false)
  const mist = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    nodes.wetGlints({ transparent: true, depthWrite: false, uniforms }),
    42,
  )
  mist.boundingSphere = new T.Sphere(new T.Vector3(49, 1, -39), 7)
  // Contour-following strips of cloud. Keep the road and the nearest
  // twenty metres clear even when walking above a bank of vapour.
  const banks = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    nodes.mist({ uniforms, transparent: true, depthWrite: false }),
    34,
  )
  const cloud = new T.Matrix4()
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4
    cloud.makeScale(52 + 21 * Math.sin(i), 7 + 4 * Math.sin(i * 17), 1)
    cloud.setPosition(-18 + 78 * Math.cos(a), 25 + 16 * Math.sin(i * 3.1), -45 + 142 * Math.sin(a))
    banks.setMatrixAt(i, cloud)
  }
  scene.add(banks, sky, sun, sun.target, hemi, snow, rain, mist)
  const tmp = new T.Object3D()
  const dayHaze = new T.Color(0xb5e3ff),
    nightHaze = new T.Color(0x35446f),
    flurry = new T.Color(0xe8f6ff),
    rainHaze = new T.Color(0x8595a5),
    rainTint = new T.Color(),
    nightSky = new T.Color(0x849fea),
    moon = new T.Color(0xa6cfff),
    stormSky = new T.Color(0xadbdd0),
    sunset = new T.Color(0xffaa62)
  const anchor = new T.Vector3(),
    key = new T.Vector3(),
    previous = new T.Vector3()
  // Submit zero-opacity precipitation once so the first snowy arrival
  // does not compile a new shader and upload the roof map mid-trip.
  let firstFrame = true
  return (t, n = 0, player = camera.position, storm = 0) => {
    const { x, y, z } = player
    const winter = Math.max(ease(108, 128, z), ease(70, 80, y + n * 1.6 + storm * 1.8))
    const twilight = Math.sin(n * Math.PI)
    uniforms.time.value = t
    uniforms.night.value = n
    uniforms.storm.value = storm
    uniforms.winter.value = winter
    fog.color
      .copy(dayHaze)
      .lerp(flurry, winter)
      .lerp(sunset, twilight * 0.38)
      .lerp(nightHaze, n)
      .lerp(rainTint.copy(rainHaze).lerp(nightHaze, n), storm * 0.83)
    fog.density = 0.0058 - ease(30, 64, y) * 0.0024 + winter * 0.0026 + n * 0.0026 + storm * 0.008
    const { valley, moon: nightLight } = lightLevels
    hemi.intensity = T.MathUtils.lerp(valley.fill, nightLight.fill, n) + storm * 0.13
    hemi.color.set(0xb9d6ff).lerp(stormSky, storm).lerp(nightSky, n)
    // A broad travelling band softens direct light independently of the sky tint.
    const shade = (0.5 + 0.5 * Math.sin(t * 0.133 - x * 0.027 + z * 0.01)) ** 3
    sun.intensity =
      T.MathUtils.lerp(valley.key, nightLight.key, n) * (1 - storm * 0.78) * (1 - shade * 0.16)
    sun.color.set(0xffda9e).lerp(sunset, twilight).lerp(moon, n)
    solar.set(-0.69, 0.78 - 0.93 * n, 0.49).normalize()
    lunar.set(-0.31, 0.71 * n - 0.15, -0.87).normalize()
    key
      .copy(solar)
      .lerp(lunar, ease(0.36, 0.64, n))
      .normalize()
    anchor.set(Math.round(x), Math.round(y), Math.round(z))
    if (
      sun.target.position.distanceToSquared(anchor) > 49 ||
      previous.distanceToSquared(key) > 0.000004
    ) {
      sun.target.position.copy(anchor)
      sun.position.copy(anchor).addScaledVector(key, 73)
      sun.shadow.needsUpdate = true
      previous.copy(key)
    }
    snow.visible = firstFrame || winter > 0.002
    rain.visible = firstFrame || storm * (1 - winter) > 0.002
    firstFrame = false
    mist.visible = Math.hypot(x - 49, z + 39) < 83
    if (!mist.visible) return
    for (let i = 0; i < mist.count; i++) {
      const a = (i * 0.65 + t * 0.19) % 1
      tmp.position.set(49 + Math.sin(i * 13) * 4 + a, a * 2.8 - 0.4, -39 + Math.cos(i * 34) * 2)
      tmp.scale.setScalar(Math.sin(Math.PI * a) * 1.22)
      tmp.updateMatrix()
      mist.setMatrixAt(i, tmp.matrix)
    }
    mist.instanceMatrix.needsUpdate = true
  }
}
