import { random } from './math.js'
import * as T from 'three'
import { color, geometry, tau } from './geometry.js'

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
