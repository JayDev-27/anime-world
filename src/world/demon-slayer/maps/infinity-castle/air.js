import * as T from 'three/webgpu'
import { lightLevels } from '../../../../render/daylight.ts'
import { lamps, stand } from './house.js'
import { mist } from './nodes.js'
import { lerp } from './plan.js'

const { round, hypot, sin, exp, min, max, abs } = Math
/** Lamplight in the dark: a faint cool key, a warm bounce and the nearest lamps. */
export function air(scene, night, mirrored) {
  const all = [...lamps, ...stand]
  const fog = new T.FogExp2(0x060201, 0.0038)
  scene.fog = fog
  scene.userData.sunless = true
  const tide = { value: 0 }
  const sky = new T.Mesh(new T.SphereGeometry(900, 32, 20), mist(night, tide))
  sky.name = 'Infinity Castle / mist'
  sky.renderOrder = -2
  sky.frustumCulled = false
  const key = new T.DirectionalLight(0xffc995, 2)
  const hemi = new T.HemisphereLight(0x8a6a55, 0xc07040, 1)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, {
    left: -52,
    right: 52,
    bottom: -52,
    top: 52,
    near: 1,
    far: 260,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.05
  key.shadow.bias = -0.0002
  scene.add(sky, key, key.target, hemi)
  const pool = [0, 1, 2, 3].map(() => {
    const light = new T.PointLight(0xffd0a0, 0, 30, 1.25)
    scene.add(light)
    return { light, spot: null }
  })
  // A soft lamp goes with the traveler, so a face never falls into the dark.
  const own = new T.PointLight(0xffc08a, 17, 8, 1.4)
  scene.add(own)
  const behind = new T.Vector3()
  const pale = new T.Color(0x060201),
    dark = new T.Color(0x040100),
    dawn = new T.Color(0xffc995),
    blue = new T.Color(0xaabfff),
    frost = new T.Color(0x041219),
    anchor = new T.Vector3()
  const light = (dt, t, n, { x, y, z }, camera) => {
    night.value = n
    // The pond's cold sky & Doma's icy-crimson battle hall atmosphere rise further west (keeping Stacked Court moody amber).
    tide.value = max(0, min(1, (-x - 72) / 30))
    const inDoma = max(0, min(1, (-x - 148) / 22)) * max(0, min(1, (y - 10) / 6))
    sky.position.copy(camera.position)
    behind.set(camera.position.x - x, 0, camera.position.z - z).setLength(1.7)
    own.position.set(x + behind.x, y + 2.7, z + behind.z)
    own.color.setHex(inDoma > 0.3 ? 0xd2eeff : 0xffc08a)
    own.intensity = lerp(17, 23, inDoma)
    fog.color.copy(pale).lerp(dark, n).lerp(frost, inDoma * 0.78)
    key.color.copy(dawn).lerp(blue, max(n, inDoma * 0.82))
    key.intensity = lightLevels.grove.key * lerp(0.14, 0.07, n) * (1 + inDoma * 0.85)
    hemi.intensity = lightLevels.grove.fill * lerp(0.07, 0.045, n) * (1 + inDoma * 1.15)
    anchor.set(round(x / 4) * 4, round(y), round(z / 4) * 4)
    if (key.target.position.distanceToSquared(anchor) > 1) {
      key.target.position.copy(anchor)
      key.position.set(anchor.x - 62, anchor.y + 105, anchor.z + 48)
      key.target.updateMatrixWorld()
    }
    // Machines keep moving, so the shadow is drawn every frame.
    key.shadow.needsUpdate = true
    const close = all
      .map((p) => [hypot(p[0] - x, p[1] - y, p[2] - z), p])
      .filter(([d]) => d < 46)
      .sort((a, b) => a[0] - b[0])
    const near = close
      .slice(0, pool.length)
      .filter(([d]) => d < 30)
      .map(([, p]) => p)
    // Streaks fade out before their lamp leaves the list, so none ever pops.
    const last = close[mirrored.length]?.[0] ?? 46
    for (const [i, v] of mirrored.entries()) {
      const one = close[i]
      if (one) v.set(...one[1], min(1, max(0, (last - one[0]) / 5)) * lerp(1, 0.75, n))
      else v.w = 0
    }
    for (const one of pool)
      if (!near.includes(one.spot) && one.light.intensity < 0.05) one.spot = null
    for (const p of near)
      if (!pool.some((one) => one.spot === p)) {
        const free = pool.find((one) => !one.spot)
        if (free) free.spot = p
      }
    for (const [i, one] of pool.entries()) {
      const want =
        one.spot && near.includes(one.spot) ? lerp(44, 32, n) * (0.95 + 0.05 * sin(t * 6 + i)) : 0
      one.light.intensity += (want - one.light.intensity) * (1 - exp(-dt * 6))
      if (one.spot) one.light.position.set(...one.spot)
    }
  }
  return {
    light,
    /** The gallery set the traveler back. Its lamps move along, still lit. */
    shift(dz) {
      for (const one of pool) {
        const p = one.spot
        if (!p) continue
        one.spot = all.find((q) => q[0] === p[0] && abs(q[2] - p[2] - dz) < 0.01) ?? p
        one.light.position.set(...one.spot)
      }
    },
  }
}
