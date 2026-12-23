import * as T from 'three/webgpu'
import { pierce, reveal } from './interiors.js'
import { limb, lump, solid } from '../../../shared/solid.js'

// Pieces that several landmarks share: banners, towers, windows, fountains.
const { PI, sin, cos, hypot, atan2 } = Math
export const white = 0xe9e4d8,
  pale = 0xd6cebd,
  grey = 0xb3aa99,
  blue = 0x34599d,
  gold = 0xd6a943
export const frame = { trim: 0x4f3424, shut: 0x5b3b2a, beams: 2 }

/** A banner with a clover, for walls and halls. */
export function banner(k, x, y, z, w, h, color, yaw = 0) {
  k.at(x, y, z, yaw, () => {
    k.box('timber', 0x4a3526, 0, h, 0, w + 0.3, 0.1, 0.1)
    const c = w / 2
    k.face('cloth', color, [
      [-c, 0.5, 0.06],
      [0, 0, 0.1],
      [c, 0.5, 0.06],
      [c, h, 0.02],
      [-c, h, 0.02],
    ])
    k.face('cloth', color, [
      [c, 0.5, 0.05],
      [0, 0, 0.09],
      [-c, 0.5, 0.05],
      [-c, h, 0.01],
      [c, h, 0.01],
    ])
    const s = w * 0.17
    for (const a of [0, 1, 2]) {
      const t = (a * PI * 2) / 3
      k.shape(
        'metal',
        gold,
        new T.CylinderGeometry(s, s, 0.03, 16).rotateX(PI / 2),
        sin(t) * s * 0.95,
        h * 0.56 + cos(t) * s * 0.95,
        0.1,
      )
    }
    k.box('metal', gold, 0, h * 0.56 - s * 2.4, 0.1, s * 0.3, s * 2, 0.03)
  })
}
/** A round tower with a corbelled top, slit windows and a cone. */
export function turret(
  k,
  x,
  y,
  z,
  r,
  h,
  cone,
  {
    wall = white,
    roof = blue,
    tiles = 'slate',
    skin = 'ashlar',
    lights = true,
    n = 24,
    sink = 5,
    flag,
  } = {},
) {
  k.lathe(
    skin,
    wall,
    x,
    y,
    z,
    [
      [r * 1.14, -sink],
      [r * 1.08, 1.1],
      [r, 1.5],
      [r * 0.96, h * 0.82],
      [r * 1.16, h * 0.9],
      [r * 1.16, h],
    ],
    n,
  )
  for (const t of [0.42, 0.82])
    k.lathe(
      'ashlar',
      pale,
      x,
      y + h * t,
      z,
      [
        [r * 0.98, 0],
        [r * 1.06, 0.06],
        [r * 1.06, 0.3],
        [r * 0.97, 0.38],
      ],
      n,
    )
  if (lights)
    for (let level = 0; level < Math.floor(h / 6.5); level++)
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + level * 0.6
        k.at(x + sin(a) * r * 0.965, y + 3.4 + level * 6.2, z + cos(a) * r * 0.965, a, () => {
          k.box('ashlar', pale, 0, -0.16, 0.02, 0.96, 2.2, 0.16)
          k.box('glass', 0x2c3d4c, 0, 0, 0.09, 0.56, 1.6, 0.06)
        })
      }
  if (cone) {
    k.lathe(
      tiles,
      roof,
      x,
      y + h,
      z,
      [
        [r * 1.42, -0.22],
        [r * 1.12, cone * 0.17],
        [r * 0.52, cone * 0.6],
        [0, cone],
      ],
      n,
    )
    k.lathe(
      'timber',
      0x4a3a2e,
      x,
      y + h - 0.3,
      z,
      [
        [r * 1.1, 0.04],
        [r * 1.42, 0.08],
      ],
      n,
      { inside: true },
    )
    k.lathe(
      'metal',
      gold,
      x,
      y + h + cone - 0.5,
      z,
      [
        [0.14, 0],
        [0.05, 1.6],
        [0.24, 1.75],
        [0.24, 2],
        [0, 2.5],
      ],
      8,
    )
    if (flag)
      k.face('cloth', flag, [
        [x, y + h + cone + 2, z],
        [x + 2.2, y + h + cone + 1.6, z + 0.3],
        [x + 2, y + h + cone + 2.9, z + 0.3],
        [x, y + h + cone + 3.2, z],
      ])
  } else {
    k.lathe(
      'paving',
      grey,
      x,
      y + h,
      z,
      [
        [r * 1.16, -0.02],
        [0, -0.02],
      ],
      n,
    )
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2
      k.box(skin, wall, x + sin(a) * r * 1.08, y + h, z + cos(a) * r * 1.08, r * 0.38, 1.05, 0.34, {
        yaw: a,
      })
    }
  }
}
/** Tall pointed window with stone tracery. */
export function lancet(k, x, y, z, w, h, stone = pale) {
  const a = w / 2,
    top = h * 0.74
  const arc = []
  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    arc.push([a * cos(t * PI * 0.5) ** 0.8, top + (h - top) * sin(t * PI * 0.5)])
  }
  const edge = [
    [-a, 0],
    [a, 0],
    ...arc,
    ...arc
      .slice(0, -1)
      .reverse()
      .map(([u, v]) => [-u, v]),
  ]
  k.face(
    'glass',
    0x33495c,
    edge.map(([u, v]) => [x + u, y + v, z + 0.03]),
  )
  for (let i = 0; i + 1 < edge.length; i++) {
    const [u, v] = edge[i],
      [s, t] = edge[i + 1]
    const n = hypot(s - u, t - v)
    k.at(
      x + (u + s) / 2,
      y + (v + t) / 2,
      z + 0.08,
      0,
      () => k.box('ashlar', stone, 0, -0.1, 0, n + 0.16, 0.2, 0.26),
      0,
      atan2(t - v, s - u),
    )
  }
  k.box('ashlar', stone, x, y, z + 0.07, 0.11, h * 0.92, 0.12)
  k.box('ashlar', stone, x, y + top * 0.55, z + 0.07, w, 0.1, 0.1)
}
/** Carved orders around a round-headed door, and the steps up to it. */
export function portal(k, z, w = 3.4, head = 5) {
  const spring = head - w / 2
  for (let i = 0; i < 4; i++) {
    const r = w / 2 + 0.28 + i * 0.3
    const color = i % 2 ? pale : white
    for (const s of [-1, 1])
      k.lathe(
        'ashlar',
        color,
        s * r,
        0,
        z + 0.12 + i * 0.22,
        [
          [0.24, 0],
          [0.16, 0.35],
          [0.16, spring - 0.3],
          [0.25, spring],
        ],
        10,
      )
    for (let j = 0; j < 12; j++) {
      const a = ((j + 0.5) / 12 - 0.5) * PI
      k.box(
        'ashlar',
        color,
        sin(a) * r,
        spring - 0.05 + cos(a) * r - 0.14,
        z + 0.12 + i * 0.22,
        (r * PI) / 12 + 0.06,
        0.3,
        0.32,
        { rz: -a },
      )
    }
  }
  for (let i = 0; i < 2; i++)
    k.box('ashlar', pale, 0, -0.6, z + 0.5 + i * 0.4, w + 3 + i * 0.7, 0.66 - i * 0.07, 1 + i * 0.4)
}
/**
 * Walls around a room, with a door [width, head, inner z] in the front. A
 * porch stands before another wall, so its door goes through both faces.
 */
export function shell(
  k,
  skin,
  color,
  w,
  d,
  y0,
  y1,
  door,
  { z = 0, trim = color, porch = false } = {},
) {
  for (const [side, len, out] of [
    [0, w, d / 2],
    [1, d, w / 2],
    [2, w, d / 2],
    [3, d, w / 2],
  ])
    k.at(0, 0, z, (side * PI) / 2, () =>
      pierce(
        k,
        skin,
        color,
        -len / 2,
        len / 2,
        y0,
        y1,
        !door || (side && !(porch && side === 2)) ? [] : [[0, door[0], 0.14, door[1]]],
        out,
      ),
    )
  k.face(skin, color, [
    [-w / 2, y1, z + d / 2],
    [w / 2, y1, z + d / 2],
    [w / 2, y1, z - d / 2],
    [-w / 2, y1, z - d / 2],
  ])
  if (!door) return
  const [wide, head, inner] = door,
    outer = z + d / 2
  reveal(k, skin, trim, 0, wide, 0.14, head, inner, outer, true)
  k.box('paving', 0xb5a78f, 0, -0.4, (inner + outer) / 2, wide, 0.535, outer - inner)
}
/** The clover of the kingdom, cut in stone or cast in gold. */
export function clover(k, skin, color, x, y, z, s, leaves = 3) {
  for (let i = 0; i < leaves; i++) {
    const a = (i * PI * 2) / leaves
    for (const e of [-1, 1])
      k.shape(
        skin,
        color,
        new T.SphereGeometry(s * 0.27, 14, 8),
        x + sin(a) * s * 0.52 + cos(a) * e * s * 0.18,
        y + cos(a) * s * 0.52 - sin(a) * e * s * 0.18,
        z,
        [1, 1, 0.24],
      )
  }
  k.box(skin, color, x, y - s, z, s * 0.12, s * 0.8, 0.08)
}
/** A round window whose tracery is a clover. */
export function rose(k, x, y, z, r, stone = pale) {
  const n = 28
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2,
      b = ((i + 1) / n) * PI * 2
    k.face('glass', [0x7a4a8c, 0x3f6fb0, 0xb0506a, 0xc9a24a][i % 4], [
      [x, y, z + 0.05],
      [x - sin(a) * r, y + cos(a) * r, z + 0.05],
      [x - sin(b) * r, y + cos(b) * r, z + 0.05],
    ])
  }
  for (const [q, t] of [
    [r, 0.2],
    [r * 0.36, 0.09],
  ])
    k.shape('ashlar', stone, new T.TorusGeometry(q, t * (r / 2.4), 7, 40), x, y, z + 0.08)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2 + PI / 4
    k.shape(
      'ashlar',
      stone,
      new T.TorusGeometry(r * 0.31, 0.09 * (r / 2.4), 6, 24),
      x + sin(a) * r * 0.62,
      y + cos(a) * r * 0.62,
      z + 0.08,
    )
    k.at(
      x,
      y,
      z + 0.08,
      0,
      () => k.box('ashlar', stone, 0, r * 0.36, 0, 0.12, r * 0.6, 0.12),
      0,
      (i * PI) / 2,
    )
  }
}
export function fountain(k, r) {
  k.lathe(
    'ashlar',
    white,
    0,
    0,
    0,
    [
      [r, 0],
      [r, 0.7],
      [r * 1.05, 0.78],
      [r * 1.05, 0.92],
      [r * 0.9, 0.92],
      [r * 0.88, 0.3],
    ],
    32,
  )
  k.lathe(
    'ashlar',
    white,
    0,
    0,
    0,
    [
      [r * 0.2, 0],
      [r * 0.12, 0.9],
      [r * 0.12, 1.8],
      [r * 0.46, 2.2],
      [r * 0.48, 2.32],
      [r * 0.4, 2.3],
      [r * 0.07, 2.2],
      [r * 0.07, 3.2],
      [r * 0.22, 3.5],
      [0, 3.52],
    ],
    24,
  )
  k.lathe(
    'glass',
    0x7fb7c9,
    0,
    0.72,
    0,
    [
      [r * 0.89, 0],
      [0, 0.001],
    ],
    32,
  )
  k.lathe(
    'glass',
    0x9fcbd6,
    0,
    2.31,
    0,
    [
      [r * 0.42, 0],
      [0, 0.001],
    ],
    24,
  )
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2
    for (let j = 0; j < 7; j++) {
      const t = j / 7
      k.shape(
        'glass',
        0xd5edf4,
        new T.IcosahedronGeometry(0.055 + 0.03 * sin(i + j)),
        sin(a) * r * (0.47 + 0.2 * t),
        2.3 - 1.6 * t * t,
        cos(a) * r * (0.47 + 0.2 * t),
        [0.8, 2.3, 0.8],
      )
    }
  }
}
/** The First Wizard King: long coat, open book, raised hand. */
export function king(k, s, tone) {
  k.box('ashlar', pale, 0, 0, 0, 3 * s, 1.1 * s, 3 * s)
  k.box('ashlar', pale, 0, 1.1 * s, 0, 2.4 * s, 0.4 * s, 2.4 * s)
  const body = solid([
    limb([-0.24, 0, 0], [-0.17, 1.9, 0], 0.17, 0.24),
    limb([0.26, 0, 0.24], [0.17, 1.9, 0], 0.17, 0.24),
    lump([0, 2.7, 0], [0.5, 0.9, 0.34]),
    lump([0, 3.25, 0], [0.68, 0.32, 0.34]),
    limb([0, 3.4, 0.02], [0, 3.72, 0.05], 0.17, 0.15),
    lump([0, 4.02, 0.06], [0.27, 0.34, 0.31], { soft: 0.08 }),
    lump([0, 4.2, -0.03], [0.33, 0.27, 0.35], { soft: 0.08 }),
    lump([0, 3.85, -0.2], [0.29, 0.5, 0.17], { soft: 0.1 }),
    limb([-0.56, 3.3, 0], [-0.96, 3.9, 0.22], 0.2, 0.15),
    limb([-0.96, 3.9, 0.22], [-1.02, 4.72, 0.42], 0.15, 0.1),
    lump([-1.03, 4.88, 0.46], [0.13, 0.18, 0.08]),
    limb([0.56, 3.3, 0], [0.76, 2.62, 0.16], 0.2, 0.15),
    limb([0.76, 2.62, 0.16], [0.44, 2.58, 0.72], 0.15, 0.11),
    lump([0, 1.6, -0.24], [0.74, 1.7, 0.2], { soft: 0.3 }),
    lump([-0.42, 1.2, -0.02], [0.24, 1.2, 0.34], { soft: 0.2 }),
    lump([0.44, 1.2, 0.02], [0.24, 1.2, 0.36], { soft: 0.2 }),
  ]).mesh([-1.5, -0.3, -0.9], [1.3, 5.4, 1.2], 0.055)
  k.shape('ashlar', tone, body, 0, 1.5 * s, 0, [s, s, s])
  k.at(0.42 * s, 1.5 * s + 2.72 * s, 0.82 * s, 0, () => {
    for (const a of [-1, 1])
      k.box('ashlar', white, a * 0.2 * s, 0, 0, 0.4 * s, 0.08 * s, 0.56 * s, { rz: a * 0.24 })
  })
}
