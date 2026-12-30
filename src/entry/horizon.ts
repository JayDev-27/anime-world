import * as T from 'three/webgpu'
import { fbm, noise } from '../shared/surface.js'

const { smoothstep } = T.MathUtils

// Atmospheric perspective is painted into the three distant silhouettes.
// The near islands still use depth fog. A second fog pass here would wash
// the snow and all of the low ridges into a single flat colour.
export function horizon() {
  const group = new T.Group()
  const tint = new T.Color()
  const blue = new T.Color(0x545478)
  const violet = new T.Color(0x8e697d)
  const snow = new T.Color(0xffdfbf)
  const ice = new T.Color(0xb0a5c0)
  const dusk = new T.Color(0xe09a81)

  const g = new T.PlaneGeometry(116, 71, 366, 103).rotateX(-Math.PI / 2)
  const p = g.getAttribute('position')
  const colours = new Float32Array(p.count * 3)
  const channels = new Float32Array(p.count)
  for (let i = 0; i < p.count; ++i) {
    const x = p.getX(i),
      z = p.getZ(i)
    const radius = Math.hypot(x, z * 1.11)
    const a = Math.atan2(x, z)
    const rills = fbm(a * 17 + 13 + radius * 0.13, radius * 0.18)
    const rock = fbm(x * 1.56, z * 1.04)
    const ridge = rills * 1.86 + 0.64 * rock
    const cone = 16.4 - Math.max(0, radius - 0.94) ** 0.92 * 0.99
    const height = cone + ridge * (0.27 + 0.89 * smoothstep(radius, 0.5, 10))
    channels[i] = rills + 0.62 * rock
    p.setY(i, Math.max(-8, height))
  }
  g.computeVertexNormals()
  const normal = g.getAttribute('normal')
  const source = new T.Vector3(-0.93, 0.28, 0.08).normalize()
  const n = new T.Vector3()
  for (let i = 0; i < p.count; ++i) {
    const x = p.getX(i),
      y = p.getY(i)
    const facing = n.fromBufferAttribute(normal, i).dot(source)
    const light = smoothstep(facing - x * 0.016, 0.016, 0.78)
    const cap = smoothstep(y - 8.5 * channels[i] + 3.8 * n.y, 7.4, 8.95)
    tint.copy(blue).lerp(violet, light)
    tint.lerp(ice, cap).lerp(snow, cap * light)
    tint.lerp(dusk, (1 - smoothstep(y, 0, 11.8)) * 0.74)
    tint.multiplyScalar(0.88 + channels[i] * 0.14).toArray(colours, 3 * i)
  }
  g.setAttribute('color', new T.BufferAttribute(colours, 3))
  const mountain = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false }))
  mountain.position.set(35, 0, -103)
  group.add(mountain)

  // Use densely sampled outlines for the smaller intervening hills rather
  // than covering their invisible backs with a high-resolution height field.
  for (let layer = 0; layer < 3; layer++) {
    const shape = new T.PlaneGeometry(184, 20, 710, 8)
    const pos = shape.getAttribute('position')
    const rgb = new Float32Array(pos.count * 3)
    const shade = new T.Color([0xc18280, 0x8c6b7e, 0x494d69][layer])
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const t = pos.getY(i) / 20 + 0.5
      const detail = fbm(21 + x * 0.092, 128.13 * layer + t * 0.48)
      const ridge = fbm(0.026 * x + layer * 1.21, 3.47 * layer)
      const y = 2.2 - layer * 2.62 + ridge * 8.53 + detail * 2.46 + noise(x, layer) * 0.36
      pos.setY(i, t * (y + 6) - 6)
      tint
        .copy(shade)
        .lerp(dusk, 0.48 * (1 - t))
        .multiplyScalar(0.82 + detail * 0.27)
        .toArray(rgb, 3 * i)
    }
    shape.setAttribute('color', new T.BufferAttribute(rgb, 3))
    const foothill = new T.Mesh(shape, new T.MeshBasicMaterial({ vertexColors: true, fog: false }))
    foothill.position.z = -98 + 16 * layer
    group.add(foothill)
  }
  return group
}
