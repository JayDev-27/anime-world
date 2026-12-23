import * as T from 'three/webgpu'
import { solid, lump, limb } from '../../../shared/solid.js'

// Everything that stands in a room of the kingdom. `k` collects surfaces, `f`
// collects light: flames, candles and magic. Sizes come from rooms.js.
const { PI, sin, cos, abs, max, floor } = Math
const wood = 0x7a5233,
  oak = 0x5b3b28,
  dark = 0x3f2a1e,
  iron = 0x35343a,
  gold = 0xd6a943,
  cream = 0xe9dfc8,
  stone = 0xb3a993,
  white = 0xf0ebe0
const spines = [0x6e2b2b, 0x2d4a6e, 0x3d5c39, 0x8a6a34, 0x4a3560, 0x7c4a2c, 0x26343c, 0x9c8a5a]
export const squadTones = [
  0x1d1d24, 0xd9ae3a, 0x9fb6cf, 0xa3302c, 0x2f6fb0, 0x4f8a45, 0xd9749f, 0x5a4387, 0x2f9a93,
]
const both = [-1, 1]
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const seedOf = (i) => random(77 + abs(floor(i.x * 910 + i.z * 377)) * 13)
const turned = (k, color, x, y, z, profile, n = 12, skin = 'timber') =>
  k.lathe(skin, color, x, y, z, profile, n)
const ball = (k, skin, color, x, y, z, r, scale, detail = 1) =>
  k.shape(skin, color, new T.IcosahedronGeometry(r, detail), x, y, z, scale)
const legs = (k, color, w, d, h, t = 0.075) => {
  for (const a of both)
    for (const b of both) k.box('timber', color, a * (w / 2 - t), 0, b * (d / 2 - t), t, h, t)
}
export function flame(f, x, y, z, s = 1) {
  f.shape(
    'plain',
    0xffa63d,
    new T.SphereGeometry(0.07 * s, 9, 7),
    x,
    y + 0.08 * s,
    z,
    [0.7, 1.7, 0.7],
  )
  f.shape('plain', 0xff7a1e, new T.IcosahedronGeometry(0.26 * s, 2), x, y + 0.1 * s, z)
}
const candle = (k, f, x, y, z, h = 0.14) => {
  k.lathe(
    'plaster',
    0xf4ecd6,
    x,
    y,
    z,
    [
      [0.024, 0],
      [0.022, h],
      [0, h],
    ],
    7,
  )
  flame(f, x, y + h, z, 0.42)
}
const book = (k, c, x, y, z, w, h, d, o) => k.box('cloth', c, x, y, z, w, h, d, o)
const bottle = (k, c, x, y, z, s = 1) =>
  k.lathe(
    'glass',
    c,
    x,
    y,
    z,
    [
      [0.045 * s, 0],
      [0.048 * s, 0.15 * s],
      [0.016 * s, 0.22 * s],
      [0.017 * s, 0.29 * s],
      [0, 0.29 * s],
    ],
    7,
  )
const jar = (k, c, x, y, z, s = 1) => {
  k.lathe(
    'glass',
    c,
    x,
    y,
    z,
    [
      [0.055 * s, 0],
      [0.068 * s, 0.06 * s],
      [0.065 * s, 0.15 * s],
      [0.045 * s, 0.18 * s],
    ],
    8,
  )
  k.lathe(
    'timber',
    0xb89060,
    x,
    y + 0.18 * s,
    z,
    [
      [0.048 * s, 0],
      [0.048 * s, 0.035 * s],
      [0, 0.035 * s],
    ],
    8,
  )
}
const mug = (k, x, y, z) => {
  k.lathe(
    'timber',
    0x9a6f42,
    x,
    y,
    z,
    [
      [0.048, 0],
      [0.052, 0.12],
      [0.044, 0.12],
      [0.044, 0.1],
      [0, 0.1],
    ],
    9,
  )
  k.shape('metal', 0x8f8a80, new T.TorusGeometry(0.034, 0.008, 5, 9), x + 0.062, y + 0.062, z)
}
const plate = (k, x, y, z, food = 0xb8743f) => {
  k.lathe(
    'plaster',
    0xf2ede2,
    x,
    y,
    z,
    [
      [0.07, 0],
      [0.12, 0.018],
      [0.115, 0.022],
      [0, 0.014],
    ],
    12,
  )
  ball(k, 'cloth', food, x, y + 0.035, z, 0.055, [1.1, 0.65, 0.9])
  ball(k, 'cloth', 0x6d8f3a, x + 0.05, y + 0.028, z + 0.03, 0.026)
}
const loaf = (k, x, y, z, yaw = 0, s = 1) =>
  k.shape(
    'cloth',
    0xc98a45,
    new T.SphereGeometry(0.1 * s, 10, 7),
    x,
    y + 0.05 * s,
    z,
    [1.7, 0.75, 0.9],
    [0, yaw, 0],
  )
const tops = {
  mugs(k, f, w, d, h, rnd) {
    for (let i = 0; i < Math.max(3, w * 2.2); i++)
      mug(k, (rnd() - 0.5) * (w - 0.3), h, (rnd() - 0.5) * (d - 0.3))
    candle(k, f, w * 0.12, h, 0)
  },
  vials(k, f, w, d, h, rnd) {
    for (let i = 0; i < 12; i++)
      bottle(
        k,
        [0x6fb58a, 0x9a5ab0, 0xc95a4a, 0x4f8fc0, 0xd9b24a][i % 5],
        (i / 11 - 0.5) * (w - 0.5),
        h,
        (rnd() - 0.5) * 0.3,
        0.7 + 0.5 * rnd(),
      )
    k.box('metal', gold, 0, h, 0.16, 0.34, 0.03, 0.2)
    k.box('metal', gold, 0, h, 0.16, 0.02, 0.36, 0.02)
    k.box('metal', gold, 0, h + 0.34, 0.16, 0.42, 0.02, 0.02)
  },
  bread(k, f, w, d, h, rnd) {
    for (let i = 0; i < 3; i++) {
      const x = (i / 2 - 0.5) * (w - 0.9)
      k.box('timber', 0xa9794a, x, h, 0, 0.72, 0.06, 0.5)
      for (let j = 0; j < 6; j++)
        loaf(
          k,
          x + ((j % 3) - 1) * 0.22,
          h + 0.05,
          (floor(j / 3) - 0.5) * 0.22,
          1.2 + rnd() * 0.5,
          0.8,
        )
    }
  },
  dough(k, f, w, d, h, rnd) {
    ball(k, 'plaster', 0xf0e2c0, -w * 0.2, h + 0.07, 0, 0.17, [1.2, 0.6, 1], 2)
    k.shape(
      'timber',
      0xc79c5c,
      new T.CylinderGeometry(0.035, 0.035, 0.5, 9).rotateZ(PI / 2),
      w * 0.12,
      h + 0.04,
      0.12,
    )
    for (let i = 0; i < 4; i++)
      ball(
        k,
        'plaster',
        0xf0e2c0,
        w * 0.28 + 0.13 * (i % 2),
        h + 0.04,
        -0.15 + 0.13 * floor(i / 2) + 0.02 * rnd(),
        0.055,
      )
  },
  orbs(k, f, w, d, h, rnd) {
    const n = w > d ? 4 : 3
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1) - 0.5) * (max(w, d) - 0.5),
        [x, z] = w > d ? [u, 0] : [0, u]
      turned(
        k,
        gold,
        x,
        h,
        z,
        [
          [0.09, 0],
          [0.05, 0.05],
          [0.08, 0.08],
        ],
        9,
        'metal',
      )
      const c = [0x3a6fd0, 0x9a3fc0, 0x2f9a70, 0xd06a2f][i % 4]
      k.shape('glass', c, new T.SphereGeometry(0.11, 14, 10), x, h + 0.17, z)
      f.shape('plain', c, new T.IcosahedronGeometry(0.2, 2), x, h + 0.17, z)
      if (i % 2)
        book(k, spines[floor(rnd() * 8)], x + 0.24, h, z + 0.1, 0.18, 0.06, 0.25, { yaw: 0.4 })
    }
  },
  meal(k, f, w, d, h) {
    const long = d > w
    for (let i = 0; i < 4; i++) {
      const u = (floor(i / 2) - 0.5) * (max(w, d) * 0.45),
        v = (i % 2 ? 1 : -1) * 0.22
      plate(k, long ? v : u, h, long ? u : v)
      mug(k, (long ? v : u) + 0.17, h, (long ? u : v) + 0.05)
    }
    loaf(k, 0.02, h, 0)
    candle(k, f, long ? 0 : 0.35, h, long ? 0.4 : 0)
  },
  fish(k, f, w, d, h) {
    for (let i = 0; i < 4; i++)
      k.shape(
        'metal',
        [0x8fa9b8, 0xc98a6a][i % 2],
        new T.SphereGeometry(0.1, 10, 7),
        -0.36 + i * 0.22,
        h + 0.04,
        0,
        [0.45, 0.4, 1.9],
        [0, 0.15 * i, 0],
      )
    k.box('metal', 0xc9ccd0, 0.5, h, 0.1, 0.03, 0.01, 0.3, { yaw: 0.4 })
  },
  fruit(k, f, w, d, h) {
    for (let i = 0; i < 3; i++) {
      turned(
        k,
        0xb08a58,
        (i - 1) * (w * 0.32),
        h,
        0,
        [
          [0.12, 0],
          [0.19, 0.09],
          [0.17, 0.09],
          [0, 0.03],
        ],
        12,
      )
      for (let j = 0; j < 7; j++)
        ball(
          k,
          'cloth',
          [0xe08a2f, 0xc9402f, 0xe9cf4a][i],
          (i - 1) * (w * 0.32) + 0.09 * cos(j * 2.4) * (j / 7 + 0.3),
          h + 0.1 + 0.03 * (j % 2),
          0.09 * sin(j * 2.4) * (j / 7 + 0.3),
          0.058,
        )
    }
  },
  feast(k, f, w, d, h, rnd) {
    const n = Math.round(d / 0.85)
    for (let i = 0; i < n; i++) {
      const z = ((i + 0.5) / n - 0.5) * (d - 0.4)
      for (const s of both) {
        plate(k, s * (w / 2 - 0.2), h, z, [0xb8743f, 0xd9a24a, 0xc95a4a][(i + s + 1) % 3])
        mug(k, s * (w / 2 - 0.36), h, z + 0.18)
      }
      if (i % 3 === 0) {
        // A roast on a silver dish.
        k.lathe(
          'metal',
          0xc9c4b8,
          0,
          h,
          z,
          [
            [0.12, 0],
            [0.24, 0.03],
            [0, 0.02],
          ],
          14,
        )
        k.shape(
          'cloth',
          0xa8602c,
          new T.SphereGeometry(0.14, 12, 9),
          0,
          h + 0.1,
          z,
          [1.2, 0.75, 0.9],
        )
        for (const s of both)
          k.shape(
            'cloth',
            0xd9b07a,
            new T.CapsuleGeometry(0.03, 0.12, 3, 7),
            s * 0.16,
            h + 0.12,
            z + 0.06,
            [1, 1, 1],
            [0.5, 0, s * 1.1],
          )
      } else if (i % 3 === 1) candle(k, f, 0, h, z, 0.2 + 0.06 * rnd())
      else loaf(k, 0, h, z, 0.4, 1.2)
    }
  },
}
const board = (k, w, d, h, c = wood) => {
  k.box('timber', c, 0, h - 0.06, 0, w, 0.06, d, { base: true })
}
const cushion = (k, tint, x, y, z, w, h, d) =>
  k.shape('cloth', tint, new T.CapsuleGeometry(0.5, 0.28, 5, 12).rotateZ(PI / 2), x, y + h / 2, z, [
    w / 1.28,
    h,
    d,
  ])
const shelves = (k, w, h, d, rows, c = oak) => {
  for (const s of both) k.box('timber', c, s * (w / 2 - 0.03), 0, 0, 0.06, h, d)
  k.box('timber', c, 0, 0, -d / 2 + 0.02, w, h, 0.03)
  k.box('timber', c, 0, h - 0.03, 0, w + 0.08, 0.07, d + 0.06)
  for (let j = 0; j < rows; j++)
    k.box('timber', c, 0, 0.06 + (j * (h - 0.12)) / rows, 0, w - 0.1, 0.035, d - 0.02, {
      base: true,
    })
  return (j) => 0.095 + (j * (h - 0.12)) / rows
}
const seatOf = (k, i) => {
  const { w, d, h, tint = 0x7c3a3a } = i
  const deep = new T.Color(tint).multiplyScalar(0.72).getHex()
  k.box('cloth', deep, 0, 0.1, 0, w, 0.26, d)
  for (const s of both) {
    k.box('cloth', deep, s * (w / 2 - 0.08), 0.1, 0.02, 0.16, h * 0.62, d - 0.04)
    k.shape(
      'cloth',
      tint,
      new T.CylinderGeometry(0.1, 0.1, d - 0.02, 12).rotateX(PI / 2),
      s * (w / 2 - 0.08),
      h * 0.64 + 0.08,
      0.02,
    )
  }
  k.box('cloth', deep, 0, 0.1, -d / 2 + 0.1, w, h * 0.86, 0.2)
  k.shape(
    'cloth',
    tint,
    new T.CylinderGeometry(0.1, 0.1, w - 0.04, 12).rotateZ(PI / 2),
    0,
    h * 0.9 + 0.08,
    -d / 2 + 0.1,
  )
  const n = w > 1.3 ? Math.round(w / 0.75) : 1,
    free = w - 0.34
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) / n - 0.5) * free
    cushion(k, tint, x, 0.3, 0.06, free / n, 0.2, d - 0.2)
    cushion(k, tint, x, 0.42, -d / 2 + 0.25, free / n, h * 0.5, 0.2)
  }
  if (i.tufted)
    for (let r = 0; r < 2; r++)
      for (let j = 0; j < 8; j++)
        ball(
          k,
          'metal',
          gold,
          ((j + 0.5 + (r % 2) * 0.4) / 8 - 0.5) * free,
          0.56 + r * 0.17,
          -d / 2 + 0.36,
          0.016,
          [1, 1, 1],
          0,
        )
  for (const a of both)
    for (const b of both)
      turned(
        k,
        dark,
        a * (w / 2 - 0.1),
        0,
        b * (d / 2 - 0.1),
        [
          [0.035, 0],
          [0.05, 0.1],
        ],
        7,
      )
}
const sword = (k, len, wide, blade, grip) => {
  k.box('metal', blade, 0, 0.42, 0, wide, len, 0.03)
  k.box('metal', blade, 0, 0.42 + len, 0, wide * 0.6, wide * 0.5, 0.028)
  k.box('metal', gold, 0, 0.36, 0, wide * 2, 0.07, 0.07)
  k.box('cloth', grip, 0, 0.06, 0, 0.05, 0.32, 0.05)
}

export const draw = {
  hearth(k, { w, d, h, pot }, f) {
    const open = w * 0.56,
      tall = Math.min(1.15, h * 0.42)
    for (const s of both)
      k.box('ashlar', stone, (s * (w + open)) / 4, 0, 0, (w - open) / 2, tall + 0.1, d)
    k.box('ashlar', stone, 0, tall, 0, w, 0.34, d, { base: true })
    k.box('timber', oak, 0, tall + 0.34, 0.05, w + 0.24, 0.09, d + 0.16)
    // The breast narrows on its way to the ceiling.
    k.box('ashlar', 0xc4bba6, 0, tall + 0.43, -0.06, w * 0.8, h - tall - 0.4, d - 0.14)
    k.box('brick', 0x4a332a, 0, 0, -d / 2 + 0.05, open, tall, 0.06)
    k.box('ashlar', 0x8f8674, 0, 0, d / 2 + 0.16, w, 0.05, 0.34)
    for (let i = 0; i < 5; i++)
      k.shape(
        'timber',
        i % 2 ? 0x2a1d17 : 0x4a3021,
        new T.CylinderGeometry(0.055, 0.06, open * 0.7, 8).rotateZ(PI / 2),
        0,
        0.08 + 0.07 * floor(i / 2),
        (i % 3) * 0.09 - 0.1,
        [1, 1, 1],
        [0, 0.3 * (i - 2), 0],
      )
    for (let i = 0; i < 5; i++)
      flame(
        f,
        (i - 2) * open * 0.13,
        0.16 + 0.05 * (i % 2),
        -0.04 + 0.05 * (i % 3),
        1.5 + 0.5 * (i % 2),
      )
    f.shape('plain', 0xff8a30, new T.IcosahedronGeometry(open * 0.75, 2), 0, 0.4, 0.1)
    if (pot) {
      turned(
        k,
        iron,
        0,
        0.36,
        0.05,
        [
          [0, 0],
          [0.17, 0.04],
          [0.2, 0.16],
          [0.17, 0.26],
          [0.15, 0.26],
          [0, 0.22],
        ],
        14,
        'metal',
      )
      k.box('metal', iron, 0, 0.62, 0.05, 0.02, tall - 0.6, 0.02)
    }
    for (const s of both) candle(k, f, s * w * 0.38, tall + 0.43, 0.12)
    k.box('metal', 0x9a7437, 0, tall + 0.43, 0.1, 0.16, 0.2, 0.09)
  },
  rug(k, { w, d, tint, round }) {
    const trim = new T.Color(tint).lerp(new T.Color(0xf0dcb0), 0.65).getHex()
    if (round) {
      k.lathe(
        'cloth',
        tint,
        0,
        0.012,
        0,
        [
          [w / 2, 0],
          [w * 0.4, 0.008],
          [0, 0.008],
        ],
        26,
      )
      k.lathe(
        'cloth',
        trim,
        0,
        0.022,
        0,
        [
          [w * 0.42, 0],
          [w * 0.37, 0.001],
        ],
        26,
      )
      return
    }
    k.box('cloth', tint, 0, 0, 0, w, 0.018, d)
    for (const [a, b] of [
      [0.1, 0.05],
      [0.24, 0.02],
    ])
      for (const s of both) {
        k.box('cloth', trim, 0, 0.004, s * (d / 2 - a), w - a * 2 + b, 0.018, b)
        k.box('cloth', trim, s * (w / 2 - a), 0.004, 0, b, 0.018, d - a * 2 + b)
      }
    for (let i = 0; i < 3; i++)
      k.box('cloth', trim, 0, 0.005, (i - 1) * d * 0.22, w * 0.1, 0.018, w * 0.1, { yaw: PI / 4 })
    for (let i = 0; i < w * 9; i++)
      for (const s of both)
        k.box(
          'cloth',
          trim,
          ((i + 0.5) / (w * 9) - 0.5) * w,
          0,
          s * (d / 2 + 0.04),
          0.03,
          0.01,
          0.08,
        )
  },
  carpet(k, { w, d, tint, length }) {
    k.box('cloth', tint, 0, 0, 0, w, 0.022, length ?? d)
    for (const s of both) k.box('cloth', gold, s * (w / 2 - 0.12), 0.003, 0, 0.09, 0.022, d)
  },
  sofa: seatOf,
  armchair: seatOf,
  bookcase(k, i) {
    const { w, d, h } = i
    const rnd = seedOf(i),
      rows = Math.round(h / 0.46),
      at = shelves(k, w, h, d, rows)
    for (let j = 0; j < rows; j++)
      for (let x = -w / 2 + 0.09; x < w / 2 - 0.1;) {
        const t = 0.045 + 0.05 * rnd(),
          tall = 0.24 + 0.13 * rnd()
        if (rnd() < 0.09) {
          x += 0.12
          continue
        }
        book(k, spines[floor(rnd() * 8)], x + t / 2, at(j), 0.02, t * 0.92, tall, d * 0.66, {
          rz: rnd() < 0.1 ? 0.12 : 0,
        })
        x += t
      }
  },
  jars(k, i, f) {
    const { w, d, h, glow } = i
    const rnd = seedOf(i),
      rows = Math.round(h / 0.42),
      at = shelves(k, w, h, d, rows)
    for (let j = 0; j < rows; j++)
      for (let x = -w / 2 + 0.14; x < w / 2 - 0.1; x += 0.17) {
        const c = [0x7fae8a, 0xc9a25a, 0x9a6ab0, 0xb8574a, 0x5a8fae, 0xd9d2b0][floor(rnd() * 6)]
        if (rnd() < 0.14) continue
        if (rnd() < 0.5) jar(k, c, x, at(j), 0.02, 0.9 + 0.4 * rnd())
        else bottle(k, c, x, at(j), 0.02, 0.85 + 0.35 * rnd())
        if (glow && rnd() < 0.3)
          f.shape('plain', c, new T.IcosahedronGeometry(0.13, 1), x, at(j) + 0.1, 0.04)
      }
  },
  bottles(k, i) {
    const { w, d, h } = i
    const rnd = seedOf(i),
      rows = Math.round(h / 0.45),
      at = shelves(k, w, h, d, rows, dark)
    for (let j = 1; j < rows; j++)
      for (let x = -w / 2 + 0.12; x < w / 2 - 0.08; x += 0.115)
        if (rnd() > 0.12)
          bottle(
            k,
            [0x3f6b45, 0x7a3a2a, 0x8f7a3a, 0x3a4f6b, 0xb9b08a][floor(rnd() * 5)],
            x,
            at(j),
            0.02 * rnd(),
            0.95 + 0.3 * rnd(),
          )
    for (let x = -w / 2 + 0.3; x < w / 2 - 0.2; x += 0.46)
      k.shape(
        'timber',
        wood,
        new T.CylinderGeometry(0.19, 0.19, d * 0.9, 14).rotateX(PI / 2),
        x,
        0.29,
        0.03,
      )
  },
  breadrack(k, i) {
    const { w, d, h } = i
    const rnd = seedOf(i),
      rows = 4,
      at = shelves(k, w, h, d, rows, 0x8a6340)
    for (let j = 0; j < rows; j++)
      for (let x = -w / 2 + 0.2; x < w / 2 - 0.12; x += 0.22 + 0.06 * rnd())
        loaf(k, x, at(j), 0.02, PI / 2 + 0.3 * (rnd() - 0.5), 0.75 + 0.35 * rnd())
  },
  bolts(k, i) {
    const { w, d, h } = i
    const rnd = seedOf(i),
      rows = 5,
      at = shelves(k, w, h, d, rows)
    const tones = [0x7c2f3c, 0x34599d, 0xd9ae3a, 0x3f6f5a, 0x8a5a9a, 0xe9e0cc, 0x1f1e24, 0xc9705a]
    for (let j = 0; j < rows; j++)
      for (let x = -w / 2 + 0.17; x < w / 2 - 0.1; x += 0.2)
        k.shape(
          'cloth',
          tones[floor(rnd() * 8)],
          new T.CylinderGeometry(0.085, 0.085, d * 0.85, 11).rotateX(PI / 2),
          x,
          at(j) + 0.09,
          0.03,
        )
  },
  shelf(k, i) {
    const { w, d, h } = i
    const rnd = seedOf(i),
      at = shelves(k, w, h, d, 4, 0x6b4630)
    for (let j = 0; j < 4; j++)
      for (let x = -w / 2 + 0.16; x < w / 2 - 0.1; x += 0.23) {
        const q = rnd()
        if (q < 0.4) jar(k, [0xb8a07a, 0x9c5a3a, 0xd9d2b0][floor(rnd() * 3)], x, at(j), 0, 1.1)
        else if (q < 0.75)
          for (let n = 0; n < 4; n++)
            k.lathe(
              'plaster',
              0xeee6d4,
              x,
              at(j) + n * 0.02,
              0,
              [
                [0.06, 0],
                [0.1, 0.018],
                [0, 0.012],
              ],
              10,
            )
        else mug(k, x, at(j), 0)
      }
  },
  cabinet(k, { w, d, h }) {
    k.box('timber', wood, 0, 0.08, 0, w, h - 0.08, d)
    k.box('timber', dark, 0, 0, 0, w - 0.08, 0.08, d - 0.06)
    k.box('timber', oak, 0, h, 0, w + 0.1, 0.07, d + 0.08)
    for (const s of both)
      for (const [y, t] of [
        [0.16, h * 0.36],
        [h * 0.36 + 0.24, h * 0.52],
      ]) {
        k.box('timber', oak, (s * w) / 4, y, d / 2, w / 2 - 0.08, t, 0.025)
        k.box('timber', wood, (s * w) / 4, y + 0.06, d / 2 + 0.012, w / 2 - 0.2, t - 0.12, 0.022)
        ball(k, 'metal', gold, s * 0.07, y + t / 2, d / 2 + 0.05, 0.02)
      }
    turned(
      k,
      0x4f6f8a,
      -w * 0.22,
      h + 0.07,
      0,
      [
        [0.05, 0],
        [0.1, 0.1],
        [0.05, 0.24],
        [0.07, 0.28],
      ],
      12,
      'plaster',
    )
  },
  plant(k, { palm }) {
    turned(
      k,
      0xa8623f,
      0,
      0,
      0,
      [
        [0.13, 0],
        [0.2, 0.26],
        [0.22, 0.3],
        [0.18, 0.3],
        [0, 0.26],
      ],
      14,
      'plaster',
    )
    const n = palm ? 11 : 22
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        t = i / n,
        r = palm ? 0.5 : 0.1 + 0.2 * (1 - t),
        h = palm ? 0.95 : 0.4 + 0.75 * t
      if (!palm)
        k.shape(
          'timber',
          0x5b4028,
          new T.CylinderGeometry(0.008, 0.012, h - 0.2, 4),
          sin(a) * r * 0.4,
          0.2 + h / 2 - 0.1,
          cos(a) * r * 0.4,
        )
      for (let j = 0; j < (palm ? 7 : 4); j++) {
        const u = (j + 1) / (palm ? 7 : 4)
        const x = sin(a) * r * (palm ? u : 1) + (palm ? 0 : 0.09 * cos(j * 1.6 + i)),
          z = cos(a) * r * (palm ? u : 1) + (palm ? 0 : 0.09 * sin(j * 1.6 + i)),
          y = palm ? 0.45 + 0.75 * sin(u * 2) : h + 0.05 * sin(j)
        for (const s of palm ? both : [1])
          k.shape(
            'cloth',
            [0x3f7a35, 0x4f8f3f, 0x356b30][(i + j) % 3],
            new T.SphereGeometry(0.075, 6, 4),
            x,
            y,
            z,
            [palm ? 0.35 : 0.8, 0.14, 1.7],
            [0.3, a + (palm ? s * 0.9 : j), 0.2],
          )
      }
    }
    if (palm) k.shape('timber', 0x7a5a3a, new T.CylinderGeometry(0.035, 0.05, 0.3, 8), 0, 0.42, 0)
  },
  table(k, i, f) {
    const { w, d, h, top } = i
    legs(k, oak, w, d, h - 0.06, 0.08)
    board(k, w, d, h)
    for (const s of both) k.box('timber', oak, s * (w / 2 - 0.08), h - 0.17, 0, 0.04, 0.11, d - 0.2)
    if (d > 5)
      for (const z of [-d / 4, 0, d / 4]) k.box('timber', oak, 0, 0, z, w - 0.3, h - 0.06, 0.09)
    if (top) tops[top](k, f, w, d, h, seedOf(i))
    else {
      book(k, 0x7a2f2f, -0.2, h, 0.05, 0.2, 0.05, 0.28, { yaw: 0.3 })
      candle(k, f, 0.25, h, 0)
    }
  },
  round(k, i, f) {
    const { w, h, top } = i
    turned(
      k,
      oak,
      0,
      0,
      0,
      [
        [0.26, 0],
        [0.24, 0.05],
        [0.06, 0.12],
        [0.055, h - 0.12],
        [0.18, h - 0.05],
      ],
      12,
    )
    turned(
      k,
      wood,
      0,
      h - 0.05,
      0,
      [
        [w / 2 - 0.02, 0],
        [w / 2, 0.02],
        [w / 2, 0.05],
        [0, 0.05],
      ],
      24,
    )
    if (top) tops.mugs(k, f, w * 0.75, w * 0.75, h, seedOf(i))
    else {
      mug(k, 0.16, h, 0.1)
      mug(k, -0.18, h, -0.08)
      candle(k, f, 0, h, 0)
    }
  },
  desk(k, { w, d, h, small }, f) {
    if (small) {
      legs(k, oak, w, d, h - 0.05, 0.05)
      board(k, w, d, h, 0xa57a4c)
      k.box('timber', 0xa57a4c, 0, 0.4, 0.62, w, 0.045, 0.26)
      for (const s of both) k.box('timber', oak, s * (w / 2 - 0.1), 0, 0.62, 0.05, 0.4, 0.22)
      book(k, 0x2d4a6e, -0.4, h, 0, 0.18, 0.03, 0.25)
      return
    }
    for (const s of both) k.box('timber', oak, s * (w / 2 - 0.24), 0, 0, 0.44, h - 0.05, d - 0.08)
    board(k, w, d, h)
    for (const s of both)
      for (let j = 0; j < 3; j++) {
        k.box('timber', wood, s * (w / 2 - 0.24), 0.08 + j * 0.22, -d / 2 + 0.03, 0.38, 0.19, 0.03)
      }
    k.box('cloth', 0xf3ead2, 0, h, 0.02, 0.5, 0.008, 0.34, { yaw: 0.05 })
    for (let i = 0; i < 4; i++)
      book(k, spines[i], -w * 0.33, h + i * 0.055, 0, 0.26, 0.05, 0.34, { yaw: 0.12 * i })
    turned(
      k,
      0x26343c,
      w * 0.18,
      h,
      0.12,
      [
        [0.045, 0],
        [0.045, 0.06],
        [0.02, 0.07],
      ],
      9,
      'glass',
    )
    candle(k, f, w * 0.34, h, 0)
  },
  chair(k, { broken }) {
    const c = 0x6b4630
    k.at(
      0,
      0,
      0,
      0,
      () => {
        for (const a of both) {
          k.box('timber', c, a * 0.19, 0, 0.18, 0.045, 0.43, 0.045)
          if (!(broken && a > 0)) k.box('timber', c, a * 0.19, 0, -0.19, 0.045, 0.96, 0.045)
        }
        k.box('timber', wood, 0, 0.43, 0, 0.44, 0.04, 0.44, { base: true })
        for (const y of broken ? [0.62] : [0.62, 0.8])
          k.box('timber', wood, 0, y, -0.19, 0.4, 0.09, 0.03)
      },
      0,
      broken ? -0.09 : 0,
    )
  },
  stool(k) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2
      k.box('timber', oak, 0.13 * sin(a), 0, 0.13 * cos(a), 0.05, 0.42, 0.05, { yaw: a, rx: 0.1 })
    }
    turned(
      k,
      wood,
      0,
      0.4,
      0,
      [
        [0.17, 0],
        [0.19, 0.015],
        [0.19, 0.045],
        [0, 0.05],
      ],
      14,
    )
  },
  bench(k, { w, d, h }) {
    k.box('timber', wood, 0, h - 0.05, 0, w, 0.05, d, { base: true })
    const long = max(w, d)
    for (const s of both)
      k.box(
        'timber',
        oak,
        w > d ? s * (long / 2 - 0.2) : 0,
        0,
        w > d ? 0 : s * (long / 2 - 0.2),
        w > d ? 0.07 : w - 0.08,
        h - 0.05,
        w > d ? d - 0.06 : 0.07,
      )
  },
  bed(k, { w, d, tint = 0x5f7f96 }) {
    for (const s of both) {
      const tall = s < 0 ? 1.05 : 0.55
      k.box('timber', oak, 0, 0.1, s * (d / 2 - 0.04), w, tall - 0.1, 0.07)
      for (const a of both)
        k.box('timber', dark, a * (w / 2 - 0.05), 0, s * (d / 2 - 0.04), 0.1, tall + 0.08, 0.1)
    }
    k.box('timber', wood, 0, 0.16, 0, w - 0.06, 0.16, d - 0.12)
    k.box('cloth', white, 0, 0.32, 0, w - 0.1, 0.16, d - 0.18)
    cushion(k, white, 0, 0.46, -d / 2 + 0.3, w * 0.72, 0.17, 0.36)
    k.box('cloth', tint, 0, 0.34, d * 0.13, w - 0.03, 0.19, d * 0.66)
    k.box('cloth', cream, 0, 0.345, -d * 0.18, w - 0.02, 0.2, 0.2)
  },
  chest(k, { w, d, h }) {
    k.box('timber', wood, 0, 0, 0, w, h * 0.62, d)
    k.shape(
      'timber',
      wood,
      new T.CylinderGeometry(d / 2, d / 2, w, 14, 1, false, 0, PI).rotateZ(PI / 2),
      0,
      h * 0.62,
      0,
      [1, 0.7, 1],
    )
    for (const x of [-w * 0.36, w * 0.36]) k.box('metal', iron, x, 0, 0, 0.06, h * 0.64, d + 0.02)
    k.box('metal', gold, 0, h * 0.46, d / 2 + 0.01, 0.1, 0.13, 0.03)
  },
  cradle(k, { w, d }) {
    for (const s of both) {
      k.shape(
        'timber',
        oak,
        new T.TorusGeometry(0.34, 0.03, 5, 12, PI * 0.8),
        0,
        0.36,
        s * (d / 2 - 0.1),
        [1, 1, 1],
        [0, 0, PI * 1.1],
      )
      k.box('timber', wood, 0, 0.16, s * (d / 2 - 0.02), w - 0.08, s < 0 ? 0.6 : 0.36, 0.04)
      k.box('timber', wood, s * (w / 2 - 0.05), 0.16, 0, 0.035, 0.34, d - 0.05, { rz: s * -0.16 })
    }
    k.box('cloth', 0xf6e9ee, 0, 0.18, 0, w - 0.12, 0.18, d - 0.1)
    k.box('cloth', 0xe3a6a6, 0, 0.3, 0.12, w - 0.13, 0.09, d * 0.55)
  },
  barrel(k, { w, h }) {
    const r = w / 2
    turned(
      k,
      wood,
      0,
      0,
      0,
      [
        [r * 0.82, 0],
        [r, h * 0.5],
        [r * 0.82, h],
        [r * 0.72, h],
        [r * 0.72, h - 0.05],
        [0, h - 0.05],
      ],
      16,
    )
    for (const [y, t] of [
      [0.12, 0.9],
      [0.34, 0.985],
      [0.66, 0.985],
      [0.88, 0.9],
    ])
      k.lathe(
        'metal',
        iron,
        0,
        h * y - 0.02,
        0,
        [
          [r * t + 0.008, 0],
          [r * t + 0.008, 0.045],
        ],
        16,
      )
  },
  crates(k, i) {
    const { w, d, h } = i
    const one = (x, y, z, s, yaw) =>
      k.at(x, y, z, yaw, () => {
        k.box('timber', 0x9a7248, 0, 0, 0, s, s, s)
        for (const a of both)
          for (const b of both) {
            k.box('timber', 0x7a5535, (a * s) / 2, 0, (b * s) / 2, 0.07, s, 0.07)
            k.box('timber', 0x7a5535, 0, b > 0 ? s - 0.07 : 0, (a * s) / 2, s, 0.08, 0.05)
          }
      })
    one(-w * 0.12, 0, 0, h * 0.58, 0.08)
    one(w * 0.05, h * 0.58, -d * 0.05, h * 0.4, 0.35)
  },
  sacks(k, i) {
    const { w, h, potatoes } = i
    const rnd = seedOf(i)
    for (const [x, z, s] of [
      [-0.16, -0.08, 1],
      [0.2, 0.02, 0.85],
      [0, 0.24, 0.7],
    ]) {
      const r = w * 0.27 * s
      k.lathe(
        'cloth',
        0xb49a6a,
        x * w * 1.2,
        0,
        z * w * 1.2,
        [
          [r * 0.9, 0],
          [r * 1.12, h * 0.25 * s],
          [r, h * 0.62 * s],
          [r * 0.55, h * 0.8 * s],
          [r * 0.8, h * 0.95 * s],
          [r * 0.5, h * 0.84 * s],
        ],
        12,
      )
      if (potatoes)
        for (let j = 0; j < 5; j++)
          ball(
            k,
            'cloth',
            0xa8824a,
            x * w * 1.2 + (rnd() - 0.5) * r,
            h * 0.92 * s,
            z * w * 1.2 + (rnd() - 0.5) * r,
            0.055,
            [1.3, 0.9, 1],
          )
    }
  },
  basket(k, { w, h }) {
    turned(
      k,
      0xb08a58,
      0,
      0,
      0,
      [
        [w * 0.36, 0],
        [w * 0.48, h * 0.7],
        [w * 0.5, h * 0.74],
        [w * 0.43, h * 0.72],
        [0, h * 0.45],
      ],
      16,
      'cloth',
    )
    for (let i = 0; i < 7; i++)
      ball(
        k,
        'cloth',
        [0xc9402f, 0xe0a030, 0x7a9a3a][i % 3],
        0.1 * cos(i * 2.4),
        h * 0.62 + 0.04 * (i % 2),
        0.1 * sin(i * 2.4),
        0.07,
      )
  },
  counter(k, i, f) {
    const { w, d, h, top } = i
    k.box('timber', oak, 0, 0, 0, w, h - 0.06, d - 0.08)
    const long = max(w, d),
      n = Math.round(long / 0.62)
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) / n - 0.5) * long
      if (w > d) k.box('timber', wood, u, 0.12, d / 2 - 0.04, long / n - 0.1, h - 0.3, 0.04)
      else k.box('timber', wood, -w / 2 - 0.0, 0.12, u, 0.04, h - 0.3, long / n - 0.1)
    }
    k.box('timber', 0x8f6240, 0, h - 0.06, 0, w + 0.12, 0.07, d + 0.12, { base: true })
    if (top) {
      if (w > d) tops[top](k, f, w, d, h, seedOf(i))
      else k.at(0, 0, 0, PI / 2, () => tops[top](k, f, d, w, h, seedOf(i)))
    } else {
      book(k, 0x5a3a2a, -0.3, h, 0, 0.34, 0.05, 0.44, { yaw: 0.1 })
      turned(
        k,
        gold,
        0.4,
        h,
        0.05,
        [
          [0.06, 0],
          [0.06, 0.02],
          [0.045, 0.05],
          [0, 0.07],
        ],
        12,
        'metal',
      )
      candle(k, f, w * 0.36, h, 0)
    }
  },
  stairs(k, { w, d, h }) {
    const n = 9
    for (let i = 0; i < n; i++)
      k.box(
        'timber',
        i % 2 ? wood : 0x72492e,
        w / 2 - ((i + 0.5) / n) * w,
        0,
        0,
        w / n + 0.02,
        ((i + 1) / n) * h * 0.92,
        d - 0.08,
      )
    for (let i = 0; i <= 4; i++)
      k.box(
        'timber',
        oak,
        w / 2 - 0.08 - (i / 4) * (w - 0.16),
        (i / 4) * h * 0.86 + 0.18,
        d / 2 - 0.05,
        0.05,
        0.78,
        0.05,
      )
    k.at(
      0,
      h * 0.43 + 0.93,
      d / 2 - 0.05,
      0,
      () => k.box('timber', oak, 0, 0, 0, Math.hypot(w, h * 0.86), 0.06, 0.08),
      0,
      -Math.atan2(h * 0.86, w),
    )
  },
  globe(k, { h }) {
    turned(
      k,
      oak,
      0,
      0,
      0,
      [
        [0.2, 0],
        [0.05, 0.08],
        [0.04, h * 0.5],
        [0.1, h * 0.55],
      ],
      10,
    )
    k.shape('cloth', 0x4f86a8, new T.IcosahedronGeometry(0.22, 3), 0, h * 0.77, 0)
    for (let i = 0; i < 6; i++)
      ball(
        k,
        'cloth',
        0x9aa85a,
        0.17 * sin(i * 2.4) * 0.95,
        h * 0.77 + 0.13 * cos(i * 1.7),
        0.17 * cos(i * 2.4) * 0.95,
        0.085,
      )
    k.shape(
      'metal',
      gold,
      new T.TorusGeometry(0.25, 0.012, 6, 28),
      0,
      h * 0.77,
      0,
      [1, 1, 1],
      [0, 0.4, 0.3],
    )
  },
  scrolls(k, { w, h }) {
    turned(
      k,
      0x8a6a45,
      0,
      0,
      0,
      [
        [w * 0.3, 0],
        [w * 0.34, h * 0.55],
        [w * 0.3, h * 0.55],
        [0, 0.05],
      ],
      12,
    )
    for (let i = 0; i < 8; i++)
      k.shape(
        'cloth',
        0xf0e6ca,
        new T.CylinderGeometry(0.032, 0.032, h * 0.8, 8),
        0.11 * sin(i * 2.4),
        h * 0.52,
        0.11 * cos(i * 2.4),
        [1, 1, 1],
        [0.14 * cos(i * 2.4), 0, -0.14 * sin(i * 2.4)],
      )
  },
  mannequin(k, { h, tint }) {
    turned(
      k,
      oak,
      0,
      0,
      0,
      [
        [0.2, 0],
        [0.18, 0.04],
        [0.025, 0.07],
        [0.025, h * 0.5],
      ],
      12,
    )
    k.lathe(
      'cloth',
      tint,
      0,
      0.55,
      0,
      [
        [0.32, 0],
        [0.22, 0.3],
        [0.135, 0.5],
        [0.19, 0.74],
        [0.17, 0.88],
        [0.06, 0.95],
        [0.055, 1.02],
        [0, 1.03],
      ],
      20,
    )
    k.lathe(
      'metal',
      gold,
      0,
      1.03,
      0,
      [
        [0.148, 0],
        [0.146, 0.045],
      ],
      20,
    )
  },
  mirror(k, { w, h }) {
    k.box('timber', gold, 0, 0.06, 0, w, h, 0.07, { rx: -0.05 })
    k.box('glass', 0xa9c3d0, 0, 0.13, 0.045, w - 0.16, h - 0.14, 0.02, { rx: -0.05 })
  },
  cauldron(k, _, f) {
    turned(
      k,
      iron,
      0,
      0.16,
      0,
      [
        [0, 0],
        [0.3, 0.06],
        [0.42, 0.3],
        [0.38, 0.56],
        [0.44, 0.62],
        [0.38, 0.62],
        [0.36, 0.52],
        [0, 0.52],
      ],
      22,
      'metal',
    )
    for (let i = 0; i < 3; i++)
      k.box('metal', iron, 0.26 * sin(i * 2.1), 0, 0.26 * cos(i * 2.1), 0.06, 0.24, 0.06)
    k.lathe(
      'glass',
      0x59b06a,
      0,
      0.69,
      0,
      [
        [0.36, 0],
        [0, 0.002],
      ],
      20,
    )
    f.shape('plain', 0x3f9a50, new T.IcosahedronGeometry(0.5, 2), 0, 0.8, 0)
    k.box('timber', wood, 0.1, 0.6, 0, 0.03, 0.8, 0.03, { rz: -0.35 })
    for (let i = 0; i < 4; i++) flame(f, 0.14 * sin(i * 1.6), 0.02, 0.14 * cos(i * 1.6), 0.9)
  },
  oven(k, { w, d, h }, f) {
    k.box('brick', 0xa5654a, 0, 0, 0, w, 0.9, d)
    k.shape(
      'brick',
      0xa5654a,
      new T.SphereGeometry(0.5, 20, 9, 0, PI * 2, 0, PI / 2),
      0,
      0.9,
      -0.02,
      [w * 0.94, h * 0.5, d * 0.92],
    )
    k.box('ashlar', 0xb7ab97, 0, 0.86, d / 2 - 0.02, w * 0.62, 0.08, 0.22)
    k.shape(
      'plain',
      0x1c1412,
      new T.CylinderGeometry(0.36, 0.36, 0.06, 18, 1, false, -PI / 2, PI)
        .rotateX(-PI / 2)
        .rotateZ(PI),
      0,
      0.95,
      d / 2 - 0.16,
    )
    for (let j = 0; j < 7; j++) {
      const a = ((j + 0.5) / 7 - 0.5) * PI
      k.box('brick', 0x8a4a35, sin(a) * 0.43, 0.9 + cos(a) * 0.43, d / 2 - 0.15, 0.2, 0.15, 0.16, {
        rz: -a,
      })
    }
    for (let i = 0; i < 4; i++) flame(f, (i - 1.5) * 0.15, 0.94, d / 2 - 0.12, 1.1)
    k.box('brick', 0x96573f, -w * 0.2, 1.2, -d * 0.24, 0.5, h - 0.4, 0.46)
  },
  brooms(k, { w, h }) {
    k.box('timber', oak, 0, h * 0.62, -0.12, w, 0.08, 0.1)
    k.box('timber', oak, 0, 0, 0, w, 0.1, 0.34)
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.5) / 6 - 0.5) * (w - 0.1)
      k.shape(
        'timber',
        [0x8a5c36, 0x6b4128, 0xa57a4c][i % 3],
        new T.CylinderGeometry(0.018, 0.022, h * 0.8, 7),
        x,
        h * 0.55,
        0,
        [1, 1, 1],
        [-0.07, 0, 0],
      )
      k.lathe(
        'cloth',
        [0xb08345, 0x94682f][i % 2],
        x,
        0.1,
        0.05,
        [
          [0.09, 0],
          [0.11, 0.2],
          [0.03, 0.46],
        ],
        9,
      )
      k.lathe(
        'cloth',
        0x8f2f2a,
        x,
        0.48,
        0.04,
        [
          [0.05, 0],
          [0.05, 0.05],
        ],
        9,
      )
    }
  },
  workbench(k, i, f) {
    const { w, d, h, top } = i
    legs(k, oak, w, d, h - 0.1, 0.13)
    k.box('timber', 0x9a7248, 0, h - 0.1, 0, w, 0.1, d, { base: true })
    k.box('timber', oak, 0, 0.22, 0, w - 0.2, 0.05, d - 0.16, { base: true })
    if (top) return tops[top](k, f, w, d, h, seedOf(i))
    k.box('timber', 0xc79c5c, -0.5, h, 0.05, 0.9, 0.05, 0.2, { yaw: 0.1 })
    k.box('timber', 0x7a4a2c, 0.35, h, 0.1, 0.24, 0.07, 0.07)
    k.box('metal', 0xb9bcc0, 0.75, h, 0, 0.5, 0.01, 0.12, { yaw: -0.3 })
    k.box('metal', iron, w / 2 - 0.12, h, d / 2 - 0.1, 0.16, 0.16, 0.18)
    for (let j = 0; j < 9; j++)
      k.shape(
        'cloth',
        0xe0bf86,
        new T.TorusGeometry(0.04, 0.008, 4, 8),
        -0.9 + 0.23 * j,
        0.03,
        d / 2 + 0.2 * sin(j * 2),
        [1, 1, 1],
        [1.3, j, 0],
      )
  },
  rack(k, { w }) {
    k.box('timber', oak, 0, 1.15, 0, w, 0.7, 0.05)
    for (let i = 0; i < 8; i++) {
      const x = ((i + 0.5) / 8 - 0.5) * (w - 0.2)
      k.box('timber', 0x8a5c36, x, 1.25, 0.05, 0.035, 0.32, 0.035)
      if (i % 3 === 0) k.box('metal', 0xa9adb3, x, 1.55, 0.05, 0.17, 0.07, 0.06)
      else if (i % 3 === 1) k.box('metal', 0xb9bcc0, x, 1.5, 0.05, 0.09, 0.26, 0.012)
      else k.box('metal', 0xa9adb3, x, 1.55, 0.05, 0.03, 0.24, 0.03)
    }
  },
  timbers(k, { w, d }) {
    for (let i = 0; i < 9; i++)
      k.box(
        'timber',
        i % 2 ? 0xb58a55 : 0xa57a4c,
        ((i % 3) - 1) * (w / 3),
        floor(i / 3) * 0.19,
        0.05 * sin(i * 3),
        w / 3 - 0.03,
        0.17,
        d - 0.1,
      )
    for (let i = 0; i < 5; i++)
      k.box('timber', 0xc79c5c, -w / 2 + 0.06, 0.58, (i - 2) * 0.4, 0.06, 0.6, 0.14, { rz: -0.12 })
  },
  sawhorse(k, { d }) {
    for (const s of both)
      for (const a of both)
        k.box('timber', oak, a * 0.16, 0, s * (d / 2 - 0.2), 0.07, 0.66, 0.07, { rz: a * 0.24 })
    k.box('timber', wood, 0, 0.62, 0, 0.12, 0.09, d)
    k.box('timber', 0xc79c5c, 0, 0.71, 0, 0.9, 0.06, 0.24, { yaw: 0.2 })
  },
  keys(k, { w }) {
    k.box('timber', oak, 0, 1.2, 0, w, 0.62, 0.05)
    for (let i = 0; i < 10; i++) {
      const x = ((i % 5) - 2) * (w / 5.6),
        y = 1.62 - floor(i / 5) * 0.28
      k.shape('metal', gold, new T.TorusGeometry(0.035, 0.009, 5, 10), x, y, 0.05)
      k.box('metal', gold, x, y - 0.14, 0.05, 0.014, 0.11, 0.014)
    }
  },
  net(k, { w }) {
    k.box('timber', wood, 0, 1.9, 0, w, 0.06, 0.06)
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14 - 0.5) * w
      k.box('cloth', 0xb9a77c, a, 0.72 + 0.25 * cos(a), 0.03, 0.012, 1.2 - 0.25 * cos(a), 0.012, {
        rz: 0.1,
      })
      k.box('cloth', 0xb9a77c, a, 0.72 + 0.25 * cos(a), 0.05, 0.012, 1.2 - 0.25 * cos(a), 0.012, {
        rz: -0.1,
      })
    }
    for (let i = 0; i < 8; i++)
      ball(
        k,
        'timber',
        0xd9803f,
        (i / 7 - 0.5) * (w - 0.2),
        0.76 + 0.25 * cos((i / 7 - 0.5) * w),
        0.06,
        0.055,
      )
  },
  oars(k) {
    for (const s of both) {
      k.shape(
        'timber',
        0xa57a4c,
        new T.CylinderGeometry(0.022, 0.026, 1.9, 7),
        s * 0.2,
        1,
        0,
        [1, 1, 1],
        [-0.05, 0, s * 0.05],
      )
      k.box('timber', 0x3f7a96, s * 0.25, 0.05, 0.05, 0.17, 0.5, 0.025)
    }
    k.shape('cloth', 0xd9573f, new T.TorusGeometry(0.24, 0.06, 8, 20), 0.55, 1.4, 0.02)
  },
  herbs(k, { w }) {
    k.box('timber', oak, 0, 2.3, 0, w, 0.05, 0.05)
    for (let i = 0; i < 9; i++) {
      const x = ((i + 0.5) / 9 - 0.5) * w
      k.lathe(
        'cloth',
        [0x6d8f4a, 0x8a7a4a, 0x9a6a8a][i % 3],
        x,
        1.9,
        0,
        [
          [0.03, 0],
          [0.1, 0.1],
          [0.03, 0.34],
          [0.015, 0.4],
        ],
        7,
      )
    }
  },
  pictures(k, { w }) {
    for (let i = 0; i < 5; i++) {
      const x = ((i + 0.5) / 5 - 0.5) * w,
        h = i % 2 ? 0.5 : 0.7
      k.box('timber', gold, x, 1.5 + 0.1 * (i % 2), 0.02, 0.56, h, 0.04, { rz: 0.04 * (i - 2) })
      k.box(
        'cloth',
        [0x54708a, 0x8a5a3a, 0x3f5a45, 0x7a3a4a, 0xb99a5a][i],
        x,
        1.56 + 0.1 * (i % 2),
        0.045,
        0.44,
        h - 0.12,
        0.01,
        { rz: 0.04 * (i - 2) },
      )
    }
  },
  chandelier(k, { w, iron: plain, y = 6 }, f) {
    // Hung at its own height; the chain runs up into the dark.
    const c = plain ? iron : gold
    k.box('metal', c, 0, 0.1, 0, 0.04, plain ? 1.4 : y * 0.7, 0.04)
    for (const [r, h] of plain
      ? [[w / 2, 0]]
      : [
          [w / 2, 0],
          [w * 0.3, 0.7],
        ]) {
      k.shape(
        plain ? 'timber' : 'metal',
        plain ? oak : c,
        new T.TorusGeometry(r, plain ? 0.06 : 0.045, 7, 30).rotateX(PI / 2),
        0,
        h,
        0,
      )
      const n = Math.round(r * 7)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2
        candle(k, f, sin(a) * r, h + 0.05, cos(a) * r, 0.16)
        if (i % 2 === 0)
          k.at(
            sin(a) * r * 0.5,
            h + 0.24,
            cos(a) * r * 0.5,
            a,
            () => k.box('metal', c, 0, 0, 0, 0.02, 0.02, r * 1.08),
            0.42,
          )
      }
    }
    f.shape('plain', 0xb87a30, new T.IcosahedronGeometry(w * 0.55, 2), 0, 0.3, 0)
  },
  candelabra(k, { h }, f) {
    turned(
      k,
      gold,
      0,
      0,
      0,
      [
        [0.26, 0],
        [0.2, 0.07],
        [0.05, 0.14],
        [0.035, h - 0.5],
        [0.07, h - 0.44],
        [0.03, h - 0.3],
      ],
      12,
      'metal',
    )
    for (let i = 0; i < 5; i++) {
      const a = (i / 4) * PI * 2,
        r = i === 4 ? 0 : 0.26
      if (r)
        k.shape(
          'metal',
          gold,
          new T.TorusGeometry(0.13, 0.014, 5, 10, PI),
          sin(a) * 0.13,
          h - 0.36,
          cos(a) * 0.13,
          [1, 1, 1],
          [PI, a + PI / 2, 0],
        )
      candle(k, f, sin(a) * r, h - 0.36 + (r ? 0 : 0.1), cos(a) * r, 0.24)
    }
  },
  pillar(k, { w, h, gild, jade }) {
    const r = w * 0.42,
      c = jade ? 0x7fa08a : gild ? 0xf4ead8 : 0xd9d1c0
    k.box('ashlar', c, 0, 0, 0, w, 0.3, w)
    k.lathe(
      'ashlar',
      c,
      0,
      0.3,
      0,
      [
        [r * 1.1, 0],
        [r * 1.14, 0.12],
        [r * 0.92, 0.26],
        [r * 0.86, h - 1.3],
        [r * 0.95, h - 1.2],
        [r * 1.2, h - 0.7],
        [r * 1.2, h - 0.5],
      ],
      18,
    )
    k.box('ashlar', c, 0, h - 0.3, 0, w * 1.14, 0.3, w * 1.14, { base: true })
    for (const y of gild ? [0.62, h - 1.25, 1.1] : [0.62])
      k.lathe(
        'metal',
        gold,
        0,
        y,
        0,
        [
          [r * 0.96, 0],
          [r * 0.96, 0.08],
        ],
        18,
      )
    if (!gild)
      for (let i = 0; i < 4; i++)
        k.lathe(
          'ashlar',
          c,
          sin((i * PI) / 2) * r * 0.86,
          0.5,
          cos((i * PI) / 2) * r * 0.86,
          [
            [0.14, 0],
            [0.13, h - 1.7],
          ],
          7,
        )
  },
  throne(k, { w, h }, f) {
    k.box('ashlar', 0xe9e2d2, 0, 0, 0.1, w + 0.6, 0.18, 2)
    k.box('timber', 0x6b2f2a, 0, 0.18, 0.1, w * 0.62, 0.34, 1)
    cushion(k, 0xa3302c, 0, 0.5, 0.12, w * 0.55, 0.2, 0.86)
    for (const s of both) {
      k.box('metal', gold, s * w * 0.33, 0.18, 0.1, 0.18, 0.72, 1)
      k.shape(
        'metal',
        gold,
        new T.CylinderGeometry(0.12, 0.12, 1.06, 12).rotateX(PI / 2),
        s * w * 0.33,
        0.94,
        0.12,
      )
      ball(k, 'metal', gold, s * w * 0.33, 0.95, 0.68, 0.14, [1, 1, 1], 2)
      k.box('metal', gold, s * w * 0.31, 0.18, -0.42, 0.16, h * 0.76, 0.18)
      ball(k, 'metal', gold, s * w * 0.31, h * 0.8 + 0.18, -0.42, 0.13, [1, 1, 1], 2)
    }
    k.box('cloth', 0xa3302c, 0, 0.6, -0.42, w * 0.52, h * 0.66, 0.14)
    // A crown stands over the back.
    k.box('metal', gold, 0, h * 0.8, -0.42, w * 0.6, 0.16, 0.2)
    for (let i = 0; i < 5; i++) {
      const x = (i / 4 - 0.5) * w * 0.52,
        t = i === 2 ? 0.56 : i % 2 ? 0.42 : 0.32
      k.shape('metal', gold, new T.ConeGeometry(0.1, t, 4), x, h * 0.8 + 0.16 + t / 2, -0.42)
      ball(k, 'metal', 0xf3dc9a, x, h * 0.8 + 0.2 + t, -0.42, 0.055)
    }
    f.shape('plain', 0x4a3410, new T.IcosahedronGeometry(1.5, 2), 0, h * 0.7, -0.2)
  },
  relief(k, { w }) {
    // The clover of the kingdom, cut into the wall behind the throne.
    const y = 9.4,
      R = w * 0.42
    for (const [r, t] of [
      [R, 0.2],
      [R * 0.86, 0.12],
    ])
      k.shape('ashlar', 0xe9e2d2, new T.TorusGeometry(r, t, 8, 48), 0, y, 0.1)
    k.shape('ashlar', 0xc9c0ac, new T.CylinderGeometry(R, R, 0.12, 44).rotateX(PI / 2), 0, y, 0.02)
    for (let i = 0; i < 3; i++) {
      const a = (i * PI * 2) / 3
      for (const s of both)
        k.shape(
          'metal',
          gold,
          new T.SphereGeometry(R * 0.23, 20, 10),
          sin(a) * R * 0.42 + cos(a) * s * R * 0.15,
          y + cos(a) * R * 0.42 - sin(a) * s * R * 0.15,
          0.12,
          [1, 1, 0.22],
        )
      k.shape(
        'metal',
        gold,
        new T.ConeGeometry(R * 0.34, R * 0.46, 20),
        sin(a) * R * 0.2,
        y + cos(a) * R * 0.2,
        0.12,
        [1, 1, 0.2],
        [0, 0, PI - a],
      )
    }
    k.box('metal', gold, 0, y - R * 0.72, 0.1, 0.24, R * 0.62, 0.1)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * PI * 2
      k.box(
        'ashlar',
        0xe9e2d2,
        sin(a) * R * 0.93,
        y + cos(a) * R * 0.93 - 0.1,
        0.12,
        0.2,
        0.2,
        0.2,
        { rz: -a },
      )
    }
  },
  balcony(k, { w, d }) {
    const y = 6.4
    k.box('ashlar', 0xd9d1c0, 0, y - 0.4, 0, w, 0.4, d, { base: true })
    const e = 1
    for (const s of both) {
      k.box('ashlar', 0xe9e2d2, s * (w / 2 - 0.12), y + 0.86, 0, 0.26, 0.14, d)
      for (let i = 0; i < 9; i++)
        k.lathe(
          'ashlar',
          0xe9e2d2,
          s * (w / 2 - 0.12),
          y,
          ((i + 0.5) / 9 - 0.5) * d * e,
          [
            [0.09, 0],
            [0.05, 0.14],
            [0.1, 0.4],
            [0.05, 0.7],
            [0.09, 0.86],
          ],
          8,
        )
    }
  },
  dock(k, { w, h }) {
    const r = w / 2
    k.lathe(
      'timber',
      0x8a5a34,
      0,
      0,
      0,
      [
        [r, 0],
        [r, 0.16],
        [0, 0.16],
      ],
      24,
    )
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * PI * 2
      k.lathe(
        'timber',
        0x7a3f2c,
        sin(a) * r * 0.92,
        0.16,
        cos(a) * r * 0.92,
        [
          [0.045, 0],
          [0.03, 0.12],
          [0.055, 0.36],
          [0.03, h - 0.36],
          [0.045, h - 0.24],
        ],
        7,
      )
    }
    k.lathe(
      'timber',
      0x8a5a34,
      0,
      h - 0.1,
      0,
      [
        [r * 1.0, 0],
        [r * 1.0, 0.1],
        [r * 0.84, 0.1],
        [r * 0.84, 0],
      ],
      30,
    )
  },
  'bench-high'(k, { w, d, h }, f) {
    k.box('timber', 0x6d432c, 0, 0, 0, w, h - 0.1, d)
    for (let i = 0; i < 6; i++) {
      k.box('timber', 0x8a5a34, ((i + 0.5) / 6 - 0.5) * w, 0.3, d / 2, w / 6 - 0.18, h - 0.8, 0.05)
    }
    k.box('timber', 0x8a5a34, 0, h - 0.1, 0, w + 0.2, 0.12, d + 0.2)
    book(k, 0x7a2f2f, 0, h + 0.02, 0.2, 0.5, 0.07, 0.36)
    for (const s of both) candle(k, f, s * w * 0.36, h + 0.02, 0.2, 0.24)
  },
  scales(k) {
    const y = 8
    k.shape('metal', gold, new T.TorusGeometry(1.7, 0.1, 8, 40), 0, y, 0.1)
    k.box('metal', gold, 0, y - 1.3, 0.1, 0.14, 2.5, 0.1)
    k.box('metal', gold, 0, y + 0.72, 0.1, 2.1, 0.1, 0.1)
    for (const s of both) {
      for (const e of both)
        k.box('metal', gold, s * 0.96 + e * 0.17, y - 0.32, 0.1, 0.025, 1.06, 0.025, {
          rz: e * 0.32,
        })
      k.shape(
        'metal',
        gold,
        new T.SphereGeometry(0.42, 16, 8, 0, PI * 2, PI / 2, PI / 2),
        s * 0.96,
        y - 0.3,
        0.14,
        [1, 0.6, 0.6],
      )
    }
    k.box('metal', gold, 0, y - 1.36, 0.1, 0.9, 0.12, 0.2)
  },
  tier(k, { w, d }) {
    for (let i = 0; i < 3; i++) {
      const z = d / 2 - (i + 0.5) * (d / 3)
      k.box('timber', 0x7a4f34, 0, 0, z, w + i * 0.5, 0.16 + i * 0.44, d / 3)
      k.box('timber', 0x9a6a42, 0, 0.5 + i * 0.44, z - 0.18, w + i * 0.5, 0.07, 0.4, { base: true })
      k.box('timber', 0x6d432c, 0, 0.16 + i * 0.44, z - 0.36, w + i * 0.5, 0.86, 0.07)
    }
    k.box('timber', 0x8a5a34, 0, 0, d / 2 + 0.05, w, 0.92, 0.08)
  },
  altar(k, { w, d, h }, f) {
    k.box('ashlar', 0xf1ece0, 0, 0, 0, w - 0.3, h - 0.12, d - 0.2)
    k.box('ashlar', 0xf6f2e8, 0, h - 0.12, 0, w, 0.12, d, { base: true })
    k.box('cloth', 0xf4f0e6, 0, h, 0, w * 0.5, 0.015, d + 0.04)
    k.box('cloth', 0xf4f0e6, 0, h - 0.5, d / 2 + 0.01, w * 0.5, 0.51, 0.015)
    k.box('metal', gold, 0, h - 0.5, d / 2 + 0.015, w * 0.5, 0.05, 0.02)
    for (const s of both) candle(k, f, s * w * 0.38, h, 0, 0.26)
    book(k, 0x6e2b2b, 0, h + 0.015, 0.05, 0.44, 0.07, 0.34)
  },
  organ(k, { w, d, h }, f) {
    k.box('timber', 0x4b2f22, 0, 0, 0, w, 1.7, d)
    k.box('timber', 0x6d432c, 0, 1.7, 0.05, w + 0.2, 0.16, d + 0.2)
    for (let i = 0; i < 25; i++) {
      const t = i / 24 - 0.5,
        tall = (h - 2.2) * (0.62 + 0.38 * cos(t * PI * 3) ** 2) * (1 - 0.5 * abs(t))
      k.lathe(
        'metal',
        0xcfae62,
        t * (w - 0.5),
        1.86,
        0.18 * cos(i * PI),
        [
          [0.05, 0],
          [0.125, 0.4],
          [0.125, tall],
          [0.1, tall],
        ],
        9,
      )
    }
    for (const s of both) {
      k.box('timber', 0x4b2f22, s * (w / 2), 0, 0, 0.5, h * 0.92, d * 0.8)
      ball(k, 'metal', gold, s * (w / 2), h * 0.92 + 0.2, 0, 0.26, [1, 1, 1], 2)
    }
    draw.throne(k, { w: 2, h: 3 }, f)
  },
  standard(k, { squad }) {
    const c = squadTones[squad % 9]
    k.box('timber', oak, 0, 7.6, 0.1, 1.9, 0.08, 0.08)
    k.face('cloth', c, [
      [-0.8, 3.7, 0.14],
      [0, 3.1, 0.18],
      [0.8, 3.7, 0.14],
      [0.8, 7.6, 0.1],
      [-0.8, 7.6, 0.1],
    ])
    k.shape('metal', gold, new T.TorusGeometry(0.42, 0.05, 6, 26), 0, 5.8, 0.15)
    for (let i = 0; i < 5; i++)
      k.box('metal', gold, 0, 5.8, 0.15, 0.1, 0.36, 0.03, { rz: (i * PI * 2) / 5 })
  },
  pew(k, { w, d }) {
    k.box('timber', wood, 0, 0.4, 0, w, 0.06, d * 0.7, { base: true })
    k.box('timber', wood, 0, 0.44, -d / 2 + 0.06, w, 0.5, 0.05)
    k.box('timber', oak, 0, 0.92, -d / 2 + 0.06, w, 0.05, 0.1)
    for (const s of both) k.box('timber', oak, s * (w / 2 - 0.04), 0, 0, 0.08, 0.62, d - 0.04)
  },
  armour(k) {
    const c = 0xaeb6bf
    k.box('ashlar', stone, 0, 0, 0, 0.7, 0.16, 0.7)
    for (const s of both) {
      k.lathe(
        'metal',
        c,
        s * 0.12,
        0.16,
        0,
        [
          [0.09, 0],
          [0.065, 0.12],
          [0.075, 0.45],
          [0.095, 0.85],
        ],
        9,
      )
      k.lathe(
        'metal',
        c,
        s * 0.3,
        0.86,
        0.02,
        [
          [0.05, 0],
          [0.06, 0.5],
        ],
        8,
      )
      ball(k, 'metal', c, s * 0.28, 1.46, 0, 0.13, [1, 0.8, 1], 2)
    }
    k.lathe(
      'metal',
      c,
      0,
      0.92,
      0,
      [
        [0.21, 0],
        [0.16, 0.15],
        [0.23, 0.42],
        [0.17, 0.6],
        [0.07, 0.66],
      ],
      14,
    )
    ball(k, 'metal', c, 0, 1.75, 0, 0.14, [0.9, 1.15, 1], 2)
    k.box('plain', 0x18181c, 0, 1.75, 0.125, 0.17, 0.03, 0.03)
    k.box('metal', 0xc9ccd0, 0.42, 0.16, 0.16, 0.05, 1.5, 0.02)
    k.box('metal', gold, 0.42, 1.3, 0.16, 0.26, 0.05, 0.05)
  },
  fount(k, { w, h }, f) {
    const r = w / 2
    k.lathe(
      'ashlar',
      0xf4ead8,
      0,
      0,
      0,
      [
        [r, 0],
        [r, h * 0.5],
        [r * 1.05, h * 0.56],
        [r * 0.9, h * 0.56],
        [r * 0.88, 0.2],
      ],
      30,
    )
    k.lathe(
      'glass',
      0x7fc0d6,
      0,
      h * 0.46,
      0,
      [
        [r * 0.9, 0],
        [0, 0.002],
      ],
      26,
    )
    k.lathe(
      'ashlar',
      0xf4ead8,
      0,
      0.1,
      0,
      [
        [0.3, 0],
        [0.16, 0.5],
        [0.16, 1.2],
        [0.62, 1.5],
        [0.56, 1.5],
        [0, 1.4],
      ],
      18,
    )
    ball(k, 'metal', gold, 0, 1.85, 0, 0.26, [1, 1, 1], 2)
    f.shape('plain', 0x2f5a78, new T.IcosahedronGeometry(1, 2), 0, 1.4, 0)
  },
  sunburst(k, { w }) {
    k.shape(
      'metal',
      gold,
      new T.CylinderGeometry(w * 0.17, w * 0.17, 0.12, 30).rotateX(PI / 2),
      0,
      6.2,
      0.1,
    )
    for (let i = 0; i < 16; i++)
      k.shape(
        'metal',
        gold,
        new T.ConeGeometry(0.2, i % 2 ? w * 0.2 : w * 0.3, 4),
        sin((i * PI) / 8) * w * (i % 2 ? 0.28 : 0.33),
        6.2 + cos((i * PI) / 8) * w * (i % 2 ? 0.28 : 0.33),
        0.1,
        [1, 1, 0.3],
        [0, 0, (-i * PI) / 8],
      )
  },
  cross(k) {
    k.box('metal', gold, 0, 2.3, 0.04, 0.16, 1.9, 0.09)
    k.box('metal', gold, 0, 3.4, 0.04, 1.1, 0.16, 0.09)
    k.shape('metal', gold, new T.TorusGeometry(0.34, 0.045, 6, 24), 0, 3.48, 0.05)
  },
  board(k, { w }) {
    k.box('timber', oak, 0, 0.95, 0, w, 1.36, 0.06)
    k.box('plain', 0x26362e, 0, 1.02, 0.04, w - 0.14, 1.22, 0.02)
    for (let i = 0; i < 4; i++)
      k.box(
        'plain',
        0xd9e0d2,
        -0.5 + 0.1 * (i % 2),
        1.9 - i * 0.22,
        0.055,
        1.5 - 0.25 * i,
        0.025,
        0.004,
      )
    k.shape('plain', 0xd9e0d2, new T.TorusGeometry(0.22, 0.014, 4, 18), 1, 1.65, 0.055)
  },
  bullhead(k) {
    const head = solid([
      lump([0, 0, 0], [0.42, 0.4, 0.34], { soft: 0.12 }),
      lump([0, -0.42, 0.26], [0.26, 0.24, 0.28], { soft: 0.16 }),
      lump([0, -0.62, 0.36], [0.21, 0.13, 0.17], { soft: 0.08 }),
      limb([-0.36, 0.12, 0], [-0.62, 0.02, 0.02], 0.12, 0.05, { soft: 0.08 }),
      limb([0.36, 0.12, 0], [0.62, 0.02, 0.02], 0.12, 0.05, { soft: 0.08 }),
    ]).mesh([-0.8, -0.95, -0.4], [0.8, 0.5, 0.75], 0.05)
    k.shape(
      'timber',
      oak,
      new T.CylinderGeometry(0.85, 0.85, 0.08, 24).rotateX(PI / 2),
      0,
      3.3,
      0.02,
    )
    k.shape('cloth', 0x24222a, head, 0, 3.45, 0.24)
    for (const s of both) {
      const horn = new T.CatmullRomCurve3([
        new T.Vector3(s * 0.28, 0.3, 0),
        new T.Vector3(s * 0.62, 0.42, 0.04),
        new T.Vector3(s * 0.86, 0.72, 0.12),
        new T.Vector3(s * 0.78, 1.02, 0.2),
      ])
      k.shape('metal', gold, new T.TubeGeometry(horn, 12, 0.07, 8), 0, 3.45, 0.24)
      ball(k, 'metal', 0xc9402f, s * 0.19, 3.5, 0.55, 0.045)
    }
    k.shape('metal', gold, new T.TorusGeometry(0.12, 0.022, 6, 18), 0, 2.72, 0.68)
  },
  halfround(k, { w, d, h }, f) {
    k.shape(
      'timber',
      wood,
      new T.CylinderGeometry(w / 2, w / 2, 0.05, 20, 1, false, -PI / 2, PI),
      0,
      h,
      -d / 2,
      [1, 1, (d * 2) / w],
    )
    k.box('timber', oak, 0, 0, 0.02, 0.07, h, 0.07)
    candle(k, f, 0, h + 0.03, -0.06)
    mug(k, 0.24, h + 0.03, -0.12)
  },
  sword(k, { h }) {
    // The anti-magic blade: broad, black and chipped.
    k.at(0, h, 0, 0, () =>
      k.at(0, 0, 0, 0, () => sword(k, 1.3, 0.24, 0x24232a, 0x5a4030), 0, PI - 0.1),
    )
  },
  cobweb(k) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 4) * (PI / 2)
      k.at(0, 2.7, 0, 0, () => k.box('cloth', 0xc9ccd2, 0.35, 0, 0, 0.7, 0.005, 0.005), 0, -a * 0.9)
    }
    for (const r of [0.2, 0.36, 0.52])
      for (let i = 0; i < 4; i++) {
        const a = ((i + 0.5) / 4) * (PI / 2) * 0.9
        k.box('cloth', 0xc9ccd2, cos(a) * r, 2.7 - sin(a) * r, 0, 0.005, r * 0.36, 0.005, {
          rz: -a,
        })
      }
  },
  bars(k, { w, h }) {
    for (let i = 0; i <= w / 0.3; i++)
      k.box('metal', iron, (i / floor(w / 0.3) - 0.5) * (w - 0.1), 0, 0, 0.06, h, 0.06)
    for (const y of [0.05, h * 0.5, h - 0.1]) {
      k.box('metal', iron, 0, y, 0, w, 0.12, 0.13)
      for (let i = 0; i < w / 0.6; i++)
        ball(k, 'metal', 0x5a5860, ((i + 0.5) / (w / 0.6) - 0.5) * w, y + 0.06, 0.08, 0.035)
    }
  },
  hay(k, i) {
    const { w, d, h } = i
    k.shape('cloth', 0xc9a24f, new T.IcosahedronGeometry(0.5, 3), 0, h * 0.2, 0, [w, h * 1.5, d])
    const rnd = seedOf(i)
    for (let j = 0; j < 60; j++) {
      const a = rnd() * 6.3,
        r = Math.sqrt(rnd())
      k.box(
        'cloth',
        0xe0bd68,
        sin(a) * r * w * 0.5,
        h * 0.95 * Math.sqrt(1 - r * r * 0.9),
        cos(a) * r * d * 0.5,
        0.35,
        0.012,
        0.02,
        { yaw: rnd() * 6, rz: 0.5 * (rnd() - 0.5) },
      )
    }
  },
  beast(k) {
    // One of the house's hungry guests, asleep on its paws.
    const body = solid([
      lump([0, 0.62, -0.1], [1.15, 0.62, 0.66], { soft: 0.2 }),
      lump([1.05, 0.62, 0.32], [0.5, 0.42, 0.42], { soft: 0.2 }),
      lump([1.42, 0.42, 0.52], [0.3, 0.2, 0.26], { soft: 0.12 }),
      limb([0.6, 0.4, 0.4], [1.25, 0.14, 0.72], 0.2, 0.14, { soft: 0.12 }),
      limb([-0.7, 0.45, 0.35], [-0.2, 0.14, 0.72], 0.26, 0.15, { soft: 0.12 }),
      limb([-1.05, 0.5, -0.1], [-1.5, 0.2, 0.5], 0.16, 0.08, { soft: 0.1 }),
      limb([0.86, 0.95, 0.3], [0.78, 1.28, 0.22], 0.12, 0.04, { soft: 0.06 }),
      limb([1.2, 0.98, 0.42], [1.24, 1.3, 0.34], 0.12, 0.04, { soft: 0.06 }),
    ]).mesh([-1.9, -0.1, -1], [1.9, 1.5, 1.1], 0.085)
    k.shape('cloth', 0x5a4a6a, body, 0, 0, 0)
    for (const s of both)
      k.shape(
        'plaster',
        0xe9dfc2,
        new T.ConeGeometry(0.04, 0.16, 6),
        1.5 + s * 0.09,
        0.3,
        0.74,
        [1, 1, 1],
        [PI, 0, 0],
      )
    for (let i = 0; i < 6; i++)
      k.shape(
        'cloth',
        0x3f3350,
        new T.ConeGeometry(0.1, 0.34, 5),
        0.6 - i * 0.3,
        1.24 - 0.02 * i * i,
        -0.1,
        [1, 1, 1],
        [0, 0, 0.3],
      )
  },
  pool(k, { w, d, h }, f) {
    const t = 0.34
    for (const s of both) {
      k.box('ashlar', 0x8fae98, s * (w / 2 - t / 2), 0, 0, t, h, d)
      k.box('ashlar', 0x8fae98, 0, 0, s * (d / 2 - t / 2), w, h, t)
    }
    k.box('glass', 0x6fb5a8, 0, 0, 0, w - t, h - 0.14, d - t)
    for (let i = 0; i < 9; i++)
      f.shape(
        'plain',
        0x2a3a3a,
        new T.IcosahedronGeometry(0.8 + 0.3 * (i % 3), 2),
        ((i % 3) - 1) * w * 0.28,
        h + 0.5 + 0.2 * (i % 2),
        (floor(i / 3) - 1) * d * 0.28,
      )
    turned(
      k,
      0xc79c5c,
      w * 0.42,
      h,
      d * 0.3,
      [
        [0.1, 0],
        [0.13, 0.13],
        [0.11, 0.13],
        [0, 0.03],
      ],
      10,
    )
  },
  bullspout(k) {
    draw.bullhead(k)
    k.lathe(
      'glass',
      0x9fdcd0,
      0,
      0.55,
      0.9,
      [
        [0.16, 0],
        [0.07, 2],
      ],
      9,
    )
  },
}
