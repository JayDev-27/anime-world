// The Clover Kingdom on one height field. East is +x, south is +z, one unit is
// a metre. docs/black-clover-plan.md holds the drawing, and
// docs/black-clover-study.md says what is known and what is a guess.
import { choices, layout } from './rooms.js'

const { hypot, sin, cos, atan2, abs, min, max, floor, PI } = Math
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function random(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const cell = (x, z) => {
  let h = Math.imul(x, 374761393) + Math.imul(z, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z) {
  const i = floor(x),
    j = floor(z)
  const u = x - i,
    v = z - j
  const a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v)
  return (
    lerp(lerp(cell(i, j), cell(i + 1, j), a), lerp(cell(i, j + 1), cell(i + 1, j + 1), a), b) * 2 -
    1
  )
}

export const edge = 780
// Flat ground for each place. `edge` is how far it takes to meet the land.
export const places = {
  capital: { name: 'Royal Capital', x: 0, z: 0, y: 64, r: 179, edge: 27 },
  castle: { name: 'Clover Castle', x: 0, z: 14, y: 88, r: 55, edge: 17 },
  kikka: { name: 'Kikka', x: 0, z: -330, y: 40, r: 80, edge: 34 },
  colosseum: { name: 'Magic Knights Colosseum', x: 118, z: -356, y: 40, r: 54, edge: 30 },
  hage: { name: 'Hage', x: -40, z: -640, y: 5, r: 96, edge: 60 },
  tower: { name: 'Grimoire Tower', x: 56, z: -694, y: 10, r: 19, edge: 16 },
  skull: { name: 'Demon Skull', x: -165, z: -716, y: 7, r: 46, edge: 34 },
  nean: { name: 'Nean', x: 270, z: -330, y: 24, r: 78, edge: 36 },
  bulls: { name: 'Black Bulls Base', x: -330, z: -300, y: 20, r: 40, edge: 34 },
  dawn: { name: 'Golden Dawn Base', x: -330, z: 110, y: 34, r: 54, edge: 40 },
  kiten: { name: 'Kiten', x: 520, z: 30, y: 14, r: 96, edge: 34 },
  raque: { name: 'Raque', x: 235, z: 330, y: 3, r: 0, edge: 1 },
}
export const wallRadius = 170
export const castleWall = 47
export const kitenWall = 88

// Roads as [x, z, height]. `stair` meets its sides at once.
export const roads = [
  {
    name: 'King’s road',
    w: 4.2,
    at: [
      [0, -96, 64],
      [0, -186, 63.4],
      [0, -228, 52],
      [0, -266, 40.6],
      [0, -300, 40],
      [0, -392, 40],
      [12, -436, 35],
      [-20, -488, 25],
      [-6, -540, 14],
      [-34, -588, 6],
      [-40, -640, 5],
    ],
  },
  {
    name: 'Castle stair',
    w: 5,
    stair: true,
    at: [
      [0, -92, 64],
      [0, -40, 88],
      [0, -28, 88],
    ],
  },
  {
    name: 'Tower path',
    w: 2.6,
    at: [
      [-40, -640, 5],
      [-4, -662, 5],
      [18, -676, 5.4],
      [30, -682, 6.4],
      [43, -688, 10],
      [52, -692.2, 10],
    ],
  },
  {
    name: 'Skull path',
    w: 2.4,
    at: [
      [-40, -640, 5],
      [-72, -684, 5],
      [-118, -688, 6],
      [-146, -694, 7],
      [-165, -696, 7],
    ],
  },
  {
    name: 'East road',
    w: 3.6,
    at: [
      [0, -318, 40],
      [58, -306, 40],
      [118, -288, 38],
      [186, -306, 30],
      [236, -326, 24],
      [270, -321, 24],
      [318, -306, 24],
      [388, -240, 22],
      [446, -156, 18],
      [512, -84, 14],
      [520, -58, 14],
      [520, 10, 14],
    ],
  },
  {
    name: 'Forest road',
    w: 2.8,
    at: [
      [0, -342, 40],
      [-58, -342, 40],
      [-120, -330, 37],
      [-186, -342, 31],
      [-248, -314, 24],
      [-296, -302, 20],
      [-318, -300, 20],
    ],
  },
  {
    name: 'South road',
    w: 3.8,
    at: [
      [0, 98, 64],
      [0, 186, 63.4],
      [12, 228, 51],
      [78, 262, 39],
      [150, 274, 30],
      [204, 272, 24],
      [235, 278, 21],
      [235, 336, 3.4],
    ],
  },
  {
    name: 'Dawn road',
    w: 3,
    at: [
      [12, 228, 51],
      [-60, 240, 46],
      [-152, 218, 42],
      [-244, 164, 37],
      [-277, 134, 34.8],
      [-287, 105, 34],
      [-304, 100, 34],
    ],
  },
]
for (const road of roads) {
  // Round the corners, so carts and cameras turn instead of snapping.
  const line = []
  for (let i = 0; i + 1 < road.at.length; i++) {
    const p = road.at[max(0, i - 1)],
      a = road.at[i],
      b = road.at[i + 1],
      q = road.at[min(road.at.length - 1, i + 2)]
    const n = road.stair ? 1 : max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 9))
    for (let k = 0; k < n; k++) {
      const t = k / n
      const at = (j) =>
        0.5 *
        (2 * a[j] +
          (b[j] - p[j]) * t +
          (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t +
          (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t * t * t)
      line.push([at(0), at(1), lerp(a[2], b[2], t)])
    }
  }
  line.push(road.at.at(-1))
  road.line = line
}
// Road pieces filed by the squares they pass, so a lookup reads only a few.
const block = 24
const near = 20
const filed = new Map()
const file = (i, j) => (i + 512) * 1024 + j + 512
for (const road of roads)
  for (let i = 0; i + 1 < road.line.length; i++) {
    const [ax, az, ay] = road.line[i],
      [bx, bz, by] = road.line[i + 1]
    const piece = { road, ax, az, ay, dx: bx - ax, dz: bz - az, dy: by - ay }
    piece.n = piece.dx ** 2 + piece.dz ** 2
    const pad = road.w + near
    for (let u = floor((min(ax, bx) - pad) / block); u <= floor((max(ax, bx) + pad) / block); u++)
      for (
        let v = floor((min(az, bz) - pad) / block);
        v <= floor((max(az, bz) + pad) / block);
        v++
      ) {
        const k = file(u, v)
        if (!filed.has(k)) filed.set(k, [])
        filed.get(k).push(piece)
      }
  }
const nowhere = Object.freeze({ d: 99, y: 0, road: null })
/** The closest road within 20 m: the distance to its edge and its height. */
export function way(x, z) {
  const pieces = filed.get(file(floor(x / block), floor(z / block)))
  if (!pieces) return nowhere
  let best = near,
    y = 0,
    road = null
  for (const p of pieces) {
    const t = clamp(((x - p.ax) * p.dx + (z - p.az) * p.dz) / p.n)
    const d = hypot(x - p.ax - t * p.dx, z - p.az - t * p.dz) - p.road.w
    if (d < best) {
      best = d
      y = p.ay + p.dy * t
      road = p.road
    }
  }
  return road ? { d: best, y, road } : nowhere
}

const slope = [
  [0, 64],
  [205, 51],
  [300, 43],
  [390, 38],
  [480, 25],
  [570, 11],
  [660, 6],
  [780, 9],
  [860, 46],
]
function mountain(r) {
  let i = 0
  while (i + 2 < slope.length && r > slope[i + 1][0]) i++
  const [a, h] = slope[i],
    [b, k] = slope[i + 1]
  return lerp(h, k, clamp((r - a) / (b - a)))
}
export const sea = 0
// Raque is built on four shelves cut into the hill, one street to a shelf.
export const shelves = [274, 288.5, 303, 317.5].map((z, i) => ({ z, y: 21 - 3.4 * i }))
function terrace(z) {
  const reach = 5.6
  if (z <= shelves[0].z + reach) return shelves[0].y
  for (let i = 1; i < shelves.length; i++) {
    const a = shelves[i - 1],
      b = shelves[i]
    if (z < b.z - reach) return lerp(a.y, b.y, (z - a.z - reach) / (b.z - a.z - 2 * reach))
    if (z <= b.z + reach) return b.y
  }
  const last = shelves.at(-1)
  return lerp(last.y, 3.2, (z - last.z - reach) / (338 - last.z - reach))
}
export const coast = (x) =>
  338 +
  26 * sin(x * 0.012 + 0.6) +
  11 * sin(x * 0.031) -
  0.0002 * (clamp(x, -1300, 1500) - 200) ** 2
/** The shape of the land, defined well beyond the part people can reach. */
export function raw(x, z) {
  const r = hypot(x, z)
  const wide = noise(x * 0.008 + 7, z * 0.008 - 3),
    mid = noise(x * 0.023 - 11, z * 0.023 + 5),
    fine = noise(x * 0.071, z * 0.071)
  let y = mountain(r + 34 * wide)
  // Rougher away from the city, calm on the northern farms.
  const calm = smooth(-z, 470, 600)
  y += (1 - 0.7 * calm) * smooth(r, 190, 330) * (7 * wide + 4.6 * mid + 0.9 * fine)
  // Wooded hills stand behind the towns, never on them.
  y += 16 * smooth(noise(x * 0.0105 + 31, z * 0.0105 + 17), 0.12, 0.8) * smooth(r, 420, 520)
  // The land falls to the sea in the south.
  const shore = coast(x)
  y = lerp(y, 2.2 - (z - shore) * 0.085 + 0.25 * mid, smooth(z, shore - 74, shore - 2))
  if (z > shore + 10) y = max(-14, min(y, 2.2 - (z - shore) * 0.085))
  // Raque steps down to its beach.
  const near = 1 - smooth(hypot((x - 235) * 0.8, z - 306), 66, 104)
  if (near > 0) {
    const step = z < 338 ? terrace(z) : 3.2 - (z - 338) * 0.075
    y = lerp(y, max(-14, step), near)
  }
  for (const p of Object.values(places)) {
    const d = hypot(x - p.x, z - p.z)
    if (d < p.r + p.edge) y = lerp(p.y, y, smooth(d, p.r, p.r + p.edge))
  }
  const path = way(x, z)
  if (path.d < 12)
    y = lerp(path.y, y, path.road.stair ? smooth(path.d, 0, 2.6) : smooth(path.d, 0.5, 11))
  return y
}

// The ground is sampled once on a grid. Feet, wheels, trees and the drawn mesh
// all read the same triangles.
export const pitch = 3
export const span = 288
const row = span * 2 + 1
export const field = new Float32Array(row * row)
for (let j = 0; j < row; j++)
  for (let i = 0; i < row; i++) field[j * row + i] = raw((i - span) * pitch, (j - span) * pitch)
export function ground(x, z) {
  const u = clamp(x / pitch + span, 0, row - 1.001),
    v = clamp(z / pitch + span, 0, row - 1.001)
  const i = floor(u),
    j = floor(v)
  const a = u - i,
    b = v - j,
    k = j * row + i
  const p = field[k],
    s = field[k + row + 1]
  return a > b
    ? p + (field[k + 1] - p) * a + (s - field[k + 1]) * b
    : p + (s - field[k + row]) * a + (field[k + row] - p) * b
}
export const grade = (x, z) =>
  hypot(ground(x + 1.5, z) - ground(x - 1.5, z), ground(x, z + 1.5) - ground(x, z - 1.5)) / 3

// ---- Lots ----
export const lots = []
const solids = []
const box = (x, z, yaw, w, d, y, h, o) =>
  solids.push({ x, z, c: cos(yaw), s: sin(yaw), w: w / 2, d: d / 2, y, top: y + h, ...o })
const post = (x, z, r, y, h, o) => solids.push({ x, z, r, y, top: y + h, ...o })
/** A point given in the frame of something that stands at x, z and is turned. */
export const placed = ({ x, z, yaw }, u, v) => [
  x + u * cos(yaw) + v * sin(yaw),
  z - u * sin(yaw) + v * cos(yaw),
]
const wrap = (a) => atan2(sin(a), cos(a))

// ---- Rooms ----
// Every building can be entered. A room has walls with gaps in them, a floor of
// its own, a ceiling for the camera and the furniture listed in rooms.js.
export const rooms = []
const sill = 0.14
/**
 * `gaps` are [side, position, width, depth]. Side 0 is the front (+z), then
 * right, back and left. Depth reaches through the wall and over the doorstep.
 */
export function room(o) {
  const r = { thick: 0.25, size: 1, gaps: [[0, 0, 1.5, 1.05]], floor: sill, ...o }
  r.level = r.y + r.floor
  r.plan = layout(r.kind, r.w, r.d)
  r.plan.wood = !!r.home || ['schoolroom', 'common', 'dining', 'asta'].includes(r.kind)
  r.c = cos(r.yaw)
  r.s = sin(r.yaw)
  const { w, d, thick: t, y, h } = r
  const wall = (u, v, a, b, high = h) => {
    if (a > 0.02 && b > 0.02) box(...placed(r, u, v), r.yaw, a, b, y, high)
  }
  if (r.round) {
    // A ring of posts. The door is left out.
    const n = Math.ceil((2 * PI * (r.round + 0.6)) / 1.5)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI
      if (abs(wrap(a)) * r.round < r.gaps[0][2] / 2 + 0.85) continue
      post(...placed(r, (r.round + 0.85) * sin(a), (r.round + 0.85) * cos(a)), 0.95, y, h)
    }
  } else
    for (let side = 0; side < 4; side++) {
      const long = side % 2 ? d : w + 2 * t,
        away = (side % 2 ? w : d) / 2 + t / 2,
        sign = side === 0 || side === 1 ? 1 : -1
      const cuts = r.gaps
        .filter((g) => g[0] === side)
        .map(([, at, wide]) => [at - wide / 2, at + wide / 2])
        .sort((m, n) => m[0] - n[0])
      let from = -long / 2
      for (const [m, n] of [...cuts, [long / 2, long / 2]]) {
        const mid = (from + m) / 2,
          size = m - from
        if (side % 2) wall(sign * away, mid, t, size)
        else wall(mid, sign * away, size, t)
        from = n
      }
    }
  for (const f of r.plan.things)
    if (!f.flat)
      box(...placed(r, f.x, f.z), r.yaw + f.yaw, f.w, f.d, y, max(f.h, 0.4) + (f.y ?? 0), {
        low: true,
      })
  rooms.push(r)
  return r
}
/** Nothing flies through a house. `top` is what a broom can land on. */
const lid = (x, z, yaw, w, d, y, h) => box(x, z, yaw, w, d, y, h, { lid: true })
export const sizes = {
  city: [
    [8.4, 8, 3],
    [9.4, 8.4, 2],
    [7.6, 8, 4],
    [8.8, 8.2, 3],
    [9, 8, 3],
  ],
  stone: [
    [9.6, 8.6, 3],
    [8.4, 8, 2],
    [10.6, 8.8, 2],
  ],
  timber: [
    [8.6, 8, 2],
    [9.8, 8.6, 3],
    [7.8, 7.6, 2],
  ],
  cottage: [
    [8.4, 6.4, 1],
    [9.6, 6.8, 1],
    [7.2, 6.2, 1],
  ],
  coast: [
    [7.6, 7, 2],
    [8.8, 7.4, 1],
    [7, 7, 3],
  ],
}
export const storey = 2.9
const rng = random(4)
function lot(style, x, z, yaw, pick) {
  const kind = pick ?? floor(rng() * sizes[style].length)
  const [w, d, floors] = sizes[style][kind]
  const y = min(
    ...[-1, 1].flatMap((a) =>
      [-1, 1].map((b) =>
        ground(
          x + (a * w * cos(yaw) + b * d * sin(yaw)) / 2,
          z + (-a * w * sin(yaw) + b * d * cos(yaw)) / 2,
        ),
      ),
    ),
  )
  const home = { style, kind, x, z, y, yaw, w, d, floors, tone: rng(), id: lots.length }
  const list = choices[style]
  home.room = list[floor(rng() * list.length)]
  lots.push(home)
  return home
}
// Doors face +z of a lot. Yaw 0 looks south.
const facing = (dx, dz) => atan2(dx, dz)

// The capital fills its wall with rings of houses. Four avenues stay open, and
// the two great halls have their own squares.
export const halls = {
  knights: { name: 'Magic Knights Headquarters', x: -106, z: -4, yaw: PI / 2, w: 40, d: 26, y: 64 },
  parliament: { name: 'Magic Parliament', x: 106, z: -4, yaw: -PI / 2, w: 36, d: 28, y: 64 },
}
for (const [r, out] of [
  [92, 1],
  [108, -1],
  [122.5, 1],
  [138, -1],
  [152, 1],
]) {
  const n = floor((2 * PI * r) / 10.5)
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * PI
    const x = r * sin(a),
      z = r * cos(a)
    if (abs(x) < 11.5 || (abs(z) < 34 && abs(x) < 134) || abs(z) < 9) continue
    lot('city', x, z, facing(sin(a) * out, cos(a) * out))
  }
}
// Kikka: a market street that looks straight at the castle, and side rows.
for (const s of [-1, 1])
  for (const [x, look] of [
    [13.5, -1],
    [27, 1],
    [47, -1],
    [60, 1],
  ])
    for (let i = 0; i < 9; i++) {
      const z = -382 + i * 11.8
      if (hypot(x, z + 330) > 77) continue
      if (abs(z + (s > 0 ? 312 : 342)) < 9.5) continue
      if (s > 0 && x > 40 && z < -326) continue
      if (way(s * x, z).d < 5.6) continue
      lot('stone', s * x, z, facing(s * look, 0))
    }
// Nean: a round plaza with a fountain, then lanes.
for (const [r, out, step] of [
  [27, -1, 11.6],
  [44, 1, 12],
  [60, -1, 12.4],
]) {
  const n = floor((2 * PI * r) / step)
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * PI
    const x = 270 + r * sin(a),
      z = -330 + r * cos(a)
    if (abs(x - 270) < 17 && z < -346) continue
    if (way(x, z).d < 6.4) continue
    lot('timber', x, z, facing(sin(a) * out, cos(a) * out))
  }
}
// Kiten, inside its ring wall and around the great tree.
for (const [r, out] of [
  [33, -1],
  [47.5, 1],
  [61, -1],
  [74, 1],
]) {
  const n = floor((2 * PI * r) / 12)
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * PI
    const x = 520 + r * sin(a),
      z = 30 + r * cos(a)
    if (abs(x - 520) < 10) continue
    lot('timber', x, z, facing(sin(a) * out, cos(a) * out))
  }
}
// Raque climbs the shelves behind the arcade. The south road runs between.
for (const { z } of shelves)
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const x = 235 + s * (16 + i * 11.4)
      if (way(x, z).d < 5.6) continue
      lot('coast', x, z, 0)
    }
// Hage: a few cottages, far apart on the grass.
for (const [x, z, yaw, kind] of [
  [-62, -604, 0.5, 0],
  [-14, -606, -0.5, 1],
  [-86, -632, 1.2, 2],
  [2, -640, -1.4, 1],
  [-96, -596, 0.9, 1],
  [-4, -686, 2.9, 0],
  [30, -628, -1.2, 2],
  [-58, -574, 0.3, 2],
  [-112, -640, 1.5, 0],
])
  lot('cottage', x, z, yaw, kind)
// Ploughed ground: centre and size. Rows run east to west.
export const fields = [
  { x: -128, z: -612, w: 26, d: 24 },
  { x: 40, z: -600, w: 34, d: 26 },
  { x: 58, z: -640, w: 26, d: 22 },
  { x: -92, z: -560, w: 36, d: 24 },
]
// Level the ground under every house, so no floor meets a slope.
for (const h of lots) {
  const reach = hypot(h.w, h.d) / 2 + 2.6
  for (let j = Math.ceil((h.z - reach) / pitch); j * pitch <= h.z + reach; j++)
    for (let i = Math.ceil((h.x - reach) / pitch); i * pitch <= h.x + reach; i++) {
      const dx = i * pitch - h.x,
        dz = j * pitch - h.z
      if (abs(dx * cos(h.yaw) - dz * sin(h.yaw)) > h.w / 2 + 1.9) continue
      if (abs(dx * sin(h.yaw) + dz * cos(h.yaw)) > h.d / 2 + 2.3) continue
      if (way(i * pitch, j * pitch).d > 1) field[(j + span) * row + i + span] = h.y
    }
}
for (const h of lots) {
  room({
    id: h.id,
    home: h,
    kind: h.room,
    x: h.x,
    z: h.z,
    yaw: h.yaw,
    y: h.y,
    w: h.w - 0.5,
    d: h.d - 0.5,
    h: storey - 0.2,
  })
  lid(h.x, h.z, h.yaw, h.w + 0.3, h.d + 0.3, h.y, h.floors * storey + 4)
}

// ---- Buildings with a name. Drawn in landmarks.js. ----
export const landmarks = {
  church: { x: -66, z: -658, yaw: 0.6, y: 5, w: 9.5, d: 17 },
  school: { x: 6, z: -612, yaw: -0.7, y: 5, w: 11, d: 7 },
  cathedral: { x: 270, z: -372, yaw: 0, y: 24, w: 22, d: 30 },
}
/** A great room inside a landmark: its centre and size are in that frame. */
function inside(site, id, kind, [u, v], [w, d, h], o = {}) {
  const [x, z] = placed(site, u, v)
  return room({ id, kind, x, z, yaw: site.yaw, y: site.y, w, d, h, site, ...o })
}
/** Solid stone on both sides of a door that stands out from its wall. */
const porch = (site, wide, gap, v0, v1, h) => {
  const size = (wide - gap) / 2
  for (const s of [-1, 1])
    box(
      ...placed(site, s * (gap / 2 + size / 2), (v0 + v1) / 2),
      site.yaw,
      size,
      v1 - v0,
      site.y,
      h,
    )
}
const over = (site, u, v, w, d, h) => lid(...placed(site, u, v), site.yaw, w, d, site.y, h)
{
  const { church, school, cathedral } = landmarks
  inside(church, 'church', 'nave', [0, -1], [7.7, 13, 5], { gaps: [[0, 0, 1.6, 3.4]] })
  for (const s of [-1, 1]) box(...placed(church, s * 1.4, 6.9), church.yaw, 1, 2.6, 5, 9)
  over(church, 0, -1, 8.8, 14.4, 11)
  over(church, 0, 6.4, 4.2, 4, 18)
  inside(school, 'school', 'schoolroom', [0, 0], [10.4, 6.4, 3], { gaps: [[0, 0, 1.6, 1.1]] })
  over(school, 0, 0, 11.4, 7.4, 9)
  inside(cathedral, 'cathedral', 'nave', [0, -1.2], [13, 25, 11], {
    thick: 0.9,
    gaps: [[0, 0, 2.6, 3]],
  })
  for (const s of [-1, 1]) {
    box(...placed(cathedral, s * 7.4, 15.4), 0, 6.4, 6.4, 24, 26)
    box(...placed(cathedral, s * 9.4, -1.2), 0, 4, 26.8, 24, 9)
  }
  porch(cathedral, 9, 2.6, 12.2, 14, 14)
  over(cathedral, 0, 2, 22.4, 34, 26)
}
inside(halls.knights, 'knights', 'award', [0, 0], [36, 21, 12.5], {
  thick: 1.6,
  gaps: [[0, 0, 3.4, 3]],
})
porch(halls.knights, 10, 3.4, 12.8, 13.9, 24)
over(halls.knights, 0, 0, 40.4, 26.4, 28)
export const court = 13.2
inside(halls.parliament, 'parliament', 'court', [0, 0], [2 * court, 2 * court, 12], {
  round: court,
  gaps: [[0, 0, 2.4, 3.4]],
})
porch(halls.parliament, 7.6, 2.4, 14.6, 17.3, 8)
over(halls.parliament, 0, 16, 7.6, 3, 12)
post(halls.parliament.x, halls.parliament.z, court + 2, 64, 30, { lid: true })
post(270, -330, 4.3, 24, 5)
// The drum of the tower is open towards its stair.
const drum = 11
for (let i = 0; i < 30; i++) {
  const a = (i / 30) * 2 * PI
  const facingStair = atan2(43 - 56, -688 + 694)
  if (abs(atan2(sin(a - facingStair), cos(a - facingStair))) < 0.24) continue
  post(56 + drum * sin(a), -694 + drum * cos(a), 1.25, 10, 34)
}
export const towerRadius = drum
// Great walls: short straight pieces with towers between them.
function ring(cx, cz, r, n, y, h, thick, gates) {
  const list = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI
    if (gates.some((g) => abs(atan2(sin(a - g), cos(a - g))) < 0.01)) {
      list.push({ a, gate: true, x: cx + r * sin(a), z: cz + r * cos(a) })
      continue
    }
    const x = cx + r * sin(a),
      z = cz + r * cos(a)
    box(x, z, a, 2 * r * Math.tan(PI / n), thick, y - 6, h + 6)
    list.push({ a, x, z })
  }
  return list
}
export const walls = {
  capital: ring(0, 0, wallRadius, 48, 64, 13, 4.2, [0, PI]),
  castle: ring(0, 14, castleWall, 24, 88, 11, 2.8, [PI]),
  kiten: ring(520, 30, kitenWall, 36, 14, 12, 3.4, [PI]),
}
walls.colosseum = ring(118, -356, 32.5, 36, 40, 17, 19, [1.5 * PI])

// Single buildings. Drawn in landmarks.js, blocked here.
// Round towers that touch the ground: [x, z, radius, height, cone].
export const towers = {
  kira: [
    [-13.6, 16.6, 2.6, 36, 15],
    [13.6, 16.6, 2.6, 36, 15],
    [-14.2, 0, 2.3, 30, 12],
    [14.2, 0, 2.3, 30, 12],
    [-14, -17, 3, 42, 17],
    [14, -17, 3, 39, 16],
  ],
  salon: [
    [-12.4, 7, 2, 20, 10],
    [12.4, 7, 2, 20, 10],
    [-12.4, -7.4, 2.1, 25, 11],
    [12.4, -7.4, 2.1, 25, 11],
  ],
  knights: [
    [-20.6, 13.4, 3, 25, 12],
    [20.6, 13.4, 3, 25, 12],
    [-20.6, -13.4, 3, 21, 10],
    [20.6, -13.4, 3, 21, 10],
  ],
}
const stand = (site, list) => {
  for (const [u, v, radius, h, cone] of list)
    post(...placed(site, u, v), radius * 1.12, site.y, h + cone)
}
stand(halls.knights, towers.knights)
export const pavilions = [
  [-24, 41],
  [24, 41],
]
for (const [x, z] of pavilions)
  for (let i = 0; i < 8; i++)
    post(x + 3.4 * sin((i / 4) * PI + 0.39), z + 3.4 * cos((i / 4) * PI + 0.39), 0.4, 88, 7)
post(0, 6, 3.2, 88, 3.5)
export const estates = [
  { name: 'Kira', x: 0, z: 35, yaw: PI, y: 88, w: 25, d: 36, h: 34 },
  { name: 'Silva', x: -29, z: 14, yaw: PI / 2, y: 88, w: 24, d: 14, h: 20 },
  { name: 'Vermillion', x: 29, z: 14, yaw: -PI / 2, y: 88, w: 24, d: 14, h: 20 },
]
for (const e of estates) {
  const great = e.name === 'Kira'
  inside(
    e,
    e.name.toLowerCase(),
    great ? 'throne' : 'salon',
    [0, 0],
    great ? [22.4, 33.4, 16] : [22, 12, 7.4],
    { thick: great ? 1.3 : 1, gaps: [[0, 0, great ? 3.4 : 2.6, great ? 3.4 : 2.4]] },
  )
  over(e, 0, 0, e.w, e.d, e.h)
  if (great) porch(e, 11.5, 3.4, 17.8, 19.5, 31)
  stand(e, great ? towers.kira : towers.salon)
}
// The Black Bulls live in one tall pile of houses that lean on each other. Its
// ground floor can be walked: common room, dining hall, kitchen, bath, the
// beast room and the smallest bedroom.
export const hideout = { x: -343, z: -300, yaw: PI / 2, y: 20 }
for (const [id, kind, u, v, w, d, h, gaps] of [
  [
    'common',
    'common',
    0,
    4,
    14,
    12,
    5.2,
    [
      [0, 0, 2, 1.5],
      [1, 4, 1.7, 0.3],
      [3, -1.6, 1.7, 0.3],
      [2, -3.7, 1.4, 0.3],
      [2, 3.7, 1.4, 0.3],
    ],
  ],
  [
    'dining',
    'dining',
    -12.6,
    4,
    10.6,
    12,
    4.4,
    [
      [1, -1.6, 1.7, 0.3],
      [2, 3.4, 1.4, 0.3],
    ],
  ],
  ['bath', 'bath', 12, 4.5, 9.4, 11, 4.4, [[3, 3.5, 1.7, 0.3]]],
  ['kitchen', 'kitchen', -3.7, -6, 6.6, 7.4, 3.6, [[0, 0, 1.4, 0.3]]],
  ['asta', 'asta', 3.7, -6, 6.6, 7.4, 3, [[0, 0, 1.4, 0.3]]],
  ['beasts', 'beasts', -12.6, -6, 10.6, 7.4, 4.2, [[0, 3.4, 1.4, 0.3]]],
])
  inside(hideout, id, kind, [u, v], [w, d, h], { thick: 0.3, gaps })
porch(hideout, 8.6, 2, 10.2, 11.05, 7)
for (const s of [-1, 1]) post(...placed(hideout, s * 2.6, 25), 0.7, 20, 4)
over(hideout, 0, 0.3, 36.6, 21.4, 17)
over(hideout, 0, 0, 16, 14, 28)
export const drumAt = placed(hideout, 12.4, -6.4)
post(...drumAt, 4.5, 20, 27)
export const palace = { x: -346, z: 100, y: 34, yaw: PI / 2 }
inside(palace, 'dawn', 'dawn', [0, 0], [27, 27, 10.5], {
  thick: 3.4,
  gaps: [[0, 0, 3.6, 5]],
})
over(palace, 0, 0, 34, 34, 60)
// Its walled forecourt opens to the east.
for (const s of [-1, 1]) {
  box(-313, 100 + s * 19, 0, 34, 1.4, 34, 6)
  box(-296, 100 + s * 12.6, 0, 1.4, 10, 34, 6)
  for (const e of [-17, 17]) post(-313 + e, 100 + s * 19, 2.7, 34, 14)
  post(-296, 100 + s * 7, 1.5, 34, 11)
}
post(-313, 100, 2.8, 34, 3)
export const giant = { x: 520, z: 40, y: 14, r: 8.4 }
post(giant.x, giant.z, giant.r + 0.6, 14, 80)
export const skullAt = { x: -165, z: -722, y: 7, r: 13 }
post(skullAt.x, skullAt.z, skullAt.r, 7, 30)
// The arcade of Raque: pillars every five metres along the beach.
export const arcade = { from: 175, to: 295, z: 341, step: 5, y: 3 }
for (let x = arcade.from; x <= arcade.to; x += arcade.step) post(x, arcade.z, 0.62, 2, 6.4)

const cellSize = 16
const grid = new Map()
const key = (i, j) => (i + 512) * 1024 + j + 512
for (const s of solids) {
  const reach = s.r ?? hypot(s.w, s.d)
  for (let i = floor((s.x - reach) / cellSize); i <= floor((s.x + reach) / cellSize); i++)
    for (let j = floor((s.z - reach) / cellSize); j <= floor((s.z + reach) / cellSize); j++) {
      const k = key(i, j)
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(s)
    }
}
function* touching(x, z, pad) {
  for (let i = floor((x - pad) / cellSize); i <= floor((x + pad) / cellSize); i++)
    for (let j = floor((z - pad) / cellSize); j <= floor((z + pad) / cellSize); j++)
      for (const s of grid.get(key(i, j)) ?? []) {
        const u = x - s.x,
          v = z - s.z
        if (s.r) {
          if (u * u + v * v > (s.r + pad) ** 2) continue
        } else if (abs(u * s.c - v * s.s) > s.w + pad || abs(u * s.s + v * s.c) > s.d + pad)
          continue
        yield s
      }
}
/** How high the solid thing over this spot is, or null on open ground. */
export function roof(x, z, pad = 0) {
  let top = null
  for (const s of touching(x, z, pad)) if (top === null || s.top > top) top = s.top
  return top
}
/** The same for a camera at floor level: walls count, tables and roofs do not. */
export function wall(x, z, pad = 0) {
  let top = null
  for (const s of touching(x, z, pad))
    if (!s.low && !s.lid && (top === null || s.top > top)) top = s.top
  return top
}
/** True where a body of radius `pad` cannot stand. `y` lets a broom pass over. */
/** Under a roof or against something solid: nothing may be planted here. */
export const covered = (x, z, pad = 0) => blocked(x, z, pad) || roof(x, z, pad) !== null
export function blocked(x, z, pad = 0.34, y) {
  if (abs(x) > edge || abs(z) > edge) return true
  for (const s of touching(x, z, pad)) if (y === undefined ? !s.lid : y < s.top) return true
  return false
}
const chambers = new Map()
for (const r of rooms) {
  const reach = hypot(r.w / 2 + 1.2, r.d / 2 + r.gaps[0][3] + 0.4)
  for (let i = floor((r.x - reach) / cellSize); i <= floor((r.x + reach) / cellSize); i++)
    for (let j = floor((r.z - reach) / cellSize); j <= floor((r.z + reach) / cellSize); j++) {
      const k = key(i, j)
      if (!chambers.has(k)) chambers.set(k, [])
      chambers.get(k).push(r)
    }
}
/** The room around this spot. A doorway belongs to its room. */
export function within(x, z) {
  let door = null
  for (const r of chambers.get(key(floor(x / cellSize), floor(z / cellSize))) ?? []) {
    const dx = x - r.x,
      dz = z - r.z
    const u = dx * r.c - dz * r.s,
      v = dx * r.s + dz * r.c
    if (r.round ? hypot(u, v) < r.round : abs(u) <= r.w / 2 && abs(v) <= r.d / 2)
      return { room: r, u, v, out: 0 }
    for (const [side, at, wide, deep] of r.gaps) {
      const along = side % 2 ? v : u,
        past = (side % 2 ? abs(u) - r.w / 2 : abs(v) - r.d / 2) + (r.round ? 0.35 : 0)
      const ahead = [v, u, -v, -u][side] > 0
      if (ahead && past >= 0 && past <= deep && abs(along - at) <= wide / 2 + 0.12)
        door ??= { room: r, u, v, out: past, step: side === 0 && deep > 0.5 ? deep : 0 }
    }
  }
  return door
}
/** The floor under your feet: the ground, or the boards of a room. */
export function footing(x, z) {
  const at = within(x, z)
  if (!at) return ground(x, z)
  const { room: r, u, v, out, step } = at
  if (out) return step ? lerp(r.level, ground(x, z), smooth(out, step - 0.5, step)) : r.level
  let rise = 0
  for (const p of r.plan.rise ?? []) {
    if (abs(u - p.x) > p.w / 2 || abs(v - p.z) > p.d / 2) continue
    rise = max(rise, p.ramp ? p.h * clamp((p.z + p.d / 2 - v) / p.d) : p.h)
  }
  return r.level + rise
}
/** Too steep to climb, or deeper than the waist. */
export const barred = (x, z, pad) =>
  blocked(x, z, pad) || ground(x, z) < -1.05 || (grade(x, z) > 1.15 && way(x, z).d > 0)
export const gate = { x: -40, z: -704, yaw: 0 }
// Where the map can take you, and which way you look when you arrive.
export const stops = [
  { id: 'hage', name: 'Hage', x: -40, z: -648, yaw: 0 },
  { id: 'tower', name: 'Grimoire Tower', x: 27, z: -681, yaw: 2.0 },
  { id: 'skull', name: 'Demon Skull', x: -140, z: -693, yaw: -2.2 },
  { id: 'kikka', name: 'Kikka', x: 0, z: -386, yaw: 0 },
  { id: 'colosseum', name: 'Magic Knights Colosseum', x: 101, z: -356, yaw: PI / 2 },
  { id: 'capital', name: 'Royal Capital', x: 0, z: -162, yaw: 0 },
  { id: 'castle', name: 'Clover Castle', x: 0, z: -24, yaw: 0 },
  { id: 'knights', name: 'Magic Knights Headquarters', x: -78, z: -4, yaw: -PI / 2 },
  { id: 'bulls', name: 'Black Bulls Base', x: -312, z: -300, yaw: -PI / 2 },
  { id: 'nean', name: 'Nean', x: 270, z: -318, yaw: PI },
  { id: 'dawn', name: 'Golden Dawn Base', x: -282, z: 121, yaw: -PI / 2 },
  { id: 'kiten', name: 'Kiten', x: 520, z: -48, yaw: 0 },
  { id: 'raque', name: 'Raque', x: 235, z: 350, yaw: 0 },
]
export const nearest = (x, z) =>
  stops.reduce((a, b) => (hypot(a.x - x, a.z - z) <= hypot(b.x - x, b.z - z) ? a : b))
