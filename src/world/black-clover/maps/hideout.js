import * as T from 'three/webgpu'
import { doorOf, roomOf } from './crown.js'
import { window } from './houses.js'
import { banner, gold, lancet, shell, turret } from './parts.js'
import * as plan from './plan.js'

// The Black Bulls' base: houses of every kind, dropped on one another by a
// house that keeps rearranging itself. The ground floor holds real rooms.
const { PI, sin, cos, round, max } = Math
const both = [-1, 1]
const beam = 0x4a3122,
  green = 0x4f7048,
  red = 0x9c3f31,
  slate = 0x4d5872
const looks = {
  plaster: { skin: 'plaster', walls: [0xe6d7b6, 0xd9c49c, 0xe0cda8], beams: 1 },
  timber: { skin: 'timber', walls: [0x8a6242, 0x7a5437], beams: 1 },
  stone: { skin: 'rubble', walls: [0x9a8f80, 0x8b8173] },
  brick: { skin: 'brick', walls: [0xa3664c, 0x95583f] },
}
/** One house of the pile. Its roof ridge runs along x. */
function cabin(
  k,
  u,
  y,
  v,
  w,
  h,
  d,
  {
    look = 'plaster',
    roof = slate,
    tile = 'slate',
    yaw = 0,
    tilt = 0,
    rise = d * 0.62,
    seed = 0,
    chimney = 0,
    dormer = 0,
  },
) {
  const { skin, walls, beams } = looks[look]
  const wall = walls[seed % walls.length]
  const frame = { trim: beam, shut: [green, red, 0x5b3b2a][seed % 3], beams: 2 }
  k.at(
    u,
    y,
    v,
    yaw,
    () => {
      k.box(skin, wall, 0, 0, 0, w, h, d, { base: true })
      for (const [side, len, out] of [
        [0, w, d / 2],
        [1, d, w / 2],
        [2, w, d / 2],
        [3, d, w / 2],
      ])
        k.at(0, 0, 0, (side * PI) / 2, () => {
          if (beams) {
            for (const t of [0, h / 2 - 0.1, h - 0.24])
              k.box('timber', beam, 0, t, out, len + 0.12, 0.24, 0.14)
            const n = max(2, round(len / 1.6))
            for (let i = 0; i <= n; i++)
              k.box('timber', beam, (i / n - 0.5) * (len - 0.2), 0, out, 0.21, h, 0.13)
            for (const s of both)
              k.box(
                'timber',
                beam,
                s * (len / 2 - 0.62),
                h * 0.5,
                out - 0.01,
                0.17,
                h * 0.5,
                0.12,
                { rz: -s * 0.5 },
              )
          } else
            for (const s of both)
              for (let i = 0; i < h / 0.5; i++)
                k.box(
                  'ashlar',
                  0xb9ad99,
                  s * (len / 2 - (i % 2 ? 0.3 : 0.2)),
                  i * 0.5,
                  out - 0.18,
                  i % 2 ? 0.66 : 0.42,
                  0.46,
                  0.46,
                )
          const n = max(1, round(len / 2.6)),
            rows = max(1, round(h / 3))
          for (let f = 0; f < rows; f++)
            for (let i = 0; i < n; i++) {
              if ((i * 3 + f * 5 + side + seed) % 5 === 4) continue
              window(
                k,
                frame,
                ((i + 0.5) / n - 0.5) * len,
                0.85 + (f * h) / rows,
                out + 0.05,
                0.82 + 0.16 * ((i + seed) % 2),
                1.1,
                { shutters: (i + f + seed) % 2 === 0, box: side === 0 && (i + seed) % 3 === 0 },
              )
            }
        })
      k.gable(tile, roof, 0, h, 0, w, d, rise, {
        wall,
        wallSkin: skin,
        trim: beam,
        eave: 0.75,
        end: 0.55,
        thick: 0.2,
      })
      for (const s of both)
        k.at(s * (w / 2 + 0.02), h + rise * 0.2, 0, (s * PI) / 2, () =>
          window(k, frame, 0, 0, 0, 0.8, 0.95, { shutters: false }),
        )
      if (dormer)
        for (let i = 0; i < dormer; i++)
          k.at(((i + 0.5) / dormer - 0.5) * w * 0.8, h + rise * 0.24, d * 0.33, 0, () => {
            k.box('plaster', 0xe0d0ae, 0, -0.7, 0, 1.5, 2.2, 1.8)
            window(k, frame, 0, 0.2, 0.9, 0.74, 0.9, { shutters: false })
            k.gable(tile, [red, green, slate][(seed + i) % 3], 0, 1.5, 0, 2.4, 1.5, 1, {
              yaw: PI / 2,
              wall: 0xe0d0ae,
              eave: 0.24,
            })
          })
      if (chimney) {
        k.box(
          'brick',
          0x8f543f,
          chimney * w * 0.3,
          h + rise * 0.25,
          -d * 0.16,
          0.95,
          rise + 1,
          0.85,
          { rz: 0.05 * chimney },
        )
        k.box(
          'ashlar',
          0xa79a86,
          chimney * w * 0.3 - 0.05 * chimney * (rise + 1),
          h + rise * 1.25 + 1,
          -d * 0.16,
          1.2,
          0.18,
          1.1,
        )
      }
    },
    0,
    tilt,
  )
}
export function bulls(k) {
  const { x, y, z, yaw } = plan.hideout
  const common = roomOf('common')
  k.at(x, y, z, yaw, () => {
    // The stone ground floor around the rooms.
    const door = doorOf(common, 10)
    shell(k, 'rubble', 0x94887a, 36.6, 20.5, -2.6, 5.6, door, { z: 0.1 })
    // The front is drawn again with its opening, one hand further out.
    shell(k, 'rubble', 0x9c9082, 8.6, 1.2, -2.6, 7.4, door, {
      porch: true,
      z: 10.4,
      trim: 0xb9ad99,
    })
    for (let i = 0; i < 11; i++) {
      const a = ((i + 0.5) / 11 - 0.5) * PI
      const q = door[0] / 2 + 0.24
      k.box(
        'ashlar',
        0xc9bda8,
        sin(a) * q,
        door[1] - door[0] / 2 + cos(a) * q - 0.2,
        11.03,
        0.46,
        0.44,
        0.2,
        { rz: -a },
      )
    }
    k.box('ashlar', 0xa79a86, 0, -0.6, 11.5, 3.6, 0.735, 1.1)
    k.gable('slate', green, 0, 7.4, 10.6, 2.6, 8.6, 3.2, {
      yaw: PI / 2,
      wall: 0xe0d0ae,
      trim: beam,
      eave: 0.7,
      end: 0.6,
    })
    for (const s of both) {
      k.box('timber', beam, s * 3.9, -0.5, 11.2, 0.34, 7.6, 0.34)
      k.box('timber', beam, s * 3.1, 5.6, 11.2, 0.22, 2.4, 0.22, { rz: s * 0.8 })
      window(k, { trim: beam, shut: green, beams: 2 }, s * 2.75, 1.2, 11.02, 0.86, 1.5)
      // Lanterns beside the door.
      k.box('metal', 0x35343a, s * 1.5, 2.5, 11.3, 0.05, 0.05, 0.5)
      k.lathe(
        'glass',
        0xe9c987,
        s * 1.5,
        2.02,
        11.5,
        [
          [0.12, 0],
          [0.16, 0.34],
          [0.04, 0.46],
        ],
        6,
      )
    }
    // The bull over the door.
    k.at(0, 5.6, 11.15, 0, () => {
      k.shape(
        'timber',
        0x3a2a1e,
        new T.CylinderGeometry(1.35, 1.35, 0.12, 28).rotateX(PI / 2),
        0,
        0,
        0,
      )
      k.shape(
        'metal',
        0x24222a,
        new T.SphereGeometry(0.62, 18, 14),
        0,
        0.1,
        0.3,
        [0.95, 1.05, 0.75],
      )
      k.shape('metal', 0x2e2b34, new T.SphereGeometry(0.4, 16, 12), 0, -0.55, 0.5, [0.95, 0.8, 0.9])
      for (const s of both) {
        const horn = new T.CatmullRomCurve3([
          new T.Vector3(s * 0.42, 0.4, 0.2),
          new T.Vector3(s * 1.05, 0.62, 0.3),
          new T.Vector3(s * 1.45, 1.15, 0.45),
          new T.Vector3(s * 1.25, 1.7, 0.6),
        ])
        k.shape('metal', gold, new T.TubeGeometry(horn, 14, 0.12, 8), 0, 0, 0)
        k.shape('metal', 0xc9402f, new T.SphereGeometry(0.09, 8, 6), s * 0.27, 0.22, 0.74)
      }
      k.shape('metal', gold, new T.TorusGeometry(0.2, 0.04, 7, 20), 0, -0.82, 0.86)
    })
    // Windows of the ground floor rooms.
    const low = { trim: beam, shut: red, beams: 2 }
    for (const u of [-15.6, -12.6, -9.6]) window(k, low, u, 1.2, 10.36, 1.3, 1.9)
    for (const u of [9, 12, 15]) lancet(k, u, 1.4, 10.36, 0.8, 2.4, 0xb9ad99)
    for (const [s, list, out] of [
      [1, [-6, -2, 2, 6], 17.2],
      [-1, [-6, -2, 2, 6], 18.4],
    ])
      k.at(0, 0, 0, (s * PI) / 2, () => {
        for (const u of list) window(k, low, u, 1.3, out + 0.02, 1, 1.5)
      })
    k.at(0, 0, 0, PI, () => {
      for (const u of [-13, -9, -4, 1, 6, 10, 14]) window(k, low, u, 1.4, 10.18, 1, 1.4)
    })
    // The pile above. Every floor sits a little askew on the one below.
    const pile = [
      [
        -12.6,
        5.4,
        3.6,
        11.4,
        5.4,
        12.4,
        { look: 'plaster', roof: green, seed: 1, yaw: 0.04, chimney: -1, dormer: 2 },
      ],
      [
        -12.4,
        5.2,
        -5.6,
        11,
        7.6,
        9,
        { look: 'timber', roof: red, tile: 'tile', seed: 2, yaw: -0.06, chimney: 1 },
      ],
      [0.4, 5.5, 3.2, 14, 5.6, 13, { look: 'stone', roof: slate, seed: 3, yaw: -0.02 }],
      [1, 5.4, -5.8, 13, 9, 9, { look: 'plaster', roof: slate, seed: 4, yaw: 0.05, chimney: 1 }],
      [
        12,
        5.4,
        4.6,
        10.2,
        4.8,
        11,
        { look: 'plaster', roof: red, tile: 'tile', seed: 5, yaw: -0.05, dormer: 2, chimney: -1 },
      ],
      [
        -1.6,
        11,
        3,
        11.4,
        5.6,
        10.6,
        { look: 'plaster', roof: green, seed: 6, yaw: 0.07, tilt: 0.02 },
      ],
      [
        -9.6,
        13.4,
        -3.6,
        8,
        5.2,
        8,
        { look: 'plaster', roof: slate, seed: 7, yaw: 1.5, chimney: 1 },
      ],
      [
        8.2,
        12.6,
        -0.6,
        7,
        5.6,
        7.4,
        { look: 'timber', roof: green, seed: 8, yaw: 0.14, tilt: -0.03 },
      ],
      [
        -7.8,
        10.8,
        7,
        5,
        4.4,
        5,
        { look: 'timber', roof: red, tile: 'tile', seed: 3, yaw: -0.2, tilt: 0.05 },
      ],
      [6.6, 11, 7.6, 4.6, 4, 4.8, { look: 'brick', roof: slate, seed: 1, yaw: 0.22, tilt: -0.05 }],
      [
        2.2,
        15,
        -5.4,
        8,
        5,
        7,
        { look: 'brick', roof: red, tile: 'tile', seed: 9, yaw: -0.1, chimney: -1 },
      ],
      [
        -15.4,
        12.6,
        5.6,
        4.6,
        3.8,
        4.8,
        { look: 'plaster', roof: slate, seed: 2, yaw: 1.4, tilt: 0.04 },
      ],
    ]
    for (const [u, h, v, w, tall, d, o] of pile) cabin(k, u, h, v, w, tall, d, o)
    // The big barn-roofed house on top, with a wall of glass.
    k.at(-0.6, 16.4, 0.4, 0.05, () => {
      k.box('timber', 0x7a5437, 0, 0, 0, 12, 5.6, 11, { base: true })
      for (const [side, len, out] of [
        [0, 12, 5.5],
        [1, 11, 6],
        [2, 12, 5.5],
        [3, 11, 6],
      ])
        k.at(0, 0, 0, (side * PI) / 2, () => {
          if (side % 2 === 0) {
            k.box('glass', 0x55788c, 0, 0.8, out, len - 1.6, 4.2, 0.06)
            for (let i = 0; i <= 7; i++)
              k.box('timber', beam, (i / 7 - 0.5) * (len - 1.5), 0.6, out + 0.05, 0.16, 4.6, 0.14)
            for (const h of [0.7, 2.2, 3.7, 5])
              k.box('timber', beam, 0, h, out + 0.05, len - 1.4, 0.14, 0.14)
          } else
            for (const u of [-3, 0, 3])
              window(k, { trim: beam, shut: green, beams: 2 }, u, 1.4, out + 0.05, 1, 1.9)
          for (const h of [0, 5.3]) k.box('timber', beam, 0, h, out, len + 0.2, 0.3, 0.2)
          for (const s of both) k.box('timber', beam, s * (len / 2 - 0.1), 0, out, 0.32, 5.6, 0.2)
        })
      // A roof with two slopes on each side, like a barn.
      const line = [
        [6.7, 5.2],
        [5, 9],
        [0, 11.6],
      ]
      for (const s of both)
        for (let i = 0; i < 2; i++) {
          const [a, b] = [line[i], line[i + 1]]
          const q = [
            [s * a[0], a[1], s * 6.2],
            [s * a[0], a[1], -s * 6.2],
            [s * b[0], b[1], -s * 6.2],
            [s * b[0], b[1], s * 6.2],
          ]
          k.face('slate', slate, q)
          k.face('timber', beam, q.map(([m, n, o]) => [m, n - 0.18, o]).reverse())
        }
      for (const s of both) {
        const q = [
          [-6, 5.6, s * 5.5],
          [6, 5.6, s * 5.5],
          [5, 8.9, s * 5.5],
          [0, 11.5, s * 5.5],
          [-5, 8.9, s * 5.5],
        ]
        k.face('plaster', 0xe0d0ae, s > 0 ? q : q.reverse())
        k.at(0, 0, 0, s > 0 ? 0 : PI, () => {
          k.box('glass', 0x55788c, 0, 6.4, 5.52, 3.4, 2.6, 0.06)
          for (let i = 0; i < 4; i++)
            k.box('timber', beam, (i / 3 - 0.5) * 3.4, 6.3, 5.58, 0.14, 2.8, 0.12)
          k.box('timber', beam, 0, 7.6, 5.58, 3.4, 0.13, 0.12)
        })
      }
      k.box('brick', 0x8f543f, 3.6, 7, -3, 1.1, 6.4, 1, { rz: -0.05 })
      banner(k, 0, -1.6, 5.8, 2.4, 3.8, 0x1d1d24)
    })
    // The round brick tower under its red cone.
    turret(k, 12.4, 0, -6.4, 4.2, 25, 12, {
      wall: 0x9a644c,
      skin: 'brick',
      roof: red,
      tiles: 'tile',
      n: 26,
    })
    turret(k, -17, 9, -8, 1.7, 13, 7, {
      wall: 0x9a8f80,
      skin: 'rubble',
      roof: green,
      sink: 6,
      n: 14,
      lights: false,
    })
    // Props that keep the whole thing from falling over.
    for (const [u, h, v, len, tilt] of [
      [-18.6, 0, 7, 7.4, 0.32],
      [-18.8, 0, 1, 7.2, 0.3],
      [17.6, 0, 7.4, 6.6, -0.3],
    ])
      k.box('timber', beam, u, h, v, 0.36, len, 0.36, { rz: -tilt })
    for (let i = 0; i < 4; i++)
      k.box('timber', 0x6d4a30, 6.2 + i * 0.9, 10.9 + i * 0.1, 10.8, 0.86, 0.12, 1.7)
    for (let i = 0; i < 6; i++)
      k.box('timber', 0x6d4a30, 6.1 + i * 0.72, 11, 11.6, 0.07, 0.95, 0.07)
    k.box('timber', 0x6d4a30, 7.9, 11.95, 11.6, 3.8, 0.09, 0.1)
    // Washing on a line.
    k.box('cloth', 0xd9cfb8, -9, 9.6, 11.2, 6.4, 0.03, 0.03)
    for (let i = 0; i < 6; i++)
      k.box(
        'cloth',
        [0x24222a, 0xf0ece0, 0xb5473a, 0x24222a, 0x6b7f9f, 0xf0ece0][i],
        -11.6 + i * 1.05,
        8.7,
        11.2,
        0.72,
        0.9,
        0.03,
        { rz: 0.04 * (i % 3) },
      )
    // Ivy climbs the old stones.
    for (const [u, wide, tall] of [
      [-17.4, 2.4, 6.4],
      [6, 1.8, 7],
      [16.2, 1.8, 5],
      [-7.4, 1.4, 5],
    ])
      for (let i = 0; i < 90; i++) {
        const t = i / 90,
          a = i * 2.4
        k.shape(
          'cloth',
          [0x3c6a2c, 0x4f7f35, 0x2f5a24][i % 3],
          new T.IcosahedronGeometry(0.17 + 0.09 * sin(i), 0),
          u + sin(a) * wide * 0.5 * (1.1 - t),
          t * tall,
          10.42 + 0.08 * cos(a * 3),
          [1, 1, 0.4],
          [0, 0, a],
        )
      }
    // Yard: gate, fence, barrels, training posts.
    k.at(0, 0, 25, 0, () => {
      for (const s of both) {
        k.box('ashlar', 0x94887a, s * 2.6, -0.6, 0, 1, 4.2, 1)
        k.box('ashlar', 0xb9ad99, s * 2.6, 3.6, 0, 1.3, 0.24, 1.3)
        k.lathe(
          'metal',
          gold,
          s * 2.6,
          3.84,
          0,
          [
            [0.2, 0],
            [0.3, 0.2],
            [0, 0.6],
          ],
          8,
        )
        for (let i = 0; i < 8; i++) {
          const u = s * (3.9 + i * 1.5),
            bend = i * i * 0.07
          k.box('timber', 0x7a5b3e, u, -0.4, -bend, 0.16, 1.7, 0.16, { rz: 0.04 * sin(i * 3) })
          for (const h of [0.42, 0.9])
            k.box('timber', 0x86664a, u + s * 0.75, h, -bend - 0.05 * i, 1.6, 0.12, 0.07, {
              yaw: s * 0.1 * i * 0.6,
            })
        }
      }
      for (let j = 0; j < 12; j++) {
        const a = ((j + 0.5) / 12 - 0.5) * PI
        k.box('ashlar', 0xb9ad99, sin(a) * 2.6, 3.6 + cos(a) * 1.9, 0, 0.78, 0.5, 0.9, {
          rz: -a * 0.85,
        })
      }
      k.box('timber', 0x3a2a1e, 0, 3.7, 0.1, 2.6, 0.8, 0.1)
      for (const s of both)
        k.shape(
          'metal',
          gold,
          new T.TorusGeometry(0.3, 0.06, 6, 14, PI * 0.8),
          s * 0.42,
          4,
          0.2,
          [1, 1, 1],
          [0, 0, s > 0 ? -0.5 : PI - 2],
        )
    })
    for (let i = 0; i < 6; i++)
      k.lathe(
        'timber',
        0x7a5638,
        -7 - 1.1 * (i % 3),
        i > 2 ? 1.05 : 0,
        12.6 + 0.12 * i,
        [
          [0.36, 0],
          [0.45, 0.5],
          [0.37, 1.05],
          [0, 1.03],
        ],
        14,
      )
    for (const [u, w] of [
      [9, 17],
      [11.6, 15.4],
      [13, 18.4],
    ]) {
      k.box('timber', 0x6d4a30, u, -0.4, w, 0.26, 2.4, 0.26)
      k.box('timber', 0x8a6340, u, 1.2, w, 1.5, 0.16, 0.16, { yaw: u })
      k.shape('cloth', 0xc3a671, new T.SphereGeometry(0.42, 12, 10), u, 1.5, w, [0.9, 1.3, 0.9])
    }
  })
}
