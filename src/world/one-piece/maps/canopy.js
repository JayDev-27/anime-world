import * as T from 'three'
import { random } from '../../../shared/math.js'

// A shell of overlapping leaf sprays follows each individual lobe, including
// its underside. Distant trees retain the lobes and the same silhouette.
export function canopy(detail) {
  const pos = [],
    col = [],
    norm = [],
    blade = [],
    indices = []
  const vertex = (p, n, value, u = 0, v = 0, mode = -1) => {
    pos.push(p.x, p.y, p.z)
    norm.push(n.x, n.y, n.z)
    // Cool the shaded underside and warm the sun-facing leaf edges. The
    // same local sample colours the distance shell and the close sprays.
    const exposure = T.MathUtils.smoothstep(p.y + n.y * 0.23, 0.04, 1.12)
    const occlusion = 0.78 + 0.22 * exposure
    col.push(
      value * (0.68 + 0.43 * exposure) * occlusion,
      value * occlusion,
      value * (1.16 - 0.49 * exposure),
    )
    blade.push(u, v, mode)
  }
  const base = new T.IcosahedronGeometry(1, detail === 2 ? 1 : 0)
  const attr = base.attributes.position
  const up = new T.Vector3(0, 1, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      h = i < 7 ? 0.32 + 0.134 * Math.cos(a * 3) : 0.8
    const offset = i < 7 ? 0.54 : 0.225
    const center = new T.Vector3(Math.sin(a) * offset, h, Math.cos(a) * offset)
    const span = 0.36 + 0.057 * Math.sin(a * 5)
    const normal = new T.Vector3()
    const point = (d, r) => center.clone().addScaledVector(d, r * span)
    // IcosahedronGeometry is triangle soup. A shell has just twelve
    // distinct directions (42 nearby), each with a single smooth normal.
    const shared = new Map()
    for (let j = 0; j < attr.count; j++) {
      normal.fromBufferAttribute(attr, j)
      const key = normal.x + ',' + normal.y + ',' + normal.z
      if (shared.has(key)) {
        indices.push(shared.get(key))
        continue
      }
      shared.set(key, pos.length / 3)
      const p = point(normal, 0.91 + 0.093 * Math.sin(normal.x * 32 + normal.y * 5 + normal.z * 13))
      const shade = 0.41 + 0.31 * p.y + 0.11 * Math.sin(p.x * 18 + p.z * 7)
      indices.push(pos.length / 3)
      vertex(p, normal.addScaledVector(up, 0.53).normalize(), shade)
    }
    const rng = random(816 + i * 31)
    const count = detail === 2 ? 39 : detail === 1 ? 8 : 0
    for (let j = 0; j < count; j++) {
      const phi = 2.4 * j + a
      const dy = 2 * rng() - 1
      const r = Math.sqrt(1 - dy * dy)
      const radial = new T.Vector3(Math.sin(phi) * r, dy, Math.cos(phi) * r)
      const facing = center.clone().addScaledVector(up, -0.56).normalize()
      if (radial.dot(facing) < 0) radial.negate()
      const root = point(radial, 0.875 + rng() * 0.24)
      const tangent = new T.Vector3().crossVectors(radial, up).normalize()
      const lift = new T.Vector3().crossVectors(tangent, radial)
      const turn = rng() * Math.PI * 2
      const axis = tangent
        .clone()
        .multiplyScalar(Math.cos(turn))
        .addScaledVector(lift, Math.sin(turn))
        .addScaledVector(radial, 0.37)
        .addScaledVector(up, -0.17)
        .normalize()
      const across = new T.Vector3().crossVectors(radial, axis).normalize()
      const length = (0.13 + 0.144 * rng()) * (detail === 2 ? 1 : 1.17)
      const ink = (0.66 + rng() * 0.46) * (0.59 + 0.65 * Math.max(0, root.y))
      const n = radial.clone().addScaledVector(up, 0.91).normalize()
      const start = pos.length / 3
      for (const v of [0, 1]) {
        for (const u of [-1, 0, 1]) {
          const p = root
            .clone()
            .addScaledVector(axis, (v - 0.31) * length)
            .addScaledVector(across, u * length * 0.379)
            .addScaledVector(radial, (1 - Math.abs(u)) * 0.095 * length)
          // Opposing corners bend by different amounts along the midrib.
          p.addScaledVector(radial, length * v * (0.091 * u * Math.sin(phi) - 0.064))
          vertex(
            p,
            n
              .clone()
              .addScaledVector(across, 0.17 * u)
              .normalize(),
            ink * (0.81 + 0.34 * v - 0.068 * u),
            u,
            v,
            1,
          )
        }
      }
      for (const e of [start, start + 1]) indices.push(e, e + 1, e + 4, e, e + 4, e + 3)
    }
  }
  base.dispose()
  const geometry = new T.BufferGeometry()
  for (const [key, data] of Object.entries({ position: pos, normal: norm, color: col, blade }))
    geometry.setAttribute(key, new T.Float32BufferAttribute(data, 3))
  geometry.setIndex(indices)
  return geometry
}
