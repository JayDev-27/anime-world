import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { grain, relief, skins } from '../../../black-clover/maps/surface-nodes.js'
import { random } from '../../../../shared/terrain-math.js'

const rainCloud = (uv) => N.texture(grain(), uv).r

// Rain has a different finish to the other three regions on this map.
// This only changes the shader on the plain/metal batches in this district.
export function rainSurfaces(materials, clock, night) {
  const m = new T.MeshStandardNodeMaterial()
  const kind = N.attribute('skin', 'float')
  const metal = kind.sub(skins.metal).abs().lessThan(0.5)
  const ink = N.attribute('color', 'vec3')
  const t = N.reference('value', 'float', clock)
  const dark = N.reference('value', 'float', night)
  const pos = N.positionWorld
  const normal = N.normalWorld
  const flat = normal.y.abs().greaterThan(0.72)
  const side = N.select(normal.z.abs().greaterThan(0.62), pos.x, pos.z)
  const face = N.select(flat, pos.xz, N.vec2(side, pos.y))
  const s = N.vec2(2.16, 1.42)
  const cell = face.div(s)
  const wide = N.fwidth(face).length()
  const close = N.smoothstep(0.013, 0.18, wide).oneMinus()
  const uv = N.fract(cell).sub(0.5).abs().oneMinus().sub(0.5).mul(s)
  const bevel = N.min(uv.x, uv.y)
  const gap = N.smoothstep(0.008, wide.mul(0.5).add(0.026), bevel).oneMinus().mul(close)
  const bead = N.smoothstep(0.012, wide.mul(0.5).add(0.032), uv.sub(0.09).length()).oneMinus().mul(close)
  const varied = N.texture(grain(), cell.floor().add(0.5).div(256)).level(0).r.sub(0.5)
  const dirt = rainCloud(face.mul(0.0053))
  const pits = rainCloud(face.mul(0.107))
  const drip = rainCloud(face.mul(N.vec2(0.024, 0.0012)))
  const streak = N.smoothstep(0.61, 0.93, drip.mul(0.62).add(dirt.mul(0.38)))
  const wet = N.smoothstep(0.41, 0.68, dirt.add(pits.sub(0.5).mul(0.13)))
  const reflect = N.reflect(pos.sub(N.cameraPosition).normalize(), normal)
  const sliver = N.smoothstep(0.41, 0.69, rainCloud(reflect.xz.div(reflect.y.abs().add(0.22)).mul(0.026)))
  const sky = N.smoothstep(0.12, 0.94, reflect.y.add(sliver.mul(0.32)))
  const sheen = N.normalView.dot(N.positionViewDirection).abs().oneMinus().pow(3)
  const rust = N.mix(ink, N.color(0x783d32), streak.mul(0.54))
  const light = dirt.mul(0.19).add(pits.mul(0.14)).add(0.82).add(varied.mul(0.17))
    .sub(gap.mul(0.56)).add(bead.mul(0.26)).sub(wet.mul(0.11))
  const gleam = sheen.mul(0.27).add(sky.mul(0.084)).mul(wet.mul(0.77).add(0.24))
  m.colorNode = N.select(metal, rust.mul(light).add(N.vec3(0.43, 0.54, 0.74).mul(gleam)), ink)
  const h = pits.mul(0.0014).sub(gap.mul(0.011)).add(bead.mul(0.009)).sub(streak.mul(0.0026))
  m.normalNode = relief(N.select(metal, h, N.float(0)), 1)
  m.roughnessNode = N.select(metal, N.clamp(pits.mul(0.11).add(0.36).sub(wet.mul(0.2))
    .add(gap.mul(0.41)).add(streak.mul(0.25)), 0.14, 0.91), N.float(0.93))
  m.metalnessNode = N.select(metal, N.float(0.38), N.float(0))
  const lamp = kind.sub(skins.daylight).abs().lessThan(0.5)
  const mist = N.color(0x8397b3).mul(dark.mul(-0.75).add(1))
  m.emissiveNode = N.select(lamp, ink.mul(dark.mul(0.71).add(1.31)),
    N.select(metal, mist.mul(gleam).mul(0.32), N.vec3(0)))
  // Wind drives a second, slower band of damp down the masonry.
  const mass = materials.detailed
  const panels = mass.clone()
  const plaster = kind.sub(skins.plaster).abs().lessThan(0.5)
  const wetWall = rainCloud(N.vec2(pos.x.add(pos.z).mul(0.019), pos.y.mul(0.0016).add(t.mul(0.00011))))
  panels.colorNode = N.vec4(mass.colorNode.rgb.mul(N.select(plaster, wetWall.mul(0.31).add(0.82), N.float(1))), 1)
  panels.roughnessNode = mass.roughnessNode.mul(N.select(plaster, N.float(0.79), N.float(1)))
  const wetBatch = Object.create(materials)
  wetBatch.smooth = m
  wetBatch.detailed = panels
  return (x, z) => x > 0 && z > 0 ? wetBatch : undefined
}

export function rainSky({ ray, time, cloud, dark, paint }) {
  const upper = N.smoothstep(0.01, 0.33, ray.y)
  const slope = ray.xz.div(ray.y.abs().add(0.106))
  const gust = slope.mul(N.vec2(0.033, 0.068)).add(N.vec2(time.mul(0.00086), time.mul(-0.00061)))
  const detail = rainCloud(gust).mul(0.47).add(rainCloud(gust.mul(2.9)).mul(0.18)).add(cloud.mul(0.35))
  const front = N.smoothstep(0.35, 0.69, detail)
  const cool = N.mix(N.color(0x292b40), N.color(0x978eaf), front).mul(dark.mul(-0.75).add(1))
  const ridge = ray.y.abs().mul(-7).exp().mul(dark.mul(-0.8).add(1))
  return N.mix(paint, cool, upper.mul(0.8)).add(N.vec3(0.09, 0.089, 0.11).mul(ridge))
}

// Store horizontal roof extents as a short list of volumes. A drop that
// reaches a roof vanishes below it, including when the camera is outside.
const shelter = [
  [220, 162, 14.6, 11.4, 15.99], [98, 194, 20.4, 19.53, 18.89],
  [220, 67, 22.4, 17.18, 24.03], [249, 67, 6, 10.52, 14.73],
  [220, 93.29, 7, 9.11, 24.03], [199.75, 91.4, 13.25, 2.4, 24.03],
  [220, 182.07, 16.18, 2.4, 24.51], [220, 234.41, 16.18, 2.4, 18.11],
  [220, 284, 16.18, 2.4, 28.01],
]
function indoors(v) {
  let hidden = N.bool(false)
  for (const [x, z, w, d, h] of shelter) {
    hidden = hidden.or(v.x.sub(x).abs().lessThan(w).and(v.z.sub(z).abs().lessThan(d)).and(v.y.lessThan(h + 0.23)))
  }
  return hidden
}

export function rainfall(site, scale) {
  site.move(group => {
    const count = 4300
    const rand = random(891)
    const geo = new T.PlaneGeometry(1, 1)
    const origins = Float32Array.from({ length: count * 3 }, () => 44 * rand())
    geo.setAttribute('drop', new T.InstancedBufferAttribute(origins, 3))
    const m = new T.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide })
    const t = N.uniform(0), eye = N.uniform(new T.Vector3()), weight = N.uniform(0)
    const p = N.attribute('drop', 'vec3')
    const drift = N.vec3(t.mul(2.94), t.mul(-23), t.mul(0.86))
    const rel = N.mod(p.add(drift).sub(eye).add(22), 44).sub(22)
    const local = rel.add(eye)
    const pos = local.add(N.uniform(group.position))
    const a = N.fract(p.z.mul(0.48))
    const b = a.mul(0.36).add(0.37).mul(N.positionLocal.y)
    const across = N.cameraWorldMatrix[0].xyz.mul(N.positionLocal.x.mul(0.015))
    const offset = N.vec3(b.mul(-0.125), b, b.mul(-0.037)).add(across)
    const off = indoors(pos)
    m.positionNode = local.add(offset).add(N.select(off, N.vec3(0, -1000, 0), N.vec3(0)))
    m.colorNode = N.color(0xbdcce5)
    m.opacityNode = N.varying(N.smoothstep(6, 22, rel.length()).oneMinus()
      .mul(N.smoothstep(0.71, 2.63, rel.length())).mul(a.mul(0.21).add(0.23))).mul(weight)
    const rain = new T.InstancedMesh(geo, m, count)
    rain.frustumCulled = false
    group.add(rain)
    return (time, dt, body, camera) => {
      eye.value.copy(camera.position).sub(group.position)
      weight.value = scale(body.x, body.z)
      group.visible = weight.value > 0.004
      t.value = time
    }
  })
}
