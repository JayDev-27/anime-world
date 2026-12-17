import { treeHabit } from './species.js'
import { radius } from './exam-ground.js'
import { random } from './route.js'
import { gardenLots } from './city.js'
import * as T from 'three'
import { color, geometry, tau } from './build.js'

// Leaves are folded cards. The leaf shader cuts each card to an ovate,
// toothed blade and paints its midrib and side veins from the blade
// coordinates (across -1..1, along 0..1, 1 for a leaf card, -1 for the
// closed inner lobes, 0 for twigs).
export function crown(rng, clusters, leaves, paired = false, more = null) {
  const p = [],
    c = [],
    n = [],
    q = []
  // Closed irregular lobes stay in every LOD. The old sparse mesh consisted
  // exclusively of disconnected leaf tips, exposing the branches through it.
  const core = new T.IcosahedronGeometry(1, 0)
  const pos = core.getAttribute('position')
  // Seven lobes: a core, a ring of five and a raised crown lobe give a full,
  // rounded silhouette at every distance.
  for (let ring = 0; ring < 7; ring++) {
    const a = ring * 2.4,
      r = ring === 6 ? 0.16 : ring ? 0.37 + 0.05 * (ring % 2) : 0
    for (let j = 0; j < pos.count; j++) {
      const X = pos.getX(j),
        Y = pos.getY(j),
        Z = pos.getZ(j)
      const v = 0.53 + 0.056 * Math.sin(X * 8 + Z * 3 + ring)
      const y = Y * v * 0.79 + (ring === 6 ? 0.86 : ring ? 0.39 + 0.09 * Math.sin(a) : 0.655)
      p.push(r * Math.cos(a) + X * v, y, r * Math.sin(a) + Z * v)
      // The closed core reads as shaded foliage deep inside the crown.
      const shade = (0.16 + 0.39 * y + 0.058 * Math.sin(a + Y * 2 + X * 4)) * (more ? 0.62 : 1)
      c.push(shade * 0.9, shade, shade * 0.8)
      n.push(X * 0.72, Y + 0.51, Z * 0.72)
      q.push(0, 0, -1)
    }
  }
  core.dispose()
  // Keep the original triangle order. Share corners only within one face,
  // since the two sides of a blade have distinct normals at the midrib.
  const index = paired ? Array.from({ length: pos.count * 7 }, (_, i) => i) : null
  const centers = random(8073)
  const up = new T.Vector3(0, 1, 0),
    side = new T.Vector3(),
    lift = new T.Vector3(),
    along = new T.Vector3(),
    across = new T.Vector3(),
    out = new T.Vector3(),
    normal = new T.Vector3(),
    bent = new T.Vector3()
  const size = (leaves < 45 ? 1.22 : 0.81) * (paired ? 0.86 : 1)
  function vertex(point, shade, tint, nx, blade) {
    p.push(...point)
    c.push(tint.r * shade, tint.g * shade, tint.b * shade)
    n.push(nx.x, nx.y, nx.z)
    q.push(...blade)
  }
  function leaf(rand, x, y, z, scale, j, k) {
    const a = rand() * tau,
      h = rand() * 2 - 1,
      s = Math.sqrt(1 - h * h)
    const dx = s * Math.cos(a),
      dz = s * Math.sin(a)
    const xx = x + dx * scale,
      yy = y + h * scale * 0.78,
      zz = z + dz * scale
    const w = (0.042 + rand() * 0.062) * size
    const tint = color(0xffffff, (0.38 + 0.64 * rand()) * (0.38 + 0.8 * yy) * (0.76 + h * 0.41))
    normal.set(dx + x * 0.42, h + 0.76, dz + z * 0.42).normalize()
    // Blades lie across the crown surface and face outward, so from any
    // side they show their face instead of an edge-on spike. The angle in
    // the surface comes from values already drawn, keeping the sequence.
    out.set(dx, h, dz)
    side.crossVectors(out, up)
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
    side.normalize()
    lift.crossVectors(side, out).normalize()
    const turn = a * 7.31 + h * 4.7 + j * 2.39 + k
    along
      .copy(side)
      .multiplyScalar(Math.cos(turn))
      .addScaledVector(lift, Math.sin(turn))
      .addScaledVector(out, 0.32)
      .addScaledVector(up, -0.18)
      .normalize()
    across.crossVectors(out, along).normalize()
    const at = (u, v, o) => [
      xx + along.x * u * w + across.x * v * w + out.x * o * w,
      yy + along.y * u * w + across.y * v * w + out.y * o * w,
      zz + along.z * u * w + across.z * v * w + out.z * o * w,
    ]
    // Close crowns fold the blade along its midrib and light the halves
    // apart; distant ones keep one flat card.
    if (!paired) {
      // Middle and far crowns: one uncut triangle per leaf. From 34 m out a
      // leaf covers a few pixels, so a cut outline would not show.
      const tri = [
        [at(-0.7, -0.62, -0.05), 0.72],
        [at(1.35, 0, 0.1), 1.04],
        [at(-0.7, 0.62, -0.05), 0.86],
      ]
      for (const [point, shade] of tri) vertex(point, shade, tint, normal, [0, 0, 0])
      return
    }
    const fold = 1
    for (const e of [-1, 1]) {
      bent
        .copy(normal)
        .addScaledVector(across, e * 0.14)
        .normalize()
      const base = at(-0.95, 0, 0.05 * fold),
        tip = at(1.3, 0, 0.12 * fold),
        back = at(-0.95, e * 0.78, -0.07 * fold),
        front = at(1.3, e * 0.78, -0.07 * fold)
      // Both halves wind the same way round the outward face, so neither
      // is lit as a back face.
      const half = [
        [base, 0.6, [0, 0, 1]],
        [back, 0.62, [e, 0, 1]],
        [front, 1.02, [e, 1, 1]],
        [tip, 1.04, [0, 1, 1]],
      ]
      const start = p.length / 3
      for (const [point, shade, blade] of half) vertex(point, shade, tint, bent, blade)
      if (e < 0) index.push(start, start + 1, start + 2, start, start + 2, start + 3)
      else index.push(start, start + 2, start + 1, start, start + 3, start + 2)
    }
  }
  // A twig from the crown centre to each cluster, as a thin prism.
  function twig(from, to, width) {
    const d = new T.Vector3(...to).sub(new T.Vector3(...from))
    const u = new T.Vector3().crossVectors(d, up)
    if (u.lengthSq() < 1e-6) u.set(1, 0, 0)
    u.normalize()
    const v = new T.Vector3().crossVectors(d, u).normalize()
    const ring = [0, 1, 2].map((i) =>
      u
        .clone()
        .multiplyScalar(Math.cos((i * tau) / 3))
        .addScaledVector(v, Math.sin((i * tau) / 3)),
    )
    const bark = new T.Color(0.3, 0.21, 0.14)
    for (let i = 0; i < 3; i++) {
      const r0 = ring[i],
        r1 = ring[(i + 1) % 3]
      const A = [from[0] + r0.x * width, from[1] + r0.y * width, from[2] + r0.z * width],
        B = [from[0] + r1.x * width, from[1] + r1.y * width, from[2] + r1.z * width],
        C = [to[0] + r1.x * width * 0.35, to[1] + r1.y * width * 0.35, to[2] + r1.z * width * 0.35],
        D = [to[0] + r0.x * width * 0.35, to[1] + r0.y * width * 0.35, to[2] + r0.z * width * 0.35]
      const nx = r0.clone().add(r1).normalize()
      const start = p.length / 3
      if (index) index.push(start, start + 1, start + 2, start, start + 2, start + 3)
      for (const point of index ? [A, B, C, D] : [A, B, C, A, C, D])
        vertex(point, 1, bark, nx, [0, 0, 0])
    }
  }
  for (let k = 0; k < clusters; k++) {
    const az = k * 2.4,
      r = Math.sqrt(centers()) * 0.81
    const x = Math.cos(az) * r,
      z = Math.sin(az) * r
    const y = (1 - r) * 0.68 + centers() * 0.47
    const scale = 0.24 + centers() * (paired ? 0.22 : 0.14)
    for (let j = 0; j < leaves; j++) leaf(rng, x, y, z, scale, j, k)
    if (more) {
      for (let j = 0; j < more.extra; j++) leaf(more.rng, x, y, z, scale, leaves + j, k)
      if (more.twigs) {
        twig([x * 0.15, 0.2, z * 0.15], [x * 0.92, y - 0.04, z * 0.92], 0.026)
        twig(
          [x * 0.6, y * 0.75, z * 0.6],
          [x + 0.6 * scale * Math.cos(az + 1), y + 0.1, z + 0.6 * scale * Math.sin(az + 1)],
          0.012,
        )
      }
    }
  }
  const g = geometry(p, index, null, c)
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('blade', new T.Float32BufferAttribute(q, 3))
  return g
}
export function grove(b) {
  const { shapes, part, beam } = b
  const rng = random(624)
  const pick = (xs) => xs[Math.floor(rng() * xs.length)]
  // Extra leaves and twigs draw from their own streams, so tree placement
  // that follows on the main stream stays where it was.
  shapes.far = crown(rng, 21, 22)
  shapes.near = crown(rng, 34, 58, true, { rng: random(626), extra: 12, twigs: true })
  shapes.bush = crown(rng, 14, 40, true, { rng: random(627), extra: 14 })
  const detail = random(179)
  shapes.twig = crown(detail, 9, 14)
  shapes.middle = crown(detail, 30, 40)
  shapes.sparse = crown(detail, 12, 10)
  shapes.canopy = shapes.far
  shapes.lookout = crown(detail, 24, 72, true, { rng: random(628), extra: 12, twigs: true })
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
    beam(wood, [x, y - 0.08, z], fork, h * (0.048 + 0.019 * rng()), 'trunk')
    beam(wood, fork, top, h * 0.037, 'trunk')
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
          'trunk',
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
        beam(wood, start, elbow, h * 0.025, 'trunk')
        beam(wood, elbow, [X, Y + 0.1, Z], h * 0.015, 'trunk')
        if (near)
          for (const dir of [-1, 1]) {
            const angle = a + dir * 0.85
            const tip = [
              X + size * 0.65 * Math.cos(angle),
              Y + height * (branchRng() - 0.24) * 0.52,
              Z + size * 0.65 * Math.sin(angle),
            ]
            beam(wood, elbow, tip, h * 0.009, 'trunk')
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
      const tint = pick(green),
        y = 78 + rng() * 4,
        turn = rng() * 6,
        z = -161 + Math.min(146, Math.max(0, Math.abs(x) - 85)) * 0.19
      if (Math.abs(x) > 95) {
        part('far', 'leaf', tint, x, y, z, 7, 7, 7, turn)
        continue
      }
      // Behind the summit trail the crowns are seen from a few metres, so
      // one 7 m crown becomes a cluster of detailed ones with normal leaves.
      for (let k = 0; k < 4; k++) {
        const a = turn + k * 1.57,
          s = 3.4 + 0.5 * Math.sin(x + k)
        part(
          'near',
          'leaf',
          tint,
          x + 1.7 * Math.cos(a),
          y + 1.2 + (k === 3 ? 2.4 : 0.6 * Math.sin(a)),
          z + 1.3 * Math.sin(a) - 0.8,
          s,
          s * 0.86,
          s * 0.94,
          a,
        )
      }
    }
  }
  return tree
}
