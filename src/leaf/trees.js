import { radius } from './exam-ground.js'
import { random } from './route.js'
import { gardenLots } from './city.js'
import * as T from 'three'
import { color, geometry, tau } from './build.js'

function crown(rng, clusters, leaves, paired = false) {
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
      if (paired) {
        // Near the lookout the leaf has two bent halves and a shaded base.
        const base = [xx - dx * w * 0.91, yy - w * 0.11, zz - dz * w * 0.91]
        const tip = [xx + dx * w * 1.26, yy + h * w * 0.85, zz + dz * w * 1.26]
        for (const s of [-1, 1]) {
          p.push(
            ...base,
            xx + s * dz * w * 0.62,
            yy + w * (0.23 + s * 0.18),
            zz - s * dx * w * 0.62,
            ...tip,
          )
          for (const v of [0.44, 0.81 + s * 0.11, 1.04]) {
            c.push(tint.r * v, tint.g * v, tint.b * v)
            n.push(normal.x, normal.y, normal.z)
          }
        }
        continue
      }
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
  const detail = random(179)
  shapes.twig = crown(detail, 8, 8)
  shapes.middle = crown(detail, 25, 27)
  shapes.sparse = crown(detail, 10, 10)
  shapes.canopy = shapes.far
  shapes.lookout = crown(detail, 21, 63, true)
  const green = [0x98b842, 0x789732, 0x51843a, 0x416e36, 0x5b903c, 0x91a834, 0x3d7336]
  function tree(x, z, h, near = false, y = 0) {
    if (z >= 81 && radius(x, z) < 106) return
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
  for (const { x, z } of gardenLots) tree(x, z, 13 + rng() * 7, true)
  for (const side of [-1, 1]) {
    for (const z of [-32, -6, 25, 46]) tree(side * 18, z, 14 + rng() * 4, true)
    for (let i = 0; i < 100; i++) {
      tree(side * (16 + rng() * 170), -119 + rng() * 15, 9 + rng() * 14)
      tree(side * (6 + rng() * 186), 81 + rng() * 37, 11 + rng() * 14)
      tree(side * (189 + rng() * 16), -103 + rng() * 186, 12 + rng() * 18)
    }
    for (let i = 0; i < 75; i++) {
      const x = side * (rng() * 182)
      part(
        'far',
        'leaf',
        pick(green),
        x,
        78 + rng() * 4,
        -161 + Math.max(0, Math.abs(x) - 85) * 0.19,
        7,
        7,
        7,
        rng() * 6,
      )
    }
  }
  const canopy = random(310)
  for (let i = 0; i < 235; i++) {
    const x = 380 * canopy() - 190,
      z = 110 + canopy() * 67
    if (radius(x, z) > 106)
      part('far', 'leaf', green[i % green.length], x, 8 + canopy() * 6, z, 8, 8, 8, canopy() * 6)
  }
  return tree
}
