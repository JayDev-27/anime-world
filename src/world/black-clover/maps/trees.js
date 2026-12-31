import * as T from 'three/webgpu'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { noise, random } from '../../../shared/terrain-math.js'

// Trees grow the way real ones do: a flared trunk forks into limbs, limbs
// into boughs, boughs into twigs, and every twig carries sprays of leaves.
// A spray is a small folded card. The shader cuts its leaves, one by one.
const { sin, cos, PI, min, max } = Math
const V = (x, y, z) => new T.Vector3(x, y, z)
export const golden = 2.39996
/** What the shader draws on a card: see `foliage` in surface-nodes.js. */
export const cut = { bark: 0, solid: 1, broad: 2, needle: 3, birch: 4, clump: 5 }

export class Plant {
  constructor() {
    this.xyz = []
    this.n = []
    this.rgb = []
    this.sway = []
    this.leaf = []
  }
  tri(a, b, c, n, color, s, leaf) {
    const list = Array.isArray(n) ? n : null
    for (const [i, p] of [a, b, c].entries()) {
      this.xyz.push(p.x, p.y, p.z)
      const q = list ? list[i] : (n ?? p)
      this.n.push(q.x, q.y, q.z)
      this.rgb.push(color.r, color.g, color.b)
      if (leaf) this.leaf.push(...leaf[i])
      else this.leaf.push(0, 0, cut.solid)
    }
    this.sway.push(...(Array.isArray(s) ? s : [s, s, s]))
  }
  /** A bent, tapered piece of wood. `flare` widens its foot into roots. */
  limb(points, r0, r1, sides, steps, color, { flare = 0, kind = cut.bark } = {}) {
    const curve = new T.CatmullRomCurve3(points)
    const long = curve.getLength()
    let last = null
    for (let j = 0; j <= steps; j++) {
      const t = flare ? (j / steps) ** 1.6 : j / steps
      const p = curve.getPoint(t),
        w = curve.getTangent(t)
      const u = V(0, 0, 1).addScaledVector(w, -w.z).normalize(),
        q = w.clone().cross(u)
      const ring = []
      const base = r0 + (r1 - r0) * t ** 0.8
      const foot = flare * Math.exp(-t * long * 1.5)
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * PI * 2
        const d = u.clone().multiplyScalar(cos(a)).addScaledVector(q, sin(a))
        const root = foot * (0.35 + max(0, sin(a * 5 + 0.7)) ** 1.5)
        ring.push({
          p: p.clone().addScaledVector(d, base * (1 + 0.07 * sin(a * 3 + t * 5) + root)),
          d,
          leaf: [(i / sides) * max(1, Math.round(base * 9)), t * long, kind],
        })
      }
      if (last)
        for (let i = 0; i < sides; i++) {
          const [a, b, c, e] = [last[i], last[i + 1], ring[i + 1], ring[i]]
          this.tri(a.p, b.p, c.p, [a.d, b.d, c.d], color, 0, [a.leaf, b.leaf, c.leaf])
          this.tri(a.p, c.p, e.p, [a.d, c.d, e.d], color, 0, [a.leaf, c.leaf, e.leaf])
        }
      last = ring
    }
  }
  /** One spray of leaves, folded along its twig and hanging at the tip. */
  spray(
    at,
    along,
    over,
    long,
    wide,
    n,
    color,
    kind,
    { fold = 0.28, droop = 0.18, fine = true } = {},
  ) {
    const side = along.clone().cross(over).normalize()
    const lift = side.clone().cross(along).normalize()
    const tip = at.clone().addScaledVector(along, long)
    tip.y -= droop * long
    const mid = at
      .clone()
      .addScaledVector(along, long * 0.52)
      .addScaledVector(lift, long * 0.05)
    const edge = (p, s, t) =>
      p
        .clone()
        .addScaledVector(side, (s * wide) / 2)
        .addScaledVector(lift, -fold * wide * 0.5)
        .addScaledVector(V(0, -1, 0), droop * long * t * 0.3)
    for (const s of [-1, 1]) {
      const a = edge(at, s, 0),
        b = edge(mid, s, 0.6),
        c = edge(tip, s, 1)
      const m = n
        .clone()
        .addScaledVector(side, s * 0.22)
        .normalize()
      const uv = (v, w) => [v, w, kind]
      if (fine) {
        this.tri(at, mid, b, m, color, [0.15, 0.5, 0.8], [uv(0, 0), uv(0, 0.52), uv(s, 0.52)])
        this.tri(at, b, a, m, color, [0.15, 0.8, 0.4], [uv(0, 0), uv(s, 0.52), uv(s, 0)])
        this.tri(mid, tip, c, m, color, [0.5, 1, 1], [uv(0, 0.52), uv(0, 1), uv(s, 1)])
        this.tri(mid, c, b, m, color, [0.5, 1, 0.8], [uv(0, 0.52), uv(s, 1), uv(s, 0.52)])
      } else {
        this.tri(at, tip, c, m, color, [0.15, 1, 1], [uv(0, 0), uv(0, 1), uv(s, 1)])
        this.tri(at, c, a, m, color, [0.15, 1, 0.4], [uv(0, 0), uv(s, 1), uv(s, 0)])
      }
    }
  }
  /** A square card with a whole clump of leaves, facing roughly outwards. */
  clump(at, out, size, n, color, spin) {
    const u = V(0, 1, 0).cross(out).normalize()
    if (u.lengthSq() < 0.5) u.set(1, 0, 0)
    const v = out.clone().cross(u).normalize()
    const p = (a, b) =>
      at
        .clone()
        .addScaledVector(u, size * (a * cos(spin) - b * sin(spin)))
        .addScaledVector(v, size * (a * sin(spin) + b * cos(spin)))
    const q = [p(-0.5, -0.5), p(0.5, -0.5), p(0.5, 0.5), p(-0.5, 0.5)]
    const m = q.map((c) =>
      n.clone().addScaledVector(c.clone().sub(at).divideScalar(size), 0.7).normalize(),
    )
    const uv = [
      [-1, 0, cut.clump],
      [1, 0, cut.clump],
      [1, 1, cut.clump],
      [-1, 1, cut.clump],
    ]
    for (const [a, b, c] of [
      [0, 1, 2],
      [0, 2, 3],
    ])
      this.tri(q[a], q[b], q[c], [m[a], m[b], m[c]], color, 0.5, [uv[a], uv[b], uv[c]])
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('sway', new T.Float32BufferAttribute(this.sway, 1))
    g.setAttribute('leaf', new T.Float32BufferAttribute(this.leaf, 3))
    // Corners shared by neighbours are worked out once on the graphics card.
    const whole = mergeVertices(g, 1e-4)
    whole.computeBoundingSphere()
    return whole
  }
}
const bark = new T.Color(0x6a5644),
  birch = new T.Color(0xd8d2c4),
  fir = new T.Color(0x5d4636)
export const greens = {
  oak: [0x3a6327, 0x67953a, 0x9cbf54],
  beech: [0x4f7f31, 0x86ad43, 0xbdd267],
  pine: [0x1c3b2a, 0x2f5a3a, 0x55804a],
  palm: [0x3c6a2c, 0x5e8d38, 0x86a94a],
}
const tone = (list) => {
  const [low, mid, high] = list.map((c) => new T.Color(c))
  const color = new T.Color()
  return (t) => {
    const l = min(1, max(0, t))
    return color.copy(l < 0.5 ? low : mid).lerp(l < 0.5 ? mid : high, l < 0.5 ? l * 2 : l * 2 - 1)
  }
}
/** A direction at `angle` from `d`, turned by `spin` around it. */
const bend = (d, angle, spin) => {
  const u = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)
  const s = u.clone().cross(d).normalize(),
    q = d.clone().cross(s)
  return d
    .clone()
    .multiplyScalar(cos(angle))
    .addScaledVector(s, sin(angle) * cos(spin))
    .addScaledVector(q, sin(angle) * sin(spin))
    .normalize()
}

/** Round leaf clusters without wood, for shrubs, crops and the great tree. */
export function crown(plant, blobs, count, size, tones, rng, options) {
  const shade = tone(tones)
  const total = blobs.reduce((n, b) => n + b.r ** 2, 0)
  for (const b of blobs) {
    const n = Math.round((count * b.r ** 2) / total)
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        a = i * golden + b.r,
        q = Math.sqrt(1 - y * y)
      const d = V(cos(a) * q, y, sin(a) * q)
      const depth = 0.55 + 0.45 * rng() ** 0.6
      const at = V(b.x, b.y, b.z).add(
        V(d.x, d.y * (b.flat ?? 0.82), d.z).multiplyScalar(b.r * depth),
      )
      const c = shade(0.3 + 0.4 * d.y + 0.7 * (depth - 0.8) + 0.3 * (rng() - 0.5)).clone()
      const n2 = d
        .clone()
        .multiplyScalar(0.85)
        .add(V(0, 0.3, 0))
        .normalize()
      const long = size * (0.75 + 0.5 * rng())
      plant.spray(
        at,
        bend(d, 0.5 + 0.7 * rng(), rng() * 6.28),
        bend(d, 0.4, rng() * 6.28),
        long,
        long * 0.95,
        n2,
        c,
        cut.broad,
        options,
      )
    }
  }
}
/** Rough solid masses that fill the heart of a crown seen from afar. */
export function puffs(plant, blobs, tones, detail) {
  const shade = tone(tones)
  for (const b of blobs) {
    const g = new T.IcosahedronGeometry(b.r, detail)
    const p = g.attributes.position
    const list = []
    for (let i = 0; i < p.count; i++) {
      const v = V().fromBufferAttribute(p, i)
      const w = 1 + 0.2 * noise(v.x * 1.7 + b.x * 3, v.y * 1.7 + v.z * 1.3)
      list.push(V(v.x * w, v.y * w * (b.flat ?? 0.82), v.z * w))
    }
    for (let i = 0; i < list.length; i += 3) {
      const three = list.slice(i, i + 3)
      const n = three.map((v) =>
        v
          .clone()
          .normalize()
          .add(V(0, 0.2, 0))
          .normalize(),
      )
      const m = (n[0].y + n[1].y + n[2].y) / 3
      const c = shade(0.18 + 0.34 * m).clone()
      const [a, q, e] = three.map((v) => v.add(V(b.x, b.y, b.z)))
      plant.tri(a, q, e, n, c, 0.05)
    }
    g.dispose()
  }
}

const shapes = {
  // tall, trunk radius, height of the first fork, spread of the limbs
  oak: {
    tall: 9.6,
    girth: 0.42,
    fork: 0.27,
    limbs: 7,
    angle: [1.15, 0.45],
    reach: 0.47,
    wood: bark,
    kind: cut.bark,
    long: 0.7,
  },
  beech: {
    tall: 12,
    girth: 0.27,
    fork: 0.24,
    limbs: 11,
    angle: [0.95, 0.4],
    reach: 0.29,
    wood: birch,
    kind: cut.birch,
    long: 0.6,
  },
}
/** Limbs and leaf-bearing twigs of one tree. The same seed gives one tree. */
function skeleton(name, seed) {
  const s = shapes[name],
    rng = random(seed)
  const wood = [],
    twigs = []
  const drift = V(rng() - 0.5, 0, rng() - 0.5).multiplyScalar(name === 'oak' ? 1.3 : 0.7)
  const trunk = [
    V(0, -0.5, 0),
    V(drift.x * 0.2, s.tall * 0.2, drift.z * 0.3),
    V(drift.x * 0.7, s.tall * 0.5, drift.z * 0.5),
    V(drift.x, s.tall * 0.86, drift.z),
  ]
  const spine = new T.CatmullRomCurve3(trunk)
  wood.push({ points: trunk, r0: s.girth, r1: s.girth * 0.16, order: 0 })
  const grow = (from, d, long, r, order) => {
    // Every shoot turns a little towards the light as it goes.
    const lift = order === 1 ? 0.34 : 0.2
    const wobble = () => (rng() - 0.5) * long * 0.22
    const mid = from
      .clone()
      .addScaledVector(d, long * 0.5)
      .add(V(wobble(), wobble() * 0.6 - long * 0.03, wobble()))
    const end = from
      .clone()
      .addScaledVector(d, long)
      .add(V(wobble() * 0.6, long * lift, wobble() * 0.6))
    const points = [from, mid, end]
    wood.push({ points, r0: r, r1: r * 0.34, order })
    const curve = new T.CatmullRomCurve3(points)
    if (order === 3) return void twigs.push({ curve, long })
    const n = order === 1 ? 5 : 4
    for (let i = 0; i < n; i++) {
      const t = 0.36 + 0.62 * ((i + 0.6 * rng()) / (n - 0.4))
      const p = curve.getPoint(min(1, t)),
        w = curve.getTangent(min(1, t))
      const out =
        i === n - 1 ? bend(w, 0.12, rng() * 6) : bend(w, 0.62 + 0.4 * rng(), i * golden + rng())
      out.y = out.y * 0.8 + 0.08
      grow(p, out.normalize(), long * (0.6 - 0.17 * t) * (0.85 + 0.3 * rng()), r * 0.46, order + 1)
    }
  }
  for (let i = 0; i < s.limbs; i++) {
    const t = s.fork + (0.97 - s.fork) * (i / (s.limbs - 1)) ** 0.9
    const angle = s.angle[0] + (s.angle[1] - s.angle[0]) * (i / (s.limbs - 1))
    const d = bend(V(0, 1, 0), angle + 0.12 * (rng() - 0.5), i * golden + 0.5 * rng())
    // Longest in the lower middle, so the outline is a dome and not a ball.
    const long =
      s.tall * s.reach * (0.62 + 0.45 * sin(PI * min(1, 0.32 + 0.68 * (i / (s.limbs - 1)))))
    grow(spine.getPoint(t), d, long, s.girth * (0.52 - 0.3 * t), 1)
  }
  return { ...s, wood, twigs, rng: random(seed + 5) }
}
const grown = new Map()
/** `tones` recolours the leaves: low, middle and high. */
export function broadleaf(name, seed, level, tones = greens[name]) {
  const key = name + seed
  if (!grown.has(key)) grown.set(key, skeleton(name, seed))
  const tree = grown.get(key),
    rng = random(seed + 5),
    plant = new Plant()
  const shade = tone(tones)
  const box = new T.Box3()
  for (const { curve } of tree.twigs) box.expandByPoint(curve.points[2])
  const heart = box.getCenter(V()),
    half = box.getSize(V()).multiplyScalar(0.5)
  heart.y -= half.y * 0.25
  for (const { points, r0, r1, order } of tree.wood) {
    if (order > [3, 2, 1, 1][level]) continue
    const sides = [[14, 7, 4, 3], [7, 4, 3], [5, 3], [4, 3]][level][order]
    const steps = [[14, 6, 3, 1], [6, 3, 1], [3, 1], [2, 1]][level][order]
    plant.limb(points, r0, r1, sides, steps, shapes[name].wood, {
      flare: order || level > 1 ? 0 : 0.8,
      kind: tree.kind,
    })
  }
  // Leaves per twig, and how much each spray grows when there are fewer.
  const oak = name === 'oak'
  const [each, scale] = [
    [oak ? 9 : 6, 1.45],
    [oak ? 3.6 : 2.4, 1.75],
    [oak ? 1.5 : 1, 2.4],
    [0.5, 3.3],
  ][level]
  let owed = 0
  for (const { curve } of tree.twigs) {
    owed += each
    const n = Math.floor(owed)
    owed -= n
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.55 : 0.12 + (0.88 * (i + 0.4 * rng())) / (n - 0.6)
      const at = curve.getPoint(min(1, t)),
        w = curve.getTangent(min(1, t))
      const d =
        i === n - 1 && n > 1 ? bend(w, 0.15, 1) : bend(w, 0.75 + 0.4 * rng(), i * golden + rng())
      d.y = d.y * 0.75 + 0.06
      d.normalize()
      const from = at.clone().sub(heart)
      const q = V(from.x / half.x, from.y / half.y, from.z / half.z)
      const deep = min(1.1, q.length())
      const n2 = q
        .clone()
        .normalize()
        .multiplyScalar(0.8)
        .add(V(0, 0.22, 0))
        .addScaledVector(d, 0.25)
        .normalize()
      const c = shade(0.06 + 0.42 * deep ** 1.6 + 0.24 * q.y + 0.26 * (rng() - 0.5)).clone()
      const long = tree.long * scale * (0.78 + 0.44 * rng())
      const over = V((rng() - 0.5) * 1.1, 1, (rng() - 0.5) * 1.1).addScaledVector(q, 0.7)
      if (level) {
        const out = n2
          .clone()
          .add(V(rng() - 0.5, 0.9 * (rng() - 0.5), rng() - 0.5).multiplyScalar(1.5))
          .normalize()
        plant.clump(at, out, long, n2, c, (rng() - 0.5) * 1.2)
        continue
      }
      plant.spray(at, d, over, long, long * 0.96, n2, c, cut.broad, {
        fine: false,
        droop: 0.2,
        fold: 0.3,
      })
    }
  }
  // Use the same fork points at both distances. Each lower-detail limb
  // is drawn as a straight taper, so root its foliage along that chord.
  if (level >= 2) {
    for (const { points, r0, r1, order } of tree.wood) {
      if (order !== 1) continue
      const [base, , tip] = points
      const axis = tip.clone().sub(base).normalize()
      const count = level === 2 ? (oak ? 6 : 3) : (oak ? 3 : 1)
      for (let i = 0; i < count; i++) {
        const at = base.clone().lerp(tip, 0.52 + 0.44 * ((i + rng()) / count))
        const dir = bend(axis, 0.85 + 0.6 * rng(), i * golden + rng())
        const normal = dir.clone().addScaledVector(axis, 0.4).normalize()
        const color = shade(0.18 + 0.2 * dir.y + 0.16 * rng())
        if (level === 3) {
          plant.clump(at, normal, tree.long * 2.85, normal, color, rng() * PI)
        } else {
          const length = tree.long * (1.6 + 0.6 * rng())
          // A short woody fork carries the first spray out from the limb.
          if (!i) {
            const end = at.clone().addScaledVector(dir, length * 0.56)
            plant.limb([at, end], r0 * 0.42, r1 * 0.32, 3, 1, shapes[name].wood, { kind: tree.kind })
            at.copy(end)
          }
          plant.spray(at, dir, axis, length, length, normal, color, cut.broad, { fine: false })
        }
      }
    }
  }
  return plant.build()
}
/** A spruce: whorls of boughs that sweep down and turn up at the ends. */
export function pine(seed, level, snow = false) {
  const rng = random(seed),
    plant = new Plant()
  const tall = 14
  plant.limb(
    [V(0, -0.5, 0), V(0.1, tall * 0.5, 0), V(0, tall, 0)],
    0.33,
    0.03,
    [12, 6, 4, 3][level],
    [12, 5, 2, 1][level],
    fir,
    { flare: level ? 0 : 0.6 },
  )
  const shade = tone(greens.pine)
  const whorls = [24, 15, 10, 7][level]
  for (let j = 0; j < whorls; j++) {
    const t = (j + 0.4 * rng()) / whorls,
      y = 1.5 + t * (tall - 1.7),
      r = (1 - t) ** 0.82 * 3.3 + 0.3
    const n = Math.max(4, Math.round([9, 7, 6, 5][level] * (1 - 0.35 * t)))
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + j * golden + rng() * 0.5
      const reach = r * (0.8 + 0.35 * rng())
      const dip = 0.16 + 0.3 * (1 - t) + (snow ? 0.27 : 0)
      const d = V(cos(a), -dip, sin(a)).normalize()
      const from = V(0, y + 0.3, 0)
      const tip = from.clone().addScaledVector(d, reach)
      tip.y += reach * 0.14
      if (level < 1)
        plant.limb(
          [from, from.clone().addScaledVector(d, reach * 0.55), tip],
          0.045 + 0.02 * (1 - t),
          0.012,
          3,
          2,
          fir,
        )
      const c = shade(0.18 + 0.3 * t + 0.4 * rng()).clone()
      const up = V(cos(a) * 0.8, 0.62, sin(a) * 0.8).normalize()
      // In the high passes the lower fans sag and catch a cap of snow.
      // The folded patch shares the same branch as the fine needles.
      if (snow && (i + 2 * j) % 4 !== 1) {
        const across = V(-sin(a), 0, cos(a)).multiplyScalar(reach * 0.264)
        const inner = from.clone().add(V(0, 0.43 + reach * 0.18, 0))
        const centre = from.clone().lerp(tip, 0.51)
        centre.y += 0.07
        const edge = from.clone().lerp(tip, 0.89)
        edge.y -= reach * 0.077
        const near = centre.clone().sub(across)
        const far = centre.clone().add(across)
        const ice = new T.Color((i + j) % 3 ? 0xd6e2ec : 0x9baeba)
        plant.tri(inner, far, edge, up, ice, 0.18)
        plant.tri(inner, edge, near, up, ice, 0.18)
      }
      const wide = reach * [0.62, 1, 1.25, 1.6][level]
      if (level) {
        plant.spray(
          from.clone().addScaledVector(d, reach * 0.06),
          d,
          V(0, 1, 0),
          reach * 1.04,
          wide,
          up,
          c,
          cut.needle,
          { fold: 0.34, droop: -0.06, fine: false },
        )
        continue
      }
      // Near by, a bough is a row of overlapping fans.
      const fans = Math.max(2, Math.round(reach * 1.5))
      for (let k = 0; k < fans; k++) {
        const u = 0.16 + (0.62 * k) / fans
        const at = from.clone().lerp(tip, u)
        const long = reach * (0.46 - 0.12 * u) + 0.2
        for (const e of [-1, 1]) {
          const q = bend(d, 0.62 - 0.3 * u, e > 0 ? 0 : PI)
          q.y = d.y * 0.7
          plant.spray(at, q.normalize(), V(0.1 * e, 1, 0), long, long * 0.6, up, c, cut.needle, {
            fold: 0.3,
            droop: 0.1,
            fine: false,
          })
        }
      }
      plant.spray(
        from.clone().lerp(tip, 0.62),
        d,
        V(0, 1, 0),
        reach * 0.46 + 0.15,
        reach * 0.3 + 0.12,
        up,
        c.clone().multiplyScalar(1.15),
        cut.needle,
        { fold: 0.3, droop: -0.1 },
      )
    }
  }
  plant.spray(
    V(0, tall - 0.7, 0),
    V(0, 1, 0),
    V(1, 0, 0),
    1.1,
    0.5,
    V(0, 1, 0),
    shade(0.7).clone(),
    cut.needle,
    { fold: 0.2, droop: 0 },
  )
  return plant.build()
}
export function palm(seed, level) {
  const plant = new Plant(),
    rng = random(seed)
  const top = V(1.2, 7.4, 0)
  plant.limb(
    [V(0, -0.5, 0), V(0.25, 3.4, 0), top],
    0.27,
    0.15,
    level ? 5 : 12,
    level ? 3 : 16,
    new T.Color(0x9a8465),
    { flare: 0.35 },
  )
  const tones = greens.palm.map((c) => new T.Color(c))
  const n = level > 1 ? 9 : 17
  for (let i = 0; i < n; i++) {
    const a = i * golden,
      up = 0.6 - 0.85 * (i / n),
      len = 3.2 + 0.6 * rng()
    const d = V(cos(a), 0, sin(a)),
      s = V(-sin(a), 0, cos(a))
    const c = tones[i % 3]
    const at = (t) =>
      top
        .clone()
        .addScaledVector(d, len * t)
        .add(V(0, len * (up * t - 0.75 * t * t), 0))
    const steps = level ? 5 : 30
    for (let k = 0; k < steps; k++) {
      const p = at(k / steps),
        q = at((k + (level ? 1 : 0.62)) / steps)
      const w = 0.66 * sin(PI * min(1, (k + 1.4) / (steps + 1))) + 0.05
      for (const e of [-1, 1]) {
        const end = q
          .clone()
          .addScaledVector(s, e * w)
          .addScaledVector(d, 0.32)
          .add(V(0, -0.22, 0))
        plant.tri(
          p,
          q,
          end,
          V(0, 1, 0)
            .addScaledVector(s, e * 0.45)
            .normalize(),
          c,
          [0.1, 0.2, 0.9],
        )
      }
    }
  }
  if (!level)
    for (let i = 0; i < 5; i++) {
      const a = i * golden
      puffs(
        plant,
        [{ x: top.x + 0.24 * cos(a), y: top.y - 0.24, z: 0.24 * sin(a), r: 0.14, flat: 1.1 }],
        [0x4a3420, 0x6b4c2e, 0x8a6740],
        1,
      )
    }
  return plant.build()
}
export function bush(seed, level) {
  const plant = new Plant(),
    rng = random(seed)
  const blobs = Array.from({ length: 5 }, (_, i) => ({
    x: 0.52 * cos(i * golden),
    y: 0.4 + 0.16 * (i % 2),
    z: 0.52 * sin(i * golden),
    r: 0.56 + 0.16 * rng(),
  }))
  if (level > 1) puffs(plant, blobs, greens.oak, 0)
  else {
    crown(plant, blobs, level ? 90 : 420, level ? 0.66 : 0.4, greens.oak, rng, { fine: !level })
  }
  return plant.build()
}
/** Leaves as big as roofs on the great tree of Kiten. */
export function mistletoe() {
  const plant = new Plant(),
    rng = random(41)
  const blobs = [{ x: 0, y: 66, z: 0, r: 17, flat: 0.6 }]
  for (let i = 0; i < 26; i++) {
    const a = i * golden,
      r = 11 + 25 * Math.sqrt((i + 0.5) / 26)
    blobs.push({
      x: sin(a) * r,
      y: 63 - r * 0.22 + 9 * rng(),
      z: cos(a) * r,
      r: 8 + 4 * rng(),
      flat: 0.62,
    })
  }
  crown(plant, blobs, 9000, 3.4, [0x2b5222, 0x5c8a35, 0xa3c45c], rng)
  return plant.build()
}
