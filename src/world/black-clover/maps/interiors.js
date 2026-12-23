import * as T from 'three/webgpu'
import { draw, flame } from './furniture.js'
import { Kit } from './kit.js'
import { rooms } from './plan.js'

// The inside of every building: floors, panelled walls, windows, ceilings and
// the furniture of rooms.js. Homes of one plan share a model, and only those
// around the traveler are drawn. The great rooms have a model each.
const { PI, sin, cos, abs, max, min, round, hypot } = Math
const both = [-1, 1]
const gold = 0xd6a943

/** A wall facing +z, from u0 to u1, with holes [middle, width, foot, head]. */
export function pierce(k, skin, color, u0, u1, y0, y1, holes = [], z = 0) {
  const piece = (a, b, c, d) => {
    if (b - a < 0.01 || d - c < 0.01) return
    k.face(
      skin,
      color,
      [
        [a, c, z],
        [b, c, z],
        [b, d, z],
        [a, d, z],
      ],
      a,
    )
  }
  let from = u0
  for (const [m, w, foot, head] of [...holes].sort((a, b) => a[0] - b[0])) {
    piece(from, m - w / 2, y0, y1)
    piece(m - w / 2, m + w / 2, y0, foot)
    piece(m - w / 2, m + w / 2, head, y1)
    from = m + w / 2
  }
  piece(from, u1, y0, y1)
}
/** Fills the corners over a round-headed opening and lines the wall's depth. */
export function reveal(k, skin, color, u, w, foot, head, z0, z1, round = false) {
  const a = w / 2,
    spring = round ? head - a : head
  for (const s of both) {
    const q = [
      [u + s * a, foot, z1],
      [u + s * a, foot, z0],
      [u + s * a, spring, z0],
      [u + s * a, spring, z1],
    ]
    k.face(skin, color, s > 0 ? q.reverse() : q)
  }
  const n = round ? 12 : 1
  for (let i = 0; i < n; i++) {
    const at = (j) =>
      round
        ? [u - a * cos((j / n) * PI), spring + a * sin((j / n) * PI)]
        : [u - a + (2 * a * j) / n, head]
    const [ax, ay] = at(i),
      [bx, by] = at(i + 1)
    k.face(skin, color, [
      [ax, ay, z0],
      [bx, by, z0],
      [bx, by, z1],
      [ax, ay, z1],
    ])
    if (round)
      for (const [z, q] of [
        [
          z1,
          [
            [ax, ay],
            [bx, by],
            [bx, head],
            [ax, head],
          ],
        ],
        [
          z0,
          [
            [bx, by],
            [ax, ay],
            [ax, head],
            [bx, head],
          ],
        ],
      ])
        k.face(
          skin,
          color,
          q.map(([x, y]) => [x, y, z]),
        )
  }
}
const planks = (k, w, d, y, tones, wide = 0.3) => {
  const n = round(w / wide)
  for (let i = 0; i < n; i++) {
    const a = (i / n - 0.5) * w,
      b = ((i + 1) / n - 0.5) * w
    // Boards end at different places along the room.
    const cut = ((i * 0.37) % 1) * d - d / 2
    for (const [from, to, c] of [
      [-d / 2, cut, 0],
      [cut, d / 2, 1],
    ])
      if (to - from > 0.05)
        k.face(
          'timber',
          tones[(i * 2 + c) % tones.length],
          [
            [b - 0.008, y, to],
            [b - 0.008, y, from + 0.008],
            [a, y, from + 0.008],
            [a, y, to],
          ],
          i * 1.7,
        )
  }
  k.box('plain', 0x1c1410, 0, y - 0.05, 0, w, 0.04, d)
}
const tiles = (k, w, d, y, tones, size, round) => {
  const m = Math.round(w / size),
    n = Math.round(d / size)
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const a = (i / m - 0.5) * w,
        b = (j / n - 0.5) * d,
        s = w / m,
        t = d / n
      if (round && hypot(a + s / 2, b + t / 2) > round + 0.7) continue
      k.face('metal', tones[(i + j) % 2], [
        [a, y, b + t],
        [a + s, y, b + t],
        [a + s, y, b],
        [a, y, b],
      ])
    }
}

// How the inside of each kind of house is finished.
const finish = {
  city: {
    wall: 0xe9e1cf,
    skin: 'plaster',
    dado: 0x6b4c38,
    boards: [0x7d5738, 0x714d31, 0x86603f],
    beam: 0x5b3b28,
    curtain: 0x7c2f3c,
  },
  stone: {
    wall: 0xe0d3b8,
    skin: 'plaster',
    dado: 0x7a5a40,
    boards: [0x7a5233, 0x6d482c, 0x845c3a],
    beam: 0x4d3424,
    curtain: 0x3f5a7a,
  },
  timber: {
    wall: 0xe6d9ba,
    skin: 'plaster',
    posts: 1,
    boards: [0x8a6340, 0x7c5636, 0x946c47],
    beam: 0x4a3122,
    curtain: 0x4f7048,
  },
  cottage: {
    wall: 0xb5a78e,
    skin: 'rubble',
    boards: [0x8f6a47, 0x805c3b, 0x99744f],
    beam: 0x553a27,
    curtain: 0xb5553f,
  },
  coast: {
    wall: 0xf3ecde,
    skin: 'plaster',
    dado: 0x4f93a8,
    boards: [0xc9a778, 0xbd9a6b, 0xd2b286],
    beam: 0x9a7650,
    curtain: 0x2f7d93,
  },
}
const pane = (k, u, y, w, h, z, look, arch) => {
  const lead = look.lead ?? 0xd8cfbd
  const skin = look.lead ? 'metal' : 'timber'
  k.face('daylight', look.glass ?? 0xffffff, [
    [u - w / 2, y, z],
    [u + w / 2, y, z],
    [u + w / 2, y + h, z],
    [u - w / 2, y + h, z],
  ])
  if (arch) {
    const n = 10
    for (let i = 0; i < n; i++)
      k.face('daylight', look.glass ?? 0xffffff, [
        [u, y + h, z],
        [u + (w / 2) * cos((i / n) * PI), y + h + (w / 2) * sin((i / n) * PI), z],
        [u + (w / 2) * cos(((i + 1) / n) * PI), y + h + (w / 2) * sin(((i + 1) / n) * PI), z],
      ])
    for (let i = 0; i < 11; i++) {
      const a = ((i + 0.5) / 11 - 0.5) * PI
      k.box(
        look.stone ?? 'ashlar',
        look.frame,
        u + sin(a) * (w / 2 + 0.1),
        y + h + cos(a) * (w / 2 + 0.1) - 0.12,
        z + 0.06,
        (PI * w) / 22 + 0.1,
        0.24,
        0.3,
        { rz: -a },
      )
    }
    // Three-leaved tracery, the kingdom's own mark.
    for (let i = 0; i < 3; i++)
      k.shape(
        skin,
        lead,
        new T.TorusGeometry(w * 0.13, 0.03, 5, 14),
        u + sin((i * PI * 2) / 3) * w * 0.15,
        y + h + w * 0.14 + cos((i * PI * 2) / 3) * w * 0.15,
        z + 0.04,
      )
  }
  const cols = max(1, round(w / 0.55)),
    rows = max(2, round(h / 0.55))
  for (let i = 1; i <= cols - (cols > 1 ? 1 : 0); i++)
    k.box(skin, lead, u + (cols > 1 ? (i / cols - 0.5) * w : 0), y, z + 0.02, 0.04, h, 0.04)
  for (let i = 1; i < rows; i++) k.box(skin, lead, u, y + (i / rows) * h, z + 0.02, w, 0.035, 0.035)
  for (const s of both)
    k.box(
      look.stone ?? 'timber',
      look.frame,
      u + s * (w / 2 + 0.05),
      y - 0.05,
      z + 0.05,
      0.14,
      h + 0.06,
      0.2,
    )
  k.box(look.stone ?? 'timber', look.frame, u, y - 0.12, z + 0.1, w + 0.34, 0.1, 0.3)
  if (!arch) k.box(look.stone ?? 'timber', look.frame, u, y + h, z + 0.05, w + 0.24, 0.12, 0.2)
}
/** Where a wall stays clear of tall furniture, so windows show. */
const free = (plan, side, u, w, d, half = 0.75) =>
  !plan.things.some((t) => {
    if (t.h < 1 || t.flat) return false
    const across = side % 2 ? t.z : t.x,
      away = [d / 2 - t.z, w / 2 - t.x, d / 2 + t.z, w / 2 + t.x][side]
    const turned = abs(sin(t.yaw)) > 0.7 !== side % 2 > 0
    return away < 0.9 && abs(across - u) < (turned ? t.d : t.w) / 2 + half
  })
/** Work on one wall from the inside. `u` grows to the reader's right. */
const facing = (k, { w, d }, side, make) => {
  const long = side % 2 ? d : w,
    away = (side % 2 ? w : d) / 2
  // Looking at side 0 (+z) from inside means facing -z after a half turn.
  const yaw = [PI, -PI / 2, 0, PI / 2][side]
  const [x, z] = [
    [0, away],
    [away, 0],
    [0, -away],
    [-away, 0],
  ][side]
  // Room coordinates run against the reader on the front and right walls.
  const flip = side === 0 || side === 3 ? -1 : 1
  k.at(x, 0, z, yaw, () => make(long, flip))
}
const things = (k, f, r) => {
  const base = r.floor
  const rise = (x, z) => {
    let up = 0
    for (const p of r.plan.rise ?? [])
      if (!p.ramp && abs(x - p.x) <= p.w / 2 && abs(z - p.z) <= p.d / 2) up = max(up, p.h)
    return up
  }
  for (const t of r.plan.things) {
    const y = base + (t.y ?? (t.flat ? 0 : rise(t.x, t.z)))
    const paint = draw[t.k]
    if (!paint) throw new Error(`No drawing for ${t.k}`)
    f.at(t.x, y, t.z, t.yaw, () => k.at(t.x, y, t.z, t.yaw, () => paint(k, t, f)))
  }
}

function home(r) {
  const k = new Kit(),
    f = new Kit()
  const { w, d, h, floor: y, plan } = r
  const look = finish[r.home.style]
  planks(k, w, d, y, look.boards)
  // The doorway reaches through the wall to the step.
  k.box('timber', look.beam, 0, y - 0.06, d / 2 + r.thick / 2, 1.3, 0.065, r.thick + 0.04)
  reveal(k, 'timber', look.beam, 0, 1.3, y, 2.42, d / 2 - 0.02, d / 2 + r.thick + 0.02)
  for (let side = 0; side < 4; side++)
    facing(k, r, side, (long, flip) => {
      const holes = side ? [] : [[0, 1.3, y, 2.42]]
      pierce(k, look.skin, look.wall, -long / 2, long / 2, y, h, holes)
      const n = side % 2 ? 2 : 3
      const reach = (side % 2 ? r.home.d : r.home.w) * 0.94
      const open = []
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * reach
        if (side === 0 && i === 1) continue
        if (!free(plan, side, u * flip, w, d)) continue
        open.push(u)
        pane(k, u, 0.98, 0.86, 1.22, 0.012, { frame: look.beam })
        k.box('metal', 0x8a6a38, u, 2.36, 0.12, 1.5, 0.03, 0.03)
        for (const s of both)
          for (let j = 0; j < 4; j++)
            k.box(
              'cloth',
              look.curtain,
              u + s * (0.5 + j * 0.075),
              0.72,
              0.1 + 0.025 * (j % 2),
              0.08,
              1.64,
              0.05,
            )
      }
      if (look.dado) {
        for (const [a, b] of side
          ? [[-long / 2, long / 2]]
          : [
              [-long / 2, -0.75],
              [0.75, long / 2],
            ]) {
          const mid = (a + b) / 2,
            size = b - a
          k.box('timber', look.dado, mid, y, 0.012, size, 0.74, 0.024)
          k.box('timber', look.dado, mid, y + 0.74, 0.03, size, 0.06, 0.06)
          k.box('timber', look.dado, mid, y, 0.03, size, 0.14, 0.05)
          const m = max(1, round(size / 0.62))
          for (let i = 0; i < m; i++)
            k.box(
              'timber',
              new T.Color(look.dado).multiplyScalar(1.22).getHex(),
              a + ((i + 0.5) / m) * size,
              y + 0.21,
              0.03,
              size / m - 0.16,
              0.44,
              0.02,
            )
        }
        k.box('timber', look.dado, 0, h - 0.16, 0.04, long, 0.16, 0.08)
      } else {
        k.box('timber', look.beam, 0, h - 0.2, 0.05, long, 0.2, 0.1)
        if (look.posts || r.home.style === 'cottage')
          for (const s of both)
            k.box('timber', look.beam, s * (long / 2 - 0.09), y, 0.08, 0.18, h - y, 0.16)
      }
      if (side === 0) {
        for (const s of both) k.box('timber', look.beam, s * 0.73, y, 0.03, 0.16, 2.3, 0.08)
        k.box('timber', look.beam, 0, 2.42, 0.03, 1.7, 0.18, 0.1)
      }
      // A picture or a lamp bracket fills a bare stretch of wall.
      const bare = [0, -long * 0.32, long * 0.32].find(
        (u) =>
          (side || abs(u) > 1.2) &&
          free(plan, side, u * flip, w, d, 0.4) &&
          open.every((o) => abs(o - u) > 1.25),
      )
      if (bare !== undefined) {
        const tone = [0x54708a, 0x8a5a3a, 0x3f5a45, 0xb99a5a][(side + r.id) % 4]
        k.box('metal', gold, bare, 1.38, 0.02, 0.72, 0.56, 0.04)
        k.box('cloth', tone, bare, 1.44, 0.045, 0.6, 0.44, 0.01)
        k.shape(
          'cloth',
          new T.Color(tone).multiplyScalar(0.55).getHex(),
          new T.IcosahedronGeometry(0.13, 1),
          bare - 0.08,
          1.56,
          0.05,
          [1.7, 0.8, 0.1],
        )
        k.shape(
          'cloth',
          0xe9dcb8,
          new T.IcosahedronGeometry(0.05, 1),
          bare + 0.16,
          1.76,
          0.05,
          [1, 1, 0.1],
        )
      }
    })
  // Ceiling, joists and a lamp on a chain.
  k.face('plaster', 0xddd2bb, [
    [-w / 2, h, -d / 2],
    [w / 2, h, -d / 2],
    [w / 2, h, d / 2],
    [-w / 2, h, d / 2],
  ])
  const n = round(w / 1.5)
  for (let i = 0; i <= n; i++)
    k.box('timber', look.beam, (i / n - 0.5) * (w - 0.2), h - 0.16, 0, 0.16, 0.16, d, {
      base: true,
    })
  k.box('timber', look.beam, 0, h - 0.24, 0, w, 0.2, 0.2, { base: true })
  const [lx, lz] = plan.lamp ?? [0, 0]
  k.box('metal', 0x35343a, lx, h - 0.56, lz, 0.02, 0.5, 0.02)
  k.shape(
    'metal',
    0x35343a,
    new T.TorusGeometry(0.2, 0.018, 5, 18).rotateX(PI / 2),
    lx,
    h - 0.56,
    lz,
  )
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      u = lx + 0.2 * sin(a),
      v = lz + 0.2 * cos(a)
    k.box('metal', 0x35343a, lx + 0.1 * sin(a), h - 0.55, lz + 0.1 * cos(a), 0.012, 0.012, 0.2, {
      yaw: a,
    })
    k.box('plaster', 0xf4ecd6, u, h - 0.55, v, 0.035, 0.11, 0.035)
    flame(f, u, h - 0.44, v, 0.5)
  }
  things(k, f, r)
  return [k.build(), f.build()]
}

// The great rooms. `glass` is every how many metres a tall window stands.
const halls = {
  throne: {
    wall: 0xe6dcc6,
    skin: 'ashlar',
    floor: [0xd9cdb4, 0x8f3b36],
    vault: 5,
    glass: 5.2,
    trim: 0xf1ead9,
    tint: 0xffe9b8,
  },
  salon: {
    wall: 0xdfe3ea,
    skin: 'plaster',
    floor: [0xdcd3c2, 0x9aa7ba],
    glass: 3.7,
    trim: 0xf4efe4,
    dado: 0x7a5a40,
  },
  award: {
    wall: 0xb9b2a6,
    skin: 'ashlar',
    floor: [0x3d3c46, 0x4b4a55],
    vault: 3.4,
    glass: 4.9,
    trim: 0xd9d1c0,
    tint: 0xffe2a8,
  },
  court: { wall: 0xe9dfc6, skin: 'plaster', floor: [0xe0d6c2, 0x5e5a5c], trim: 0xb08a4a },
  dawn: {
    wall: 0xf3e8d6,
    skin: 'ashlar',
    floor: [0xf0e6d4, 0xcfa36a],
    glass: 4.6,
    trim: 0xf8f1e2,
    gild: 1,
    tint: 0xffefc4,
  },
  nave: {
    wall: 0xe8dfcc,
    skin: 'plaster',
    floor: [0xcfc3ab, 0xb09c80],
    vault: 2.6,
    glass: 3.4,
    trim: 0xc9bda5,
  },
  schoolroom: {
    wall: 0xcfdac6,
    skin: 'plaster',
    boards: [0x8a6340, 0x7c5636, 0x946c47],
    glass: 2.6,
    trim: 0x6b4c38,
    wood: 1,
    dado: 0x7a5a40,
  },
  common: {
    wall: 0x9b948a,
    skin: 'rubble',
    boards: [0x6f4a30, 0x62402a, 0x7a5337],
    glass: 3,
    trim: 0x4a3122,
    wood: 1,
    slit: 1,
    beams: 1,
    curtain: 0x9c2f33,
  },
  dining: {
    wall: 0x7a5236,
    skin: 'timber',
    boards: [0x6a452c, 0x5d3b26, 0x764e33],
    glass: 3.4,
    trim: 0x4a3122,
    wood: 1,
    beams: 1,
    dado: 0x5b3b28,
  },
  kitchen: {
    wall: 0xc9b795,
    skin: 'plaster',
    floor: [0xa89a86, 0x94866f],
    stone: 1,
    glass: 3,
    trim: 0x4a3122,
    wood: 1,
    beams: 1,
  },
  asta: {
    wall: 0x6d6862,
    skin: 'rubble',
    boards: [0x5a4232, 0x4d382a, 0x634a38],
    trim: 0x3f2a1e,
    wood: 1,
    beams: 1,
    lattice: 1,
  },
  beasts: {
    wall: 0x7d766c,
    skin: 'rubble',
    floor: [0x7a7266, 0x6c655a],
    stone: 1,
    trim: 0x3f2a1e,
    wood: 1,
    beams: 1,
  },
  bath: {
    wall: 0x9db8a4,
    skin: 'ashlar',
    floor: [0x8fae98, 0xa9c2ae],
    glass: 3,
    trim: 0x6f8f7a,
    slit: 1,
  },
}
export const headroom = (r) =>
  r.home ? 2.42 : r.gaps[0][2] > 2.2 ? min(r.h * 0.62, 5.4) : r.gaps[0][2] > 1.8 ? 3 : 2.5
function great(r) {
  const k = new Kit(),
    f = new Kit()
  const { w, d, h, floor: y, plan } = r
  const look = halls[r.kind]
  if (look.boards) planks(k, w, d, y, look.boards, 0.34)
  else
    tiles(
      k,
      r.round ? 2 * r.round : w,
      r.round ? 2 * r.round : d,
      y,
      look.floor,
      r.kind === 'award' ? 1.5 : w > 14 ? 1.1 : 0.62,
      r.round,
    )
  const wood = look.wood ? 'timber' : 'ashlar'
  if (r.round) {
    const R = r.round,
      cut = (r.gaps[0][2] / 2 + 0.05) / R
    k.lathe(
      look.skin,
      look.wall,
      0,
      0,
      0,
      [
        [R + 0.02, y],
        [R + 0.02, h],
      ],
      64,
      { from: cut, to: 2 * PI - cut, inside: true },
    )
    k.lathe(
      look.skin,
      look.wall,
      0,
      0,
      0,
      [
        [R + 0.02, headroom(r)],
        [R + 0.02, h],
      ],
      4,
      { from: -cut, to: cut, inside: true },
    )
    // The dome of the court, ribbed in gold.
    const dome = Array.from({ length: 13 }, (_, i) => [
      R * cos((i / 12) * PI * 0.5),
      h + 5 * sin((i / 12) * PI * 0.5),
    ])
    k.lathe('plaster', 0xf0e7d2, 0, 0, 0, dome, 48, { inside: true })
    for (let i = 0; i < 20; i++) {
      const a = ((i + 0.5) / 20) * PI * 2
      k.at(sin(a) * (R - 0.16), 0, cos(a) * (R - 0.16), a, () => {
        k.lathe(
          'timber',
          0x7a4f34,
          0,
          y,
          0,
          [
            [0.24, 0],
            [0.19, 0.4],
            [0.17, h - 1.2],
            [0.28, h - 0.6],
          ],
          9,
        )
        k.box('metal', gold, 0, h - 0.6, 0, 0.6, 0.14, 0.6)
        k.box('timber', 0x7a4f34, 0, h - 0.46, 0, 0.5, 0.5, 0.5)
      })
    }
    k.lathe(
      'timber',
      0x8a5a34,
      0,
      h - 0.1,
      0,
      [
        [R - 0.5, 0],
        [R - 0.5, 0.34],
        [R, 0.34],
      ],
      56,
      { inside: true },
    )
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.5) / 14) * PI * 2
      k.at(sin(a) * (R - 0.05), 0, cos(a) * (R - 0.05), a + PI, () =>
        pane(
          k,
          0,
          6.4,
          1.3,
          2.6,
          0,
          { frame: look.trim, stone: 'ashlar', lead: 0x8a6a38, glass: 0xffe8b8 },
          true,
        ),
      )
    }
    // The upper gallery and its rail.
    k.lathe(
      'timber',
      0x8a5a34,
      0,
      5.2,
      0,
      [
        [R, 0],
        [R - 1.5, 0],
        [R - 1.5, 0.24],
        [R, 0.24],
      ],
      56,
    )
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * PI * 2
      k.box('timber', 0x7a3f2c, sin(a) * (R - 1.42), 5.4, cos(a) * (R - 1.42), 0.08, 0.84, 0.08, {
        yaw: a,
      })
    }
    k.lathe(
      'timber',
      0x8a5a34,
      0,
      6.2,
      0,
      [
        [R - 1.32, 0],
        [R - 1.32, 0.1],
        [R - 1.52, 0.1],
        [R - 1.52, 0],
        [R - 1.32, 0],
      ],
      56,
    )
  } else {
    for (let side = 0; side < 4; side++)
      facing(k, r, side, (long, flip) => {
        const holes = r.gaps
          .filter((g) => g[0] === side)
          .map(([s, at, wide]) => [at * flip, wide - 0.1, y, s ? 2.6 : headroom(r)])
        pierce(k, look.skin, look.wall, -long / 2, long / 2, y, h, holes)
        const clear = (u, m = 0.9) => holes.every(([at, wide]) => abs(u - at) > wide / 2 + m)
        for (const [at, wide, foot, head] of holes) {
          for (const s of both)
            k.box(wood, look.trim, at + s * (wide / 2 + 0.12), foot, 0.06, 0.26, head - foot, 0.16)
          k.box(wood, look.trim, at, head, 0.06, wide + 0.6, 0.26, 0.2)
          if (side && r.thick < 0.6)
            reveal(k, wood, look.trim, at, wide, foot, head, -r.thick - 0.02, 0.01)
        }
        k.box(wood, look.trim, 0, h - 0.4, 0.12, long, 0.4, 0.24)
        // Skirting breaks at the doors.
        let from = -long / 2
        for (const [m, n] of [
          ...holes
            .map(([at, wide]) => [at - wide / 2 - 0.25, at + wide / 2 + 0.25])
            .sort((a, b) => a[0] - b[0]),
          [long / 2, long / 2],
        ]) {
          if (m > from) {
            k.box(wood, look.trim, (m + from) / 2, y, 0.05, m - from, 0.3, 0.1)
            if (look.dado) {
              k.box('timber', look.dado, (m + from) / 2, y, 0.03, m - from, 1.1, 0.05)
              k.box('timber', look.dado, (m + from) / 2, y + 1.1, 0.06, m - from, 0.08, 0.12)
            }
          }
          from = n
        }
        const step = look.glass
        if (step) {
          const tall = look.slit ? h * 0.34 : w > 14 ? h * 0.42 : h * 0.44,
            wide = look.slit ? 0.62 : w > 14 ? 1.7 : 1.2,
            foot = look.slit ? h * 0.36 : w > 14 ? h * 0.3 : 1.15
          const n = max(1, Math.floor((long - 1.6) / step))
          const outer =
            r.site && 'common dining kitchen asta beasts bath'.includes(r.kind)
              ? { common: [0], dining: [0, 3], kitchen: [2], bath: [0, 1] }[r.kind]
              : [0, 1, 2, 3]
          for (let i = 0; i < n; i++) {
            const u = (i - (n - 1) / 2) * step
            if (!outer?.includes(side)) continue
            if ((side === 2 && r.kind !== 'kitchen') || (!clear(u, wide / 2 + 0.3) && foot < 5.8))
              continue
            if (h < 8 && !free(plan, side, u * flip, w, d, wide / 2)) continue
            pane(
              k,
              u,
              foot,
              wide,
              tall,
              0.012,
              {
                frame: look.trim,
                stone: wood,
                lead: look.wood ? undefined : 0x6a5a48,
                glass: look.tint,
              },
              true,
            )
            if (look.curtain)
              for (const s of both)
                for (let j = 0; j < 4; j++)
                  k.box(
                    'cloth',
                    look.curtain,
                    u + s * (wide / 2 + 0.14 + j * 0.08),
                    foot - 0.5,
                    0.12 + 0.03 * (j % 2),
                    0.09,
                    tall + 1.1,
                    0.06,
                  )
          }
          // Flat piers carry the vault between the windows.
          if (w > 12 && !look.wood)
            for (let i = 0; i <= n; i++) {
              const u = (i - n / 2) * step
              if (!clear(u, 0.4)) continue
              k.box('ashlar', look.trim, u, y, 0.12, 0.7, h - y - 0.4, 0.24)
              k.box('ashlar', look.trim, u, h - 1, 0.2, 0.94, 0.6, 0.4)
              if (look.gild) k.box('metal', gold, u, h - 1.1, 0.2, 0.98, 0.1, 0.42)
            }
        }
        if (look.lattice && side === 1)
          pane(k, 0.6, 1.4, 0.9, 0.9, 0.012, { frame: 0x3f2a1e, glass: 0xb8c4d8 })
      })
    if (look.vault) {
      // A vault along the room, with a rib at every pier.
      const n = 14,
        at = (i) => [(-w / 2) * cos((i / n) * PI), h + look.vault * sin((i / n) * PI)]
      for (let i = 0; i < n; i++) {
        const [ax, ay] = at(i),
          [bx, by] = at(i + 1)
        k.face('plaster', 0xefe6d3, [
          [ax, ay, d / 2],
          [ax, ay, -d / 2],
          [bx, by, -d / 2],
          [bx, by, d / 2],
        ])
        for (const s of both) {
          const q = [
            [0, h, (s * d) / 2],
            [ax, ay, (s * d) / 2],
            [bx, by, (s * d) / 2],
          ]
          k.face(look.skin, look.wall, s < 0 ? q.reverse() : q)
        }
        const ribs = round(d / look.glass)
        for (let j = 0; j <= ribs; j++) {
          const a = atan(ax, ay, bx, by)
          k.box(
            'ashlar',
            look.trim,
            (ax + bx) / 2,
            (ay + by) / 2 - 0.2,
            (j / ribs - 0.5) * (d - 0.5),
            hypot(bx - ax, by - ay) + 0.12,
            0.3,
            0.42,
            { rz: a, base: true },
          )
        }
      }
    } else {
      k.face('plaster', look.wood ? 0x8a7a64 : 0xf0e8d8, [
        [-w / 2, h, -d / 2],
        [w / 2, h, -d / 2],
        [w / 2, h, d / 2],
        [-w / 2, h, d / 2],
      ])
      const n = max(2, round(d / (look.beams ? 1.7 : 3)))
      for (let i = 0; i <= n; i++)
        k.box(wood, look.trim, 0, h - 0.3, (i / n - 0.5) * (d - 0.4), w, 0.3, 0.28, { base: true })
      if (!look.beams)
        for (const s of [-1, 0, 1])
          k.box(wood, look.trim, s * w * 0.32, h - 0.24, 0, 0.3, 0.24, d, { base: true })
    }
  }
  // Platforms and the stair that climbs to them.
  for (const p of plan.rise ?? []) {
    if (p.ramp) {
      const n = round(p.h / 0.16)
      for (let i = 0; i < n; i++) {
        const z = p.z + p.d / 2 - ((i + 0.5) * p.d) / n
        k.box('ashlar', 0xe9e1cf, p.x, y, z, p.w, ((i + 1) * p.h) / n, p.d / n)
        k.box('cloth', 0x9c2430, p.x, y + ((i + 1) * p.h) / n, z, 2.4, 0.015, p.d / n + 0.01)
      }
      for (const s of both)
        k.box('ashlar', 0xf1ead9, p.x + s * (p.w / 2 + 0.2), y, p.z, 0.4, p.h * 0.5, p.d)
    } else {
      k.box('ashlar', 0xe9e1cf, p.x, y, p.z, p.w, p.h, p.d)
      k.box('metal', gold, p.x, y + p.h - 0.1, p.z, p.w + 0.03, 0.05, p.d + 0.03)
      if (p.step) k.box('ashlar', 0xe0d7c2, p.x, y, p.z + p.d / 2 + 0.17, p.w, p.h / 2, 0.34)
    }
  }
  things(k, f, r)
  return [k.build(), f.build()]
}
const atan = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax)

const cache = new Map()
const recipe = (r) => (r.home ? `${r.home.style}${r.home.kind}${r.kind}` : r.id)
export const build = (r) => (r.home ? home(r) : great(r))
/** Draws the rooms you are in or could look into. */
export function interiors(scene, stone, glow) {
  const list = rooms.map((r) => ({ r, reach: hypot(r.w, r.d) / 2 + (r.home ? 6 : 26) }))
  const shown = new Map()
  const make = (r) => {
    const key = recipe(r)
    let parts = cache.get(key)
    if (!parts) cache.set(key, (parts = build(r)))
    const group = new T.Group()
    group.position.set(r.x, r.y, r.z)
    group.rotation.y = r.yaw
    for (const [i, g] of parts.entries()) {
      if (!g.attributes.position.count) continue
      const mesh = new T.Mesh(g, i ? glow : stone)
      mesh.receiveShadow = !i
      mesh.renderOrder = i ? 6 : 0
      group.add(mesh)
    }
    group.name = `Room ${r.id}`
    return group
  }
  return (at, all = false) => {
    const near = []
    for (const { r, reach } of list) {
      const far = hypot(r.x - at.x, r.z - at.z) - reach
      if (far < 0) near.push([far, r])
      else if (far > 6 && shown.has(r)) {
        scene.remove(shown.get(r))
        shown.delete(r)
      }
    }
    near.sort((a, b) => a[0] - b[0])
    for (const [, r] of near)
      if (!shown.has(r)) {
        const group = make(r)
        shown.set(r, group)
        scene.add(group)
        // One room a frame keeps walking smooth.
        if (!all) break
      }
  }
}
export const release = () => {
  for (const parts of cache.values()) for (const g of parts) g.dispose()
  cache.clear()
}
