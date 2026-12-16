import { treeHabit } from './species.js'
import { radius } from './exam-ground.js'
import { random } from './route.js'
import { gardenLots } from './city.js'
import * as T from 'three'
import { color, geometry, tau } from './build.js'

export function crown(rng, clusters, leaves, paired = false) {
  const p = [],
    c = [],
    n = []
  // Closed irregular lobes stay in every LOD. The old sparse mesh consisted
  // exclusively of disconnected leaf tips, exposing the branches through it.
  const core = new T.IcosahedronGeometry(1, 0)
  const pos = core.getAttribute('position')
  for (let ring = 0; ring < 5; ring++) {
    const a = ring * 2.4,
      r = ring ? 0.39 : 0
    for (let j = 0; j < pos.count; j++) {
      const X = pos.getX(j),
        Y = pos.getY(j),
        Z = pos.getZ(j)
      const v = 0.53 + 0.056 * Math.sin(X * 8 + Z * 3 + ring)
      const y = Y * v * 0.79 + (ring ? 0.39 + 0.09 * Math.sin(a) : 0.655)
      p.push(r * Math.cos(a) + X * v, y, r * Math.sin(a) + Z * v)
      const shade = 0.16 + 0.39 * y + 0.058 * Math.sin(a + Y * 2 + X * 4)
      c.push(shade * 0.92, shade, shade * 0.83)
      n.push(X * 0.72, Y + 0.51, Z * 0.72)
    }
  }
  core.dispose()
  const centers = random(8073)
  for (let k = 0; k < clusters; k++) {
    const az = k * 2.4,
      r = Math.sqrt(centers()) * 0.81
    const x = Math.cos(az) * r,
      z = Math.sin(az) * r
    const y = (1 - r) * 0.68 + centers() * 0.47
    const scale = 0.24 + centers() * (paired ? 0.22 : 0.14)
    for (let j = 0; j < leaves; j++) {
      const a = rng() * tau,
        h = rng() * 2 - 1,
        s = Math.sqrt(1 - h * h)
      const dx = s * Math.cos(a),
        dz = s * Math.sin(a)
      const xx = x + dx * scale,
        yy = y + h * scale * 0.78,
        zz = z + dz * scale
      const w = (0.042 + rng() * 0.062) * (leaves < 30 ? 1.35 : 0.81)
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
  const { shapes, part, beam } = b
  const rng = random(624)
  const pick = (xs) => xs[Math.floor(rng() * xs.length)]
  shapes.far = crown(rng, 15, 15)
  shapes.near = crown(rng, 29, 48, true)
  shapes.bush = crown(rng, 12, 32)
  const detail = random(179)
  shapes.twig = crown(detail, 8, 8)
  shapes.middle = crown(detail, 25, 27)
  shapes.sparse = crown(detail, 9, 7)
  shapes.canopy = shapes.far
  shapes.lookout = crown(detail, 21, 63, true)
  const branchRng = random(625)
  const green = [0x98b842, 0x789732, 0x51843a, 0x416e36, 0x5b903c, 0x91a834, 0x3d7336]
  function tree(x, z, h, near = false, y = 0, flowering = false) {
    if (z >= 81 && radius(x, z) < 106) return
    const habit = treeHabit(x, z, flowering)
    const r = h * (0.22 + 0.08 * rng()) * habit.breadth
    const dx = Math.cos(habit.angle) * habit.lean * h,
      dz = Math.sin(habit.angle) * habit.lean * h
    const fork = [x + dx * 0.34, y + h * habit.base, z + dz * 0.34]
    const top = [x + dx, y + h * habit.tip, z + dz]
    const wood = pick([0x544236, 0x624434, 0x554136])
    beam(wood, [x, y - 0.08, z], fork, h * (0.048 + 0.019 * rng()), 'wood')
    beam(wood, fork, top, h * 0.037, 'wood')
    if (near) {
      // Battered root flares and the first secondary forks. A separate
      // random stream keeps every distant silhouette in its original cell.
      for (let j = 0; j < 8; j++) {
        const a = j * 2.4 + x,
          dx = Math.cos(a),
          dz = Math.sin(a),
          r = h * (0.053 + branchRng() * 0.047)
        beam(
          wood,
          [x + dx * h * 0.016, y + h * 0.089, z + dz * h * 0.016],
          [x + r * dx, y - 0.068, z + r * dz],
          h * (0.014 + 0.012 * branchRng()),
          'wood',
        )
        for (let k = 0; k < 3; k++) {
          const t = k * 0.42 + 0.12
          part(
            'rock',
            'rock',
            k % 2 ? 0x5a6736 : 0x454f31,
            x + r * dx * t,
            y + 0.015,
            z + r * dz * t,
            h * 0.027,
            h * 0.016,
            h * 0.023,
            a,
          )
        }
      }
    }
    const count = near ? habit.forks : habit.name === 'cedar' ? 4 : 3
    for (let k = 0; k < count; k++) {
      const a = k * 2.4 + habit.angle + (rng() - 0.5) * 0.62
      const t = k / count
      const conifer = habit.name === 'cedar'
      const d = k ? r * (0.42 + rng() * 0.57) * (conifer ? 0.32 + 0.65 * t : 1) : 0
      const X = top[0] + Math.cos(a) * d,
        Z = top[2] + Math.sin(a) * d
      const Y = top[1] - (k ? h * (0.07 + t * (conifer ? 0.49 : 0.27) + rng() * 0.054) : 0)
      const size = r * (k ? 0.53 + rng() * 0.37 : conifer ? 0.81 : 1)
      const height = size * habit.lift * (0.86 + rng() * 0.3)
      const tint = habit.leaves[Math.floor(rng() * habit.leaves.length)]
      if (k) {
        const start = conifer ? [fork[0], Y - h * 0.085, fork[2]] : fork
        const elbow = [start[0] * 0.39 + X * 0.61, Y - h * 0.096, start[2] * 0.39 + Z * 0.61]
        beam(wood, start, elbow, h * 0.025, 'wood')
        beam(wood, elbow, [X, Y + 0.1, Z], h * 0.015, 'wood')
        if (near)
          for (const dir of [-1, 1]) {
            const angle = a + dir * 0.85
            const tip = [
              X + size * 0.65 * Math.cos(angle),
              Y + height * (branchRng() - 0.24) * 0.52,
              Z + size * 0.65 * Math.sin(angle),
            ]
            beam(wood, elbow, tip, h * 0.009, 'wood')
            part('bush', 'leaf', tint, ...tip, size * 0.51, height * 0.57, size * 0.48, angle)
          }
      }
      part(
        near ? 'near' : 'far',
        'leaf',
        tint,
        X,
        Y,
        Z,
        size,
        height,
        size * (0.68 + 0.47 * rng()),
        a,
        0.17 * Math.sin(a * 2.1),
        0.14 * Math.cos(a * 3),
      )
    }
  }
  for (const { x, z } of gardenLots)
    tree(x, z, 10 + rng() * 9, true, 0, (Math.abs(x) < 94 && z > -50) || (x < -189 && z > 0))
  for (const side of [-1, 1]) {
    for (const z of [-32, -6, 25, 46]) tree(side * 18, z, 14 + rng() * 4, true)
    for (let i = 0; i < 100; i++) {
      tree(side * (16 + rng() * 270), -119 + rng() * 15, 9 + rng() * 14)
      tree(side * (290 + rng() * 19), -103 + rng() * 162, 12 + rng() * 18)
    }
    for (let i = 0; i < 114; i++) {
      const x = side * (rng() * 282)
      part(
        'far',
        'leaf',
        pick(green),
        x,
        78 + rng() * 4,
        -161 + Math.min(146, Math.max(0, Math.abs(x) - 85)) * 0.19,
        7,
        7,
        7,
        rng() * 6,
      )
    }
  }
  return tree
}
