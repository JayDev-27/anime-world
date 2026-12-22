import * as T from 'three'
import { random } from './math.js'

// Cuts are built from tapered locks over a closed scalp. Units are metres in
// the head bone's own space, with +Z forward and +X at the traveler's left.
// Fitted to the authored skull: both travelers share one head.
const skull = { y: 0.11, z: 0.0075, r: [0.0755, 0.101, 0.0935] }
export const scalps = {
  male: { ...skull, brow: 0.1015 },
  female: { ...skull, brow: 0.095 },
}
const { PI, sin, cos, max, min, abs, sign, hypot } = Math
const tau = 2 * PI
const mixed = (a, b, t) => a + (b - a) * t
const smooth = (t) => {
  const k = max(0, min(1, t))
  return k * k * (3 - 2 * k)
}

function builder(s) {
  const position = [],
    normal = [],
    shade = [],
    tip = [],
    index = []
  const center = [0, s.y, s.z]
  // Azimuth 0 faces forward. `f` runs from the crown (0) past the ear line
  // (PI / 2), then straight down beside the neck.
  const on = (a, f, k = 1) => {
    const low = max(0, f - PI / 2)
    const q = low ? 1 - 0.1 * smooth(low / 0.9) : sin(f)
    return [
      s.r[0] * k * sin(a) * q,
      s.y + s.r[1] * (low ? -low : k * cos(f)),
      s.z + s.r[2] * k * cos(a) * q,
    ]
  }
  const radial = (p) => {
    const n = p.map((v, i) => (v - center[i]) / s.r[i] ** 2)
    const l = hypot(...n) || 1
    return n.map((v) => v / l)
  }
  // Unit direction down the scalp away from the crown.
  const fall = (a, f) => {
    const p = on(a, f),
      d = on(a, f + 0.04).map((v, i) => v - p[i]),
      l = hypot(...d) || 1
    return d.map((v) => v / l)
  }
  // Light falls off toward the nape, and a soft band rounds the crown.
  const light = (p, k) =>
    k *
    (0.8 +
      0.2 * smooth((p[1] - s.y + 0.1) / 0.2) +
      0.26 * Math.exp(-(((p[1] - s.y - 0.062) / 0.013) ** 2)))

  function scalp(hairline, thickness = 1.12) {
    const start = position.length / 3,
      nu = 56,
      nv = 14
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const a = (i / nu) * tau - PI
        const f = mixed(0, hairline(a), j / nv)
        const p = on(a, f, mixed(thickness, 1.005, smooth((j - nv + 3) / 3)))
        position.push(...p)
        normal.push(...radial(p))
        shade.push(light(p, 0.78 + 0.07 * sin(a * 41 + j * 0.4)))
        tip.push(0)
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const k = start + j * (nu + 1) + i
        index.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2)
      }
  }

  // Sweep a flattened tube along points. Its broad side faces away from the
  // skull and its width swells before the tip.
  function tube(points, width, flat = 0.42, root = 0.5, tone = 1, tipFrom = 0.45, blunt = 0) {
    const n = points.length,
      m = 7,
      start = position.length / 3
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const a = points[max(0, i - 1)],
        b = points[min(n - 1, i + 1)]
      const d = b.map((v, j) => v - a[j]),
        l = hypot(...d) || 1
      const along = d.map((v) => v / l)
      const out = radial(points[i])
      const across = [
        along[1] * out[2] - along[2] * out[1],
        along[2] * out[0] - along[0] * out[2],
        along[0] * out[1] - along[1] * out[0],
      ]
      const q = hypot(...across) || 1
      for (let j = 0; j < 3; j++) across[j] /= q
      const up = [
        across[1] * along[2] - across[2] * along[1],
        across[2] * along[0] - across[0] * along[2],
        across[0] * along[1] - across[1] * along[0],
      ]
      const swell =
        t < 0.3 ? mixed(root, 1, smooth(t / 0.3)) : 1 - smooth((t - 0.3) / 0.7) * (1 - blunt)
      const w = max(0.0004, width * swell),
        h = w * flat
      for (let j = 0; j < m; j++) {
        const u = (j / m) * tau,
          x = cos(u),
          y = sin(u)
        const p = points[i].map((v, k) => v + across[k] * w * x + up[k] * h * y)
        position.push(...p)
        const f = across.map((v, k) => (v * x) / w + (up[k] * y) / h),
          g = hypot(...f) || 1
        normal.push(...f.map((v) => v / g))
        // A lit ridge along the outer face separates neighbouring locks.
        shade.push(light(p, tone * (0.86 + 0.2 * max(0, y) - 0.13 * abs(x))))
        tip.push(smooth((t - tipFrom) / (1 - tipFrom)))
      }
      if (i)
        for (let j = 0; j < m; j++) {
          const k = start + (i - 1) * m,
            r = (j + 1) % m
          index.push(k + j, k + m + j, k + r, k + r, k + m + j, k + m + r)
        }
    }
    // Close a blunt end.
    const last = start + (n - 1) * m
    for (let j = 1; j < m - 1; j++) index.push(last, last + j + 1, last + j)
  }

  // Lay a lock over the scalp from (a, f) to (a1, f1). `k` lifts it away from
  // the skull at the root, belly and tip.
  function lay(a, f, a1, f1, width, o = {}) {
    const { root = 1.1, belly = 1.2, end = 1.18, bend = 1.5 } = o
    const n = max(8, Math.ceil(abs(f1 - f) * 7))
    tube(
      Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n
        const k = mixed(mixed(root, belly, smooth(t * 2.2)), end, smooth((t - 0.5) * 2))
        const p = on(mixed(a, a1, t ** bend), mixed(f, f1, t), k)
        return f1 > 3 ? drape(p, a1) : p
      }),
      width,
      o.flat ?? 0.4,
      o.base ?? 0.62,
      o.tone,
      o.tipFrom,
      o.blunt,
    )
  }
  // A free lock leaves the scalp and curves from `out` toward `turn`.
  function spike(a, f, length, width, turn, o = {}) {
    const p = on(a, f, 1.02),
      n = radial(p),
      c = o.rise ?? 0.62
    const d = n.map((v, i) => v * (o.out ?? 0.75) + turn[i])
    tube(
      Array.from({ length: 9 }, (_, i) => {
        const t = i / 8
        return p.map((v, j) => v + length * (2 * t * (1 - t) * n[j] * c + t * t * d[j]))
      }),
      width,
      o.flat ?? 0.5,
      o.base ?? 0.85,
      o.tone,
    )
  }
  return {
    position,
    normal,
    shade,
    tip,
    index,
    on,
    radial,
    fall,
    tube,
    lay,
    spike,
    scalp,
    s,
  }
}

// Hanging hair rests outside the hood behind and over the chest in front.
function drape(p, a = p[2] < 0 ? PI : 0) {
  if (p[1] > 0.12) return p
  const t = smooth((0.12 - p[1]) / 0.15)
  if (abs(a) > 1.55) p[2] = min(p[2], mixed(p[2], -0.186, t))
  else p[2] = max(p[2], mixed(p[2], 0.124, smooth((0.03 - p[1]) / 0.1)))
  return p
}

// Hairline from the forehead, around the ear, to the nape.
const hairline = (a) => {
  const t = abs(a)
  if (t < 1.05) return mixed(0.9, 1.22, smooth((t - 0.35) / 0.7))
  if (t < 1.4) return mixed(1.22, 1.62, smooth((t - 1.05) / 0.35))
  return mixed(1.62, 2.42, smooth((t - 1.55) / 0.6))
}

// Fringe tips stop around the brow so the eyes stay readable.
function fringe(b, kind, rng, amount, volume) {
  const more = 0.16 * amount,
    lift = 0.05 * volume
  const o = (i) => ({
    belly: 1.2 + lift + 0.025 * (i & 1),
    end: 1.15 + 0.02 * (i & 1),
    tone: 0.94 + 0.1 * rng(),
  })
  if (kind === 'none') {
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.155
      comb(
        b,
        b.on(a, hairline(a) - 0.02, 1.03),
        b.on(PI - a * 0.9, 1, 1.17),
        0.0165,
        0.94 + 0.1 * rng(),
        1.17 + lift,
      )
    }
    return
  }
  if (kind === 'parted') {
    for (const k of [-1, 1])
      for (let i = 0; i < 5; i++)
        b.lay(k * (0.05 + i * 0.13), 0.3, k * (0.62 + i * 0.17), 1.5 + i * 0.17 + more, 0.0205, {
          ...o(i),
          belly: 1.23 + lift - i * 0.008,
          bend: 1.9,
        })
    return
  }
  const n = 8
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1
    let a = u * 1.06,
      a1 = a,
      f = 1.6 + 0.22 * abs(u) ** 2,
      width = 0.0195
    const extra = {}
    if (kind === 'natural') {
      a1 += 0.13 * sin(i * 2.3)
      f += 0.13 * sin(i * 1.7)
    } else if (kind === 'swept') {
      a = u * 0.9 + 0.32
      a1 = a - 0.62
      f = 1.56 + 0.2 * abs(a1) + 0.07 * (i & 1)
      width = 0.021
    } else if (kind === 'blunt') {
      f = 1.63 + 0.1 * abs(u) ** 3
      width = 0.0175
      extra.blunt = 0.74
    } else if (kind === 'long') {
      const middle = i === n / 2
      f = middle ? 2.02 : 1.55 + 0.42 * abs(u)
      a1 += middle ? 0.05 : 0.2 * sign(u)
      width = middle ? 0.0145 : 0.0195
    }
    b.lay(a * 0.85, 0.28, a1, f + more, width, { ...o(i), ...extra })
  }
}
// Locks in front of the ears close the gap between fringe and sides.
function sidelocks(b, end, width, o = {}) {
  for (const k of [-1, 1])
    for (let i = 0; i < 3; i++)
      b.lay(k * (0.95 + i * 0.16), 0.5, k * (1.14 + i * 0.13), end + i * 0.05, width, {
        belly: 1.2 + 0.015 * i,
        end: 1.12,
        tone: 0.96 + 0.04 * i,
        ...o,
      })
}

// Rows of overlapping locks. Each is [from, to, count, width, options].
function shell(b, rng, rows) {
  rows.forEach(([f, f1, count, width, o = {}], row) => {
    const open = o.open ?? 1.1
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5 * (row % 2) + (rng() - 0.5) * 0.3) / count
      // Spread the row over the part of the head behind `open`.
      let a = PI + (u - 0.5) * 2 * (PI - open)
      if (a > PI) a -= tau
      b.lay(
        a,
        f,
        a + (o.turn ?? 0) * (0.7 + 0.6 * rng()),
        f1 + (rng() - 0.5) * (o.ragged ?? 0.24),
        width * (0.92 + 0.16 * rng()),
        {
          tone: 0.92 + 0.14 * rng(),
          ...o,
        },
      )
    }
  })
}
// Scatter free locks evenly from crown to nape so they never form rings.
function burst(b, rng, count, length, width, turn) {
  for (let i = 0; i < count; i++) {
    const f = Math.acos(1 - ((i + 0.4) / count) * 1.42) * (0.95 + 0.1 * rng())
    let a = (i * 2.39996 + 0.35 * (rng() - 0.5)) % tau
    if (a > PI) a -= tau
    if (abs(a) < 0.95 && f > 0.75) continue
    if (f > hairline(a) + 0.05) continue
    // Fullest at the crown, close and low at the neck.
    const low = smooth((f - 0.7) / 1.2)
    b.spike(
      a,
      f,
      length * (0.82 + 0.36 * rng()) * (1 - 0.3 * low),
      width * (1 - 0.2 * low),
      turn(a, f, low),
      {
        out: 0.8 - 0.42 * low,
        rise: 0.62 - 0.2 * low,
        tone: 0.92 + 0.15 * rng(),
      },
    )
  }
}

// Combed hair follows the scalp to a tie.
function comb(b, from, to, width, tone, rest = 1.16) {
  const c = [0, b.s.y, b.s.z]
  b.tube(
    Array.from({ length: 11 }, (_, i) => {
      const t = i / 10
      const q = from.map((v, j) => mixed(v, to[j], t))
      const deep = hypot(...q.map((v, j) => (v - c[j]) / b.s.r[j]))
      const k = mixed(1.04, rest, smooth(t * 3))
      return deep < k ? q.map((v, j) => c[j] + ((v - c[j]) * k) / deep) : q
    }),
    width,
    0.34,
    0.7,
    tone,
    2,
    0.6,
  )
}
function combed(b, rng, targets) {
  const n = 40
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * tau - PI
    const near = (t) => hypot(t[0] - sin(a) * 0.08, t[2] - cos(a) * 0.08)
    const target = targets.reduce((best, t) => (near(t) < near(best) ? t : best))
    comb(b, b.on(a, hairline(a) - 0.03, 1.02), target, 0.0155, 0.93 + 0.12 * rng())
  }
}
function tie(b, at, r = 0.017) {
  const points = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * tau
    return [at[0] + r * cos(a), at[1] + r * sin(a) * 0.8, at[2] + 0.004 * sin(a)]
  })
  b.tube(points, 0.0055, 0.9, 1, 0.42, 2, 1)
}
function tail(b, rng, at, dir, length, width, count = 9, spread = 0.36) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * tau
    let p = [...at]
    let d = [
      dir[0] + spread * cos(a),
      dir[1] + spread * 0.5 * sin(a),
      dir[2] - spread * 0.4 * abs(sin(a)),
    ]
    const points = [p],
      n = 11,
      step = (length * (0.86 + 0.2 * rng())) / n
    for (let j = 1; j <= n; j++) {
      d[1] -= 0.34
      // Strands regather behind the back instead of fanning out for ever.
      d[0] -= (p[0] - at[0] - dir[0] * 0.05) * 4
      const l = hypot(...d) || 1
      d = d.map((v) => v / l)
      p = p.map((v, k) => v + d[k] * step)
      drape(p)
      points.push([...p])
    }
    b.tube(points, width, 0.55, 0.6, 0.9 + 0.17 * rng(), 0.5)
  }
}
function braid(b, at, points, r) {
  // Interlocked lobes, alternating sides along a curve.
  for (let i = 0; i < points.length - 1; i++) {
    const [p, q] = [points[i], points[i + 1]],
      s = i % 2 ? 1 : -1,
      k = r * (1 - (0.45 * i) / points.length)
    const lobe = Array.from({ length: 6 }, (_, j) => {
      const t = j / 5
      return [
        mixed(p[0], q[0], t * 1.6 - 0.3) + s * k * (0.9 - 1.5 * t),
        mixed(p[1], q[1], t * 1.6 - 0.3),
        mixed(p[2], q[2], t) + k * 0.45 * sin(t * PI) * sign(p[2] || 1),
      ]
    })
    b.tube(lobe, k * 0.92, 0.72, 0.55, i % 2 ? 1.04 : 0.92, 2, 0.35)
  }
  const end = points.at(-1)
  b.tube(
    Array.from({ length: 5 }, (_, i) => [end[0], end[1] - i * 0.011, end[2]]),
    r * 0.62,
    0.8,
    0.4,
    1,
    0,
  )
}

export const cuts = [
  'crop',
  'spikes',
  'windswept',
  'crest',
  'curls',
  'bob',
  'layers',
  'long',
  'ponytail',
  'twintails',
  'bun',
  'braids',
  'shaved',
]
export function hairstyle(slot, look) {
  const s = scalps[slot],
    b = builder(s),
    rng = random(77)
  const style = look.style
  const amount = look.hairLength,
    volume = look.hairVolume
  const size = 1 + 0.42 * amount,
    full = 1 + 0.18 * volume,
    lift = 0.055 * volume
  const kind = look.fringe
  const thick = 1.1 + 0.04 * volume
  const lay = (o = {}) => ({ belly: 1.2 + lift, end: 1.2 + lift, ...o })
  if (style === 'shaved') {
    b.scalp(hairline, 1.035)
  } else if (style === 'crop') {
    b.scalp(hairline, thick)
    const more = 0.22 * amount
    shell(b, rng, [
      [1.55, 2.4 + more, 13, 0.0175, lay({ open: 1.7, belly: 1.13, end: 1.16 })],
      [1, 2.1 + more, 17, 0.021 * full, lay({ open: 1.42, end: 1.26 + lift })],
      [0.5, 1.6 + more, 15, 0.024 * full, lay({ open: 1.12, belly: 1.23 + lift, end: 1.3 + lift })],
      [
        0.04,
        1.05 + more,
        11,
        0.026 * full,
        lay({ open: 0.7, belly: 1.25 + lift, end: 1.33 + lift, turn: 0.35 }),
      ],
    ])
    sidelocks(b, 1.92 + more, 0.0155)
    fringe(b, kind, rng, amount, volume)
  } else if (style === 'spikes') {
    b.scalp(hairline, thick)
    shell(b, rng, [[1.5, 2.45, 13, 0.0185, lay({ open: 1.65, belly: 1.14, end: 1.2 })]])
    burst(b, rng, 54, 0.098 * size, 0.029 * full, (a, f, low) =>
      b.fall(a, f).map((v) => v * (0.4 + 0.45 * low)),
    )
    sidelocks(b, 1.95, 0.0165)
    fringe(b, kind, rng, amount, volume)
  } else if (style === 'windswept') {
    b.scalp(hairline, thick)
    shell(b, rng, [
      [1.45, 2.4, 13, 0.0185, lay({ open: 1.65, belly: 1.14, end: 1.2, turn: -0.3 })],
      [0.5, 1.8, 15, 0.024 * full, lay({ open: 1.1, turn: -0.5, end: 1.27 + lift })],
    ])
    burst(b, rng, 50, 0.098 * size, 0.0275 * full, (a, f, low) =>
      b.fall(a, f).map((v, i) => v * (0.5 + 0.3 * low) + [-0.62, 0.02, -0.3][i] * (1 - 0.4 * low)),
    )
    sidelocks(b, 1.95, 0.0165)
    fringe(b, kind === 'natural' ? 'swept' : kind, rng, amount, volume)
  } else if (style === 'crest') {
    b.scalp(hairline, 1.035)
    for (let i = 0; i < 15; i++) {
      const t = i / 14,
        f = mixed(0.78, -2.05, t)
      for (const k of [-1, 0, 1])
        b.spike(
          f > 0 ? k * 0.2 : PI + k * 0.12,
          abs(f) + 0.02,
          (0.075 + 0.05 * sin(PI * min(1, t * 1.25))) * size,
          0.0215 * full,
          [k * 0.05, 0.12, -0.38],
          { out: 0.92, tone: 0.93 + 0.12 * rng() },
        )
    }
  } else if (style === 'curls') {
    b.scalp(hairline, thick + 0.04)
    const count = 176
    for (let i = 0; i < count; i++) {
      // Even spacing over the scalp, leaving the face clear.
      const f = Math.acos(1 - (i / count) * 1.72),
        a = ((i * 2.39996) % tau) - PI
      const clear = kind === 'none' ? 0.95 : 1.42 + 0.1 * amount
      if (abs(a) < 1.02 && f > clear) continue
      if (f > hairline(a) + 0.12 && f > clear) continue
      const r = (0.0185 + 0.0055 * rng()) * full * (1 + 0.22 * amount)
      const c = b.on(a, f, 1.14 + lift + 0.1 * rng())
      const out = b.radial(c),
        turn = rng() * tau
      const x = [out[2], 0, -out[0]],
        l = hypot(...x) || 1
      const u = x.map((v) => v / l),
        w = [out[1] * u[2], out[2] * u[0] - out[0] * u[2], -out[1] * u[0]]
      b.tube(
        Array.from({ length: 13 }, (_, j) => {
          const t = j / 12,
            q = turn + t * 8.2,
            k = r * (1 - 0.5 * t)
          return c.map((v, n) => v + (u[n] * cos(q) + w[n] * sin(q)) * k + out[n] * t * r * 1.1)
        }),
        r * 0.62,
        0.85,
        0.6,
        0.9 + 0.18 * rng(),
        0.5,
        0.3,
      )
    }
  } else if (style === 'bob' || style === 'layers' || style === 'long') {
    b.scalp(hairline, thick)
    const drop =
      { bob: 2.86, layers: 3.35, long: 4.9 }[style] +
      { bob: 0.42, layers: 0.7, long: 1.3 }[style] * amount
    const blunt = { bob: 0.62, layers: 0, long: 0.3 }[style]
    const end = style === 'layers' ? 1.28 : 1.12
    const hang = (o) =>
      lay({
        blunt,
        end: end + lift,
        ragged: style === 'bob' ? 0.06 : 0.34,
        ...o,
      })
    shell(b, rng, [
      [1.25, drop - 0.08, 19, 0.0225 * full, hang({ open: 1.5, belly: 1.14 })],
      [0.65, drop, 21, 0.0245 * full, hang({ open: 1.3 })],
      [
        0.05,
        drop - 0.03,
        17,
        0.0265 * full,
        hang({ open: 1.12, belly: 1.25 + lift, end: end + 0.06 + lift }),
      ],
      ...(style === 'layers'
        ? [
            [0.1, 1.95, 13, 0.0245 * full, lay({ open: 1, belly: 1.3 + lift, end: 1.42 + lift })],
            [
              0.4,
              2.6,
              15,
              0.0235 * full,
              lay({ open: 1.15, belly: 1.27 + lift, end: 1.42 + lift }),
            ],
          ]
        : []),
    ])
    sidelocks(b, style === 'bob' ? drop - 0.12 : mixed(2.7, drop, 0.45), 0.0185, { blunt })
    fringe(b, kind === 'natural' && style === 'bob' ? 'blunt' : kind, rng, amount * 0.5, volume)
  } else {
    b.scalp(hairline, thick - 0.015)
    if (style === 'ponytail') {
      const at = [0, s.y + 0.066, s.z - 0.108]
      combed(b, rng, [at])
      tie(b, at)
      tail(b, rng, [at[0], at[1], at[2] - 0.004], [0, 0.5, -1], 0.31 * size, 0.0245 * full, 10)
    } else if (style === 'twintails') {
      const ties = [-1, 1].map((k) => [k * 0.093, s.y + 0.05, s.z - 0.035])
      combed(b, rng, ties)
      for (const at of ties) {
        tie(b, at, 0.015)
        tail(b, rng, at, [sign(at[0]) * 1.1, 0.42, -0.4], 0.31 * size, 0.021 * full, 8, 0.34)
      }
    } else if (style === 'bun') {
      const at = [0, s.y + 0.112, s.z - 0.04]
      combed(b, rng, [at])
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * tau,
          r = 0.034 * full * (1 + 0.3 * amount)
        b.tube(
          Array.from({ length: 9 }, (_, j) => {
            const t = (j / 8) * PI
            return [
              at[0] + cos(a + t * 0.55) * r * sin(t) * 0.92,
              at[1] + 0.028 - cos(t) * r * 0.95,
              at[2] + sin(a + t * 0.55) * r * sin(t) * 0.92,
            ]
          }),
          0.0175 * full,
          0.6,
          0.7,
          0.9 + 0.17 * rng(),
          2,
          0.5,
        )
      }
      tie(b, [at[0], at[1] + 0.001, at[2]], 0.02)
    } else {
      const ties = [-1, 1].map((k) => [k * 0.076, s.y - 0.082, s.z - 0.03])
      combed(b, rng, ties)
      for (const [x, y, z] of ties) {
        const k = sign(x),
          n = Math.round(9 + 4 * amount)
        const points = Array.from({ length: n }, (_, i) => {
          const t = i / (n - 1)
          return [
            x + k * 0.026 * smooth(t * 2.4),
            y - t * 0.225 * size,
            mixed(z, 0.122, smooth(t * 1.9)),
          ]
        })
        braid(b, [x, y, z], points, 0.0245 * full)
      }
    }
    fringe(b, kind, rng, amount * 0.5, volume)
    if (kind !== 'none') sidelocks(b, 2.35 + 0.3 * amount, 0.0125)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(b.position, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(b.normal, 3))
  g.setIndex(b.index)
  return { geometry: g, shade: b.shade, tip: b.tip }
}
