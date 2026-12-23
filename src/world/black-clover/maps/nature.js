import * as T from 'three/webgpu'
import { blocked, edge, fields, giant, grade, ground, noise, places, random, way } from './plan.js'
import { cover } from './land.js'

const { sin, cos, hypot, PI, floor, min, max } = Math
const V = (x, y, z) => new T.Vector3(x, y, z)
const golden = 2.39996
class Plant {
  constructor() {
    this.xyz = []
    this.n = []
    this.rgb = []
    this.sway = []
  }
  tri(a, b, c, n, color, s) {
    for (const p of [a, b, c]) {
      this.xyz.push(p.x, p.y, p.z)
      const q = n ?? p
      this.n.push(q.x, q.y, q.z)
      this.rgb.push(color.r, color.g, color.b)
    }
    this.sway.push(...(Array.isArray(s) ? s : [s, s, s]))
  }
  limb(points, r0, r1, sides, steps, color) {
    const curve = new T.CatmullRomCurve3(points)
    let last = null
    for (let j = 0; j <= steps; j++) {
      const t = j / steps
      const p = curve.getPoint(t),
        w = curve.getTangent(t)
      const u = V(0, 0, 1).addScaledVector(w, -w.z).normalize(),
        q = w.clone().cross(u)
      const ring = []
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * PI * 2
        const d = u.clone().multiplyScalar(cos(a)).addScaledVector(q, sin(a))
        ring.push({
          p: p
            .clone()
            .addScaledVector(d, (r0 + (r1 - r0) * t ** 0.8) * (1 + 0.09 * sin(a * 5 + t * 4))),
          d,
        })
      }
      if (last)
        for (let i = 0; i < sides; i++) {
          this.tri(last[i].p, last[i + 1].p, ring[i + 1].p, last[i].d, color, 0)
          this.tri(last[i].p, ring[i + 1].p, ring[i].p, last[i].d, color, 0)
        }
      last = ring
    }
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('sway', new T.Float32BufferAttribute(this.sway, 1))
    g.computeBoundingSphere()
    return g
  }
}
const bark = new T.Color(0x4b3a2b),
  birch = new T.Color(0xc9c1b1)
const greens = {
  oak: [0x35561f, 0x5f8431, 0x87a744],
  beech: [0x466a26, 0x7a9a37, 0xa7bb55],
  pine: [0x1d3b26, 0x2c5232, 0x446b3c],
  palm: [0x3c6a2c, 0x5e8d38, 0x86a94a],
}
/** Leaf clusters shaded as one round crown, darker towards the inside. */
function crown(plant, blobs, count, size, tones, rng) {
  const [low, mid, high] = tones.map((c) => new T.Color(c))
  const total = blobs.reduce((n, b) => n + b.r ** 2, 0)
  const color = new T.Color()
  for (const b of blobs) {
    const n = Math.round((count * b.r ** 2) / total)
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        a = i * golden + b.r
      const q = Math.sqrt(1 - y * y)
      const d = V(cos(a) * q, y, sin(a) * q)
      const depth = 0.72 + 0.36 * rng()
      const at = V(b.x, b.y, b.z).add(
        V(d.x * b.r * depth, d.y * b.r * depth * (b.flat ?? 0.82), d.z * b.r * depth),
      )
      const light = T.MathUtils.clamp(
        0.36 + 0.42 * d.y + 0.5 * (depth - 0.8) + 0.3 * (rng() - 0.5),
        0,
        1,
      )
      color
        .copy(light < 0.5 ? low : mid)
        .lerp(light < 0.5 ? mid : high, light < 0.5 ? light * 2 : light * 2 - 1)
      const out = d
        .clone()
        .multiplyScalar(0.8)
        .add(V(0, 0.3, 0))
        .normalize()
      const side = V(rng() - 0.5, rng() - 0.5, rng() - 0.5)
        .cross(d)
        .normalize()
      const up = d.clone().cross(side)
      const s = size * (0.7 + 0.6 * rng())
      // Four pointed leaves on one twig.
      for (let k = 0; k < 4; k++) {
        const t = k * 1.57 + rng()
        const e = side
          .clone()
          .multiplyScalar(cos(t))
          .addScaledVector(up, sin(t))
          .addScaledVector(d, 0.35)
          .normalize()
        const f = e.clone().cross(d).normalize()
        const tip = at.clone().addScaledVector(e, s),
          l = at
            .clone()
            .addScaledVector(e, s * 0.45)
            .addScaledVector(f, s * 0.29),
          r = at
            .clone()
            .addScaledVector(e, s * 0.45)
            .addScaledVector(f, -s * 0.29)
        plant.tri(at, l, tip, out, color, [0.2, 0.6, 1])
        plant.tri(at, tip, r, out, color, [0.2, 1, 0.6])
      }
    }
  }
}
function puffs(plant, blobs, tones, detail) {
  const [low, mid, high] = tones.map((c) => new T.Color(c))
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
      const m = list[i]
        .clone()
        .add(list[i + 1])
        .add(list[i + 2])
        .normalize()
      const c = (
        m.y < 0 ? low.clone().lerp(mid, max(0, m.y + 0.6)) : mid.clone().lerp(high, m.y * 0.7)
      ).multiplyScalar(0.92)
      const [a, q, e] = list.slice(i, i + 3).map((v) => v.add(V(b.x, b.y, b.z)))
      plant.tri(a, q, e, m.add(V(0, 0.2, 0)).normalize(), c, 0.05)
    }
    g.dispose()
  }
}
function broadleaf(kind, seed, level) {
  const rng = random(seed),
    plant = new Plant()
  const tall = kind === 'beech' ? 10.5 : 8.6
  const wood = kind === 'beech' ? birch : bark
  const lean = rng() - 0.5
  const fork = tall * 0.36
  plant.limb(
    [V(0, -0.6, 0), V(lean * 0.3, fork * 0.6, 0.1), V(lean * 0.6, tall * 0.72, 0)],
    0.4,
    0.13,
    level ? 5 : 10,
    level ? 2 : 6,
    wood,
  )
  if (!level)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2
      plant.limb(
        [V(0, 0.5, 0), V(cos(a) * 0.5, 0.12, sin(a) * 0.5), V(cos(a) * 1.05, -0.3, sin(a) * 1.05)],
        0.24,
        0.06,
        5,
        3,
        wood,
      )
    }
  const blobs = [{ x: lean * 0.6, y: tall * 0.8, z: 0, r: tall * 0.25 }]
  const arms = kind === 'beech' ? 6 : 8
  for (let i = 0; i < arms; i++) {
    const a = i * golden + rng(),
      reach = tall * (0.25 + 0.1 * rng()) * (kind === 'beech' ? 0.7 : 1),
      y = tall * (0.47 + 0.34 * ((i * 0.618) % 1))
    const end = V(cos(a) * reach, y, sin(a) * reach)
    blobs.push({ x: end.x, y: end.y, z: end.z, r: tall * (0.15 + 0.05 * rng()) })
    if (level < 2)
      plant.limb(
        [
          V(lean * 0.2, fork + i * 0.22, 0),
          V(cos(a) * reach * 0.5, y - 0.9, sin(a) * reach * 0.5),
          end,
        ],
        0.16,
        0.04,
        level ? 3 : 6,
        level ? 2 : 4,
        wood,
      )
  }
  if (level < 2) crown(plant, blobs, level ? 170 : 900, level ? 1.02 : 0.52, greens[kind], rng)
  // Solid volumes further off, with loose sprays to break the outline.
  if (level === 2) {
    puffs(plant, blobs.slice(0, 6), greens[kind], 1)
    crown(plant, blobs, 80, 1.5, greens[kind], rng)
  }
  if (level === 3) puffs(plant, blobs.slice(0, 5), greens[kind], 0)
  return plant.build()
}
function pine(seed, level) {
  const rng = random(seed),
    plant = new Plant()
  const tall = 12.5
  plant.limb(
    [V(0, -0.5, 0), V(0.1, tall * 0.5, 0), V(0, tall, 0)],
    0.32,
    0.04,
    level ? 5 : 9,
    level ? 2 : 6,
    bark,
  )
  const [low, mid, high] = greens.pine.map((c) => new T.Color(c))
  const whorls = level === 3 ? 4 : level === 2 ? 6 : level ? 11 : 19
  for (let j = 0; j < whorls; j++) {
    const t = j / whorls,
      y = 1.7 + t * (tall - 1.8),
      r = (1 - t) ** 0.85 * 3.1 + 0.25
    const n = level > 2 ? 5 : level === 2 ? 6 : level ? 8 : 13
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + j * 0.7 + rng() * 0.3
      const reach = r * (0.82 + 0.3 * rng())
      const d = V(cos(a), 0, sin(a)),
        s = V(-sin(a), 0, cos(a))
      const from = V(0, y + 0.55, 0),
        tip = d
          .clone()
          .multiplyScalar(reach)
          .add(V(0, y - 0.32 * reach, 0))
      const w = level > 1 ? reach * 0.62 : reach * 0.34
      const c = low
        .clone()
        .lerp(mid, rng())
        .lerp(high, 0.35 * t + 0.25 * rng())
      const up = d
        .clone()
        .multiplyScalar(0.75)
        .add(V(0, 0.7, 0))
        .normalize()
      const half = from.clone().lerp(tip, 0.6)
      if (level) {
        plant.tri(
          from,
          half
            .clone()
            .addScaledVector(s, w)
            .add(V(0, -0.12, 0)),
          tip,
          up,
          c,
          [0.1, 0.4, 0.8],
        )
        plant.tri(
          from,
          tip,
          half
            .clone()
            .addScaledVector(s, -w)
            .add(V(0, -0.12, 0)),
          up,
          c,
          [0.1, 0.8, 0.4],
        )
      } else
        // Side twigs along each bough, drooping at the ends.
        for (let k = 0; k < 7; k++) {
          const u = (k + 1) / 7,
            p = from.clone().lerp(tip, u * 0.96),
            l = w * 1.7 * (1.1 - u) + 0.12
          for (const e of [-1, 1]) {
            const end = p
              .clone()
              .addScaledVector(s, e * l)
              .addScaledVector(d, l * 0.55)
              .add(V(0, -0.16 * l, 0))
            const back = p.clone().addScaledVector(d, -0.22),
              front = p.clone().addScaledVector(d, 0.14)
            plant.tri(
              back,
              front,
              end,
              up,
              c.clone().multiplyScalar(0.86 + 0.3 * u),
              [0.1, 0.2, 0.9],
            )
          }
        }
    }
  }
  return plant.build()
}
function palm(seed, level) {
  const plant = new Plant(),
    rng = random(seed)
  const top = V(1.2, 7.4, 0)
  plant.limb(
    [V(0, -0.5, 0), V(0.25, 3.4, 0), top],
    0.27,
    0.15,
    level ? 5 : 9,
    level ? 3 : 12,
    new T.Color(0x8a7458),
  )
  const tones = greens.palm.map((c) => new T.Color(c))
  const n = level > 1 ? 8 : 15
  for (let i = 0; i < n; i++) {
    const a = i * golden,
      up = 0.55 - 0.75 * (i / n),
      len = 3.1 + 0.6 * rng()
    const d = V(cos(a), 0, sin(a)),
      s = V(-sin(a), 0, cos(a))
    const c = tones[i % 3]
    const at = (t) =>
      top
        .clone()
        .addScaledVector(d, len * t)
        .add(V(0, len * (up * t - 0.75 * t * t), 0))
    const steps = level ? 4 : 14
    for (let k = 0; k < steps; k++) {
      const p = at(k / steps),
        q = at((k + 1) / steps)
      const w = 0.62 * sin(PI * min(1, (k + 1.4) / (steps + 1))) + 0.05
      for (const e of [-1, 1])
        plant.tri(
          p,
          q,
          q
            .clone()
            .addScaledVector(s, e * w)
            .addScaledVector(d, 0.3)
            .add(V(0, -0.24, 0)),
          V(0, 1, 0)
            .addScaledVector(s, e * 0.4)
            .normalize(),
          c,
          [0.1, 0.2, 0.9],
        )
    }
  }
  return plant.build()
}
function bush(seed, level) {
  const plant = new Plant(),
    rng = random(seed)
  const blobs = Array.from({ length: 4 }, (_, i) => ({
    x: 0.5 * cos(i * golden),
    y: 0.42 + 0.14 * (i % 2),
    z: 0.5 * sin(i * golden),
    r: 0.56 + 0.14 * rng(),
  }))
  if (level > 1) puffs(plant, blobs, greens.oak, 0)
  else crown(plant, blobs, level ? 60 : 260, level ? 0.4 : 0.2, greens.oak, rng)
  return plant.build()
}
const kinds = {
  oak: [(l) => broadleaf('oak', 3, l), 3.6],
  oak2: [(l) => broadleaf('oak', 19, l), 3.6],
  beech: [(l) => broadleaf('beech', 8, l), 3],
  pine: [(l) => pine(5, l), 2.4],
  palm: [(l) => palm(6, l), 5],
  bush: [(l) => bush(9, l), 1.1],
}
/** Where everything grows. Trunks are returned so nobody walks through one. */
export function plantings() {
  const rng = random(77)
  const list = []
  const add = (kind, x, z, s = 1) =>
    list.push({
      kind,
      x,
      z,
      y: ground(x, z) - 0.06,
      s: s * (0.78 + 0.5 * rng()),
      a: rng() * PI * 2,
      tone: rng(),
    })
  const mask = [0, 0, 0, 0]
  for (let z = -edge; z < edge; z += 8.5)
    for (let x = -edge; x < edge; x += 8.5) {
      const u = x + rng() * 8,
        v = z + rng() * 8
      const h = ground(u, v)
      if (h < 2.6 || h > 62 || (hypot(u, v) < 186 && hypot(u, v) > 55)) continue
      let near = 1e9
      for (const p of Object.values(places)) near = min(near, hypot(u - p.x, v - p.z) - p.r)
      if (near < 5) continue
      const woods = noise(u * 0.0105 + 31, v * 0.0105 + 17) + 0.45 * noise(u * 0.031, v * 0.031)
      const bulls = 1 - min(1, max(0, (hypot(u + 330, v + 300) - 60) / 120))
      const rim = min(1, max(0, (max(Math.abs(u), Math.abs(v)) - 640) / 90))
      const tower = 1 - min(1, max(0, (hypot(u - 72, v + 715) - 24) / 42))
      const chance =
        0.05 + 0.9 * min(1, max(0, (woods - 0.02) * 2.6)) + 0.85 * bulls + 0.7 * rim + 0.8 * tower
      if (rng() > chance || way(u, v).d < 3.4 || grade(u, v) > 0.95 || blocked(u, v, 2.6)) continue
      if (cover(u, v, mask).some((m) => m > 0.2)) continue
      if (fields.some((f) => Math.abs(u - f.x) < f.w / 2 + 3 && Math.abs(v - f.z) < f.d / 2 + 3))
        continue
      const cold = noise(u * 0.006 - 9, v * 0.006) + (h - 34) * 0.012
      add(
        v > 270 && h < 9
          ? 'palm'
          : cold > 0.16
            ? 'pine'
            : rng() < 0.3
              ? 'beech'
              : rng() < 0.5
                ? 'oak'
                : 'oak2',
        u,
        v,
      )
      if (rng() < 0.5) add('bush', u + 2.5 * rng(), v + 2.5 * rng(), 1.1)
    }
  // Planted by hand: the castle wood, village oaks, the promenade.
  for (let i = 0; i < 62; i++) {
    const a = (i / 62) * PI * 2,
      r = 58 + 7 * rng()
    const x = r * sin(a),
      z = 14 + r * cos(a)
    if (Math.abs(x) > 8) add(i % 3 ? 'oak' : 'beech', x, z, 0.62)
  }
  for (const [x, z, s] of [
    [-54, -622, 1.15],
    [-22, -628, 0.95],
    [18, -648, 1],
    [-88, -668, 1.1],
    [-8, -590, 1.2],
    [-74, -592, 1],
    [258, -306, 0.6],
    [284, -306, 0.6],
  ])
    if (!blocked(x, z, 1.5)) add('oak', x, z, s)
  for (let i = 0; i < 13; i++) if (Math.abs(i - 6) > 1) add('palm', 181 + i * 9, 346.5, 0.95)
  for (const s of [-1, 1])
    for (let z = -386; z < -276; z += 17)
      if (!blocked(s * 9.4, z, 0.5)) add('bush', s * 9.4, z, 0.8)
  return list
}
/** Leaves as big as roofs on the great tree of Kiten. */
function mistletoe() {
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
  crown(plant, blobs, 9000, 1.7, [0x2f5a24, 0x5c8a35, 0x98bd55], rng)
  return plant.build()
}

export function forest(scene, material, list) {
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = V(0, 1, 0),
    c = new T.Color()
  const sets = {}
  for (const [kind, [make]] of Object.entries(kinds)) {
    const all = list.filter((p) => p.kind === kind)
    sets[kind] = {
      all,
      levels: [0, 1, 2, 3].map((l) => {
        const size = min(all.length, [46, 240, 900, 1e9][l])
        const mesh = new T.InstancedMesh(make(l), material, max(1, size))
        mesh.name = kind + ' ' + l
        mesh.instanceColor = new T.InstancedBufferAttribute(
          new Float32Array(max(1, size) * 3).fill(1),
          3,
        )
        mesh.frustumCulled = false
        mesh.castShadow = l < 2
        mesh.receiveShadow = l < 2
        scene.add(mesh)
        return mesh
      }),
    }
    for (const p of all)
      p.matrix = new T.Matrix4().compose(
        V(p.x, p.y, p.z),
        q.setFromAxisAngle(up, p.a),
        V(p.s, p.s * (0.92 + 0.16 * p.tone), p.s),
      )
  }
  const giantLeaves = new T.Mesh(mistletoe(), material)
  giantLeaves.position.set(giant.x, giant.y, giant.z)
  giantLeaves.castShadow = giantLeaves.receiveShadow = true
  scene.add(giantLeaves)
  let at = null
  return ({ x, z }, full = 34, range = 520) => {
    if (at && hypot(at.x - x, at.z - z) < 6) return
    at = { x, z }
    for (const { all, levels } of Object.values(sets)) {
      for (const mesh of levels) mesh.count = 0
      for (const p of all) {
        const d = hypot(p.x - x, p.z - z)
        if (d > (p.kind === 'bush' ? 150 : range + 260)) continue
        let l = d < full ? 0 : d < 120 ? 1 : d < 250 ? 2 : 3
        while (l < 3 && levels[l].count >= levels[l].instanceMatrix.count) l++
        const mesh = levels[l]
        mesh.setMatrixAt(mesh.count, m.copy(p.matrix))
        mesh.setColorAt(
          mesh.count++,
          c.setRGB(0.84 + 0.3 * p.tone, 0.88 + 0.2 * p.tone, 0.8 + 0.25 * p.tone),
        )
      }
      for (const mesh of levels) {
        mesh.visible = mesh.count > 0
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      }
    }
  }
}

function tuft(kind) {
  const plant = new Plant(),
    rng = random(kind * 7 + 3)
  const base = new T.Color(0x4d6a22),
    pale = new T.Color(0x86993c)
  const blades = kind === 3 ? 7 : 11
  for (let i = 0; i < blades; i++) {
    const a = i * golden,
      r = 0.17 * Math.sqrt((i + 0.5) / blades)
    const h = (kind ? 0.2 : 0.3) + 0.19 * rng(),
      w = 0.011 + 0.006 * rng()
    const d = V(cos(a), 0, sin(a)),
      s = V(-sin(a), 0, cos(a))
    const p = d.clone().multiplyScalar(r)
    const mid = p
        .clone()
        .addScaledVector(d, h * 0.13)
        .add(V(0, h * 0.58, 0)),
      tip = p
        .clone()
        .addScaledVector(d, h * 0.45)
        .add(V(0, h, 0))
    const c = base.clone().lerp(pale, rng())
    const l = p.clone().addScaledVector(s, w),
      q = p.clone().addScaledVector(s, -w),
      ml = mid.clone().addScaledVector(s, w * 0.8),
      mq = mid.clone().addScaledVector(s, -w * 0.8)
    plant.tri(l, q, mq, d, c, 0)
    plant.tri(l, mq, ml, d, c, 0)
    plant.tri(ml, mq, tip, d, c, 0)
  }
  if (kind) {
    const petal = new T.Color([0, 0xf3efe2, 0xe9b63a, 0x7a72c4][kind])
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + kind,
        h = 0.3 + 0.1 * rng()
      const p = V(cos(a) * 0.12, h, sin(a) * 0.12)
      const root = V(p.x * 0.4, 0, p.z * 0.4)
      plant.tri(root, root.clone().add(V(0.012, 0, 0)), p, V(0, 1, 0), base, 0)
      for (let k = 0; k < 6; k++) {
        const t = (k / 6) * PI * 2
        const e = V(cos(t) * 0.042, 0.012, sin(t) * 0.042),
          f = V(cos(t + 0.8) * 0.034, 0.016, sin(t + 0.8) * 0.034)
        plant.tri(p, p.clone().add(f), p.clone().add(e), V(0, 1, 0), petal, 0)
      }
    }
  }
  return plant.build()
}
function nomotato(leaves, detail) {
  // The hard little crop that Hage lives on: low leaves over pale roots.
  const plant = new Plant(),
    rng = random(12)
  crown(
    plant,
    [{ x: 0, y: 0.2, z: 0, r: 0.24, flat: 0.8 }],
    leaves,
    detail ? 0.16 : 0.3,
    [0x37541f, 0x5b7f2c, 0x89a744],
    rng,
  )
  if (detail)
    puffs(
      plant,
      [
        { x: 0.13, y: 0.03, z: 0.1, r: 0.09 },
        { x: -0.12, y: 0.02, z: 0.08, r: 0.075 },
      ],
      [0x8a6a42, 0xb08e5c, 0xcaa970],
      1,
    )
  return plant.build()
}
/** Grass, flowers and crops in a ring that follows the traveler. */
export function meadowland(scene, material, plantMaterial) {
  const size = [9000, 900, 600, 500]
  const sets = size.map((n, k) => {
    const mesh = new T.InstancedMesh(tuft(k), material, n)
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.count = 0
    mesh.name = 'Meadow ' + k
    scene.add(mesh)
    return mesh
  })
  const crops = []
  for (const f of fields)
    for (let z = f.z - f.d / 2 + 1.4; z < f.z + f.d / 2 - 1; z += 0.9)
      for (let x = f.x - f.w / 2 + 1.4; x < f.x + f.w / 2 - 1; x += 0.72)
        crops.push([x + 0.1 * sin(z * 9 + x), z])
  // Whole plants close by, a few broad leaves in the rows further off.
  const rows = [nomotato(34, 1), nomotato(7, 0)].map((shape, k) => {
    const mesh = new T.InstancedMesh(shape, plantMaterial, crops.length)
    mesh.instanceColor = new T.InstancedBufferAttribute(
      new Float32Array(crops.length * 3).fill(1),
      3,
    )
    mesh.name = 'Nomotato fields ' + k
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.castShadow = !k
    mesh.visible = false
    scene.add(mesh)
    return mesh
  })
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = V(0, 1, 0)
  const planted = crops.map(([x, z], i) => {
    const s = 0.8 + 0.5 * ((sin(i * 91.7) + 1) / 2)
    return new T.Matrix4().compose(V(x, ground(x, z), z), q.setFromAxisAngle(up, i), V(s, s, s))
  })
  const farm = (x, z) => {
    const seen = hypot(x + 30, z + 605) < 260
    for (const mesh of rows) {
      mesh.visible = seen
      mesh.count = 0
    }
    if (!seen) return
    for (const [i, [u, v]] of crops.entries()) {
      const mesh = rows[hypot(u - x, v - z) < 22 ? 0 : 1]
      mesh.setMatrixAt(mesh.count++, planted[i])
    }
    for (const mesh of rows) mesh.instanceMatrix.needsUpdate = true
  }
  let at = null
  const mask = [0, 0, 0, 0]
  const seeded = (i, j, k) => {
    const v = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453
    return v - floor(v)
  }
  return ({ x, z }, density = 1) => {
    if (at && hypot(at.x - x, at.z - z) < 3) return
    at = { x, z }
    farm(x, z)
    for (const mesh of sets) mesh.count = 0
    // Close grass stands four times as thick as the grass at the rim.
    const step = 0.42 / Math.sqrt(density),
      reach = Math.ceil(40 / step)
    const ci = Math.round(x / step),
      cj = Math.round(z / step)
    for (let j = -reach; j <= reach; j++)
      for (let i = -reach; i <= reach; i++) {
        if (i * i + j * j > reach * reach) continue
        const a = ci + i,
          b = cj + j
        const away = hypot(i, j) * step
        if (away > 11 && seeded(a, b, 6) > 11 / away) continue
        const u = (a + seeded(a, b, 1)) * step,
          v = (b + seeded(a, b, 2)) * step
        const pick = seeded(a, b, 3)
        const lush = noise(u * 0.09, v * 0.09) + 0.5 * noise(u * 0.4, v * 0.4)
        if (pick > 0.72 + lush * 0.5) continue
        const h = ground(u, v)
        if (h < 2.4 || grade(u, v) > 0.72) continue
        cover(u, v, mask)
        if (mask[0] > 0.3 || mask[1] > 0.42 || mask[2] > 0.3 || mask[3] > 0.2 || blocked(u, v, 0.1))
          continue
        const bloom = noise(u * 0.055 + 40, v * 0.055) > 0.05 ? seeded(a, b, 4) : 1
        const mesh = sets[bloom < 0.07 ? 1 : bloom < 0.11 ? 2 : bloom < 0.14 ? 3 : 0]
        if (mesh.count >= mesh.instanceMatrix.count) continue
        const s = (0.5 + 0.5 * seeded(a, b, 5) + 0.24 * lush) * (1 + 0.012 * away)
        mesh.setMatrixAt(
          mesh.count++,
          m.compose(V(u, h - 0.02, v), q.setFromAxisAngle(up, pick * 40), V(s, s, s)),
        )
      }
    for (const mesh of sets) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
export const reachOf = (kind) => kinds[kind][1]
