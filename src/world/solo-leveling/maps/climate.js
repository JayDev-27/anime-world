import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { random, smooth } from '../../../shared/terrain-math.js'
import { places, region, seed, ceiling, inSubway } from './plan.js'

// Local colour is applied to the current hour's light, including the bounced
// ground light on the traveler. Nothing accumulates from the last visit.
const light = (air, density, key, bounce, floor, power, ambient, drift) => ({
  air: new T.Color(air),
  density,
  key: new T.Color(key),
  bounce: new T.Color(bounce),
  floor: new T.Color(floor),
  power,
  ambient,
  drift,
})
const city = light(0x374461, 0.0068, 0xaacfff, 0xacbcdf, 0x776978, 0.98, 0.97, 0.14)
const vault = light(0x172243, 0.008, 0x95bbff, 0x99beff, 0x4c4165, 0.42, 1.02, 0.34)
const throne = light(0x392336, 0.0081, 0xff9a52, 0xffd5ae, 0x733830, 0.53, 1.04, 0.34)
const snow = light(0x9ebbd4, 0.0093, 0xb2ddff, 0xc7edff, 0x9cbeda, 0.9, 1, 0.94)
const ash = light(0x8e3b36, 0.009, 0xff9758, 0xffba8a, 0xc64022, 0.8, 0.97, 0.68)
const jeju = light(0x85bec6, 0.0067, 0xffedcd, 0xa8d8fa, 0x7d845c, 1.12, 1.02, 0.2)
const brood = light(0x36141d, 0.0094, 0xff802d, 0xffb084, 0x9e2b16, 0.44, 0.83, 0.39)
const base = [city, vault, snow, ash, jeju]
const concourse=light(0xb4d9e3,.005,0xc3efff,0xeafdff,0xb8cad4,.33,1.39,0)
const underpass=light(0x215375,.012,0x95e5ff,0xbad9ff,0x708b9c,.29,1.48,0)

// Finish the blend before the 300 m boundary where the local preset changes.
function islandWeight(i, x, z) {
  const [u, v, r] = places[i]
  return 1 - smooth(Math.hypot(x - u, z - v), r + 26, Math.min(300, r + 106))
}

export function climateBands({ fog, sun, hemi }) {
  const density = fog.density
  const haze = new T.Color()
  return ({ x, y, z }, { night }) => {
    const i = region(x, z)
    const weight = islandWeight(i, x, z)
    fog.density = density
    if (!weight) return
    const metro=i===0 && y<-.24 && inSubway(x,z)
    const f = metro ? smooth(x,33,50) : i === 1 ? 1 - smooth(z, -54, -36) : i === 4 ? 1 - smooth(z, 609, 627) : 0
    const next = metro ? underpass : i === 1 ? throne : brood
    const a = metro ? concourse : base[i]
    const mood = metro ? smooth(-y,.25,4.6) : i === 0 ? night * 0.72 : 1
    const factor = weight * mood
    const blend = (out, key, strength) =>
      out.lerp(haze.copy(a[key]).lerp(next[key], f), factor * strength)
    const mix = (key) => a[key] + (next[key] - a[key]) * f
    fog.color.lerp(
      haze
        .copy(a.air)
        .lerp(next.air, f)
        .multiplyScalar(1 - (i === 2 || i === 4 ? 0.66 : 0.16) * night),
      factor,
    )
    fog.density += (mix('density') - density) * (metro ? factor : weight)
    sun.intensity *= 1 + (mix('power') - 1) * factor
    hemi.intensity *= 1 + (mix('ambient') - 1) * factor
    blend(sun.color, 'key', 0.82)
    blend(hemi.color, 'bounce', 0.88)
    blend(hemi.groundColor, 'floor', 0.9)
  }
}

// Each flake has a persistent world-space phase. Wrap outside the visible
// volume, so walking and jumping no longer drag a rigid cloud behind you.
export function weather(scene, time) {
  const rng = random(seed + 411)
  const seeds = new Float32Array(1580 * 4)
  for (let i = 0; i < seeds.length; i++) seeds[i] = rng()
  const data = N.instancedBufferAttribute(new T.InstancedBufferAttribute(seeds, 4))
  const centre = N.uniform(new T.Vector3()),
    tint = N.uniform(new T.Color())
  const drift = N.uniform(0.14),
    size = N.uniform(0.08),
    fade = N.uniform(1)
  const phase = time.mul(data.w.mul(0.38).add(0.78))
  const gust = phase.mul(0.64).add(data.y.mul(53)).sin()
  const travel = N.vec3(phase.mul(0.39).add(gust.mul(0.56)), phase.mul(drift), gust.mul(0.55))
  const extent = N.vec3(56, 26, 56)
  const offsets = data.xyz.add(travel.sub(centre).div(extent)).fract().sub(0.5).mul(extent)
  const mat = new T.SpriteNodeMaterial({ transparent: true, depthWrite: false })
  mat.blending = T.AdditiveBlending
  mat.positionNode = centre.add(offsets)
  mat.scaleNode = N.vec2(data.w.mul(0.83).add(0.48).mul(size))
  const edge = N.varying(
    N.smoothstep(19, 27, offsets.xz.length())
      .oneMinus()
      .mul(N.smoothstep(10, 13, offsets.y.abs()).oneMinus()),
  )
  const d = N.uv().sub(0.5).mul(2)
  const falloff = N.smoothstep(0.04, 0.97, N.dot(d, d)).oneMinus()
  const near = N.smoothstep(0.6, 3, N.positionView.z.negate())
  mat.colorNode = tint
  mat.opacityNode = falloff.mul(near).mul(edge).mul(fade)
  const flurry = new T.Sprite(mat)
  flurry.frustumCulled = false
  scene.add(flurry)
  return (body) => {
    const { x, y, z } = body
    const i = region(x, z)
    const weight = islandWeight(i, x, z)
    const enclosed = Number.isFinite(ceiling(x, z, y))
    const underground = i === 1 || (i === 4 && z < 617)
    flurry.visible = weight > 0 && (!enclosed || underground)
    if (!flurry.visible) return
    const preset = base[i]
    centre.value.set(x, y + 4, z)
    drift.value = i === 2 ? -2.95 : preset.drift
    tint.value.setHex(
      i === 3 || (i === 4 && underground) || (i === 1 && z < -44)
        ? 0xff6b26
        : i === 2
          ? 0xecffff
          : 0x82c9ff,
    )
    size.value = i === 2 ? 0.147 : i === 3 ? 0.112 : 0.073
    fade.value = weight * (i === 0 ? 0.4 : i === 2 ? 0.86 : 0.76)
    flurry.count = i === 2 ? 1580 : i === 0 ? 360 : 790
  }
}
