import * as T from 'three/webgpu'
import { Kit } from './kit.js'
import { lump, limb, solid } from '../../../shared/solid.js'
import { castle, capital, church, halls, rampart, school } from './crown.js'
import { bulls } from './hideout.js'
import { dawn, nean } from './temples.js'
import { banner, blue, gold, king, pale, turret, white, lancet } from './parts.js'
import * as plan from './plan.js'

const { PI, sin, cos, hypot, atan2 } = Math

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
function kiten(k) {
  rampart(k, plan.walls.kiten, plan.kitenWall, 14, 12, 3.4, {
    wall: 0xc9bca2,
    trim: 0xb0a288,
    roof: 0x8f4a34,
    flag: 0x3f6f4a,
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
      if (plan.covered(x, z, 0.8) || plan.way(x, z).d < 0.4) continue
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
