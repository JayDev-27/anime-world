import * as T from 'three/webgpu'
import { gold, skin } from './figure.js'
import { random } from '../maps/plan.js'

// Cut and sewn from measurements in docs/black-clover-study.md. Everything here
// draws on a Body, in metres from the bone it belongs to.
const { sin, cos, abs, max, min, PI } = Math
const tau = PI * 2,
  golden = 2.39996
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (v, a, b) => {
  const t = min(1, max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const pair = [-1, 1]
const darker = (c, k) => new T.Color(c).multiplyScalar(k).getHex()

const trunk = {
  m: [
    [-0.08, 0.148, 0.11],
    [0, 0.152, 0.112],
    [0.08, 0.142, 0.104],
    [0.16, 0.146, 0.106],
    [0.24, 0.161, 0.116, 0.003],
    [0.32, 0.173, 0.123, 0.004],
    [0.38, 0.186, 0.116],
    [0.43, 0.19, 0.096],
    [0.468, 0.142, 0.077],
    [0.487, 0.084, 0.066],
    [0.502, 0.062, 0.06],
  ],
  f: [
    [-0.08, 0.16, 0.12],
    [0, 0.149, 0.109],
    [0.08, 0.121, 0.092],
    [0.16, 0.122, 0.093],
    [0.24, 0.138, 0.11, 0.009],
    [0.31, 0.147, 0.123, 0.014],
    [0.37, 0.15, 0.103, 0.004],
    [0.43, 0.156, 0.083],
    [0.468, 0.114, 0.067],
    [0.487, 0.068, 0.057],
    [0.502, 0.054, 0.053],
  ],
}
const level = (list, y) => {
  let i = 1
  while (i < list.length - 1 && list[i][0] < y) i++
  const a = list[i - 1],
    b = list[i],
    t = min(1, max(0, (y - a[0]) / (b[0] - a[0])))
  return [y, lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3] ?? 0, b[3] ?? 0, t)]
}
/** The trunk, or cloth over it, between two heights. */
export function torso(
  b,
  sex,
  tint,
  { from = -0.08, to = 0.502, grow = 0, girth = 1, gap = 0, ...o } = {},
) {
  const list = trunk[sex],
    n = b.fine ? 10 : 5
  const levels = Array.from({ length: n + 1 }, (_, i) => {
    const [y, w, d, z] = level(list, lerp(from, to, i / n))
    const k = girth > 1 ? 1 + (girth - 1) * smooth(y, 0.45, 0.2) : girth
    return [y, w * k + grow, d * k + grow, z + (girth > 1 ? 0.03 * (girth - 1) * 3 : 0)]
  })
  b.rings('chest', tint, levels, { square: 0.9, from: gap / 2, span: tau - gap, ...o })
}
const front = (sex, x, y, grow = 0) => {
  const [, w, d, z] = level(trunk[sex], y)
  return z + (d + grow) * Math.sqrt(max(0, 1 - (x / (w + grow)) ** 2)) ** 0.9
}
/** The bare body under the clothes: only what can show. */
export function flesh(
  b,
  sex,
  tone,
  { arms = true, legs = false, feet = false, chest = false } = {},
) {
  const neck = sex === 'm' ? 0.053 : 0.044
  b.rings('chest', tone, [
    [0.44, neck * 1.5, neck * 1.3],
    [0.49, neck * 1.05],
    [0.58, neck, neck, 0.008],
  ])
  if (chest) torso(b, sex, tone, { from: 0.03 })
  for (const s of pair) {
    if (arms)
      b.sleeve(s, tone, [
        [-0.026, 0.008],
        [-0.02, 0.03],
        [-0.006, 0.047],
        [0.04, 0.054, 0.056],
        [0.12, 0.048, 0.051],
        [0.22, 0.04, 0.042],
        [0.29, 0.037, 0.04],
        [0.35, 0.041, 0.042],
        [0.45, 0.032, 0.033],
        [0.545, 0.024, 0.029],
      ])
    hand(b, s, tone)
    if (legs)
      b.leg(s, tone, [
        [-0.02, 0.085, 0.092],
        [0.12, 0.082, 0.088],
        [0.28, 0.066, 0.072],
        [0.42, 0.051, 0.055],
        [0.5, 0.05, 0.053, -0.002],
        [0.58, 0.054, 0.058, -0.01],
        [0.7, 0.044, 0.047, -0.008],
        [0.84, 0.032, 0.037],
        [0.9, 0.034, 0.042],
      ])
    if (feet) foot(b, s, tone, true)
  }
}
function hand(b, s, tone) {
  const k = s < 0 ? 'handR' : 'handL'
  if (!b.fine) return b.ball(k, tone, 0, -0.07, 0.004, 0.02, 0.06, 0.036)
  b.ball(k, tone, 0, -0.042, 0.002, 0.0175, 0.047, 0.035)
  for (let i = 0; i < 4; i++) {
    const z = 0.027 - i * 0.0175,
      n = [0.068, 0.075, 0.07, 0.056][i]
    b.seam(
      k,
      tone,
      [
        [0, -0.07, z],
        [-s * 0.004, -0.076 - n * 0.5, z * 1.04],
        [-s * 0.021, -0.076 - n, z * 1.02 + 0.004],
      ],
      0.0084 - i * 0.0005,
    )
    b.ball(k, tone, -s * 0.021, -0.076 - n, z * 1.02 + 0.004, 0.0082)
  }
  b.seam(
    k,
    tone,
    [
      [0, -0.03, 0.026],
      [-s * 0.009, -0.058, 0.043],
      [-s * 0.018, -0.088, 0.046],
    ],
    0.0098,
  )
  b.ball(k, tone, -s * 0.018, -0.089, 0.046, 0.0096)
}
function foot(b, s, tint, bare = false, sole = 0x2a211d) {
  const k = s < 0 ? 'footR' : 'footL'
  b.loft(k, tint, [
    [-0.084, 0.014, -0.06, -0.018],
    [-0.074, 0.034, -0.068, 0.02],
    [-0.03, 0.04, -0.068, 0.052],
    [0.03, 0.041, -0.068, 0.034],
    [0.09, 0.047, -0.068, 0.002],
    [0.145, 0.043, -0.068, -0.018],
    [0.18, 0.024, -0.064, -0.028],
    [0.188, 0.004, -0.05, -0.038],
  ])
  if (!bare)
    b.loft(k, sole, [
      [-0.088, 0.02, -0.0705, -0.05],
      [-0.06, 0.041, -0.0705, -0.05],
      [0.03, 0.044, -0.0705, -0.056],
      [0.1, 0.051, -0.0705, -0.056],
      [0.18, 0.03, -0.0705, -0.054],
      [0.194, 0.006, -0.0705, -0.056],
    ])
  else if (b.fine)
    for (let i = 0; i < 5; i++)
      b.ball(
        k,
        tint,
        s * (0.03 - i * 0.0155) * -1,
        -0.055,
        0.172 - abs(i - 0.6) * 0.007,
        0.0092,
        0.01,
        0.017,
      )
}
export function shirt(
  b,
  sex,
  tint,
  { to = 0.485, hem, from = hem ? -0.08 : 0.01, grow = 0.012, girth } = {},
) {
  torso(b, sex, tint, { from, to, grow, girth, fold: 0.012 })
  if (hem)
    b.skirt(tint, [
      [-hem, 0.212 + hem * 0.1, 0.162 + hem * 0.09],
      [-min(0.07, hem * 0.6), 0.207, 0.153],
      [0.03, 0.162 + grow, 0.126 + grow],
    ])
}
/** Sleeves to a given distance: 0.2 is short, 0.53 reaches the wrist. */
export function sleeves(
  b,
  tint,
  { to = 0.53, loose = 0.01, flare = 0, cuff, puff = 0, only } = {},
) {
  for (const s of only ? [only] : pair) {
    const list = [],
      n = b.fine ? 8 : 3
    // The cap of the shoulder is round, not a pipe.
    for (const [y, r] of [
      [-0.03, 0.008],
      [-0.024, 0.034],
      [-0.01, 0.05],
    ])
      list.push([y, r + (loose + puff * 0.2) * (r / 0.057)])
    for (let i = 0; i <= n; i++) {
      const y = lerp(0.012, to, i / n),
        t = i / n
      const arm = y < 0.05 ? 0.057 : lerp(0.054, 0.032, (y - 0.05) / 0.5)
      const r = arm + loose + flare * t ** 2.4 + puff * sin(PI * min(1, t * 1.05))
      list.push([y, r, r * 1.05])
    }
    b.sleeve(s, tint, list, { fold: 0.018 })
    if (cuff !== undefined) {
      const r = list.at(-1)[1] + 0.005
      b.sleeve(s, cuff, [
        [to - 0.05, r],
        [to - 0.045, r + 0.003],
        [to + 0.004, r + 0.003],
        [to + 0.008, r - 0.004],
      ])
    }
  }
}
export function trousers(b, tint, { to = 0.86, loose = 0, gather = false, cuff } = {}) {
  b.rings('hips', tint, [
    [-0.1, 0.06, 0.07, -0.004],
    [-0.075, 0.13, 0.106, -0.004],
    [-0.03, 0.166 + loose * 0.4, 0.13 + loose * 0.4, -0.002],
    [0.045, 0.168, 0.13],
    [0.06, 0.156, 0.117],
  ])
  for (const s of pair) {
    const base = [
      [-0.03, 0.082, 0.1],
      [0.08, 0.093, 0.103],
      [0.22, 0.083, 0.09],
      [0.36, 0.067, 0.073],
      [0.44, 0.062, 0.068],
      [0.55, 0.064, 0.07, -0.007],
      [0.68, 0.056, 0.062, -0.006],
      [0.86, 0.046, 0.054],
    ]
    const n = b.fine ? 9 : 4,
      list = []
    for (let i = 0; i <= n; i++) {
      const y = lerp(-0.03, to, i / n)
      let j = 1
      while (j < base.length - 1 && base[j][0] < y) j++
      const p = base[j - 1],
        q = base[j],
        t = (y - p[0]) / (q[0] - p[0])
      const more = loose * smooth(y, 0, 0.2) * (gather && i === n ? 0.1 : 1)
      list.push([
        y,
        lerp(p[1], q[1], t) + more,
        lerp(p[2], q[2], t) + more,
        lerp(p[3] ?? 0, q[3] ?? 0, t),
      ])
    }
    b.leg(s, tint, list, { fold: 0.014 })
    if (cuff !== undefined) {
      const [y, w, d] = list.at(-1)
      b.leg(s, cuff, [
        [y - 0.03, w + 0.004, d + 0.004],
        [y - 0.02, w + 0.009, d + 0.009],
        [y + 0.012, w + 0.007, d + 0.007],
      ])
    }
  }
}
/** Boots reach `top` metres up the leg. */
export function boots(b, tint, { top = 0.3, trim, cuff = 0, heel = 0, sole, loose = 0 } = {}) {
  for (const s of pair) {
    foot(b, s, tint, false, sole)
    const k = s < 0 ? 'footR' : 'footL'
    const up = 0.957 - top
    const at = (y) => 0.048 + loose + 0.022 * smooth(y, 0.87, 0.58)
    b.leg(s, tint, [
      [up, at(up) + cuff, at(up) * 1.08 + cuff, -0.004],
      [up + 0.03, at(up) + cuff * 0.6, at(up) * 1.08 + cuff * 0.6, -0.004],
      [lerp(up, 0.88, 0.5), at(lerp(up, 0.88, 0.5)), at(lerp(up, 0.88, 0.5)) * 1.1, -0.006],
      [0.86, 0.044 + loose, 0.056 + loose],
      [0.905, 0.044, 0.062],
    ])
    if (trim !== undefined)
      b.leg(s, trim, [
        [up - 0.004, at(up) + cuff + 0.004, at(up) * 1.08 + cuff + 0.004, -0.004],
        [up + 0.02, at(up) + cuff + 0.005, at(up) * 1.08 + cuff + 0.005, -0.004],
      ])
    if (heel) b.box(k, sole ?? 0x2a211d, 0, -0.056, -0.058, 0.05, 0.03, 0.045)
  }
}
export const shoes = (b, tint, sole) => {
  for (const s of pair) foot(b, s, tint, false, sole)
}
export function sandals(b, tone, strap, high = 0) {
  for (const s of pair) {
    foot(b, s, tone, true)
    const k = s < 0 ? 'footR' : 'footL'
    b.loft(k, 0x7a5434, [
      [-0.088, 0.03, -0.0715, -0.06],
      [0.05, 0.046, -0.0715, -0.06],
      [0.15, 0.05, -0.0715, -0.06],
      [0.196, 0.02, -0.0715, -0.06],
    ])
    for (const z of [0.05, 0.1])
      b.seam(
        k,
        strap,
        [-1, -0.5, 0, 0.5, 1].map((t) => [
          t * 0.05,
          -0.06 + (z < 0.08 ? 0.08 : 0.062) * (1 - t * t),
          z,
        ]),
        0.005,
      )
    for (let i = 0; i < high; i++)
      b.leg(s, strap, [
        [0.86 - i * 0.05, 0.036 + i * 0.003, 0.043 + i * 0.003],
        [0.876 - i * 0.05, 0.037 + i * 0.003, 0.044 + i * 0.003],
      ])
  }
}
export function belt(
  b,
  sex,
  tint,
  { y = 0.03, tall = 0.045, buckle = gold, grow = 0.022, girth } = {},
) {
  torso(b, sex, tint, { from: y, to: y + tall, grow, girth })
  if (buckle && b.fine) {
    const z = front(sex, 0, y, grow) * (girth ?? 1)
    b.box('chest', buckle, 0, y + tall / 2, z + 0.004, 0.056, tall * 1.25, 0.01)
    b.box('chest', tint, 0, y + tall / 2, z + 0.008, 0.032, tall * 0.7, 0.008)
  }
}
/** A strap slung low across the hips. */
export function sash(b, tint, lift = 0.05, r = 0.012) {
  b.seam(
    'hips',
    tint,
    Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * tau
      return [0.176 * sin(a), 0.02 + lift * sin(a), 0.136 * cos(a)]
    }),
    r,
    true,
  )
}
/** The grimoire in its pouch, on the belt of everyone with magic. */
export function grimoire(b, side, cover, pouch = 0x6d4128) {
  const x = side * 0.185
  b.box('hips', pouch, x, -0.055, 0.02, 0.058, 0.16, 0.125, [0, 0, side * 0.08])
  b.box('hips', cover, x + side * 0.004, -0.02, 0.02, 0.046, 0.17, 0.108, [0, 0, side * 0.08])
  if (b.fine) {
    b.box('hips', 0xf1e6cb, x + side * 0.004, 0.066, 0.022, 0.034, 0.004, 0.098, [
      0,
      0,
      side * 0.08,
    ])
    b.box('hips', darker(pouch, 0.7), x + side * 0.03, -0.03, 0.02, 0.006, 0.09, 0.128, [
      0,
      0,
      side * 0.08,
    ])
    b.ball('hips', gold, x + side * 0.036, -0.055, 0.02, 0.005, 0.011, 0.011)
  }
}
export function bag(b, side, tint, { size = 1, y = -0.08, strap = true } = {}) {
  const x = side * 0.2
  b.box('hips', tint, x, y, 0.02, 0.07 * size, 0.15 * size, 0.18 * size)
  b.box(
    'hips',
    darker(tint, 0.76),
    x + side * 0.022,
    y + 0.045 * size,
    0.02,
    0.06 * size,
    0.07 * size,
    0.186 * size,
  )
  if (strap)
    b.seam(
      'chest',
      darker(tint, 0.7),
      [
        [x, y + 0.07, 0.05],
        [side * 0.12, 0.2, 0.135],
        [-side * 0.06, 0.4, 0.128],
        [-side * 0.12, 0.475, 0],
        [-side * 0.04, 0.38, -0.13],
        [side * 0.12, 0.16, -0.13],
        [x, y + 0.07, -0.02],
      ],
      0.011,
    )
}

// ---- Robes and capes ----
const mantle = (b, { long = 0.3, wide = 0, folds = 1 } = {}) => {
  const w = b.shoulder
  // From the hem (0) to the neck (1).
  const line = [
    [0.47 - long, w + 0.118 + wide, 0.206 + wide * 0.8, 0],
    [0.47 - long * 0.62, w + 0.108 + wide * 0.6, 0.188 + wide * 0.5, 0],
    [0.424, w + 0.094, 0.158, 0],
    [0.474, w + 0.044, 0.126, -0.002],
    [0.503, 0.13, 0.1, 0],
    [0.516, 0.082, 0.082, 0.004],
  ]
  return (a, t, lift = 0) => {
    const k = min(0.9999, max(0, t)) * (line.length - 1),
      i = Math.floor(k),
      u = k - i
    const m = (j) => lerp(line[i][j], line[i + 1][j], u)
    const f = 1 + 0.034 * folds * (1 - t) ** 1.2 * (cos(a * 7 + 0.4) + 0.55 * cos(a * 12 + 1.9))
    return [(m(1) + lift) * f * sin(a), m(0), m(3) + (m(2) + lift) * f * cos(a)]
  }
}
/** The short robe of a Magic Knight, open at one side, with a hood behind it. */
export function robe(b, tint, o = {}) {
  const { trim = gold, slit = -0.34, hood = true, fur, collar = tint, crest, lining } = o
  const at = mantle(b, o)
  const cols = b.fine ? 44 : 14,
    rows = b.fine ? 12 : 4
  const weigh = b.drape(o.give ?? 0.6)
  b.sheet('chest', tint, cols, rows, (u, v) => at(slit + 0.02 + (tau - 0.04) * u, v), {
    weigh,
    shade: (x, y, z, i) => {
      const a = ((i % (cols + 1)) / cols) * tau + slit
      return 0.95 + 0.09 * cos(a * 7 + 0.4)
    },
  })
  if (lining !== undefined || b.fine)
    b.sheet(
      'chest',
      lining ?? darker(tint, 0.72),
      cols,
      3,
      (u, v) => at(slit + tau * u, v * 0.7, -0.006),
      {
        weigh,
      },
    )
  const n = b.fine ? 46 : 14
  if (trim !== null) {
    b.seam(
      'chest',
      trim,
      Array.from({ length: n }, (_, i) => at((i / n) * tau, 0.012, 0.002)),
      0.0052,
      true,
      {
        weigh,
      },
    )
    b.seam(
      'chest',
      trim,
      Array.from({ length: 9 }, (_, i) => at(slit, i / 9, 0.004)),
      0.0052,
      false,
      {
        weigh,
      },
    )
    if (b.fine) {
      const [x, y, z] = at(slit, 0.72, 0.01)
      b.ball('chest', trim, x, y, z, 0.0125, 0.0125, 0.008)
    }
  }
  if (hood) {
    b.rings(
      'chest',
      collar,
      [
        [0.452, 0.128, 0.118, -0.012],
        [0.492, 0.137, 0.128, -0.012],
        [0.53, 0.118, 0.114, -0.012],
        [0.556, 0.086, 0.084, -0.006],
        [0.53, 0.07, 0.07, 0.002],
      ],
      { fold: 0.025 },
    )
    // The hood lies flat and comes to a soft point between the shoulders.
    b.lock('chest', collar, [0, 0.53, -0.09], [0, 0.5, -0.225], [0, 0.26, -0.19], 0.15, 0.052, {
      shade: () => 1,
    })
  }
  if (fur !== undefined) {
    const m = b.fine ? 30 : 12
    for (let i = 0; i < m * 2; i++) {
      const a = (i / m) * PI,
        o2 = i % 2
      const [x, , z] = at(a, 0.86, 0.012)
      b.lock(
        'chest',
        fur,
        [x * 0.72, 0.51 + 0.012 * o2, z * 0.72],
        [x * 1.02, 0.54 - 0.03 * o2, z * 1.02],
        [x * 1.2, 0.47 - 0.05 * o2, z * 1.22],
        0.03,
        0.018,
      )
    }
  }
  crest?.(
    b,
    (x, y, lift = 0.006) => {
      // The mark sits on the wearer's left breast.
      const p = at(0.5 + x * 3.1, 0.3 + y * 1.75, lift)
      return p
    },
    { weigh },
  )
  return at
}
const mirror = (half) => [...half, ...[...half].reverse().map(([x, y]) => [-x, y])]
/** A bull's head, horns and all, in gold on black. */
export function bull(b, place, o) {
  const size = 0.062
  const paint = (tint, half, lift) =>
    b.patch(
      'chest',
      tint,
      mirror(half).map(([x, y]) => [x * size, y * size]),
      (x, y) => place(x, y, lift),
      o,
    )
  paint(
    gold,
    [
      [0.02, -1.15],
      [0.26, -1.05],
      [0.4, -0.72],
      [0.36, -0.3],
      [0.6, 0.02],
      [0.66, 0.24],
      [0.98, 0.42],
      [0.86, 1.1],
      [0.58, 0.72],
      [0.3, 0.62],
      [0.02, 0.7],
    ],
    0.007,
  )
  if (!b.fine) return
  paint(
    0x17161b,
    [
      [0.02, -0.98],
      [0.18, -0.92],
      [0.29, -0.66],
      [0.26, -0.26],
      [0.46, 0.06],
      [0.5, 0.3],
      [0.24, 0.5],
      [0.02, 0.56],
    ],
    0.0082,
  )
  for (const s of pair) {
    b.patch(
      'chest',
      gold,
      [
        [s * 0.12, 0],
        [s * 0.36, 0.18],
        [s * 0.3, -0.04],
      ].map(([x, y]) => [x * size, y * size]),
      (x, y) => place(x, y, 0.0094),
      o,
    )
    b.patch(
      'chest',
      gold,
      [
        [s * 0.05, -0.72],
        [s * 0.15, -0.6],
        [s * 0.13, -0.76],
      ].map(([x, y]) => [x * size, y * size]),
      (x, y) => place(x, y, 0.0094),
      o,
    )
  }
}
/** Other squads wear a round crest with their own number of points. */
export const badge = (tint, points) => (b, place, o) => {
  const ring = (r, n, k = 1) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * tau,
        q = i % 2 ? r * k : r
      return [q * sin(a), q * cos(a)]
    })
  b.patch('chest', gold, ring(0.05, 20), (x, y) => place(x, y, 0.007), o)
  if (!b.fine) return
  b.patch('chest', tint, ring(0.042, 20), (x, y) => place(x, y, 0.0082), o)
  b.patch('chest', gold, ring(0.036, points * 2, 0.45), (x, y) => place(x, y, 0.0094), o)
}
/** A cloak that falls from the shoulders down the back. */
export function cloak(
  b,
  tint,
  { long = 1.1, lining = darker(tint, 0.6), fur, from = 0.95, wide = 0 } = {},
) {
  const w = b.shoulder
  const at = (u, v, lift = 0) => {
    // Open at the front by `from` radians on each side.
    const a = from + (tau - 2 * from) * u
    const t = v
    const y = 0.5 - long * t
    const near = smooth(t, 0, 0.12)
    const r = lerp(0.09, w + 0.075, near) + (0.1 + wide) * t,
      d = lerp(0.09, 0.165, near) + (0.12 + wide) * t
    const f = 1 + 0.05 * t * (cos(a * 9) + 0.5 * cos(a * 15 + 1))
    return [(r + lift) * f * sin(a), y, (d + lift) * f * cos(a) - 0.01]
  }
  const weigh = (x, y) => {
    const low = 0.6 * smooth(y, 0.9, 0.3)
    const arm = 0.42 * smooth(abs(x), 0.12, 0.26) * smooth(y, 1.44, 1.3) * smooth(y, 0.85, 1.1)
    return [
      ['chest', 1 - low - arm],
      [x < 0 ? 'thighR' : 'thighL', low * smooth(abs(x), -0.2, 0.2)],
      ['hips', low * (1 - smooth(abs(x), -0.2, 0.2))],
      [x < 0 ? 'armR' : 'armL', arm],
    ]
  }
  const cols = b.fine ? 36 : 12,
    rows = b.fine ? 16 : 5
  b.sheet('chest', tint, cols, rows, (u, v) => at(u, v), {
    weigh,
    shade: (x, y, z) => 0.94 + 0.08 * cos(Math.atan2(x, z) * 9),
  })
  b.sheet('chest', lining, cols, rows, (u, v) => at(u, v, -0.008), { weigh })
  if (fur !== undefined) {
    const n = b.fine ? 34 : 12
    const edge = [
      ...Array.from({ length: n }, (_, i) => [0, i / n]),
      ...Array.from({ length: n }, (_, i) => [i / n, 1]),
      ...Array.from({ length: n + 1 }, (_, i) => [1, 1 - i / n]),
    ].map(([u, v]) => at(u, v, 0.006))
    b.seam('chest', fur, edge, 0.03, false, { weigh })
  }
}
/** A full gown, habit or cassock from the chest to `hem` metres off the floor. */
export function gown(
  b,
  sex,
  tint,
  { hem = 0.05, wide = 0.12, trim, waist = 0, fold = 0.035 } = {},
) {
  torso(b, sex, tint, { grow: 0.014, from: -0.02, to: 0.49 })
  const low = hem - 0.957
  const [, w, d] = level(trunk[sex], waist)
  const levels = [],
    n = b.fine ? 11 : 5
  const hip = (y) => 0.034 * smooth(waist - y, 0, 0.1)
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      y = lerp(low, waist + 0.03, t),
      out = wide * (1 - t) ** 1.15
    levels.push([y, w + 0.018 + out + hip(y), d + 0.018 + out * 0.92 + hip(y) * 0.5])
  }
  b.skirt(tint, levels, { fold })
  if (trim !== undefined)
    b.skirt(
      trim,
      [0, 0.045, 0.05].map((h, i) => {
        const t = h / (waist + 0.03 - low),
          out = wide * (1 - t) ** 1.15 + 0.005 - (i > 1 ? 0.004 : 0)
        return [low + h - 0.002, w + 0.052 + out, d + 0.035 + out * 0.92]
      }),
      { fold },
    )
}
export function apron(b, sex, tint, { bib = true, long = 0.42, girth = 1, flare = 0.045 } = {}) {
  const weigh = (x, y) => {
    const k = 0.8 * smooth(0.96 - y, 0.02, 0.4)
    return [
      ['hips', 1 - k],
      ['thighL', k * smooth(x, -0.12, 0.12)],
      ['thighR', k * (1 - smooth(x, -0.12, 0.12))],
    ]
  }
  b.sheet(
    'hips',
    tint,
    10,
    6,
    (u, v) => {
      const a = (u - 0.5) * 1.9,
        y = lerp(-long, 0.07, v),
        out = flare * (1 - v)
      return [(0.178 * girth + out) * sin(a), y, (0.145 * girth + out) * cos(a) + 0.012]
    },
    { weigh },
  )
  torso(b, sex, tint, { from: 0.05, to: 0.085, grow: 0.026, girth })
  if (bib)
    b.sheet('chest', tint, 8, 5, (u, v) => {
      const x = (u - 0.5) * lerp(0.22, 0.17, v),
        y = lerp(0.07, 0.37, v)
      return [x, y, front(sex, x, y, 0.022) * (y < 0.3 ? girth : 1)]
    })
}
export function vest(
  b,
  sex,
  tint,
  { to = 0.45, from = 0.0, girth, buttons = gold, gap = 0.34 } = {},
) {
  torso(b, sex, tint, { from, to, grow: 0.024, girth, gap })
  if (buttons && b.fine)
    for (let i = 0; i < 4; i++) {
      const y = lerp(from + 0.04, to - 0.1, i / 3)
      b.ball(
        'chest',
        buttons,
        0.03,
        y,
        front(sex, 0.03, y, 0.028) * (girth ?? 1),
        0.007,
        0.007,
        0.004,
      )
    }
}
export function collar(b, tint, { y = 0.475, tall = 0.07, grow = 0.016, open = 0.5 } = {}) {
  b.rings(
    'chest',
    tint,
    [
      [y, 0.07 + grow, 0.066 + grow],
      [y + tall * 0.6, 0.06 + grow, 0.06 + grow],
      [y + tall, 0.066 + grow, 0.066 + grow, -0.004],
    ],
    { from: open / 2, span: tau - open },
  )
}
export function scarf(b, tint) {
  for (const [y, r, t] of [
    [0.482, 0.094, 0.2],
    [0.52, 0.083, -0.2],
  ])
    b.seam(
      'chest',
      tint,
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * tau
        return [r * sin(a), y + 0.012 * sin(a + t), r * cos(a)]
      }),
      0.028,
      true,
    )
}

// ---- Hair and hats ----
const R = [0.122, 0.122, 0.13],
  C = [0, 0.17, -0.014]
// The cap follows a hairline: high on the brow, down past the temples, low behind.
function scalp(b, tint, k = 1) {
  const cols = b.fine ? 26 : 12,
    rows = b.fine ? 9 : 4
  const dark = darker(tint, 0.84)
  b.sheet(
    'head',
    dark,
    cols,
    rows,
    (u, v) => {
      const a = u * tau,
        side = abs(a > PI ? a - tau : a)
      const line =
        side < 0.62
          ? 0.226 + 0.006 * cos(side * 9)
          : side < 1.25
            ? lerp(0.226, 0.108, smooth(side, 0.62, 1.25))
            : lerp(0.108, 0.04, smooth(side, 1.5, 2.4))
      const top = 0.165,
        low = Math.acos(max(-0.82, (line - top) / 0.126))
      const p = low * v ** 0.85,
        r = p > PI / 2 ? lerp(1, 0.82, (p - PI / 2) / 0.7) : sin(p)
      return [0.127 * k * r * sin(a), top + 0.127 * k * cos(p), 0.137 * k * r * cos(a) - 0.004]
    },
    { loop: true },
  )
}
const flow = (b) => {
  const top = b.at.head[1]
  return (x, y) => {
    const k = 0.8 * smooth(y, top + 0.1, top - 0.22)
    return [
      ['head', 1 - k],
      ['tail', k],
    ]
  }
}
/** Locks all over the crown. `sweep` combs them, `lift` stands them up. */
function tufts(b, tint, o) {
  const {
    n = 46,
    long = 0.1,
    width = 0.03,
    lift = 0.7,
    sweep = [0, 0, 0],
    droop = 0.3,
    low = -0.62,
    seed = 3,
    jitter = 0.35,
    face = 0.19,
    curl = 0,
    lay = 0.6,
    high = 1,
    accent,
    grow = () => 1,
  } = o
  const rng = random(seed),
    many = b.fine ? n : Math.round(n * 0.4)
  for (let i = 0; i < many; i++) {
    const y = 1 - (1 - low) * ((i + 0.5) / many),
      q = Math.sqrt(max(0, 1 - y * y)),
      a = i * golden
    const d = [q * sin(a), y, q * cos(a)]
    const root = d.map((v, k) => C[k] + v * R[k] * 0.9)
    if (root[2] > 0.035 && root[1] < face + 0.03 * abs(root[0] / 0.1)) continue
    if (root[1] > high) continue
    const j = () => (rng() - 0.5) * jitter
    // Combed hair follows the skull; only spikes leave it.
    const up = lift * (1 - 0.55 * min(1, lay)),
      flat = 1 - d[1] * d[1]
    const dir = [
      d[0] * (up + lay * d[1]) + sweep[0] + j(),
      d[1] * up - lay * flat + sweep[1] - droop * (1 - d[1]) + j(),
      d[2] * (up + lay * d[1]) + sweep[2] + j(),
    ]
    const len = (long * (0.75 + 0.5 * rng()) * grow(d)) / max(0.45, Math.hypot(...dir))
    const end = root.map((v, k) => v + dir[k] * len)
    const mid = root.map(
      (v, k) => (v + end[k]) / 2 + d[k] * (0.026 + long * 0.12) + (k === 1 ? curl : 0),
    )
    b.lock(
      'head',
      accent !== undefined && rng() < 0.4 ? accent : tint,
      root,
      mid,
      end,
      width * (b.fine ? 1.3 : 1.9) * (0.8 + 0.4 * rng()),
      width * 0.42,
    )
  }
}
/** A fringe. Each entry is [x at the root, x at the tip, height of the tip]. */
function fringe(b, tint, list, width = 0.02) {
  for (const [x, to, y, w = 1] of list) {
    const z = Math.sqrt(max(0, 1 - (x / 0.13) ** 2))
    b.lock(
      'head',
      tint,
      [x * 0.8, 0.268, 0.062 * z],
      [(x * 1.1 + to) / 2, 0.247, 0.118 * z + 0.024],
      [to, y, skin(to, max(0.02, min(0.24, y))) + 0.012],
      width * w * 1.45,
      width * 0.4,
    )
  }
}
const row = (n, spread, drop, seed = 1, slant = 0) => {
  const rng = random(seed)
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * 2 - 1
    return [
      t * spread,
      t * spread * 1.08 + slant + 0.012 * (rng() - 0.5),
      drop + 0.022 * (rng() - 0.5) - 0.02 * t * t,
    ]
  })
}
/** Long hair down the back, or in bunches at `x`. */
function fall(
  b,
  tint,
  { to = -0.3, n = 15, spread = 1.9, width = 0.034, wave = 0, out = 0.07, seed = 5 } = {},
) {
  const rng = random(seed),
    weigh = flow(b),
    many = b.fine ? n : Math.ceil(n * 0.55)
  for (let i = 0; i < many; i++) {
    const a = PI + (i / (many - 1) - 0.5) * spread * 1.6,
      s = sin(a),
      c = cos(a)
    const tip = to * (0.86 + 0.24 * rng())
    if (!wave || !b.fine)
      b.lock(
        'head',
        tint,
        [s * 0.09, 0.23, c * 0.1 - 0.01],
        [s * (0.15 + out * 0.5), 0.06, c * (0.17 + out) - 0.02],
        [s * (0.13 + out), tip, c * (0.14 + out) - 0.05],
        width * (b.fine ? 1 : 1.7),
        width * 0.5,
        { weigh },
      )
    else
      for (let j = 0; j < 4; j++) {
        // Waves are short locks that change sides on the way down.
        const u = j / 4,
          v = (j + 1.25) / 4,
          k = j % 2 ? 1 : -1
        const r = 0.12 + out * (0.4 + u)
        b.lock(
          'head',
          tint,
          [s * r, lerp(0.22, tip, u), c * (r + 0.01) - 0.02],
          [
            s * (r + 0.03) + k * wave * c,
            lerp(0.22, tip, (u + v) / 2),
            c * (r + 0.05) - 0.02 - k * wave * s,
          ],
          [s * (r + 0.02), lerp(0.22, tip, v), c * (r + 0.03) - 0.03],
          width * (1.1 - 0.12 * j),
          width * 0.6,
          { weigh },
        )
      }
  }
}
const sideLocks = (b, tint, { to = 0.02, width = 0.018, x = 0.112, wave = 0 } = {}) => {
  const weigh = to < -0.05 ? flow(b) : undefined
  for (const s of pair)
    for (const [k, dz] of [
      [0, 0.058],
      [1, 0.028],
    ])
      b.lock(
        'head',
        tint,
        [s * 0.085, 0.235, 0.055 - k * 0.02],
        [s * (x + 0.022 + wave), 0.13, dz + 0.014],
        [s * (x + 0.002), to + 0.03 * k, dz + 0.006],
        width,
        width * 0.5,
        { weigh },
      )
}
export const hair = {
  /** Asta: ash grey, short, straight up, with one lock that will not lie down. */
  ash(b, c) {
    scalp(b, c)
    tufts(b, c, {
      n: 54,
      long: 0.105,
      width: 0.026,
      lift: 1,
      lay: 0.12,
      sweep: [0, 0.32, -0.12],
      droop: 0.1,
      seed: 4,
    })
    fringe(b, c, [
      [-0.07, -0.1, 0.205],
      [-0.03, -0.045, 0.196],
      [0.02, 0.035, 0.2],
      [0.066, 0.095, 0.208],
    ])
    for (const s of [0, 1])
      b.lock(
        'head',
        c,
        [0.004, 0.28, 0],
        [0.0, 0.37, 0.05 * s],
        [0.03 - 0.04 * s, 0.415 - 0.03 * s, 0.06 + 0.03 * s],
        0.011,
        0.007,
      )
  },
  /** Noelle: silver, bound high at both sides, long down one shoulder. */
  silver(b, c) {
    scalp(b, c)
    tufts(b, c, { n: 40, long: 0.075, width: 0.032, lift: 0.3, sweep: [0, -0.2, -0.3], droop: 0.6 })
    fringe(b, c, row(7, 0.085, 0.158, 7, 0.012), 0.022)
    sideLocks(b, c, { to: -0.02 })
    const weigh = flow(b)
    for (const s of pair) {
      b.ball('head', 0xdfe6f2, s * 0.112, 0.212, -0.052, 0.02, 0.03, 0.028)
      for (let i = 0; i < (b.fine ? 7 : 3); i++) {
        const t = i * 0.9
        b.lock(
          'head',
          c,
          [s * 0.112, 0.212, -0.055],
          [s * (0.21 + 0.02 * sin(t)), 0.17, -0.09 + 0.03 * cos(t)],
          [s * (0.165 + 0.03 * sin(t)), -0.2 - 0.022 * i, -0.07 + 0.035 * cos(t)],
          0.026,
          0.016,
          { weigh },
        )
      }
    }
  },
  /** Yami: black, thick and combed by the wind only. */
  storm(b, c) {
    scalp(b, c)
    tufts(b, c, {
      n: 60,
      long: 0.088,
      width: 0.03,
      lift: 0.9,
      sweep: [0.05, 0.22, -0.1],
      lay: 0.35,
      droop: 0.2,
      low: -0.5,
      jitter: 0.6,
      seed: 9,
    })
    fringe(b, c, [
      [-0.07, -0.108, 0.212],
      [-0.035, -0.066, 0.2],
      [0.012, 0.004, 0.214],
      [0.05, 0.075, 0.202],
      [0.08, 0.112, 0.212],
    ])
    for (const s of pair) b.box('head', c, s * 0.113, 0.1, 0.02, 0.012, 0.075, 0.034)
  },
  /** Magna: shaved sides, a black crest over a pale stripe. */
  crest(b, c) {
    scalp(b, 0xa9adc2)
    const n = b.fine ? 11 : 5
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        a = 1.15 - t * 3
      const y = C[1] + R[1] * 0.92 * sin(a * 0.5 + 1.05 - 0.02),
        z = C[2] + R[2] * 0.95 * sin(a)
      for (const s of pair)
        b.lock(
          'head',
          i % 3 === 1 ? 0xe8e9f0 : c,
          [s * 0.022, y - 0.012, z * 0.94],
          [s * 0.026, y + 0.075, z * 1.02 + 0.02],
          [s * 0.006, y + 0.1 - 0.05 * t, z * 1.05 + 0.055 - 0.08 * t],
          0.032,
          0.026,
        )
    }
  },
  /** Luck: blond, soft and untidy, with one curl on top. */
  sunny(b, c) {
    scalp(b, c)
    tufts(b, c, {
      n: 58,
      long: 0.095,
      width: 0.028,
      lift: 0.75,
      sweep: [0, 0.02, 0.05],
      droop: 0.45,
      low: -0.7,
      seed: 12,
    })
    fringe(b, c, row(8, 0.09, 0.172, 3), 0.021)
    sideLocks(b, c, { to: 0.075, width: 0.015 })
    b.lock('head', c, [0, 0.285, 0], [-0.03, 0.36, 0.02], [0.03, 0.375, 0.035], 0.012, 0.008)
  },
  /** Gauche: dusty mauve, rounded, combed across one eye. */
  veil(b, c) {
    scalp(b, c, 1.03)
    tufts(b, c, {
      n: 60,
      long: 0.07,
      width: 0.031,
      lift: 0.5,
      sweep: [0.12, -0.05, 0.05],
      droop: 0.55,
      low: -0.7,
      seed: 21,
    })
    fringe(
      b,
      c,
      [
        [-0.085, -0.108, 0.13],
        [-0.055, -0.066, 0.108],
        [-0.03, -0.035, 0.1],
        [-0.004, -0.008, 0.118],
        [0.03, 0.04, 0.16],
        [0.07, 0.1, 0.15],
      ],
      0.024,
    )
    sideLocks(b, c, { to: 0.07 })
  },
  /** Finral: light brown, swept to both sides with two loose strands. */
  breeze(b, c) {
    scalp(b, c)
    tufts(b, c, {
      n: 56,
      long: 0.1,
      width: 0.027,
      lift: 0.72,
      sweep: [0, 0.08, -0.12],
      droop: 0.42,
      low: -0.66,
      seed: 31,
      curl: 0.012,
    })
    fringe(b, c, [
      [-0.03, -0.1, 0.17],
      [-0.018, -0.07, 0.155],
      [0.01, 0.01, 0.182, 0.8],
      [0.03, 0.07, 0.158],
      [0.045, 0.104, 0.172],
    ])
    sideLocks(b, c, { to: 0.055, width: 0.015, wave: 0.01 })
    b.lock('head', c, [0.01, 0.28, 0.01], [0.03, 0.35, 0.03], [0.075, 0.335, 0.05], 0.012, 0.007)
  },
  /** Charmy: black, parted, with a bun as big as her appetite. */
  bun(b, c) {
    scalp(b, c, 1.02)
    for (const s of pair) {
      for (let i = 0; i < 5; i++)
        b.lock(
          'head',
          c,
          [0, 0.286, 0.03 - i * 0.03],
          [s * 0.11, 0.27, 0.085 - i * 0.045],
          [s * 0.125, 0.15 - 0.01 * i, 0.055 - i * 0.04],
          0.036,
          0.013,
        )
      for (let j = 0; j < 3; j++)
        b.ball('head', c, s * (0.128 + 0.008 * (j % 2)), 0.105 - j * 0.03, 0.028, 0.017 - 0.002 * j)
    }
    b.ball('head', c, 0, 0.33, -0.03, 0.068, 0.056, 0.068)
    b.rings('head', 0x7a4a6a, [
      [0.281, 0.046, 0.046, -0.03],
      [0.296, 0.05, 0.05, -0.03],
    ])
  },
  /** Vanessa: rose, very long, in heavy waves. */
  waves(b, c) {
    scalp(b, c, 1.03)
    tufts(b, c, {
      high: 0.2,
      n: 40,
      long: 0.08,
      width: 0.036,
      lift: 0.4,
      sweep: [0, -0.1, -0.12],
      droop: 0.6,
      seed: 17,
    })
    fall(b, c, { to: -0.46, n: 13, wave: 0.03, out: 0.1, width: 0.044, spread: 2.1 })
    fringe(
      b,
      c,
      [
        [-0.02, -0.105, 0.14],
        [0, -0.075, 0.165],
        [0.02, 0.08, 0.16],
        [0.03, 0.108, 0.135],
      ],
      0.025,
    )
    sideLocks(b, c, { to: -0.16, width: 0.026, wave: 0.03 })
  },
  /** Grey: sky blue bob with a heart-shaped antenna. */
  heart(b, c) {
    scalp(b, c, 1.04)
    tufts(b, c, {
      n: 64,
      long: 0.082,
      width: 0.032,
      lift: 0.4,
      sweep: [0, -0.2, 0],
      droop: 0.7,
      low: -0.75,
      seed: 25,
    })
    fringe(b, c, row(9, 0.095, 0.162, 5), 0.024)
    sideLocks(b, c, { to: 0.03, width: 0.022, x: 0.118 })
    for (const s of pair)
      b.seam(
        'head',
        c,
        [
          [0, 0.285, 0],
          [s * 0.012, 0.32, 0],
          [s * 0.05, 0.362, 0.006],
          [s * 0.062, 0.33, 0.01],
          [s * 0.03, 0.318, 0.01],
        ],
        0.0075,
      )
  },
  /** Henry: a pale mane that reaches the floor. */
  mane(b, c) {
    scalp(b, c, 1.06)
    const rng = random(6),
      weigh = (x, y) => {
        const k = smooth(y, 1.45, 0.9)
        return [
          ['head', 1 - k],
          ['chest', k * 0.75],
          ['hips', k * 0.25],
        ]
      }
    tufts(b, c, {
      n: 70,
      long: 0.17,
      width: 0.042,
      lift: 0.8,
      sweep: [0, 0.05, -0.05],
      droop: 0.5,
      low: -0.3,
      seed: 6,
      face: 0.2,
    })
    // One heavy fall of hair to the knees, broken into locks at its edge.
    const at = (u, v, lift = 0) => {
      const a = PI + (u - 0.5) * 4.1,
        y = lerp(0.24, -0.98, v),
        r = 0.125 + 0.2 * sin(PI * min(1, v * 0.62 + 0.02)) + 0.04 * v
      const f = 1 + 0.07 * cos(u * 46) * min(1, v * 4) + 0.04 * cos(u * 90 + 1)
      return [
        (r + lift) * f * sin(a),
        y - 0.05 * cos(u * 46) * v,
        (r + lift) * f * cos(a) * 0.92 - 0.02,
      ]
    }
    b.sheet('head', c, b.fine ? 60 : 16, b.fine ? 16 : 6, (u, v) => at(u, v), {
      weigh,
      shade: (x, y, z) => 0.9 + 0.12 * cos(Math.atan2(x, z) * 23),
    })
    const n = b.fine ? 60 : 18
    for (let i = 0; i < n; i++) {
      const u = (i * 0.618) % 1,
        v = 0.12 + 0.86 * (i / n)
      const a = at(u, v),
        m = at(u, min(1.02, v + 0.1), 0.03),
        e = at(u + 0.02 * (rng() - 0.5), v + 0.24 + 0.05 * rng(), 0.016)
      b.lock('head', rng() < 0.3 ? 0xf4fbfd : c, a, m, e, 0.05, 0.02, { weigh })
    }
    fringe(b, c, row(9, 0.1, 0.13, 8), 0.026)
    sideLocks(b, c, { to: -0.2, width: 0.034, x: 0.13 })
  },
  /** Zora: red, short and swept straight up. */
  flame(b, c) {
    scalp(b, c)
    tufts(b, c, {
      n: 62,
      long: 0.092,
      width: 0.026,
      lift: 0.8,
      sweep: [0.05, 0.42, 0.02],
      lay: 0.05,
      droop: 0.05,
      low: -0.45,
      seed: 41,
    })
    fringe(b, c, [
      [-0.06, -0.09, 0.224],
      [-0.02, -0.03, 0.216],
      [0.03, 0.05, 0.222],
    ])
    for (const s of pair) b.box('head', darker(c, 0.7), s * 0.114, 0.13, 0.01, 0.01, 0.06, 0.05)
  },
  /** Secre: indigo bob, two small horns and a feather that stands up. */
  raven(b, c) {
    scalp(b, c, 1.04)
    tufts(b, c, {
      n: 60,
      long: 0.09,
      width: 0.034,
      lift: 0.36,
      sweep: [0, -0.24, 0.02],
      droop: 0.75,
      low: -0.8,
      seed: 51,
    })
    fringe(b, c, row(10, 0.094, 0.156, 15), 0.023)
    sideLocks(b, c, { to: -0.015, width: 0.026, x: 0.12 })
    for (const s of pair) {
      b.lock(
        'head',
        0x23243a,
        [s * 0.075, 0.255, 0.03],
        [s * 0.1, 0.295, 0.035],
        [s * 0.088, 0.34, 0.04],
        0.018,
        0.018,
      )
      b.lock(
        'head',
        c,
        [s * 0.004, 0.28, 0],
        [s * 0.05, 0.4, -0.02],
        [s * (s > 0 ? 0.075 : 0.02), 0.45, 0.03],
        0.012,
        0.005,
      )
    }
  },
  /** Yuno: black, loose, falling between the eyes. */
  night(b, c) {
    scalp(b, c)
    tufts(b, c, {
      n: 62,
      long: 0.084,
      width: 0.027,
      lift: 0.7,
      sweep: [0, 0.02, 0.04],
      droop: 0.42,
      low: -0.7,
      seed: 61,
      jitter: 0.5,
    })
    fringe(b, c, [
      [-0.08, -0.106, 0.15],
      [-0.05, -0.062, 0.148],
      [-0.018, -0.02, 0.122],
      [0.014, 0.012, 0.14],
      [0.045, 0.055, 0.142],
      [0.08, 0.104, 0.155],
    ])
    sideLocks(b, c, { to: 0.045, width: 0.014 })
  },
  short(b, c, o = {}) {
    scalp(b, c)
    tufts(b, c, {
      n: 52,
      long: 0.06,
      width: 0.027,
      lift: 0.5,
      sweep: [0.06, 0, -0.12],
      droop: 0.5,
      low: -0.6,
      seed: 71,
      ...o,
    })
    fringe(b, c, row(6, 0.08, o.drop ?? 0.196, o.seed ?? 71, 0.012), 0.02)
  },
  slick(b, c) {
    scalp(b, c, 1.02)
    tufts(b, c, {
      n: 46,
      long: 0.085,
      width: 0.026,
      lift: 0.22,
      sweep: [0, 0.05, -0.75],
      droop: 0.35,
      low: -0.5,
      seed: 81,
      jitter: 0.12,
      face: 0.2,
    })
  },
  bald(b, c) {
    for (const s of pair)
      for (let i = 0; i < 5; i++)
        b.lock(
          'head',
          c,
          [s * 0.112, 0.15, 0.02 - i * 0.026],
          [s * 0.135, 0.13, 0.01 - i * 0.028],
          [s * 0.118, 0.08, -0.004 - i * 0.026],
          0.018,
          0.011,
        )
  },
  long(b, c, o = {}) {
    scalp(b, c, 1.02)
    tufts(b, c, {
      n: 38,
      long: 0.07,
      width: 0.034,
      lift: 0.3,
      sweep: [0, -0.2, -0.2],
      droop: 0.7,
      seed: 91,
    })
    fall(b, c, { to: -0.3, n: 13, ...o })
    fringe(b, c, row(6, 0.09, o.drop ?? 0.168, o.seed ?? 5, o.slant ?? 0.02), 0.024)
    sideLocks(b, c, { to: o.side ?? -0.04, width: 0.018 })
  },
  plait(b, c, o = {}) {
    hair.short(b, c, { seed: 5, sweep: [0, -0.1, -0.4], lift: 0.25, drop: o.drop ?? 0.18 })
    const weigh = flow(b)
    for (const s of o.two ? pair : [0])
      for (let i = 0; i < 6; i++)
        b.ball(
          'head',
          i % 2 ? c : darker(c, 0.86),
          s * (0.11 + 0.012 * i) + (s ? 0 : 0.008 * (i % 2 ? 1 : -1)),
          0.11 - i * 0.062,
          s ? 0.0 + i * 0.012 : -0.145 - 0.012 * i,
          0.031 - 0.0022 * i,
          0.042,
          0.029 - 0.002 * i,
          [0, 0, 0],
          { weigh },
        )
  },
  knot(b, c) {
    hair.short(b, c, { seed: 14, sweep: [0, 0.1, -0.5], lift: 0.2, drop: 0.186 })
    b.ball('head', c, 0, 0.235, -0.145, 0.058, 0.055, 0.052)
  },
  none() {},
}
export const hats = {
  /** Vanessa's wide witch's hat, with a tip that has given up. */
  witch(b, c, band = 0x7c3a63) {
    const n = b.fine ? 32 : 12
    b.sheet(
      'head',
      c,
      n,
      3,
      (u, v) => {
        const a = tau * u,
          r = 0.122 + 0.17 * v
        return [r * sin(a), 0.232 - 0.03 * v * cos(a * 2) - 0.022 * v, r * cos(a) - 0.012]
      },
      { loop: true },
    )
    b.rings(
      'head',
      c,
      [
        [0.226, 0.128, 0.134, -0.012],
        [0.3, 0.108, 0.112, -0.016],
        [0.38, 0.076, 0.078, -0.03],
        [0.45, 0.046, 0.046, -0.058],
        [0.485, 0.026, 0.026, -0.1],
        [0.478, 0.002, 0.002, -0.15],
      ],
      { fold: 0.02 },
    )
    b.rings('head', band, [
      [0.232, 0.132, 0.138, -0.012],
      [0.262, 0.126, 0.131, -0.014],
    ])
  },
  /** Gordon's peaked service cap. */
  peaked(b, c) {
    b.rings('head', c, [
      [0.206, 0.127, 0.132, -0.012],
      [0.246, 0.127, 0.132, -0.012],
      [0.272, 0.146, 0.15, -0.014],
      [0.296, 0.13, 0.134, -0.016],
      [0.306, 0.002, 0.002, -0.016],
    ])
    b.rings('head', 0x2b2c33, [
      [0.21, 0.129, 0.134, -0.012],
      [0.24, 0.129, 0.134, -0.012],
    ])
    b.sheet('head', 0x18181c, 12, 2, (u, v) => {
      const a = (u - 0.5) * 2.1
      return [
        (0.126 + 0.05 * v * cos(a)) * sin(a),
        0.212 - 0.022 * v,
        (0.12 + 0.058 * v * cos(a)) * cos(a),
      ]
    })
    b.box('head', gold, 0, 0.262, 0.134, 0.022, 0.032, 0.006)
  },
  straw(b, c = 0xd9b566) {
    const n = b.fine ? 30 : 12
    b.sheet(
      'head',
      c,
      n,
      3,
      (u, v) => {
        const a = tau * u,
          r = 0.118 + 0.14 * v
        return [r * sin(a), 0.236 - 0.026 * v + 0.008 * sin(a * 5) * v, r * cos(a) - 0.01]
      },
      { loop: true },
    )
    b.rings('head', c, [
      [0.23, 0.124, 0.13, -0.01],
      [0.3, 0.104, 0.108, -0.01],
      [0.318, 0.07, 0.072, -0.01],
      [0.322, 0.001, 0.001, -0.01],
    ])
    b.rings('head', 0x8c3f2d, [
      [0.236, 0.127, 0.133, -0.01],
      [0.262, 0.119, 0.125, -0.01],
    ])
  },
  /** A soft cap with a feather, for merchants. */
  feather(b, c, plume = 0xf2ecd9) {
    b.rings(
      'head',
      c,
      [
        [0.214, 0.126, 0.132, -0.012],
        [0.24, 0.158, 0.162, -0.02],
        [0.276, 0.15, 0.154, -0.028],
        [0.302, 0.09, 0.094, -0.03],
        [0.308, 0.002, 0.002, -0.03],
      ],
      { fold: 0.03 },
    )
    b.lock('head', plume, [0.11, 0.24, 0.02], [0.18, 0.36, -0.06], [0.12, 0.42, -0.2], 0.026, 0.006)
  },
  kerchief(b, c) {
    b.ball('head', c, 0, 0.184, -0.022, 0.129, 0.122, 0.135)
    b.lock('head', c, [0, 0.14, -0.14], [0, 0.08, -0.18], [0, 0.0, -0.15], 0.075, 0.02)
    b.ball('head', c, 0, 0.112, -0.14, 0.03, 0.02, 0.02)
  },
  /** Coif and veil. The veil lies on the shoulders and turns with the head. */
  veil(b, c, edge = 0xf4f1ea) {
    b.rings(
      'head',
      edge,
      [
        [0.196, 0.124, 0.13, -0.004],
        [0.226, 0.121, 0.128, -0.004],
      ],
      { from: -1.7, span: 3.4 },
    )
    const weigh = flow(b)
    b.sheet(
      'head',
      c,
      b.fine ? 26 : 10,
      b.fine ? 12 : 5,
      (u, v) => {
        const a = 0.86 + (tau - 1.72) * u,
          y = lerp(0.292, -0.26, v ** 1.15)
        const r =
          v < 0.24 ? 0.137 * Math.sqrt(max(0, 1 - (1 - v / 0.24) ** 2)) : 0.137 + 0.09 * (v - 0.24)
        const f = 1 + 0.05 * v * cos(a * 9)
        return [r * sin(a) * f, y, r * 1.06 * cos(a) * f - 0.02]
      },
      { weigh },
    )
  },
  hood(b, c) {
    b.sheet('head', c, b.fine ? 26 : 10, b.fine ? 12 : 5, (u, v) => {
      const a = 0.72 + (tau - 1.44) * u,
        y = lerp(0.318, -0.06, v)
      const r =
        v < 0.32 ? 0.15 * Math.sqrt(max(0, 1 - (1 - v / 0.32) ** 2)) : 0.15 - 0.02 * (v - 0.32)
      return [r * sin(a), y, r * 1.14 * cos(a) - 0.02 + 0.03 * (1 - v)]
    })
  },
  helm(b, c = 0xb9c0c8) {
    b.ball('head', c, 0, 0.184, -0.012, 0.131, 0.124, 0.138)
    b.rings('head', gold, [
      [0.196, 0.133, 0.14, -0.012],
      [0.212, 0.132, 0.139, -0.012],
    ])
    for (const s of pair) b.box('head', c, s * 0.122, 0.11, 0.02, 0.012, 0.11, 0.075)
    b.lock('head', 0x34549a, [0, 0.29, -0.02], [0, 0.38, -0.1], [0, 0.28, -0.24], 0.026, 0.02)
  },
  /** A jewelled band for the high-born. */
  circlet(b, c = gold) {
    b.rings('head', c, [
      [0.214, 0.127, 0.133, -0.012],
      [0.224, 0.126, 0.132, -0.012],
    ])
    b.ball('head', 0x3f79c9, 0, 0.222, 0.122, 0.009, 0.011, 0.006)
  },
}
export { trunk, front, darker }
