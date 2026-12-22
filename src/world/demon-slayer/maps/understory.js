import * as T from 'three/webgpu'
import { buildings, ground, lamps, trail } from './route.js'

// Small spatial batches keep the hollow out of the street draw list. Positions
// are world space so the existing verge wind passes through every patch together.
export function understory(scene, material) {
  let seed = 59361
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const tint = new T.Color()
  const patches = []
  function patch(name, plant) {
    const positions = [],
      colors = [],
      bends = [],
      indices = []
    const offset = (p, a, r, h) => [p[0] + Math.cos(a) * r, p[1] + h, p[2] + Math.sin(a) * r]
    function point(p, c, g, b) {
      positions.push(...p)
      tint.set(c)
      colors.push(tint.r * g, tint.g * g, tint.b * g)
      bends.push(b)
    }
    // A cupped blade with a lit midrib and a darker, rolled edge.
    function leaf(p, a, r, h, w, c, light, b, end) {
      const i = bends.length
      const mid = offset(p, a, r * 0.54, h * 0.55)
      point(p, c, 0.48 * light, b)
      point(offset(mid, a - Math.PI / 2, w, 0), c, 0.84 * light, (b + end) * 0.5)
      point(offset(mid, a, 0.005, w * 0.48), c, 1.21 * light, (b + end) * 0.5)
      point(offset(mid, a + Math.PI / 2, w, 0), c, 0.7 * light, (b + end) * 0.5)
      point(offset(p, a, r, h), c, 1.31 * light, end)
      indices.push(i, i + 2, i + 1, i, i + 3, i + 2, i + 1, i + 2, i + 4, i + 2, i + 3, i + 4)
    }
    function stalk(p, q, a, w, b, end) {
      const i = bends.length
      for (const sign of [-1, 1]) point(offset(p, a + Math.PI * 0.5, w * sign, 0), 0x426533, 0.7, b)
      for (const sign of [-1, 1])
        point(offset(q, a + Math.PI * 0.5, w * sign * 0.63, 0), 0x99b44c, 1.1, end)
      indices.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
    }
    function fan(x, z, size, petals) {
      const root = [x, ground(x, z) - 0.025, z]
      for (let f = 0; f < 5; f++) {
        const a = f * 2.4 + random() * 0.55,
          length = size * (0.65 + random() * 0.48)
        const lift = 0.28 + random() * 0.45
        const c = f % 2 ? 0x599437 : 0x318051
        let p = root,
          b = 0
        for (let k = 1; k <= 6; k++) {
          const t = k / 6
          const q = offset(root, a, length * t, length * (lift * t + 0.36 * Math.sin(t * Math.PI)))
          const end = length * t * t * 0.68
          stalk(p, q, a, 0.011 * length, b, end)
          for (const s of [-1, 1]) {
            const w = length * (0.24 - 0.12 * t)
            leaf(
              q,
              a + s * (1.16 - 0.54 * t),
              w,
              0.052 * length,
              w * 0.26,
              c,
              0.56 + 0.57 * t,
              end,
              end + 0.014,
            )
          }
          p = q
          b = end
        }
        leaf(p, a, 0.16 * length, -0.038 * length, length * 0.046, 0x99bb47, 1, b, b + 0.02)
      }
      if (!petals) return
      for (let j = 0; j < 6; j++) {
        const a = 2.4 * j
        const base = offset(root, a, 0.05 + random() * 0.21, 0)
        base[1] = ground(base[0], base[2]) - 0.025
        const h = size * (0.76 + random() * 0.52),
          b = h * 0.72
        const top = offset(base, a, 0.095, h)
        stalk(base, top, a, 0.006, 0, b)
        for (let k = 0; k < 5; k++)
          leaf(top, a + (k * 2 * Math.PI) / 5, 0.058, 0.027, 0.027, petals, 1.38, b, b)
        for (let k = 0; k < 3; k++)
          leaf(top, a + k * 2.094, 0.019, 0.03, 0.013, 0xffb42c, 1.32, b, b)
      }
    }
    plant(fan)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('bend', new T.Float32BufferAttribute(bends, 1))
    g.setIndex(indices)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.boundingSphere.radius += 0.25
    const mesh = new T.Mesh(g, material)
    mesh.name = 'Woodland • ' + name
    mesh.receiveShadow = true
    scene.add(mesh)
    patches.push(mesh)
  }
  const colors = [0xff9279, 0xffefc7, 0xb0b4ff]
  for (const side of [-1, 1]) {
    patch('lantern garden ' + side, (fan) => {
      for (const [x, z] of lamps) {
        if (x !== 3.88 * side) continue
        for (const dz of [-0.72, 0.68, 1.24]) {
          const u = x + side * (0.18 + 0.42 * random()),
            v = z + dz
          if (
            Math.abs(v) < 2.8 ||
            Math.abs(v + 28) < 2.9 ||
            buildings.some((b) => Math.abs(b.z - v) < 1.55 && b.x * side > 0 && Math.abs(b.x) < 14)
          )
            continue
          fan(u, v, 0.29 + random() * 0.16, dz > 1 ? null : colors[Math.abs(z) % 3])
        }
      }
    })
    patch('pass ' + side, (fan) => {
      for (let i = 0; i < 28; i++) {
        const z = 55 + random() * 53
        fan(
          trail(z) + side * (1.95 + random() * 1.14),
          z,
          0.35 + random() * 0.23,
          i % 3 ? null : 0xffe4a3,
        )
      }
    })
  }
  patch('hollow', (fan) => {
    for (let i = 0; i < 39; i++) {
      const a = i * 2.4,
        r = 2.8 + random() * 10
      const x = -49 + r * Math.cos(a),
        z = 7 + r * Math.sin(a)
      if (Math.abs(z) < 2.8 || Math.abs(x + 49) < 1.65 || z < -0.8) continue
      fan(x, z, 0.38 + random() * 0.19, i % 2 ? 0xcca2ff : 0xfff7f0)
    }
  })
  return ({ x, z }) => {
    for (const mesh of patches) {
      const { center, radius } = mesh.geometry.boundingSphere
      mesh.visible = (center.x - x) ** 2 + (center.z - z) ** 2 < (radius + 40) ** 2
    }
  }
}
