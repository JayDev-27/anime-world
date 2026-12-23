import * as T from 'three/webgpu'
import { squadTones } from './furniture.js'
import { headroom } from './interiors.js'
import { window } from './houses.js'
import {
  banner,
  clover,
  fountain,
  frame,
  gold,
  grey,
  lancet,
  pale,
  portal,
  rose,
  shell,
  turret,
  white,
} from './parts.js'
import * as plan from './plan.js'

// The Royal Capital: the great wall, Clover Castle on its crag, the round
// Magic Parliament and the headquarters of the Magic Knights. Church and
// school of Hage are here too. Every building is hollow around its room.
const { PI, sin, cos, tan, max, round } = Math
const both = [-1, 1]
const salmon = 0xdb8d84,
  marble = 0xf3efe6,
  violet = 0x7d6aa8,
  wallStone = 0xa89f90,
  azure = 0x3f6fc0,
  cyan = 0x8fdcf0
export const roomOf = (id) => plan.rooms.find((r) => r.id === id)
const doorOf = (r, inner) => [r.gaps[0][2] - 0.1, headroom(r), inner]

/** A dome with bright arcs of inlay. */
export function dome(
  k,
  x,
  y,
  z,
  r,
  { tone = azure, line = cyan, n = 32, rise = 1, skin = 'slate' } = {},
) {
  const p = []
  for (let i = 0; i <= 12; i++)
    p.push([r * cos((i / 12) * PI * 0.5), r * rise * sin((i / 12) * PI * 0.5)])
  k.lathe(skin, tone, x, y, z, p, n)
  if (line)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2
      const path = []
      for (let j = 0; j <= 12; j++) {
        const t = j / 12,
          b = a + sin(t * PI) * 0.55,
          e = t * PI * 0.5
        path.push(
          new T.Vector3(
            sin(b) * cos(e) * r * 1.005,
            sin(e) * r * rise * 1.005,
            cos(b) * cos(e) * r * 1.005,
          ),
        )
      }
      k.shape(
        'metal',
        line,
        new T.TubeGeometry(new T.CatmullRomCurve3(path), 18, r * 0.014, 5),
        x,
        y,
        z,
      )
    }
  k.lathe(
    'metal',
    gold,
    x,
    y + r * rise - 0.1,
    z,
    [
      [r * 0.1, 0],
      [r * 0.04, r * 0.2],
      [r * 0.09, r * 0.26],
      [0, r * 0.55],
    ],
    10,
  )
}
const buttress = (k, x, z, h, out = 1) => {
  k.box('ashlar', pale, x, -4, z + 0.45 * out, 0.95, h * 0.86 + 4, 0.9)
  k.box('ashlar', pale, x, -4, z + 0.95 * out, 1.1, h * 0.46 + 4, 1.3)
  k.lathe(
    'ashlar',
    marble,
    x,
    h * 0.86,
    z + 0.45 * out,
    [
      [0.66, 0],
      [0.5, 0.5],
      [0, 3],
    ],
    4,
  )
}
/** A stone hall around a room: buttresses, tall windows and a steep roof. */
function hall(
  k,
  w,
  d,
  h,
  {
    roof,
    wall = white,
    rise = d * 0.62,
    floors = 2,
    long = 0,
    door,
    skin = 'ashlar',
    attic = true,
  },
) {
  shell(k, skin, wall, w, d, -5, h, door, { trim: pale })
  // The plinth leaves the door free.
  const gap = door ? door[0] / 2 + 1.5 : 0
  for (const [side, len, out] of [
    [0, w, d / 2],
    [1, d, w / 2],
    [2, w, d / 2],
    [3, d, w / 2],
  ])
    k.at(0, 0, 0, (side * PI) / 2, () => {
      for (const s of side || !door ? [0] : both) {
        const size = s ? len / 2 - gap + 0.35 : len + 0.7
        k.box('ashlar', pale, s * (gap + size / 2), -5, out + 0.1, size, 6.1, 0.5)
      }
      for (const y of [h * 0.5, h - 0.5])
        if (side || !door || y > door[1] + 0.9)
          k.box('ashlar', pale, 0, y, out + 0.05, len + 0.5, 0.42, 0.4)
      const bays = max(2, round(len / 4.2)),
        tall = h / floors
      for (let i = 0; i <= bays; i++) {
        const x = (i / bays - 0.5) * (len - 0.9)
        if (side === 0 && door && Math.abs(x) < gap + 0.6) continue
        buttress(k, x, out, h)
      }
      for (let f = 0; f < floors; f++)
        for (let i = 0; i < bays; i++) {
          const x = ((i + 0.5) / bays - 0.5) * (len - 0.9)
          if (side === 0 && door && Math.abs(x) < gap + 0.9 && f * tall < door[1] + 1) continue
          lancet(k, x, f * tall + 1.6, out, 1.35, tall - 2.7)
        }
    })
  k.gable('slate', roof, 0, h, 0, long ? d : w, long ? w : d, rise, {
    wall,
    wallSkin: skin,
    trim: 0x8b8374,
    eave: 0.7,
    end: 0.15,
    thick: 0.26,
    yaw: long ? PI / 2 : 0,
  })
  // Stone ridge crests and attic lights.
  const ridge = long ? d : w,
    span = long ? w : d
  k.at(0, 0, 0, long ? PI / 2 : 0, () => {
    for (let i = 0; i < ridge / 1.1; i++)
      k.lathe(
        'metal',
        gold,
        ((i + 0.5) / (ridge / 1.1) - 0.5) * ridge,
        h + rise + 0.18,
        0,
        [
          [0.07, 0],
          [0.03, 0.3],
          [0.11, 0.42],
          [0, 0.66],
        ],
        5,
      )
    if (attic)
      for (const s of both)
        k.at(0, 0, 0, s > 0 ? 0 : PI, () => {
          const n = max(2, round(ridge / 6))
          for (let i = 0; i < n; i++)
            k.at(((i + 0.5) / n - 0.5) * (ridge - 3), h + rise * 0.26, span * 0.32, 0, () => {
              k.box(skin, wall, 0, -0.8, 0, 1.4, 2.4, 1.8)
              k.box('glass', 0x33495c, 0, 0.2, 0.9, 0.72, 1.1, 0.06)
              k.gable('slate', roof, 0, 1.6, -0.3, 2.7, 1.4, 1.5, {
                yaw: PI / 2,
                eave: 0.18,
                end: 0.12,
                thick: 0.1,
                wall,
                wallSkin: skin,
              })
            })
        })
  })
}

/** Plain grey-brown walls with square piers, and small arched gates. */
export function rampart(
  k,
  list,
  r,
  cy,
  h,
  thick,
  {
    wall = wallStone,
    trim = 0x8f8778,
    sink = 6,
    pier = 2.6,
    every = 1,
    high = 1.18,
    roof,
    flag = 0x243a78,
  },
) {
  const n = list.length,
    w = 2 * (r + thick / 2) * tan(PI / n)
  for (const [i, { a, gate, x, z }] of list.entries())
    k.at(x, cy, z, a, () => {
      const lining = (z0) => {
        k.crenels('ashlar', wall, 0, h, z0, w, 0.45, { tooth: 1.1, h: 1.05 })
      }
      if (gate) {
        const gap = Math.min(8.4, w * 0.42),
          head = h * 0.62
        for (const [s, yaw] of [
          [1, 0],
          [-1, PI],
        ])
          k.at(0, 0, 0, yaw, () => {
            for (const e of both) {
              const size = w / 2 - gap / 2
              k.box(
                'ashlar',
                wall,
                e * (gap / 2 + size / 2),
                -sink,
                thick / 4,
                size,
                h + sink,
                thick / 2,
              )
              k.box(
                'ashlar',
                wall,
                e * (gap / 2 + 1.6),
                -sink,
                thick / 2 + 0.6,
                3,
                h * 1.3 + sink,
                2,
              )
              k.box('ashlar', trim, e * (gap / 2 + 1.6), h * 1.3, thick / 2 + 0.6, 3.5, 0.5, 2.5)
              k.crenels(
                'ashlar',
                wall,
                e * (gap / 2 + 1.6),
                h * 1.3 + 0.5,
                thick / 2 + 1.6,
                3.2,
                0.4,
              )
              k.box('plain', 0x2b2a2e, e * (gap / 2 + 1.6), h * 0.6, thick / 2 + 1.61, 0.3, 2, 0.03)
              banner(
                k,
                e * (gap / 2 + 1.6),
                h * 0.78,
                thick / 2 + 1.66,
                1.8,
                4.8,
                s > 0 ? flag : flag,
              )
            }
            const spring = head - gap / 2
            // Wall over the arch, in slim pieces that follow the curve.
            const m = 16
            for (let j = 0; j < m; j++) {
              const t0 = PI - (j / m) * PI,
                t1 = PI - ((j + 1) / m) * PI
              const p = (t) => [(gap / 2) * cos(t), spring + (gap / 2) * sin(t)]
              const [ax, ay] = p(t0),
                [bx, by] = p(t1)
              k.face(
                'ashlar',
                wall,
                [
                  [ax, ay, thick / 2],
                  [bx, by, thick / 2],
                  [bx, h, thick / 2],
                  [ax, h, thick / 2],
                ],
                ax,
              )
              k.face('ashlar', trim, [
                [bx, by, thick / 2],
                [ax, ay, thick / 2],
                [ax, ay, 0],
                [bx, by, 0],
              ])
              const mid = (t0 + t1) / 2
              k.box(
                'ashlar',
                pale,
                (gap / 2 + 0.3) * cos(mid),
                spring + (gap / 2 + 0.3) * sin(mid) - 0.4,
                thick / 2 + 0.05,
                (gap * PI) / m / 2 + 0.12,
                0.8,
                0.3,
                { rz: mid - PI / 2 },
              )
            }
            clover(k, 'metal', gold, 0, h * 0.82, thick / 2 + 0.12, 1.3)
          })
        k.box('paving', grey, 0, h - 0.05, 0, w, 0.06, thick)
        lining(thick / 2 - 0.2)
        lining(0.2 - thick / 2)
        return
      }
      k.box('ashlar', wall, 0, -sink, 0, w, h + sink, thick)
      k.box('ashlar', trim, 0, -sink, 0, w, sink + 1.2, thick + 0.8)
      k.box('ashlar', trim, 0, h - 0.9, 0, w, 0.4, thick + 0.5)
      k.box('paving', grey, 0, h - 0.02, 0, w, 0.05, thick)
      lining(thick / 2 - 0.2)
      lining(0.2 - thick / 2)
      if (i % every) return
      // One square pier on each side of every bay.
      for (const s of both) {
        k.box('ashlar', wall, w / 2, -sink, s * (thick / 2 + 0.5), pier, h * high + sink, 1.7)
        k.box('ashlar', trim, w / 2, h * high, s * (thick / 2 + 0.5), pier + 0.4, 0.4, 2.1)
        if (roof)
          k.hip('slate', roof, w / 2, h * high + 0.4, s * (thick / 2 + 0.5), pier + 0.2, 1.9, 2.4, {
            eave: 0.25,
            ridge: 0,
          })
        else
          k.box('ashlar', wall, w / 2, h * high + 0.4, s * (thick / 2 + 0.5), pier * 0.6, 0.6, 1.1)
      }
    })
}

export function castle(k) {
  const y = 88
  rampart(k, plan.walls.castle, plan.castleWall, y, 11, 2.8, {
    wall: 0xdcd6c8,
    trim: 0xc9c0ae,
    sink: 16,
    pier: 1.7,
    high: 1.26,
    roof: salmon,
    flag: 0xf0e9da,
  })
  const [kira, silva, vermillion] = plan.estates
  const throne = roomOf('kira')
  k.at(kira.x, y, kira.z, kira.yaw, () => {
    const { w, d } = kira
    hall(k, w, d, 23, {
      roof: salmon,
      wall: marble,
      rise: 14,
      floors: 2,
      long: 1,
      door: doorOf(throne, 16.7),
    })
    // The gatehouse: a tall front with the arched door and the clover window.
    shell(k, 'ashlar', marble, 11.5, 1.5, -4, 31, doorOf(throne, 18), {
      porch: true,
      z: 18.7,
      trim: pale,
    })
    portal(k, 19.45, doorOf(throne)[0], doorOf(throne)[1])
    rose(k, 0, 13.4, 19.45, 3.6)
    for (const x of [-3.4, 0, 3.4]) lancet(k, x, 20.4, 19.45, 1.6, 6)
    for (const s of both) {
      lancet(k, s * 4.4, 3, 19.45, 1.1, 5.4)
      buttress(k, s * 5.6, 19.4, 28)
      banner(k, s * 3.35, 7, 19.7, 1.4, 3.6, 0xf0e9da)
    }
    for (const h of [8.6, 18.8, 27.6]) k.box('ashlar', pale, 0, h, 18.75, 12.1, 0.42, 1.8)
    k.box('ashlar', marble, 0, 24, 14, 11.5, 14, 10)
    for (const a of [0, 1, 2, 3])
      k.at(0, 0, 14, (a * PI) / 2, () => {
        for (const x of [-3.2, 0, 3.2]) lancet(k, x, 31.6, a % 2 ? 5.75 : 5, 1.5, 5)
        k.box('ashlar', pale, 0, 37.4, 0, a % 2 ? 10.6 : 12.1, 0.7, a % 2 ? 12.1 : 10.6)
      })
    k.crenels('ashlar', marble, 0, 38.1, 18.7, 11.4, 0.5)
    k.hip('slate', salmon, 0, 38, 14, 11, 9.6, 13, { ridge: 0, eave: 0.3 })
    for (const s of both)
      for (const z of [9.4, 18.6])
        turret(k, s * 5.7, 26, z, 1.25, 14, 8, {
          wall: marble,
          roof: salmon,
          sink: 3,
          lights: false,
          n: 14,
        })
    for (const [x, z, r, h, c] of plan.towers.kira)
      turret(k, x, 0, z, r, h, c, { wall: marble, roof: salmon, n: 22 })
    // The royal towers climb from the back of the hall.
    turret(k, 0, 24, -9, 5, 32, 24, { wall: marble, roof: salmon, n: 30, sink: 4, flag: gold })
    for (const [x, z, r, h, c] of [
      [-7.4, -13, 2.6, 24, 15],
      [7.4, -13, 2.6, 21, 14],
      [-6.6, -2.4, 1.9, 18, 12],
      [6.6, -2.4, 1.9, 20, 12],
      [0, -17, 1.8, 30, 13],
    ])
      turret(k, x, 24, z, r, h, c, { wall: marble, roof: salmon, sink: 5, n: 18 })
    // Bridges tie the outer towers to the royal one.
    for (const s of both) {
      k.box('ashlar', marble, s * 8.6, 33, -13, 9, 3, 2, { base: true })
      k.gable('slate', salmon, s * 8.6, 36, -13, 9, 2, 1.7, { eave: 0.3 })
    }
  })
  for (const [e, id, roof, tone, wall] of [
    [silva, 'silva', 0x8fa3bd, 0x7f92b0, 0xe9edf2],
    [vermillion, 'vermillion', 0xb0574f, 0xa3302c, 0xf1e6da],
  ])
    k.at(e.x, y, e.z, e.yaw, () => {
      const r = roomOf(id),
        door = doorOf(r, 6)
      hall(k, 24, 14, 13, { roof, wall, rise: 9, door })
      portal(k, 7.05, door[0], door[1])
      rose(k, 0, 9.6, 7.02, 1.7)
      for (const [x, z, q, h, c] of plan.towers.salon)
        turret(k, x, 0, z, q, h, c, { roof, wall, n: 18 })
      for (const x of [-4.2, 4.2]) banner(k, x, 5.6, 7.5, 1.5, 5.2, tone)
      turret(k, 0, 18, -2, 1.9, 9, 9, { roof, wall, sink: 4, n: 16 })
    })
  // Open pavilions under inlaid blue domes.
  for (const [x, z] of plan.pavilions)
    k.at(x, y, z, 0, () => {
      k.lathe(
        'ashlar',
        marble,
        0,
        -2,
        0,
        [
          [4.6, 0],
          [4.4, 2.02],
          [0, 2.02],
        ],
        32,
      )
      for (let i = 0; i < 8; i++) {
        const a = (i / 4) * PI + 0.39
        k.lathe(
          'ashlar',
          marble,
          3.4 * sin(a),
          0,
          3.4 * cos(a),
          [
            [0.42, 0],
            [0.3, 0.4],
            [0.27, 4.2],
            [0.46, 4.7],
          ],
          12,
        )
        k.box('metal', gold, 3.4 * sin(a), 4.7, 3.4 * cos(a), 0.8, 0.1, 0.8, { yaw: a })
      }
      k.lathe(
        'ashlar',
        marble,
        0,
        4.8,
        0,
        [
          [3, 0],
          [4, 0],
          [4, 0.9],
          [4.3, 1.1],
          [4.3, 1.4],
          [3.7, 1.4],
        ],
        32,
      )
      k.lathe(
        'plaster',
        0xdfe9f4,
        0,
        4.8,
        0,
        [
          [3, 0],
          [2, 1.8],
          [0, 2.6],
        ],
        24,
        { inside: true },
      )
      dome(k, 0, 6.1, 0, 3.8, { rise: 0.95 })
    })
  // The clover plaza around the fountain.
  k.at(0, y, 6, 0, () => {
    fountain(k, 3.1)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI / 4
      k.at(sin(a) * 9.4, 0, cos(a) * 9.4, a, () => {
        for (const e of both) {
          k.lathe(
            'ashlar',
            pale,
            e * 1.6,
            0,
            0.8,
            [
              [2.5, 0],
              [2.5, 0.34],
              [2.2, 0.34],
              [2.2, 0.2],
            ],
            26,
          )
          k.lathe(
            'cloth',
            0x4f7f35,
            e * 1.6,
            0.22,
            0.8,
            [
              [2.22, 0],
              [0, 0.05],
            ],
            26,
          )
          for (let j = 0; j < 16; j++)
            k.shape(
              'cloth',
              [0xf0ece4, 0xe59ab0, 0xd9524a][j % 3],
              new T.IcosahedronGeometry(0.13, 1),
              e * 1.6 + 1.9 * sin(j * 0.39),
              0.38,
              0.8 + 1.9 * cos(j * 0.39),
            )
        }
        k.shape('cloth', 0x3c6a2c, new T.IcosahedronGeometry(0.85, 2), 0, 0.95, -0.4, [1, 1.25, 1])
      })
    }
  })
}

export function capital(k) {
  rampart(k, plan.walls.capital, plan.wallRadius, 64, 13, 4.2, { sink: 26, pier: 3, every: 1 })
}

export function halls(k) {
  const { knights, parliament } = plan.halls
  const award = roomOf('knights'),
    law = roomOf('parliament')
  k.at(knights.x, 64, knights.z, knights.yaw, () => {
    const door = doorOf(award, 10.5)
    hall(k, 40, 26, 17, { roof: 0x4a5f96, wall: 0xe4dccb, rise: 13, floors: 2, door })
    shell(k, 'ashlar', 0xe4dccb, 10, 0.9, -4, 24, doorOf(award, 13), {
      porch: true,
      z: 13.4,
      trim: pale,
    })
    portal(k, 13.85, door[0], door[1])
    rose(k, 0, 12.2, 13.86, 2.8)
    k.gable('slate', 0x4a5f96, 0, 24, 12.4, 3.4, 10, 6.4, {
      yaw: PI / 2,
      wall: 0xe4dccb,
      wallSkin: 'ashlar',
      trim: 0x8b8374,
    })
    clover(k, 'metal', gold, 0, 20.6, 13.98, 1.6)
    for (const [x, z, r, h, c] of plan.towers.knights)
      turret(k, x, 0, z, r, h, c, { roof: 0x4a5f96, wall: 0xe4dccb })
    turret(k, 0, 28, -2, 3, 12, 13, { roof: 0x4a5f96, wall: 0xe4dccb, sink: 5, flag: gold })
    // One banner for each of the nine squads.
    for (const [i, c] of squadTones.entries()) {
      const x = (i - 4) * 4
      banner(
        k,
        x + (i === 4 ? 0 : 0),
        i === 4 ? 7.6 : 7.6,
        i === 4 ? 14.2 : 14.6,
        1.5,
        i === 4 ? 1.9 : 5.6,
        c,
      )
    }
  })
  // The parliament is a round tower of grey stone under golden scales.
  k.at(parliament.x, 64, parliament.z, parliament.yaw, () => {
    const stone = 0x9a958c,
      R = plan.court + 1.75
    const door = doorOf(law, 0)
    const cut = (door[0] / 2 + 0.02) / R
    k.lathe(
      'ashlar',
      stone,
      0,
      0,
      0,
      [
        [R + 1.2, -5],
        [R + 0.7, 0.9],
        [R, 1.5],
        [R, 23],
      ],
      64,
      { from: cut + 0.16, to: 2 * PI - cut - 0.16 },
    )
    k.lathe(
      'ashlar',
      stone,
      0,
      0,
      0,
      [
        [R, door[1] + 1.6],
        [R, 23],
      ],
      8,
      { from: -cut - 0.16, to: cut + 0.16 },
    )
    for (const s of both)
      k.lathe(
        'ashlar',
        stone,
        0,
        0,
        0,
        [
          [R, -5],
          [R, door[1] + 1.7],
        ],
        3,
        s < 0 ? { from: -cut - 0.17, to: -cut } : { from: cut, to: cut + 0.17 },
      )
    k.lathe(
      'ashlar',
      stone,
      0,
      0,
      0,
      [
        [R, -5],
        [R, 0.1],
      ],
      3,
      { from: -cut, to: cut },
    )
    k.lathe(
      'metal',
      violet,
      0,
      23,
      0,
      [
        [R, 0],
        [R + 1.4, 0.7],
        [R + 1.4, 2.2],
        [R + 0.8, 2.5],
        [R - 0.2, 2.5],
      ],
      64,
    )
    k.lathe(
      'metal',
      gold,
      0,
      22.4,
      0,
      [
        [R + 0.1, 0],
        [R + 0.35, 0.1],
        [R + 0.35, 0.5],
        [R + 0.1, 0.6],
      ],
      64,
    )
    k.lathe(
      'ashlar',
      stone,
      0,
      25.4,
      0,
      [
        [R - 1, 0],
        [R - 1, 3],
        [R - 0.4, 3.3],
        [R - 0.4, 4.2],
        [R - 2, 4.2],
      ],
      56,
    )
    k.lathe(
      'slate',
      0x5d5a78,
      0,
      29.4,
      0,
      [
        [R - 1.4, 0],
        [R * 0.6, 3.2],
        [R * 0.24, 5],
      ],
      56,
    )
    k.lathe(
      'ashlar',
      stone,
      0,
      34,
      0,
      [
        [3.4, 0],
        [3.4, 3],
        [3.8, 3.3],
        [3.8, 3.8],
      ],
      24,
    )
    dome(k, 0, 37.8, 0, 3.6, { tone: violet, line: gold })
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * PI * 2
      if (Math.abs(Math.atan2(sin(a), cos(a))) < 0.3) continue
      k.at(sin(a) * R, 0, cos(a) * R, a, () => {
        k.box('ashlar', 0xb0aa9e, 0, -5, 0.5, 1.5, 24, 1.5)
        k.box('ashlar', 0x8b867c, 0, 19, 0.7, 1.9, 0.6, 2)
        k.hip('slate', 0x5d5a78, 0, 19.6, 0.6, 1.5, 1.5, 1.6, { eave: 0.12, ridge: 0 })
      })
      k.at(sin(a + 0.196) * R, 0, cos(a + 0.196) * R, a + 0.196, () => {
        if (Math.abs(Math.atan2(sin(a + 0.196), cos(a + 0.196))) < 0.3) return
        lancet(k, 0, 3.6, 0, 1.5, 5.4)
        lancet(k, 0, 13, 0, 1.5, 6)
      })
      k.box('ashlar', 0x8b867c, sin(a) * (R - 0.7), 29.6, cos(a) * (R - 0.7), 1.3, 1, 0.5, {
        yaw: a,
      })
    }
    // The porch reaches out from the drum.
    shell(k, 'ashlar', 0xaaa498, 7.6, 4.2, -4, 8.4, doorOf(law, 13.4), {
      porch: true,
      z: 15.2,
      trim: pale,
    })
    portal(k, 17.3, door[0], door[1])
    k.gable('slate', violet, 0, 8.4, 15.2, 4.2, 7.6, 3.4, {
      yaw: PI / 2,
      wall: 0xaaa498,
      wallSkin: 'ashlar',
      trim: 0x8b8374,
      eave: 0.4,
    })
    // The golden scales stand over the door.
    k.at(0, 15.4, R + 0.5, 0, () => {
      k.shape('metal', gold, new T.TorusGeometry(3.1, 0.2, 9, 44), 0, 0, 0)
      k.box('metal', gold, 0, -2.6, 0.1, 0.3, 5, 0.24)
      k.box('metal', gold, 0, 1.6, 0.1, 4.4, 0.22, 0.22)
      k.shape('metal', gold, new T.SphereGeometry(0.42, 14, 10), 0, 2.4, 0.1)
      for (const s of both) {
        for (const e of both)
          k.box('metal', gold, s * 2 + e * 0.34, -0.55, 0.1, 0.05, 2.2, 0.05, { rz: e * 0.31 })
        k.shape(
          'metal',
          gold,
          new T.SphereGeometry(0.85, 18, 8, 0, PI * 2, PI / 2, PI / 2),
          s * 2,
          -0.5,
          0.2,
          [1, 0.6, 0.6],
        )
      }
      k.box('metal', gold, 0, -2.8, 0.1, 1.9, 0.26, 0.4)
    })
  })
}

export function church(k) {
  const { x, z, yaw } = plan.landmarks.church
  const r = roomOf('church')
  k.at(x, 5, z, yaw, () => {
    const brick = 0xa5583f,
      stone = 0xe9e4d6
    shell(k, 'brick', brick, 8.4, 14, -1, 5.4, doorOf(r, 5.5), { z: -1, trim: stone })
    for (const s of both) k.box('ashlar', 0xe3ddcf, s * 4.25, -1, -1, 0.3, 1.7, 14.4)
    k.box('ashlar', 0xe3ddcf, 0, -1, -8.05, 8.7, 1.7, 0.3)
    k.gable('tile', 0x5a4a46, 0, 5.4, -1, 14, 8.4, 5, {
      yaw: PI / 2,
      wall: brick,
      wallSkin: 'brick',
      eave: 0.5,
      end: 0.3,
    })
    for (const a of both)
      for (const b of [-8, 6])
        for (let i = 0; i < 12; i++)
          k.box(
            'ashlar',
            stone,
            a * (4.2 - (i % 2 ? 0.34 : 0.22)),
            i * 0.45,
            b - Math.sign(b) * 0.24,
            i % 2 ? 0.76 : 0.52,
            0.42,
            i % 2 ? 0.56 : 0.78,
          )
    for (const s of both)
      for (let i = 0; i < 4; i++)
        k.at(s * 4.2, 0, -6 + i * 3.2, (s * PI) / 2, () => lancet(k, 0, 1.6, 0, 1.05, 2.9, stone))
    // The porch tower with its thin white spire.
    shell(k, 'brick', brick, 3.8, 2.9, -1, 9, doorOf(r, 5.9), { porch: true, z: 7.35, trim: stone })
    for (const a of both)
      for (let i = 0; i < 20; i++)
        k.box(
          'ashlar',
          stone,
          a * (1.9 - (i % 2 ? 0.2 : 0.12)),
          i * 0.45,
          8.64,
          i % 2 ? 0.56 : 0.36,
          0.42,
          0.34,
        )
    k.box('ashlar', stone, 0, 8.7, 7.2, 4.3, 0.42, 3.8)
    for (const a of [0, 1, 2, 3])
      k.at(0, 0, 7.2, (a * PI) / 2, () => {
        const out = a % 2 ? 1.9 : 1.6
        k.box('plain', 0x2c2628, 0, 6, out, 0.9, 1.8, 0.06)
        lancet(k, 0, 5.9, out + 0.02, 1, 2, stone)
      })
    k.lathe(
      'plaster',
      0xf1ede3,
      0,
      9.1,
      7.2,
      [
        [2.5, 0],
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
      7.2,
      [
        [0.05, 0],
        [0.05, 1.2],
      ],
      6,
    )
    k.box('metal', gold, 0, 18.9, 7.2, 0.7, 0.09, 0.09)
    k.shape('metal', 0x9a7437, new T.SphereGeometry(0.42, 16, 10), 0, 6.8, 7.2, [1, 1.1, 1])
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
export function school(k) {
  const { x, z, yaw } = plan.landmarks.school
  const r = roomOf('school')
  k.at(x, 5, z, yaw, () => {
    const wall = 0xc3d0b9,
      stone = 0xe9e4d6
    // Two storeys of pale green stone with a red double door.
    shell(k, 'ashlar', wall, 11, 7, -1.4, 6.4, doorOf(r, 3.2), { trim: stone })
    k.box('ashlar', stone, 0, 3.1, 0, 11.3, 0.3, 7.3)
    k.box('ashlar', stone, 0, 6.2, 0, 11.4, 0.3, 7.4)
    k.gable('tile', 0x7a5136, 0, 6.4, 0, 11, 7, 3.4, { wall, wallSkin: 'ashlar', trim: 0x553a27 })
    for (const a of both)
      for (const b of both)
        for (let i = 0; i < 14; i++)
          k.box(
            'ashlar',
            stone,
            a * (5.5 - (i % 2 ? 0.34 : 0.2)),
            i * 0.45,
            b * 3.3,
            i % 2 ? 0.76 : 0.5,
            0.42,
            0.5,
          )
    const look = { ...frame, trim: 0x8f3b30, shut: 0x9c3b2c }
    for (const f of [0, 1])
      for (const u of [-3.7, 0, 3.7]) {
        if (f || u) window(k, look, u, 0.9 + f * 3.2, 3.5, 1.3, 1.4)
        k.at(0, 0, 0, PI, () => window(k, look, u, 0.9 + f * 3.2, 3.5, 1.1, 1.4))
      }
    for (const s of both) k.at(0, 0, 0, (s * PI) / 2, () => window(k, look, 0, 4.1, 5.5, 1.2, 1.4))
    k.box('ashlar', 0xa79a86, 0, -0.6, 3.95, 2.6, 0.735, 0.9)
    k.box('tile', 0x7a5136, 0, 2.75, 3.95, 2.8, 0.14, 1.3, { rx: 0.24 })
    k.box('timber', 0x553a27, 0, 9.6, 0, 1.3, 1.3, 1.3)
    k.hip('tile', 0x7a5136, 0, 10.9, 0, 1.4, 1.4, 1.2)
    k.shape('metal', 0x9a7437, new T.SphereGeometry(0.32, 14, 8), 0, 10.2, 0.72)
  })
}
export { doorOf }
