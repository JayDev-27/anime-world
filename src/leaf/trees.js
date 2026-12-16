import * as T from 'three'
import { color, geometry, tau } from './build.js'

function crown(rng, clusters, leaves) {
  const p = [],
    c = [],
    n = []
  for (let k = 0; k < clusters; k++) {
    const az = k * 2.4,
      r = Math.sqrt(rng()) * 0.84
    const x = Math.cos(az) * r,
      z = Math.sin(az) * r
    const y = (1 - r) * 0.68 + rng() * 0.47
    const scale = 0.24 + rng() * 0.14
    for (let j = 0; j < leaves; j++) {
      const a = rng() * tau,
        h = rng() * 2 - 1,
        s = Math.sqrt(1 - h * h)
      const dx = s * Math.cos(a),
        dz = s * Math.sin(a)
      const xx = x + dx * scale,
        yy = y + h * scale * 0.78,
        zz = z + dz * scale
      const w = (0.042 + rng() * 0.062) * (leaves < 30 ? 1.97 : 0.88)
      const tint = color(0xffffff, (0.38 + 0.64 * rng()) * (0.38 + 0.8 * yy) * (0.76 + h * 0.41))
      const normal = new T.Vector3(dx + x * 0.42, h + 0.76, dz + z * 0.42).normalize()
      p.push(
        xx - dz * w,
        yy - w * 0.32,
        zz + dx * w,
        xx + dx * w * 1.6,
        yy + h * w,
        zz + dz * w * 1.6,
        xx + dz * w,
        yy + w * 0.62,
        zz - dx * w,
      )
      for (let i = 0; i < 3; i++) {
        c.push(tint.r, tint.g, tint.b)
        n.push(normal.x, normal.y, normal.z)
      }
    }
  }
  const g = geometry(p, null, null, c)
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  return g
}
export function grove(b) {
  const { rng, shapes, part, pick, beam } = b
  shapes.far = crown(rng, 15, 15)
  shapes.near = crown(rng, 36, 85)
  shapes.bush = crown(rng, 12, 32)
  const green = [0x98b842, 0x789732, 0x51843a, 0x416e36, 0x5b903c, 0x91a834, 0x3d7336]
  function tree(x, z, h, near = false, y = 0) {
    const r = h * (0.23 + 0.14 * rng())
    const wood = pick([0x544236, 0x624434, 0x554136])
    beam(wood, [x, y, z], [x + 0.09 * h, y + h * 0.82, z], h * 0.068, 'wood')
    const tint = pick(green)
    for (let k = 0; k < (near ? 6 : 2); k++) {
      const a = k * 2.4 + x,
        d = k === 0 ? 0 : r * 0.67
      const X = x + d * Math.cos(a),
        Z = z + d * Math.sin(a),
        Y = y + h * (k === 0 ? 0.76 : 0.48 + 0.2 * rng())
      const size = r * (k === 0 ? 1 : 0.59 + 0.22 * rng())
      if (near) beam(wood, [x + h * 0.04, y + h * 0.32, z], [X, Y + 0.15, Z], h * 0.031, 'wood')
      part(near ? 'near' : 'far', 'leaf', tint, X, Y, Z, size, size * 0.88, size, a)
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 38; i++) tree(side * (6 + rng() * 58), -96 + rng() * 16, 15 + rng() * 15)
    for (const z of [-28, -5, 26, 47]) tree(side * (18 + rng() * 5), z, 14 + rng() * 6, true)
  }
  for (let i = 0; i < 155; i++) {
    const x = rng() * 342 - 171,
      z = -116 + 0.29 * Math.abs(x) + rng() * 18
    tree(x, z, rng() * 10 + 8)
  }
  for (let i = 0; i < 110; i++) {
    const x = (8 + rng() * 152) * (rng() > 0.5 ? 1 : -1),
      z = 60 + rng() * 69
    tree(x, z, rng() * 12 + 8, Math.abs(x) < 22 && z < 90)
  }
  for (let i = 0; i < 180; i++) {
    const x = (19 + 128 * rng()) * (rng() > 0.5 ? 1 : -1)
    tree(x, rng() * 143 - 94, 8 + rng() * 8)
  }
  for (const side of [-1, 1]) {
    for (const z of [-44, -18, 9, 44]) tree(side * (8.7 + rng() * 2), z, 9 + rng() * 6, true)
    for (let i = 0; i < 54; i++) {
      const z = rng() * 123 - 46,
        s = 0.1 + rng() ** 3 * 0.63
      part(
        'bush',
        'leaf',
        pick(green),
        side * (z < 45 ? 4.94 : 5.7 + rng() * 2),
        0.09,
        z,
        s,
        s * 1.13,
        s,
        rng() * 6,
      )
    }
    for (let i = 0; i < 75; i++) {
      const x = side * (8 + rng() * 130)
      part('far', 'leaf', pick(green), x, 75 + rng() * 3, -161 + Math.max(0,Math.abs(x)-85)*.19, 6, 6, 6, rng() * 6)
    }
  }
}
