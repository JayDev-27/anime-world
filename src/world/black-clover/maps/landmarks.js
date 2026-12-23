import * as T from 'three/webgpu'
import { Kit } from './kit.js'
import { door, window } from './houses.js'
import { lump, limb, solid } from '../../../shared/solid.js'
import * as plan from './plan.js'

const { PI, sin, cos, hypot, atan2 } = Math
const white = 0xe9e4d8,
  pale = 0xd6cebd,
  grey = 0xb3aa99,
  blue = 0x34599d,
  gold = 0xd6a943
const frame = { trim: 0x4f3424, shut: 0x5b3b2a, beams: 2 }

/** A banner with a clover, for walls and halls. */
function banner(k, x, y, z, w, h, color, yaw = 0) {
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
function turret(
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
function lancet(k, x, y, z, w, h, stone = pale) {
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
/** A stone hall with buttresses, a tall roof and rows of windows. */
function hall(
  k,
  w,
  d,
  h,
  {
    roof = blue,
    wall = white,
    rise = d * 0.62,
    floors = 2,
    bays = Math.round(w / 4),
    ends = true,
    front = true,
  } = {},
) {
  k.box('ashlar', wall, 0, -4, 0, w, h + 4, d)
  k.box('ashlar', pale, 0, -4, 0, w + 0.7, 5, d + 0.7)
  for (const y of [h * 0.5, h - 0.5]) k.box('ashlar', pale, 0, y, 0, w + 0.5, 0.42, d + 0.5)
  k.gable('slate', roof, 0, h, 0, w, d, rise, {
    wall,
    wallSkin: 'ashlar',
    trim: 0x8b8374,
    eave: 0.7,
    end: 0.1,
    thick: 0.24,
  })
  const tall = h / floors
  for (const side of [0, 1])
    k.at(0, 0, 0, side * PI, () => {
      for (let i = 0; i <= bays; i++) {
        const x = (i / bays - 0.5) * (w - 0.9)
        k.box('ashlar', pale, x, -4, d / 2 + 0.4, 0.92, h * 0.86 + 4, 0.9)
        k.box('ashlar', pale, x, -4, d / 2 + 0.8, 1.05, h * 0.42 + 4, 1.2)
        k.lathe(
          'ashlar',
          pale,
          x,
          h * 0.86,
          d / 2 + 0.4,
          [
            [0.62, 0],
            [0.5, 0.5],
            [0, 2.7],
          ],
          4,
        )
      }
      for (let f = 0; f < floors; f++)
        for (let i = 0; i < bays; i++) {
          const x = ((i + 0.5) / bays - 0.5) * (w - 0.9)
          if (front && !side && f === 0 && Math.abs(x) < 2.6) continue
          lancet(k, x, f * tall + 1.5, d / 2, 1.35, tall - 2.6)
        }
      // Attic lights.
      for (let i = 0; i < bays; i += 2)
        k.at(((i + 1) / bays - 0.5) * (w - 2), h + rise * 0.24, d * 0.31, 0, () => {
          k.box('ashlar', wall, 0, -0.6, 0, 1.2, 2, 1.6)
          k.box('glass', 0x33495c, 0, 0.2, 0.8, 0.62, 0.95, 0.06)
          k.gable('slate', roof, 0, 1.4, -0.3, 2.5, 1.2, 1.2, {
            yaw: PI / 2,
            eave: 0.16,
            end: 0.12,
            thick: 0.1,
            wall,
            wallSkin: 'ashlar',
          })
        })
    })
  if (ends)
    for (const s of [-1, 1])
      k.at((s * w) / 2, 0, 0, (s * PI) / 2, () => {
        for (let f = 0; f < floors; f++)
          for (const x of [-d * 0.26, 0, d * 0.26]) lancet(k, x, f * tall + 1.5, 0, 1.3, tall - 2.6)
        k.lathe(
          'ashlar',
          pale,
          0,
          h + rise * 0.36,
          0.05,
          [
            [1.25, 0],
            [1.25, 0.1],
          ],
          20,
        )
      })
}
function portal(k, z, w = 3.4, h = 5) {
  for (let i = 0; i < 4; i++) {
    const r = w / 2 + i * 0.32
    for (const s of [-1, 1])
      k.lathe(
        'ashlar',
        i % 2 ? pale : white,
        s * r,
        0,
        z + 0.2 + i * 0.3,
        [
          [0.26, 0],
          [0.17, 0.35],
          [0.17, h - 1.8],
          [0.27, h - 1.5],
        ],
        10,
      )
    for (let j = 0; j < 10; j++) {
      const a = ((j + 0.5) / 10 - 0.5) * PI
      k.box(
        'ashlar',
        i % 2 ? pale : white,
        sin(a) * r,
        h - 1.6 + cos(a) * r,
        z + 0.2 + i * 0.3,
        (r * PI) / 10 + 0.05,
        0.32,
        0.34,
        { rz: -a },
      )
    }
  }
  for (const s of [-1, 1]) {
    k.box('timber', 0x5c3b28, (s * w) / 4, 0, z + 0.05, w / 2 - 0.04, h - 1.2, 0.16)
    for (const y of [0.7, 2.4])
      k.box('metal', 0x43403f, (s * w) / 4, y, z + 0.15, w / 2 - 0.3, 0.12, 0.04)
  }
  k.shape(
    'timber',
    0x5c3b28,
    new T.CylinderGeometry(w / 2, w / 2, 0.14, 24, 1, false, 0, PI * 2).rotateX(PI / 2),
    0,
    h - 1.6,
    z + 0.04,
  )
  for (let i = 0; i < 4; i++)
    k.box(
      'ashlar',
      pale,
      0,
      -0.62 - i * 0.02,
      z + 1.2 + i * 0.42,
      w + 3 + i * 0.7,
      0.62 - i * 0.14,
      0.6,
    )
}
function fountain(k, r) {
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
/** A long wall made of straight pieces, with a tower at every joint. */
function rampart(
  k,
  list,
  r,
  cy,
  h,
  thick,
  {
    tower = 2,
    every = 2,
    wall = white,
    roof = blue,
    spire = 6,
    tiles = 'slate',
    cx = 0,
    cz = 0,
    sink = 6,
  },
) {
  const n = list.length,
    w = 2 * (r + thick / 2) * Math.tan(PI / n)
  for (const [i, { a, gate, x, z }] of list.entries()) {
    if (gate) {
      k.at(x, cy, z, a, () => {
        for (const s of [-1, 1])
          turret(k, s * (w / 2 - 0.6), 0, 0, tower * 1.35, h * 1.5, spire * 1.4, {
            wall,
            roof,
            tiles,
            sink,
          })
        // The arch bears the walk above the road.
        const gap = w - tower * 3.4
        for (let j = 0; j < 14; j++) {
          const t = ((j + 0.5) / 14 - 0.5) * PI
          k.box(
            'ashlar',
            pale,
            (sin(t) * gap) / 2,
            h * 0.42 + (cos(t) * gap) / 2,
            0,
            (gap * PI) / 28 + 0.1,
            0.55,
            thick + 0.4,
            { rz: -t },
          )
        }
        k.box(
          'ashlar',
          wall,
          0,
          h * 0.42 + gap / 2 + 0.2,
          0,
          gap + 1.2,
          h * 1.02 - h * 0.42 - gap / 2,
          thick,
          { base: true },
        )
        for (const s of [-1, 1])
          for (let j = 0; j < 5; j++) {
            const t = (j / 5) * 0.5 * PI
            k.box(
              'ashlar',
              wall,
              (s * gap * (sin(t + 0.3) + 1)) / 4 + (s * gap) / 4,
              h * 0.42 + (cos(t + 0.16) * gap) / 2 + 0.24,
              0,
              gap * 0.16,
              h * 0.62 - (cos(t + 0.16) * gap) / 2,
              thick - 0.1,
            )
          }
        k.crenels('ashlar', wall, 0, h * 1.02 + 0.2, thick / 2 - 0.3, gap + 1, 0.5)
        k.crenels('ashlar', wall, 0, h * 1.02 + 0.2, 0.3 - thick / 2, gap + 1, 0.5)
        for (const s of [-1, 1])
          banner(k, s * (w / 2 - 0.6), h * 0.55, s * 0 + tower * 1.4, 1.7, 4.6, 0x243a78)
        for (const s of [-1, 1])
          banner(k, s * (w / 2 - 0.6), h * 0.55, -tower * 1.4, 1.7, 4.6, 0x243a78, PI)
      })
      continue
    }
    k.at(x, cy, z, a, () => {
      k.box('ashlar', wall, 0, -sink, 0, w, h + sink, thick)
      k.box('ashlar', pale, 0, -sink, 0, w, sink + 1.6, thick + 0.7)
      k.box('ashlar', pale, 0, h - 1.1, 0, w, 0.45, thick + 0.5)
      k.box('paving', grey, 0, h - 0.02, 0, w, 0.05, thick)
      for (const s of [-1, 1])
        k.crenels('ashlar', wall, 0, h, s * (thick / 2 + 0.02), w, 0.42, { tooth: 1 })
      for (const u of [-0.25, 0.25])
        k.box('plain', 0x2b2a2e, u * w, h * 0.45, thick / 2 + 0.01, 0.22, 1.7, 0.02)
    })
    if (i % every === 0 && !list[(i + 1) % n].gate && !list[(i + n - 1) % n].gate) {
      const b = a + PI / n
      turret(k, cx + (r + 0.2) * sin(b), cy, cz + (r + 0.2) * cos(b), tower, h * 1.32, spire, {
        wall,
        roof,
        tiles,
        n: 16,
        lights: false,
        sink,
      })
    }
  }
}

function castle(k) {
  const y = 88
  rampart(k, plan.walls.castle, plan.castleWall, y, 11, 2.8, {
    tower: 2.3,
    every: 2,
    spire: 7,
    cz: 14,
    sink: 16,
  })
  // The Kira wing rises straight ahead, in steps toward the royal tower.
  k.at(0, y, 40, PI, () => {
    hall(k, 34, 18, 20, { floors: 3, rise: 13 })
    portal(k, 9, 4.2, 6.6)
    k.at(0, 0, 4, 0, () => {
      k.box('ashlar', white, 0, 0, 0, 11, 28, 12)
      for (const h of [12, 21, 27.4]) k.box('ashlar', pale, 0, h, 0, 11.6, 0.5, 12.6)
      lancet(k, 0, 8.6, 6, 4.2, 9.6)
      for (const x of [-3.6, 3.6]) lancet(k, x, 14, 6, 1.4, 5.4)
      for (const x of [-2.6, 0, 2.6]) lancet(k, x, 21.6, 6, 1.3, 4.6)
      k.gable('slate', blue, 0, 28, 0, 12, 11, 11, {
        yaw: PI / 2,
        wall: white,
        wallSkin: 'ashlar',
        trim: 0x8b8374,
        eave: 0.6,
        end: 0.3,
        thick: 0.24,
      })
      for (const s of [-1, 1]) turret(k, s * 5.6, 0, 5.8, 1.7, 33, 12)
    })
    turret(k, 0, 0, -5, 5.2, 48, 22, { flag: gold, n: 32 })
    for (const [x, z, r, h, c] of [
      [-9, -4, 3.1, 37, 15],
      [9.6, -5, 2.9, 34, 14],
      [-16.6, 8.6, 2.5, 26, 11],
      [16.6, 8.6, 2.5, 26, 11],
      [-17, -9, 2.4, 29, 12],
      [17, -9, 2.6, 31, 12],
      [-4.6, -9.6, 1.6, 42, 11],
      [4.8, -9.8, 1.6, 39, 10],
    ])
      turret(k, x, 0, z, r, h, c)
    // Two flying galleries tie the royal tower to its neighbours.
    for (const s of [-1, 1]) {
      k.box('ashlar', white, s * 5, 28, -4.6, 7, 3, 2.4, { base: true })
      k.gable('slate', blue, s * 5, 31, -4.6, 7, 2.4, 1.8, { eave: 0.3 })
    }
    for (const s of [-1, 1]) banner(k, s * 3.3, 6.6, 10.2, 1.8, 7, 0xf0e9da)
  })
  for (const [s, tone, roof] of [
    [-1, 0x7f92b0, 0x6b7f9f],
    [1, 0xa3302c, 0x8a332c],
  ])
    k.at(s * 29, y, 14, (-s * PI) / 2, () => {
      hall(k, 24, 14, 13, { roof, rise: 9 })
      portal(k, 7, 3.2, 4.8)
      for (const [x, z, r, h, c] of [
        [-11.6, 6.6, 2.1, 19, 9],
        [11.6, 6.6, 2.1, 19, 9],
        [-6, -5, 2.6, 27, 12],
        [7, -5, 1.9, 23, 10],
      ])
        turret(k, x, 0, z, r, h, c, { roof })
      for (const x of [-4.4, 4.4]) banner(k, x, 5.4, 8.2, 1.6, 5.6, tone)
    })
  // Court: a clover cross of lawns around the fountain.
  k.at(0, y, 8, 0, () => {
    fountain(k, 3.1)
    for (const a of [0.25, 0.75, 1.25, 1.75])
      for (let i = 0; i < 5; i++) {
        const t = (a + (i - 2) * 0.055) * PI
        k.box('ashlar', pale, sin(t) * 9, 0, cos(t) * 9, 1.62, 0.55, 0.5, { yaw: t })
        k.shape(
          'cloth',
          0x2f5524,
          new T.IcosahedronGeometry(0.62, 2),
          sin(t) * 9.7,
          0.55,
          cos(t) * 9.7,
          [1, 0.85, 1],
        )
      }
  })
}
function capital(k) {
  rampart(k, plan.walls.capital, plan.wallRadius, 64, 13, 4.2, {
    tower: 3,
    every: 2,
    spire: 8,
    sink: 26,
  })
}
function halls(k) {
  const { knights, parliament } = plan.halls
  k.at(knights.x, 64, knights.z, knights.yaw, () => {
    hall(k, 40, 26, 15, { rise: 14, floors: 2 })
    portal(k, 13, 4.4, 6.4)
    for (const [x, z, h, c] of [
      [-20, 13, 24, 11],
      [20, 13, 24, 11],
      [-20, -13, 20, 9],
      [20, -13, 20, 9],
    ])
      turret(k, x, 0, z, 3, h, c)
    turret(k, 0, 10, 0, 3.6, 28, 14, { flag: gold })
    // One banner for each of the nine squads.
    const squads = [
      0x1d1d24, 0xd9ae3a, 0x9fb6cf, 0xa3302c, 0x2f7d93, 0x4f8a45, 0xc86aa0, 0x6d4f9c, 0x3fa58a,
    ]
    for (const [i, c] of squads.entries())
      banner(k, (i - 4) * 3.95 + (i > 3 ? 0.0 : 0), 7.4, 14.4, 1.5, 5.6, c)
  })
  k.at(parliament.x, 64, parliament.z, parliament.yaw, () => {
    k.box('ashlar', white, 0, -4, 0, 36, 15, 28)
    k.box('ashlar', pale, 0, 10.6, 0, 37.4, 1.1, 29.4)
    k.box('ashlar', pale, 0, -4, 0, 38, 5.2, 34)
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 3.6
      k.lathe(
        'ashlar',
        white,
        x,
        1.2,
        15.4,
        [
          [0.86, 0],
          [0.86, 0.3],
          [0.62, 0.42],
          [0.52, 8],
          [0.72, 8.4],
          [0.86, 8.5],
          [0.86, 8.9],
        ],
        18,
      )
      if (i < 9) lancet(k, x + 1.8, 2.8, 14, 1.4, 6)
    }
    k.box('ashlar', pale, 0, 10.1, 15.2, 36, 1.4, 3)
    k.gable('slate', blue, 0, 11.5, 11, 13, 20, 5, {
      yaw: PI / 2,
      wall: white,
      wallSkin: 'ashlar',
      eave: 0.4,
    })
    k.lathe(
      'ashlar',
      white,
      0,
      11.5,
      -2,
      [
        [11, 0],
        [11, 5],
        [11.6, 5.3],
        [11.6, 6],
      ],
      36,
    )
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * PI * 2
      k.at(sin(a) * 11, 12.4, -2 + cos(a) * 11, a, () =>
        k.box('glass', 0x33495c, 0, 0, 0.02, 1.3, 3, 0.1),
      )
    }
    const dome = []
    for (let i = 0; i <= 12; i++)
      dome.push([11.2 * cos((i / 12) * PI * 0.5), 6 + 10 * sin((i / 12) * PI * 0.5)])
    k.lathe('slate', 0x4d74ab, 0, 11.5, -2, dome, 40)
    turret(k, 0, 27, -2, 1.7, 5, 6, { lights: false, sink: 0.6 })
  })
}
function colosseum(k) {
  const { x, z } = plan.places.colosseum
  const n = 72
  const gateway = 1.5 * PI
  k.at(x, 40, z, 0, () => {
    // Tiers of seats, open at the west gate.
    const cut = 0.13
    const range = { from: gateway + cut, to: gateway + PI * 2 - cut }
    const tiers = []
    for (let i = 0; i < 13; i++)
      tiers.push([23 + i * 1.22, 2.4 + i * 0.92], [23 + (i + 1) * 1.22, 2.4 + i * 0.92])
    k.lathe('ashlar', 0xcdbf9f, 0, 0, 0, [[23, -3], [23, 2.4], ...tiers, [38.9, 17]], 90, {
      ...range,
      inside: true,
    })
    k.lathe(
      'ashlar',
      0xd6c8a8,
      0,
      0,
      0,
      [
        [43.4, -5],
        [42.2, 0.6],
        [42.2, 17.6],
        [38.7, 17.6],
        [38.7, 13.6],
      ],
      90,
      range,
    )
    for (const s of [-1, 1]) {
      const a = gateway + s * cut
      const p = (r, h) => [sin(a) * r, h, cos(a) * r]
      const side = [p(23, -3), p(42.4, -3), p(42.2, 17.6), p(38.7, 17.6), p(38.7, 14), p(23, 2.4)]
      k.face('ashlar', 0xc4b592, s > 0 ? side.reverse() : side)
    }
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * PI * 2
      const off = Math.abs(atan2(sin(a - gateway), cos(a - gateway)))
      if (off < cut + 0.02) continue
      k.at(sin(a) * 42.2, 0, cos(a) * 42.2, a, () => {
        for (let f = 0; f < 3; f++) {
          const y = 0.7 + f * 5.6
          k.lathe(
            'ashlar',
            0xe0d3b6,
            1.84,
            y,
            0.12,
            [
              [0.4, 0],
              [0.32, 0.3],
              [0.29, 4.4],
              [0.44, 4.8],
            ],
            8,
            { from: -PI / 2, to: PI / 2 },
          )
          k.box('ashlar', 0xe0d3b6, 0, y + 4.8, 0.14, 3.74, 0.6, 0.6)
          const arch = []
          for (let j = 0; j <= 8; j++)
            arch.push([1.12 * cos((j / 8) * PI), 2.9 + 1.12 * sin((j / 8) * PI)])
          k.face(
            'plain',
            f ? 0x4a4038 : 0x3a322d,
            [[-1.12, 0, 0.03], [1.12, 0, 0.03], ...arch.map(([u, w]) => [u, w, 0.03])].map(
              ([u, w, t]) => [u, w + y, t],
            ),
          )
          for (let j = 0; j < 7; j++) {
            const t = ((j + 0.5) / 7 - 0.5) * PI
            k.box(
              'ashlar',
              0xd2c4a2,
              sin(t) * 1.22,
              y + 2.84 + cos(t) * 1.22,
              0.08,
              0.56,
              0.24,
              0.24,
              { rz: -t },
            )
          }
        }
      })
      if (i % 3 === 0)
        banner(
          k,
          sin(a) * 38.5,
          14.4,
          cos(a) * 38.5,
          0.9,
          2.6,
          [0x243a78, 0xa3302c, 0xd9ae3a, 0x2f7d53][(i / 3) % 4],
          a + PI,
        )
      if (i % 2)
        k.box('ashlar', 0xd6c8a8, sin(a) * 41.9, 17.6, cos(a) * 41.9, 1.8, 1.1, 0.5, { yaw: a })
    }
    for (const s of [-1, 1]) {
      const a = gateway + s * (cut + 0.05)
      turret(k, sin(a) * 43, 0, cos(a) * 43, 2.3, 21, 0, { wall: 0xd6c8a8 })
      banner(k, sin(a) * 45.6, 11, cos(a) * 45.6, 2, 7, 0x243a78, gateway)
    }
    // The royal box and the king of old above it.
    k.at(30, 9.2, 0, -PI / 2, () => {
      k.box('ashlar', white, 0, -7, 0, 11, 7.6, 7)
      for (const a of [-4.6, 4.6])
        for (const b of [-2.6, 2.6])
          k.lathe(
            'ashlar',
            white,
            a,
            0.6,
            b,
            [
              [0.4, 0],
              [0.26, 0.4],
              [0.24, 4],
              [0.42, 4.4],
            ],
            12,
          )
      k.hip('slate', blue, 0, 5, 0, 10.4, 6.4, 2.8)
      k.box('cloth', 0xa3302c, 0, 0.62, 1.4, 3, 0.06, 4)
      k.box('timber', 0x5b2f28, 0, 0.6, -1.6, 1.4, 0.6, 1)
      k.box('metal', gold, 0, 0.6, -2.1, 1.6, 2.4, 0.2)
    })
  })
  k.at(x + 41, 57.6, z, -PI / 2, () => king(k, 1.5, 0xcfc3a9))
}
/** The First Wizard King: long coat, open book, raised hand. */
function king(k, s, tone) {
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
function church(k) {
  const { x, z, yaw } = plan.landmarks.church
  k.at(x, 5, z, yaw, () => {
    const brick = 0xa5583f
    k.box('brick', brick, 0, -1, -1, 8.4, 6.4, 14)
    k.box('ashlar', 0xe3ddcf, 0, -1, -1, 8.8, 1.7, 14.4)
    k.gable('tile', 0x5a4a46, 0, 5.4, -1, 14, 8.4, 5, {
      yaw: PI / 2,
      wall: brick,
      wallSkin: 'brick',
      eave: 0.5,
      end: 0.3,
    })
    for (const a of [-1, 1])
      for (const b of [-8, 6])
        for (let i = 0; i < 12; i++)
          k.box(
            'ashlar',
            0xe9e4d6,
            a * (4.2 - (i % 2 ? 0.34 : 0.22)),
            i * 0.45,
            b - Math.sign(b) * 0.24,
            i % 2 ? 0.76 : 0.52,
            0.42,
            i % 2 ? 0.56 : 0.78,
          )
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        k.at(s * 4.2, 0, -6 + i * 3.2, (s * PI) / 2, () =>
          lancet(k, 0, 1.6, 0, 1.05, 2.9, 0xe9e4d6),
        )
    // Porch tower with the thin white spire.
    k.box('brick', brick, 0, -1, 6.4, 3.8, 10, 3.6)
    for (const a of [-1, 1])
      for (let i = 0; i < 20; i++)
        k.box(
          'ashlar',
          0xe9e4d6,
          a * (1.9 - (i % 2 ? 0.2 : 0.12)),
          i * 0.45,
          8.06,
          i % 2 ? 0.56 : 0.36,
          0.42,
          0.34,
        )
    k.at(0, 0, 0, 0, () => portal(k, 8.15, 1.7, 3.6))
    k.box('ashlar', 0xe9e4d6, 0, 8.7, 6.4, 4.3, 0.42, 4.1)
    for (const a of [0, 1, 2, 3])
      k.at(
        0,
        0,
        6.4,
        (a * PI) / 2,
        () =>
          k.box('plain', 0x2c2628, 0, 6.2, 1.8, 0.9, 1.8, 0.06) &&
          lancet(k, 0, 6.1, 1.82, 1, 2, 0xe9e4d6),
      )
    k.lathe(
      'plaster',
      0xf1ede3,
      0,
      9.1,
      6.4,
      [
        [2.4, 0],
        [1.6, 0.9],
        [0.9, 3.4],
        [0, 9.4],
      ],
      8,
    )
    k.lathe(
      'metal',
      gold,
      0,
      18.3,
      6.4,
      [
        [0.05, 0],
        [0.05, 1.2],
      ],
      6,
    )
    k.box('metal', gold, 0, 18.9, 6.4, 0.7, 0.09, 0.09)
    k.shape('metal', 0x9a7437, new T.SphereGeometry(0.42, 16, 10), 0, 7, 6.4, [1, 1.1, 1])
    // Graves under the yews, inside an iron fence.
    for (let i = 0; i < 9; i++) {
      const u = -8 - (i % 3) * 1.9,
        w = -6 + Math.floor(i / 3) * 2.8
      k.box(
        'ashlar',
        [0x9d978c, 0x8b867c, 0xaaa294][i % 3],
        u,
        -0.1,
        w,
        0.72,
        0.95 + 0.2 * (i % 2),
        0.17,
        { yaw: 0.05 * (i - 4), rx: 0.03 * (i % 3) },
      )
      k.box('plain', 0x4c3d2a, u, -0.06, w + 0.85, 0.8, 0.13, 1.4)
    }
    for (let i = 0; i < 26; i++) {
      const u = -5.8 - (i % 13) * 0.58,
        w = i < 13 ? -8 : 1.6
      k.box('metal', 0x2e2d30, u, 0, w, 0.04, 1.15, 0.04)
      if (i % 13 === 0) k.box('metal', 0x2e2d30, u - 3.5, 0.94, w, 7.1, 0.05, 0.03)
    }
  })
}
function school(k) {
  const { x, z, yaw } = plan.landmarks.school
  k.at(x, 5, z, yaw, () => {
    k.box('rubble', 0xa3947c, 0, -1.4, 0, 11, 4.4, 7)
    k.gable('tile', 0x7a5136, 0, 3, 0, 11, 7, 3.4, { wall: 0xe3d8bd, trim: 0x553a27 })
    door(k, frame, 3.55)
    for (const u of [-3.6, 3.6]) window(k, frame, u, 1, 3.5, 1.3, 1.3)
    for (const u of [-3.4, 0, 3.4]) k.at(0, 0, 0, PI, () => window(k, frame, u, 1, 3.5, 1.1, 1.3))
    k.box('timber', 0x553a27, 0, 6.2, 0, 1.3, 1.3, 1.3)
    k.hip('tile', 0x7a5136, 0, 7.5, 0, 1.4, 1.4, 1.2)
    k.shape('metal', 0x9a7437, new T.SphereGeometry(0.32, 14, 8), 0, 6.75, 0.72)
  })
}
/** The Grimoire Tower: a brick drum that flares under its rim. */
function grimoire(k, glow) {
  const { x, z } = plan.places.tower
  const brick = 0x9a5d43
  const open = atan2(43 - x, -688 - z)
  const cut = 0.17
  k.at(x, 10, z, 0, () => {
    const r = plan.towerRadius
    const outer = [
      [r + 2.6, -5],
      [r + 1.9, 0.9],
      [r + 1.2, 1.6],
      [r + 0.9, 21],
      [r + 2.7, 26.5],
      [r + 3, 27.2],
      [r + 3, 32],
      [r + 2, 32],
      [r + 2, 28.4],
    ]
    k.lathe('brick', brick, 0, 0, 0, outer.slice(3), 72)
    k.lathe(
      'brick',
      brick,
      0,
      0,
      0,
      outer.slice(0, 4).map(([a, h]) => [a, Math.min(h, 21)]),
      72,
      { from: open + cut, to: open + PI * 2 - cut },
    )
    k.lathe(
      'brick',
      brick,
      0,
      0,
      0,
      [
        [r + 1, 5.2],
        [r + 0.94, 21],
      ],
      10,
      { from: open - cut, to: open + cut },
    )
    for (const [h, t] of [
      [8, 0.5],
      [16, 0.5],
      [21, 0.8],
      [27.1, 0.9],
    ])
      k.lathe(
        'ashlar',
        0xc9bda5,
        0,
        h,
        0,
        [
          [r + (h > 22 ? 2.9 : 0.95), 0],
          [r + (h > 22 ? 3.4 : 1.35), 0.12],
          [r + (h > 22 ? 3.4 : 1.35), t],
          [r + (h > 22 ? 2.9 : 0.95), t + 0.12],
        ],
        72,
      )
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * PI * 2
      k.box('ashlar', 0xc9bda5, sin(a) * (r + 1.7), 22.2, cos(a) * (r + 1.7), 0.7, 3.6, 0.8, {
        yaw: a,
        rx: 0.32,
      })
      k.box('brick', brick, sin(a) * (r + 2.5), 32, cos(a) * (r + 2.5), 1.7, 1.5, 1, { yaw: a })
      if (i % 2 && Math.abs(atan2(sin(a - open), cos(a - open))) > 0.3)
        for (const h of [3.4, 10.4, 17])
          k.at(sin(a) * (r + 1.16), h, cos(a) * (r + 1.16), a, () =>
            lancet(k, 0, 0, 0, 1.1, 3.1, 0xc9bda5),
          )
    }
    // The low cone behind the parapet.
    k.lathe(
      'tile',
      0x8a4130,
      0,
      0,
      0,
      [
        [r + 2, 28.6],
        [r * 0.5, 35],
        [0, 39],
      ],
      48,
    )
    k.lathe(
      'metal',
      gold,
      0,
      38.6,
      0,
      [
        [0.3, 0],
        [0.1, 2.6],
        [0.5, 3],
        [0, 3.8],
      ],
      10,
    )
    // Shelves of books line the whole wall inside.
    k.lathe(
      'ashlar',
      0x8d7d68,
      0,
      0,
      0,
      [
        [r - 0.05, -0.4],
        [r - 0.05, 28],
      ],
      60,
      { from: open + cut, to: open + PI * 2 - cut, inside: true },
    )
    k.lathe(
      'timber',
      0x4b3022,
      0,
      0,
      0,
      [
        [r, 28],
        [0, 28.4],
      ],
      48,
      { inside: true },
    )
    k.lathe(
      'paving',
      0xb5a78f,
      0,
      0.03,
      0,
      [
        [r + 0.6, 0],
        [0, 0.01],
      ],
      60,
    )
    const spines = [0x6e2b2b, 0x2d4a6e, 0x3d5c39, 0x8a6a34, 0x4a3560, 0x7c4a2c, 0x26343c]
    let s = 5
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * PI * 2
      if (Math.abs(atan2(sin(a - open), cos(a - open))) < 0.27) continue
      k.at(sin(a) * (r - 0.35), 0, cos(a) * (r - 0.35), a + PI, () => {
        k.box('timber', 0x4b3022, -0.86, 0, 0, 0.1, 20, 0.5)
        for (let j = 0; j < 14; j++) {
          k.box('timber', 0x5b3b28, 0, j * 1.42, 0, 1.75, 0.08, 0.52)
          for (let b = 0; b < 5; b++) {
            const w = 0.25 + 0.08 * rnd(),
              h = 0.75 + 0.42 * rnd()
            k.box(
              'cloth',
              spines[Math.floor(rnd() * 7)],
              (b - 2) * 0.33 + 0.02,
              j * 1.42 + 0.08,
              0.02,
              w,
              h,
              0.4,
            )
          }
        }
      })
    }
    for (const h of [7, 14]) {
      k.lathe(
        'timber',
        0x5b3b28,
        0,
        h,
        0,
        [
          [r - 0.6, 0],
          [r - 2.1, 0],
          [r - 2.1, 0.16],
          [r - 0.6, 0.16],
        ],
        60,
      )
      k.lathe(
        'timber',
        0x4b3022,
        0,
        h + 1.1,
        0,
        [
          [r - 2.05, 0],
          [r - 2.05, 0.09],
        ],
        60,
      )
      for (let i = 0; i < 60; i++)
        k.box(
          'timber',
          0x4b3022,
          sin((i / 30) * PI) * (r - 2.05),
          h,
          cos((i / 30) * PI) * (r - 2.05),
          0.06,
          1.14,
          0.06,
        )
    }
    // The five-point seal under the drifting books.
    k.lathe(
      'metal',
      gold,
      0,
      0.06,
      0,
      [
        [4.2, 0],
        [4, 0],
      ],
      48,
    )
    k.lathe(
      'metal',
      gold,
      0,
      0.06,
      0,
      [
        [3.3, 0],
        [3.2, 0],
      ],
      48,
    )
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        q = 1.6 + (i % 5) * 1.05,
        h = 2.6 + i * 0.52
      k.at(sin(a) * q, h, cos(a) * q, a * 1.7, () => {
        for (const e of [-1, 1]) {
          k.box('cloth', spines[i % 7], e * 0.24, 0, 0, 0.46, 0.05, 0.66, { rz: e * 0.35 })
          k.box('cloth', 0xf2ead6, e * 0.23, 0.045, 0, 0.42, 0.06, 0.6, { rz: e * 0.35 })
        }
      })
      glow.at(x + sin(a) * q, 10 + h, z + cos(a) * q, 0, () =>
        glow.shape('plain', 0x4c3a14, new T.IcosahedronGeometry(0.62, 2), 0, 0, 0),
      )
    }
    // Gate: a stone arch between two red-capped turrets.
    k.at(sin(open) * (r + 1.4), 0, cos(open) * (r + 1.4), open, () => {
      for (const e of [-1, 1])
        turret(k, e * 4.2, 0, 1.2, 1.5, 9.5, 4.4, {
          wall: 0xc2b59c,
          roof: 0x9c3b2c,
          tiles: 'tile',
          skin: 'rubble',
        })
      for (let j = 0; j < 12; j++) {
        const t = ((j + 0.5) / 12 - 0.5) * PI
        k.box('ashlar', 0xd4c8b0, sin(t) * 2.2, 3.1 + cos(t) * 2.2, -0.2, 0.68, 0.6, 1.9, {
          rz: -t,
        })
      }
      for (const e of [-1, 1]) k.box('ashlar', 0xd4c8b0, e * 2.35, -2, -0.2, 0.62, 5.2, 1.9)
    })
  })
}
/** Bones of the demon the First Wizard King struck down. */
function skull(k) {
  const { x, y, z } = plan.skullAt
  const bone = solid([
    lump([0, 7.4, -1.6], [6.6, 6, 7.4], { soft: 1 }),
    lump([0, 9.2, 1.4], [5.8, 3.6, 4.6], { soft: 1.4 }),
    lump([0, 4.2, 5], [3.5, 3.4, 4.1], { soft: 1.6 }),
    // Brow, cheek bones and the upper jaw.
    limb([-4.8, 8, 4], [0, 9, 6.4], 1.2, 1.1, { soft: 0.9 }),
    limb([4.8, 8, 4], [0, 9, 6.4], 1.2, 1.1, { soft: 0.9 }),
    limb([-5.5, 5, 1.4], [-2.7, 3.8, 6.2], 1.2, 1, { soft: 0.9 }),
    limb([5.5, 5, 1.4], [2.7, 3.8, 6.2], 1.2, 1, { soft: 0.9 }),
    lump([0, 1.7, 6], [3, 1.3, 3.2], { soft: 0.9 }),
    lump([0, 13.2, -1], [0.9, 0.7, 5], { soft: 1.2 }),
    // Two horns sweep out, back and up.
    ...[-1, 1].flatMap((s) => {
      const path = [
        [4.4, 10.6, 0],
        [8.2, 12.6, -1.4],
        [11.6, 13.6, -2],
        [14.2, 16.4, -1.2],
        [15, 20.4, 0.6],
        [13.8, 24.4, 2.6],
      ]
      const size = [2.2, 1.95, 1.6, 1.2, 0.75, 0.16]
      return path.slice(1).map((b, i) => {
        const a = path[i]
        return limb([a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], size[i], size[i + 1], {
          soft: 0.5,
        })
      })
    }),
    lump([-2.9, 6.7, 6.4], [1.75, 1.35, 3.4], { cut: true, turn: [0, 0, -0.35], soft: 0.4 }),
    lump([2.9, 6.7, 6.4], [1.75, 1.35, 3.4], { cut: true, turn: [0, 0, 0.35], soft: 0.4 }),
    lump([0, 10.6, 6], [0.95, 1.6, 2.8], { cut: true, soft: 0.4 }),
    lump([-0.75, 4.3, 9.2], [0.55, 1.2, 1.7], { cut: true, turn: [0, 0, 0.25], soft: 0.25 }),
    lump([0.75, 4.3, 9.2], [0.55, 1.2, 1.7], { cut: true, turn: [0, 0, -0.25], soft: 0.25 }),
    lump([-7.6, 6.6, 2], [1.8, 1.8, 2.2], { cut: true, soft: 0.5 }),
    lump([7.6, 6.6, 2], [1.8, 1.8, 2.2], { cut: true, soft: 0.5 }),
  ]).mesh([-17, -2, -12], [17, 27, 14], 0.34)
  k.at(x, y - 0.4, z, 0, () => {
    k.shape('rubble', 0xc7baa0, bone, 0, 0, 0)
    // Fangs, a fallen jaw and ribs that run into the hill.
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12 - 0.5) * 2.4
      const long = i === 2 || i === 9 ? 3 : 1.35
      k.shape(
        'plaster',
        0xd9cdb2,
        new T.ConeGeometry(0.42, long, 8),
        sin(a) * 2.9,
        1 - long / 2 + 0.5,
        6.1 + cos(a) * 2.9,
        [1, 1, 1],
        [PI, 0, 0],
      )
    }
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1]) {
        const curve = new T.CatmullRomCurve3(
          [
            [1, 1.4, 0],
            [6.4, 4.6, -0.5],
            [8.4, 2.6, 0],
            [6.6, -2, 1],
          ].map(([a, b, c]) => new T.Vector3(a * s * (1 - i * 0.07), b * (1 - i * 0.1), c)),
        )
        k.shape(
          'rubble',
          0xb9ab90,
          new T.TubeGeometry(curve, 18, 0.62 - i * 0.04, 8),
          0,
          0,
          -11 - i * 4,
        )
      }
    for (let i = 0; i < 9; i++)
      k.shape(
        'rubble',
        0xb9ab90,
        new T.IcosahedronGeometry(1.35 - i * 0.05, 2),
        0,
        2.2 - i * 0.2,
        -9 - i * 3.1,
        [1, 0.8, 1.1],
      )
    k.at(0, 13.3, -1.4, 0, () => king(k, 1.55, 0xb9b2a2))
  })
}
function nean(k) {
  k.at(270, 24, -330, 0, () => fountain(k, 4))
  k.at(270, 24, -372, 0, () => {
    const wall = 0xefe8d8,
      red = 0xb8452f
    k.box('ashlar', wall, 0, -3, -2, 14, 15, 26)
    for (const s of [-1, 1]) {
      k.box('ashlar', wall, s * 9, -3, -2, 4.4, 9, 26)
      k.gable('tile', red, s * 9, 6, -2, 26, 4.6, 1.8, { yaw: PI / 2, wall, wallSkin: 'ashlar' })
      for (let i = 0; i < 6; i++)
        k.at(s * 11.2, 0, -12.4 + i * 4.2, (s * PI) / 2, () => lancet(k, 0, 1.6, 0, 1.2, 3.6))
      for (let i = 0; i < 6; i++)
        k.at(s * 7, 0, -12.4 + i * 4.2, (s * PI) / 2, () => lancet(k, 0, 8.4, 0, 1.1, 2.8))
      k.at(s * 7.4, 0, 12, 0, () => {
        k.box('ashlar', wall, 0, -3, 0, 6.4, 26, 6.4)
        for (const h of [8, 15, 22.4]) k.box('ashlar', pale, 0, h, 0, 7, 0.6, 7)
        for (const a of [0, 1, 2, 3])
          k.at(0, 0, 0, (a * PI) / 2, () => {
            lancet(k, 0, 9.4, 3.2, 1.6, 4.8)
            for (const e of [-1, 1]) lancet(k, e * 1.4, 16.2, 3.2, 1.3, 5.2)
            k.lathe(
              'ashlar',
              pale,
              2.9,
              23,
              2.9,
              [
                [0.5, 0],
                [0.4, 1],
                [0, 3.6],
              ],
              6,
            )
          })
        k.lathe(
          'tile',
          red,
          0,
          23,
          0,
          [
            [4.4, 0],
            [3.2, 2.4],
            [1.6, 11],
            [0, 21],
          ],
          8,
        )
        k.lathe(
          'metal',
          gold,
          0,
          43.6,
          0,
          [
            [0.1, 0],
            [0.1, 2],
          ],
          6,
        )
        k.box('metal', gold, 0, 44.7, 0, 1.1, 0.14, 0.14)
      })
    }
    k.gable('tile', red, 0, 12, -2, 26, 14, 8, { yaw: PI / 2, wall, wallSkin: 'ashlar', eave: 0.6 })
    k.box('ashlar', wall, 0, -3, 12, 9, 15, 4)
    k.gable('tile', red, 0, 12, 11, 7, 9, 6, { yaw: PI / 2, wall, wallSkin: 'ashlar' })
    portal(k, 14, 3.6, 5.4)
    k.lathe('ashlar', pale, 0, 0, 0, [], 3)
    k.at(0, 9.8, 14.05, 0, () => {
      k.shape('glass', 0x4a6d92, new T.CylinderGeometry(1.7, 1.7, 0.1, 32).rotateX(PI / 2), 0, 0, 0)
      for (let i = 0; i < 8; i++)
        k.box('ashlar', pale, 0, -1.7, 0.1, 0.12, 3.4, 0.12, { rz: 0 }) &&
          k.at(0, 0, 0.1, 0, () => k.box('ashlar', pale, 0, 0, 0, 0.1, 1.7, 0.1), 0, (i * PI) / 4)
    })
  })
}
/** The Black Bulls' hideout: rooms piled up as if they had just landed there. */
function bulls(k) {
  const tones = [0x4f7048, 0x9c3f31, 0x4d5872]
  for (const [i, [x, z, w, d, floors, lean, tone]] of plan.hideout.entries())
    k.at(x, 20, z, 0, () => {
      let dx = 0,
        turn = 0
      for (let f = 0; f < floors; f++) {
        dx += lean * 9 * (f % 2 ? -0.6 : 1)
        turn += lean * 1.4
        const a = w * (1 + 0.07 * sin(f * 4 + i)),
          b = d * (1 + 0.08 * cos(f * 3 + i)),
          y = f * 3.1
        k.at(f ? dx : 0, y, 0, f ? turn : 0, () => {
          k.box(
            f ? 'plaster' : 'rubble',
            f ? [0xe6d7b6, 0xd9c49c, 0xcfc0a8][(f + i) % 3] : 0x94887a,
            0,
            f ? 0 : -2.4,
            0,
            a,
            f ? 3.1 : 5.5,
            b,
            { base: true },
          )
          for (const [side, len, out] of [
            [0, a, b / 2],
            [1, b, a / 2],
            [2, a, b / 2],
            [3, b, a / 2],
          ])
            k.at(0, 0, 0, (side * PI) / 2, () => {
              if (f) {
                for (const h of [0, 2.88])
                  k.box('timber', 0x4a3122, 0, h, out, len + 0.1, 0.24, 0.14)
                const posts = Math.round(len / 1.7)
                for (let p = 0; p <= posts; p++)
                  k.box(
                    'timber',
                    0x4a3122,
                    (p / posts - 0.5) * (len - 0.2),
                    0,
                    out,
                    0.21,
                    3.1,
                    0.13,
                  )
                for (const s of [-1, 1])
                  k.box('timber', 0x4a3122, s * (len / 2 - 0.7), 0.16, out - 0.01, 0.17, 3, 0.12, {
                    rz: -s * 0.42,
                  })
              }
              const n = Math.max(1, Math.round(len / 4))
              for (let p = 0; p < n; p++) {
                const u = ((p + 0.5) / n - 0.5) * len
                if (!f && side === 1 && i === 1 && p === 0) continue
                window(k, frame, u, 1, out + 0.04, 0.95, 1.25, { shutters: (p + f) % 2 === 0 })
              }
            })
          // Lean-to roofs and hanging beams where two rooms disagree.
          if (f && f % 2)
            k.gable(
              tone === 1 ? 'tile' : 'slate',
              tones[(tone + f) % 3],
              a * 0.42,
              -0.1,
              b * 0.3,
              4.4,
              3.4,
              1.7,
              { yaw: PI / 2 },
            )
        })
      }
      const y = floors * 3.1
      k.at(dx, y, 0, turn, () => {
        k.gable(tone === 1 ? 'tile' : 'slate', tones[tone], 0, 0, 0, w * 1.03, d * 1.03, d * 0.52, {
          wall: 0xe0d0ae,
          trim: 0x4a3122,
          eave: 0.8,
          end: 0.6,
        })
        k.box('brick', 0x8f543f, w * 0.27, d * 0.2, -d * 0.18, 1, d * 0.5, 0.9, { rz: 0.06 })
        k.at(-w * 0.2, d * 0.14, d * 0.36, 0, () => {
          k.box('plaster', 0xe0d0ae, 0, -0.5, 0, 1.7, 2, 1.9)
          window(k, frame, 0, 0.2, 0.95, 0.8, 0.9, { shutters: false })
          k.gable('slate', tones[(tone + 1) % 3], 0, 1.5, 0, 2.5, 1.7, 1.1, {
            yaw: PI / 2,
            wall: 0xe0d0ae,
          })
        })
      })
    })
  turret(k, -346, 20, -318, 4.6, 23, 13, { wall: 0x9a644c, skin: 'brick', roof: 0x4d5872 })
  k.at(-324.2, 20, -313, PI / 2, () => {
    door(k, frame, 0.1, 2.9, 2)
    k.gable('slate', tones[0], 0, 3.4, 1.4, 4.6, 3.2, 1.6, { trim: 0x4a3122 })
    for (const s of [-1, 1]) k.box('timber', 0x4a3122, s * 2, -0.6, 2.5, 0.26, 4, 0.26)
    banner(k, 0, 4.7, 1.4, 1.7, 2.6, 0x1d1d24)
  })
  // The bull over the door.
  k.shape('metal', 0x2a2830, new T.SphereGeometry(0.7, 16, 12), -323.2, 26, -313, [0.8, 1, 0.9])
  for (const s of [-1, 1])
    k.shape(
      'metal',
      gold,
      new T.TorusGeometry(0.62, 0.13, 8, 14, PI * 0.8),
      -323.1,
      26.5,
      -313 + s * 0.9,
      [1, 1, 1],
      [0, PI / 2, s > 0 ? 0.4 : PI - 1.4],
    )
  // Yard: barrels, training posts and a fire pit.
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9
    k.lathe(
      'timber',
      0x7a5638,
      -318 + 3 * sin(a),
      20,
      -318 + 2.2 * cos(a),
      [
        [0.36, 0],
        [0.45, 0.55],
        [0.37, 1.1],
        [0, 1.08],
      ],
      14,
    )
  }
  for (const [u, w] of [
    [-314, -288],
    [-309, -286],
    [-318, -284],
  ]) {
    k.box('timber', 0x6d4a30, u, 19.6, w, 0.26, 2.4, 0.26)
    k.box('timber', 0x8a6340, u, 21.2, w, 1.5, 0.16, 0.16, { yaw: u })
    k.shape('cloth', 0xc3a671, new T.SphereGeometry(0.42, 12, 10), u, 21.5, w, [0.9, 1.3, 0.9])
  }
}
/** The Golden Dawn's palace: pale steps rising behind a domed forecourt. */
function dawn(k) {
  const { x, y, z } = plan.palace
  const cream = 0xf0e2cf,
    rose = 0xd9b7a4
  const dome = (r, tone = gold, skin = 'metal') => {
    const p = []
    for (let i = 0; i <= 10; i++)
      p.push([
        r * cos((i / 10) * PI * 0.5) * (1 + 0.13 * sin((i / 10) * PI)),
        r * 1.12 * sin((i / 10) * PI * 0.5),
      ])
    return (u, h, w) => {
      k.lathe(skin, tone, u, h, w, p, 24)
      k.lathe(
        'metal',
        gold,
        u,
        h + r * 1.1,
        w,
        [
          [0.12, 0],
          [0.06, r * 0.5],
          [0.2, r * 0.56],
          [0, r * 0.8],
        ],
        8,
      )
    }
  }
  k.at(x, y, z, 0, () => {
    let h = -4
    for (let f = 0; f < 6; f++) {
      const w = 34 - f * 5,
        tall = f ? 8 : 13
      k.box('ashlar', f % 2 ? rose : cream, 0, h, 0, w, tall, w)
      k.box('ashlar', cream, 0, h + tall - 0.9, 0, w + 1.2, 0.9, w + 1.2)
      k.box('metal', gold, 0, h + tall - 1.1, 0, w + 0.7, 0.22, w + 0.7)
      for (const a of [0, 1, 2, 3])
        k.at(0, 0, 0, (a * PI) / 2, () => {
          const n = Math.round(w / 4.2)
          for (let i = 0; i < n; i++) {
            const u = ((i + 0.5) / n - 0.5) * (w - 1.4)
            if (!f && a === 1 && Math.abs(u) < 3) continue
            lancet(k, u, h + (f ? 1.4 : 6), w / 2, 1.5, tall - (f ? 3 : 8), cream)
          }
          for (let i = 0; i <= n; i++)
            k.lathe(
              'ashlar',
              cream,
              (i / n - 0.5) * (w - 1),
              h + (f ? 0 : 4),
              w / 2 + 0.3,
              [
                [0.42, 0],
                [0.32, 0.3],
                [0.28, tall - (f ? 1.6 : 5.6)],
                [0.42, tall - (f ? 1 : 5)],
              ],
              10,
            )
        })
      h += tall
      if (f < 5)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) dome(1.25)(a * (w / 2 - 1.2), h, b * (w / 2 - 1.2))
    }
    k.lathe(
      'ashlar',
      cream,
      0,
      h,
      0,
      [
        [3.6, 0],
        [3.6, 3.4],
        [4.1, 3.6],
        [4.1, 4],
      ],
      28,
    )
    dome(4)(0, h + 4, 0)
    // The walled forecourt with four domed corners, open to the east.
    k.at(33, 0, 0, 0, () => {
      for (const s of [-1, 1]) {
        k.box('ashlar', cream, 0, -4, s * 19, 34, 9, 1.4)
        k.box('ashlar', rose, 0, 5, s * 19, 34.6, 0.6, 2)
        k.crenels('ashlar', cream, 0, 5.6, s * 19, 34, 1)
        for (let i = 0; i < 7; i++)
          k.at((i - 3) * 4.6, 0, s * 19, s > 0 ? PI : 0, () =>
            lancet(k, 0, 0.8, 0.7, 1.7, 3.6, rose),
          )
        for (const e of [-17, 17]) {
          k.lathe(
            'ashlar',
            cream,
            e,
            0,
            s * 19,
            [
              [2.9, -4],
              [2.7, 0.8],
              [2.6, 8.6],
              [3.1, 9],
              [3.1, 9.8],
            ],
            24,
          )
          dome(2.8)(e, 9.8, s * 19)
        }
        k.box('ashlar', cream, 17, -4, s * 12.6, 1.4, 9, 10)
        k.crenels('ashlar', cream, 17, 5, s * 12.6, 10, 1, { yaw: PI / 2 })
        k.lathe(
          'ashlar',
          cream,
          17,
          0,
          s * 7,
          [
            [1.6, -4],
            [1.4, 0.8],
            [1.3, 8],
            [1.7, 8.4],
            [1.7, 9],
          ],
          20,
        )
        dome(1.5)(17, 9, s * 7)
        for (let i = 0; i < 3; i++)
          k.lathe(
            'ashlar',
            rose,
            -8 + i * 8,
            0,
            s * 10,
            [
              [0.7, 0],
              [0.5, 0.4],
              [0.75, 0.9],
              [0.62, 1],
              [0, 1],
            ],
            14,
          ) &&
            k.shape('cloth', 0x2f5a2a, new T.IcosahedronGeometry(0.95, 2), -8 + i * 8, 1.8, s * 10)
        banner(k, 18.6, 1.6, s * 10.4, 2, 5.4, 0xd9ae3a, PI / 2)
      }
      fountain(k, 2.6)
    })
    k.at(17, 0, 0, PI / 2, () => portal(k, 0, 4.4, 6.8))
  })
}
function kiten(k) {
  rampart(k, plan.walls.kiten, plan.kitenWall, 14, 12, 3.4, {
    tower: 2.6,
    every: 1,
    wall: 0xc9bca2,
    roof: 0x8f4a34,
    tiles: 'tile',
    spire: 5,
    cx: 520,
    cz: 30,
    sink: 8,
  })
  // The great tree that later grew over the town.
  const { x, y, z, r } = plan.giant
  const V = (a, b, c) => new T.Vector3(a, b, c)
  k.at(x, y - 1, z, 0, () => {
    const profile = [
      [r + 5, -3],
      [r + 1.6, 1.4],
      [r - 0.6, 5],
      [r - 1.8, 16],
      [r - 2.4, 34],
      [r - 3.6, 48],
      [r - 5, 58],
    ]
    k.lathe('timber', 0x6f5138, 0, 0, 0, profile, 26)
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * PI * 2
      const root = new T.CatmullRomCurve3([
        V(sin(a) * (r - 2.6), 9, cos(a) * (r - 2.6)),
        V(sin(a) * (r + 0.4), 4, cos(a) * (r + 0.4)),
        V(sin(a + 0.15) * (r + 5), 0.9, cos(a + 0.15) * (r + 5)),
        V(sin(a + 0.3) * (r + 11), -1.6, cos(a + 0.3) * (r + 11)),
      ])
      k.shape('timber', 0x65492f, new T.TubeGeometry(root, 20, 1.15, 9), 0, 0, 0)
      const w = 24 + 9 * sin(i * 5),
        h = 44 + 11 * sin(i * 2.6)
      const bough = new T.CatmullRomCurve3([
        V(0, h - 11, 0),
        V(sin(a) * w * 0.35, h - 2, cos(a) * w * 0.35),
        V(sin(a + 0.1) * w * 0.7, h + 7, cos(a + 0.1) * w * 0.7),
        V(sin(a) * w, h + 11, cos(a) * w),
      ])
      k.shape('timber', 0x6f5138, new T.TubeGeometry(bough, 18, 1.35, 9), 0, 0, 0)
    }
  })
}
function raque(k) {
  const { from, to, z, step, y } = plan.arcade
  const wall = 0xf2ead9
  const mid = 235
  for (let x = from; x <= to; x += step) {
    k.lathe(
      'ashlar',
      wall,
      x,
      y - 3,
      z,
      [
        [0.72, 0],
        [0.72, 3.4],
        [0.5, 3.6],
        [0.46, 6],
        [0.7, 6.4],
      ],
      14,
    )
    if (x === to) break
    for (let j = 0; j < 9; j++) {
      const t = ((j + 0.5) / 9 - 0.5) * PI
      k.box(
        'ashlar',
        pale,
        x + step / 2 + sin(t) * 2.05,
        y + 3.4 + cos(t) * 2.05,
        z,
        0.76,
        0.4,
        1.3,
        { rz: -t },
      )
    }
    for (const s of [-1, 1])
      k.box('plaster', wall, x + step / 2 + s * 1.95, y + 4.6, z, 1.1, 1.3, 1.1)
  }
  k.box('plaster', wall, mid, y + 5.7, z, to - from + 1.4, 1, 1.4, { base: true })
  k.box('ashlar', pale, mid, y + 6.7, z, to - from + 1.8, 0.24, 1.8)
  k.gable('tile', 0xc2512f, mid, y + 6.9, z, to - from + 1.4, 1.5, 0.7, { eave: 0.4 })
  // Stalls, parasols and boats on the sand.
  for (let i = 0; i < 9; i++) {
    const x = 184 + i * 12.6 + (i % 2) * 2
    if (Math.abs(x - mid) < 6) continue
    const u = 352 + (i % 3) * 5,
      h = plan.ground(x, u)
    k.lathe(
      'timber',
      0xe3d6b8,
      x,
      h - 0.3,
      u,
      [
        [0.04, 0],
        [0.04, 2.7],
      ],
      6,
    )
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * PI * 2,
        b = ((j + 1) / 8) * PI * 2
      k.face('cloth', j % 2 ? 0xf4efe2 : [0xd9483b, 0x2f8da3, 0xe2a83a][i % 3], [
        [x + sin(a) * 1.5, h + 1.95, u + cos(a) * 1.5],
        [x + sin(b) * 1.5, h + 1.95, u + cos(b) * 1.5],
        [x, h + 2.45, u],
      ])
      k.face('cloth', 0xe9e0cc, [
        [x + sin(b) * 1.5, h + 1.95, u + cos(b) * 1.5],
        [x + sin(a) * 1.5, h + 1.95, u + cos(a) * 1.5],
        [x, h + 2.42, u],
      ])
    }
    k.box('cloth', [0x2f8da3, 0xd9483b, 0xe2a83a][i % 3], x + 1.5, h + 0.03, u, 0.8, 0.05, 1.9, {
      yaw: 0.2,
    })
  }
  for (const [x, u, a] of [
    [196, 372, 0.4],
    [268, 370, -0.5],
    [281, 366, 0.2],
  ])
    k.at(x, plan.ground(x, u), u, a, () => {
      const hull = new T.SphereGeometry(1, 20, 12, 0, PI * 2, PI * 0.5, PI * 0.5)
      k.shape('timber', 0x3d7f95, hull, 0, 0.75, 0, [1, 0.8, 2.7])
      k.shape(
        'timber',
        0x8a6340,
        new T.TorusGeometry(1, 0.06, 6, 28).rotateX(PI / 2),
        0,
        0.76,
        0,
        [1, 1, 2.7],
      )
      for (const s of [-1, 0.9]) k.box('timber', 0x8a6340, 0, 0.5, s, 1.7, 0.07, 0.34)
    })
}
function kikka(k) {
  // Market stalls on both sides of the road to the castle.
  const cloth = [0xb8402f, 0x2d5c8c, 0xc98f2c, 0x3d7a4a, 0x8a3f74]
  for (let i = 0; i < 12; i++)
    for (const s of [-1, 1]) {
      const x = s * 7.1,
        z = -381 + i * 9.1
      if (plan.way(x, z).d < 1.4 && plan.way(x, z).road.name !== 'King’s road') continue
      if (Math.abs(z + (s > 0 ? 312 : 342)) < 7) continue
      k.at(x, 40, z, (-s * PI) / 2, () => {
        const c = cloth[(i * 2 + (s > 0 ? 1 : 0)) % 5]
        for (const a of [-1.4, 1.4])
          for (const b of [-0.8, 0.8])
            k.box('timber', 0x6b4a30, a, 0, b, 0.1, b < 0 ? 2.7 : 2.25, 0.1)
        for (let j = 0; j < 8; j++) {
          const u = -1.6 + j * 0.4
          const q = [
            [u, 2.24, 1.1],
            [u + 0.4, 2.24, 1.1],
            [u + 0.4, 2.78, -0.95],
            [u, 2.78, -0.95],
          ]
          k.face('cloth', j % 2 ? 0xefe6d2 : c, q)
          k.face('cloth', j % 2 ? 0xd9cfb8 : c, [...q].reverse())
          k.face('cloth', j % 2 ? 0xefe6d2 : c, [
            [u, 1.98, 1.12],
            [u + 0.4, 1.98, 1.12],
            [u + 0.4, 2.24, 1.1],
            [u, 2.24, 1.1],
          ])
        }
        k.box('timber', 0x7c5636, 0, 0, 0, 2.7, 0.84, 1.2)
        for (let j = 0; j < 4; j++) {
          k.box('timber', 0x9a7248, -0.96 + j * 0.64, 0.86, 0.16, 0.56, 0.16, 0.76, { rx: 0.16 })
          const goods = [0xc9402f, 0xe0a030, 0x7a9a3a, 0x8a4a78, 0xd9b98a][(i + j) % 5]
          for (let n = 0; n < 9; n++)
            k.shape(
              'cloth',
              goods,
              new T.IcosahedronGeometry(0.085, 1),
              -1.12 + j * 0.64 + (n % 3) * 0.16,
              1.06 - Math.floor(n / 3) * 0.03,
              -0.04 + Math.floor(n / 3) * 0.19,
            )
        }
      })
    }
  k.at(0, 40, -330, 0, () => {})
}
/** Farm fences, scarecrows and lamps that belong to no single building. */
function furniture(k, glow, halo) {
  for (const { x, z, w, d } of plan.fields) {
    const y = (u, v) => plan.ground(u, v)
    for (let i = 0; i <= w / 3; i++)
      for (const s of [-1, 1]) {
        const u = x - w / 2 + i * 3,
          v = z + (s * d) / 2
        if (i % 7 === 3) continue
        k.box('timber', 0x7a5b3e, u, y(u, v) - 0.3, v, 0.14, 1.4, 0.14, { rz: 0.03 * sin(u) })
        if (i % 7 !== 2 && i < Math.floor(w / 3))
          for (const h of [0.45, 0.85])
            k.box('timber', 0x86664a, u + 1.5, y(u, v) + h, v, 3.05, 0.1, 0.06)
      }
    const h = y(x, z)
    k.box('timber', 0x6d4a30, x, h - 0.3, z, 0.1, 2.3, 0.1)
    k.box('timber', 0x6d4a30, x, h + 1.4, z, 1.5, 0.08, 0.08)
    k.shape('cloth', 0xc9ad72, new T.SphereGeometry(0.21, 12, 9), x, h + 2, z)
    k.lathe(
      'cloth',
      0xa8853f,
      x,
      h + 2.1,
      z,
      [
        [0.44, 0],
        [0.18, 0.08],
        [0.1, 0.36],
        [0, 0.4],
      ],
      12,
    )
    k.box('cloth', 0x4c617e, x, h + 0.86, z, 0.5, 0.7, 0.2)
  }
  // Street lamps on the paved roads.
  const lamps = []
  for (const road of plan.roads) {
    if (road.stair) continue
    let far = 0
    for (let i = 1; i < road.line.length; i++) {
      const [ax, az] = road.line[i - 1],
        [bx, bz] = road.line[i]
      const n = hypot(bx - ax, bz - az)
      far += n
      if (far < 26) continue
      far = 0
      const s = i % 2 ? 1 : -1
      const x = bx + ((bz - az) / n) * s * (road.w + 0.7),
        z = bz - ((bx - ax) / n) * s * (road.w + 0.7)
      if (plan.blocked(x, z, 0.8) || plan.way(x, z).d < 0.4) continue
      const h = plan.ground(x, z)
      k.lathe(
        'metal',
        0x2f2e33,
        x,
        h,
        z,
        [
          [0.17, 0],
          [0.13, 0.34],
          [0.055, 0.46],
          [0.045, 2.7],
          [0.14, 2.78],
          [0.2, 2.86],
        ],
        8,
      )
      k.lathe(
        'glass',
        0xe9c987,
        x,
        h + 2.86,
        z,
        [
          [0.12, 0],
          [0.19, 0.42],
        ],
        6,
      )
      k.lathe(
        'metal',
        0x2f2e33,
        x,
        h + 3.28,
        z,
        [
          [0.25, 0],
          [0.1, 0.18],
          [0.03, 0.24],
          [0.03, 0.42],
        ],
        6,
      )
      halo.shape('plain', 0x8a5a1c, new T.IcosahedronGeometry(0.75, 3), x, h + 3.05, z)
      lamps.push([x, h + 3.05, z])
    }
  }
  return lamps
}

/** Every landmark is its own mesh, so the ones behind the camera cost nothing. */
export function landmarks(scene, stone, light) {
  const glow = new Kit(),
    halo = new Kit()
  let lamps
  const made = {
    capital,
    castle,
    halls,
    colosseum,
    church,
    school,
    grimoire,
    skull,
    nean,
    bulls,
    dawn,
    kiten,
    raque,
    kikka,
    furniture,
  }
  const list = []
  for (const [name, draw] of Object.entries(made)) {
    const k = new Kit()
    lamps = draw(k, glow, halo)
    const mesh = new T.Mesh(k.build(), stone)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    list.push(mesh)
  }
  const mesh = new T.Mesh(glow.build(), light)
  mesh.name = 'Drifting magic'
  const halos = new T.Mesh(halo.build(), light)
  halos.name = 'Lamplight'
  mesh.renderOrder = halos.renderOrder = 6
  scene.add(mesh, halos)
  return { list, lamps, halos }
}
