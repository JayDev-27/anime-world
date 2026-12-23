import * as T from 'three/webgpu'
import { backdrop } from '../../../shared/atmosphere.js'
import { lightLevels } from '../../../render/daylight.ts'
import { barrier, beam, beamTint } from './surface-nodes.js'
import { lerp, places, smooth } from './plan.js'

const { round, sin, PI } = Math
/** Sun, moon, haze and the great barrier over the capital. */
export function weather(scene, clock, night) {
  const fog = new T.FogExp2(0xa9cbe6, 0.0011)
  scene.fog = fog
  const sun = new T.DirectionalLight(0xffe2b4, 2)
  const hemi = new T.HemisphereLight(0xc4dcff, 0xb39a74, 1)
  const sky = backdrop(scene, sun, clock)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -66,
    right: 66,
    bottom: -66,
    top: 66,
    near: 1,
    far: 420,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.055
  sun.shadow.bias = -0.0002
  const dome = new T.Mesh(
    new T.SphereGeometry(206, 96, 32, 0, PI * 2, 0, PI / 2).scale(1, 0.72, 1),
    barrier(clock),
  )
  dome.position.set(places.capital.x, 56, places.capital.z)
  dome.renderOrder = 8
  dome.name = 'Magic barrier'
  scene.add(sun, sun.target, hemi, dome)
  const day = new T.Color(0xa9cbe6),
    dusk = new T.Color(0xe2a277),
    dark = new T.Color(0x26345a),
    moon = new T.Color(0xa6c6ff),
    warm = new T.Color(0xffa35c)
  const solar = new T.Vector3(),
    lunar = new T.Vector3(),
    key = new T.Vector3(),
    anchor = new T.Vector3(),
    previous = new T.Vector3()
  return (n, { x, y, z }) => {
    const twilight = sin(n * PI)
    sky.night.value = night.value = n
    sky.dusk.value = twilight * 0.85
    fog.color
      .copy(day)
      .lerp(dusk, twilight * 0.6)
      .lerp(dark, n)
    fog.density = 0.00112 + 0.0005 * n
    hemi.intensity = lerp(lightLevels.grove.fill, lightLevels.moon.fill, n)
    hemi.color.set(0xc4dcff).lerp(moon, n)
    sun.intensity = lerp(lightLevels.grove.key, lightLevels.moon.key, n)
    sun.color.set(0xffe2b4).lerp(warm, twilight).lerp(moon, n)
    // Afternoon sun from the southwest puts light on the faces of the walls
    // that people see first when they walk up from Hage.
    solar.set(-0.62, 0.72 - 0.9 * n, -0.42).normalize()
    lunar.set(0.36, 0.66 * n - 0.1, -0.7).normalize()
    key
      .copy(solar)
      .lerp(lunar, smooth(n, 0.36, 0.64))
      .normalize()
    beam.value.copy(key)
    beamTint.value.copy(sun.color).multiplyScalar(sun.intensity * 0.32)
    anchor.set(round(x), round(y), round(z))
    if (
      sun.target.position.distanceToSquared(anchor) > 60 ||
      previous.distanceToSquared(key) > 0.000004
    ) {
      sun.target.position.copy(anchor)
      sun.position.copy(anchor).addScaledVector(key, 210)
      sun.target.updateMatrixWorld()
      sun.shadow.needsUpdate = true
      previous.copy(key)
    }
  }
}
