import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { tau } from '../../../shared/cast/sculpt.js'

const { cos, sin } = Math
const { smoothstep } = T.MathUtils
const mesh = (geometry, material) => {
  const m = new T.Mesh(geometry, material)
  m.frustumCulled = false
  return m
}

// Each octant has eight pressure points. The six sets double up to a final
// total of 64. All the contacts, including their trails, share one batch.
export function points() {
  const g = new T.InstancedBufferGeometry().copy(
    new T.OctahedronGeometry(1).scale(0.059, 0.056, 0.29))
  g.instanceCount = 64
  const point = new Float32Array(64 * 4)
  for (let i = 0; i < 64; i++) {
    const set = Math.max(0, Math.floor(Math.log2(i || 1)))
    const step = i < 2 ? i / 2 : (i - (1 << set)) / (1 << set)
    const angle = (i % 8) * tau / 8 + 0.17 * (i >> 3)
    const radius = 0.17 + (i >> 3) * 0.084
    point.set([radius * cos(angle), radius * sin(angle), 0.12 * cos(angle * 3),
      (set + step * 0.94) / 6], i * 4)
  }
  g.setAttribute('contact', new T.InstancedBufferAttribute(point, 4))
  const material = new T.MeshBasicNodeMaterial({ toneMapped: false })
  const p = N.attribute('contact', 'vec4'), time = N.uniform(0)
  const dt = time.sub(p.w)
  const scale = N.smoothstep(-0.056, 0, dt).mul(N.smoothstep(0.05, 0.17, dt).oneMinus())
  const trail = N.smoothstep(-0.059, 0.014, dt).oneMinus()
  material.positionNode = p.xyz.add(N.vec3(0, 0, trail.negate().mul(1.1)))
    .add(N.positionGeometry.mul(N.vec3(1, 1, trail.mul(1.5).add(0.29))).mul(scale))
  material.colorNode = N.mix(N.color(0x957cff), N.color(0xdcffff),
    N.smoothstep(-0.02, 0.02, dt)).mul(1.55)
  const m = mesh(g, material)
  m.pose = (t) => { time.value = t }
  return m
}

export function needles() {
  const g = new T.InstancedBufferGeometry().copy(
    new T.OctahedronGeometry(1).scale(0.039, 0.052, 0.91))
  g.instanceCount = 117
  const rays = new Float32Array(117 * 4)
  for (let i = 0; i < 117; i++) {
    const a = tau * i / 39 + (i % 3) * 0.42, h = 0.43 * sin(i * 19.2)
    rays.set([sin(a), h, cos(a), 0.8 + 0.2 * sin(i * 6.7)], i * 4)
  }
  g.setAttribute('quill', new T.InstancedBufferAttribute(rays, 4))
  const material = new T.MeshBasicNodeMaterial()
  const q = N.attribute('quill', 'vec4'), time = N.uniform(0)
  const scale = N.smoothstep(0, 0.21, time).mul(N.smoothstep(0.5, 1, time).oneMinus())
  const d = time.mul(3.8).add(0.79).add(N.positionGeometry.z.mul(scale)).mul(q.w)
  material.positionNode = q.xyz.mul(d).add(N.vec3(q.z, 0, q.x.negate()).mul(N.positionGeometry.x.mul(scale)))
    .add(N.vec3(0, N.positionGeometry.y.mul(scale), 0))
  material.colorNode = N.mix(N.color(0x837c9e), N.color(0xfffbdc), N.positionGeometry.z.mul(0.53).add(0.56))
  const m = mesh(g, material)
  m.pose = (t) => { time.value = t }
  return m
}

// Bake the height profile once per cast, from the same floor the traveler
// can stand on. Animate extension with the draw range, including on stairs.
export function shadow() {
  const steps = 72, geometry = new T.PlaneGeometry(1, 1, 2, steps)
  const pos = geometry.attributes.position, color = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) new T.Color(i % 3 === 1 ? 0x100e18 : 0x37284a).toArray(color, i * 3)
  geometry.setAttribute('color', new T.BufferAttribute(color, 3))
  const material = new T.MeshBasicNodeMaterial({
    vertexColors: true, side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  })
  const strip = mesh(geometry, material)
  strip.fit = (path) => {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const width = 0.113 + (sin(u * 15) + 1) * 0.046 + 0.22 * u ** 8
      const bend = sin(u * Math.PI) * (0.66 * sin(9.7 * u) + 0.18 * cos(32.1 * u))
      const point = path.at(u * path.span, bend)
      for (let j = -1; j <= 1; j++) {
        pos.setXYZ(3 * i + 1 + j, bend + width * j, point.y - path.from.y + 0.042, u * path.span)
      }
    }
    pos.needsUpdate = true
  }
  strip.pose = (t, alpha) => {
    geometry.setDrawRange(0, 12 * Math.max(1, Math.round(t * steps)))
    material.opacity = alpha
  }
  return strip
}

// Wind-scoured ochre strata and a granular lit edge are generated in object
// space. No image maps, animation uploads or CPU-side vertex updates.
function sand() {
  const material = new T.MeshBasicNodeMaterial({ side: T.DoubleSide })
  const p = N.positionGeometry
  const grain = N.mx_noise_float(p.mul(95))
  const current = N.mx_noise_float(p.mul(N.vec3(2.13, 5, 3)))
  const strata = N.sin(p.y.mul(47).add(p.x.mul(9)).add(current.mul(5.81)))
  const light = N.dot(N.normalView, N.normalize(N.vec3(-0.24, 0.89, 0.37)))
  const shade = N.smoothstep(-0.51, 0.34, light).mul(0.53).add(current.mul(0.23))
    .add(0.27).add(strata.mul(0.053)).add(grain.mul(0.19)).clamp(0, 1)
  material.colorNode = N.mix(N.color(0x854021), N.color(0xf6cd83), shade)
  return material
}

export function sandStream() {
  const g = new T.CylinderGeometry(1, 1, 1, 15, 92, false).rotateX(Math.PI / 2).translate(0, 0, 0.5)
  const material = sand(), p = N.positionGeometry
  const params = N.uniform(new T.Vector4(0, 0.01, 0, 1))
  const t = p.z, curve = N.sin(t.mul(Math.PI)).max(0)
  const phase = t.mul(24).sub(params.z.mul(34))
  const radius = params.y.mul(curve.mul(0.61).add(t.mul(0.29)).add(0.37)).mul(N.sin(phase).mul(0.09).add(1))
  const angle = t.mul(8.5).sub(params.z.mul(2.4)).add(params.w)
  material.positionNode = N.vec3(
    p.x.mul(radius).add(N.cos(angle).mul(curve).mul(0.71)),
    p.y.mul(radius).add(N.sin(angle).mul(0.61).add(0.67).mul(curve)),
    t.mul(params.x),
  )
  const m = mesh(g, material)
  m.pose = (span, width, time, phase) => params.value.set(span, width, time, phase)
  return m
}

// One closed mesh rolls up and forward in successive ridges. Its low,
// recessed feet sit below the terrain even as the top sweeps past.
export function surge() {
  const g = new T.SphereGeometry(1, 84, 44)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = (p.getY(i) + 1) * 0.5, z = p.getZ(i)
    const w = 1 + sin(15 * x + y * 1.6) * 0.083 + cos(24 * x + z * 7) * 0.037
    const crest = 1.5 * y * y - 0.83 * sin(y * Math.PI)
    p.setXYZ(i, x * (1.28 - 0.79 * y), w * y - 0.19, z * (0.84 - 0.32 * y) + crest)
  }
  g.computeVertexNormals()
  const m = mesh(g, sand())
  m.pose = (radius, time, t) => {
    const height = smoothstep(time, 0, 0.41) * (1 - smoothstep(time, 0.61, 0.94))
    m.scale.set(radius * (0.69 + t * 0.5), Math.max(0.01, radius * 1.03 * height),
      Math.max(0.01, radius * 0.5 * height))
  }
  return m
}

// One surface for the packed sand. On defense the wall wraps the sides
// and leaves the back open for the chase camera. On offense it rolls up
// from the target's feet into a sealed shell. Both share a single draw.
export function packed(guard) {
  const g = guard ? new T.CylinderGeometry(1, 1, 1, 93, 33, true, -1.76, 3.52) :
    new T.SphereGeometry(1, 96, 46)
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    const a = guard ? Math.atan2(x, z) : uv.getX(i) * tau
    const h = guard ? p.getY(i) + 0.5 : p.getY(i) * 0.5 + 0.5
    const ripple = 0.057 * sin(7 * a + 15 * h) + 0.013 * cos(a * 23 - 20 * h)
    const w = guard ? 1.04 + 0.16 * sin(4 * h) + ripple : 1 + ripple * sin(h * Math.PI)
    const y = guard ?
      h * (0.59 + Math.abs(x) * 0.37 + 0.109 * sin(4 * a) + 0.071 * cos(11 * a)) *
      (1 - 0.82 * smoothstep(Math.abs(a), 1.13, 1.75)) :
      h + sin(h * Math.PI) * (0.05 * cos(5 * a) + 0.061 * sin(9 * a - h))
    p.setXYZ(i, x * w, y - 0.084, z * w)
  }
  g.computeVertexNormals()
  const m = mesh(g, sand())
  m.pose = (t, press) => {
    // Keep the bottom planted and shrink vertically under the final blow.
    m.rotation.y = guard ? 0 : t * 1.46
    m.scale.set(1 + 0.18 * press, Math.max(0.001, t * (1 - 0.88 * press)), 1 + 0.18 * press)
  }
  return m
}
