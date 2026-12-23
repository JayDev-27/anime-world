// The Clover Kingdom on one height field. East is +x, south is +z, one unit is
// a metre. docs/black-clover-plan.md holds the drawing, and
// docs/black-clover-study.md says what is known and what is a guess.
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
      [-300, 126, 34],
      [-318, 114, 34],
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
const coast = (x) => 338 + 26 * sin(x * 0.012 + 0.6) + 11 * sin(x * 0.031) - 0.0002 * (x - 200) ** 2
function raw(x, z) {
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
    const step = z < 278 ? 21 : z < 338 ? lerp(21, 3.2, (z - 278) / 60) : 3.2 - (z - 338) * 0.075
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
const box = (x, z, yaw, w, d, y, h) =>
  solids.push({ x, z, c: cos(yaw), s: sin(yaw), w: w / 2, d: d / 2, y, top: y + h })
const post = (x, z, r, y, h) => solids.push({ x, z, r, y, top: y + h })
export const sizes = {
  city: [
    [8.4, 8, 3],
    [9.6, 8.4, 2],
    [7.4, 8, 3],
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
  const kind = pick ?? floor(rng() * 3)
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
  const home = { style, kind, x, z, y, yaw, w, d, floors, tone: rng(), size: 0.96 + 0.08 * rng() }
  lots.push(home)
  box(x, z, yaw, w + 0.3, d + 0.3, y, floors * storey + 4)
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
  const n = floor((2 * PI * r) / 11.4)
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
// Raque climbs the slope behind the arcade.
for (let j = 0; j < 5; j++)
  for (let i = -5; i <= 5; i++) {
    const x = 235 + i * 11.6 + (j % 2 ? 4 : 0),
      z = 270 + j * 12.6
    if (abs(x - 235) < 9.4 || way(x, z).d < 5) continue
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
export const landmarks = {
  church: { x: -66, z: -658, yaw: 0.6, w: 9.5, d: 17 },
  school: { x: 6, z: -612, yaw: -0.7, w: 11, d: 7 },
  cathedral: { x: 270, z: -372, yaw: 0, w: 22, d: 30 },
}
box(-66, -658, 0.6, 9.8, 17.4, 5, 14)
box(6, -612, -0.7, 11.2, 7.2, 5, 8)
box(270, -372, 0, 22.4, 30, 24, 26)
for (const { x, z, yaw, w, d, y } of Object.values(halls)) box(x, z, yaw, w, d, y, 24)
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
export const estates = [
  { name: 'Kira', x: 0, z: 40, yaw: PI, w: 34, d: 18, h: 26 },
  { name: 'Silva', x: -29, z: 14, yaw: PI / 2, w: 24, d: 14, h: 18 },
  { name: 'Vermillion', x: 29, z: 14, yaw: -PI / 2, w: 24, d: 14, h: 18 },
]
for (const e of estates) box(e.x, e.z, e.yaw, e.w, e.d, 88, e.h)
export const hideout = [
  // x, z, width, depth, floors, lean, roof tone
  [-342, -306, 13, 10, 3, 0.03, 0],
  [-331, -313, 10, 9, 4, -0.05, 1],
  [-349, -293, 9, 9, 2, 0.06, 2],
  [-333, -290, 9, 8, 2, -0.04, 1],
]
for (const [x, z, w, d, floors] of hideout) box(x, z, 0, w, d, 20, floors * 3 + 5)
post(-346, -318, 5.2, 20, 26)
export const palace = { x: -346, z: 100, y: 34 }
box(palace.x, palace.z, 0, 34, 34, 34, 60)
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
/** How high the solid thing over this spot is, or null on open ground. */
export function roof(x, z, pad = 0) {
  let top = null
  for (let i = floor((x - pad) / cellSize); i <= floor((x + pad) / cellSize); i++)
    for (let j = floor((z - pad) / cellSize); j <= floor((z + pad) / cellSize); j++)
      for (const s of grid.get(key(i, j)) ?? []) {
        const u = x - s.x,
          v = z - s.z
        if (s.r) {
          if (u * u + v * v > (s.r + pad) ** 2) continue
        } else if (abs(u * s.c - v * s.s) > s.w + pad || abs(u * s.s + v * s.c) > s.d + pad)
          continue
        if (top === null || s.top > top) top = s.top
      }
  return top
}
/** True where a body of radius `pad` cannot stand. `y` lets a broom pass over. */
export function blocked(x, z, pad = 0.34, y) {
  if (abs(x) > edge || abs(z) > edge) return true
  const top = roof(x, z, pad)
  return top !== null && (y === undefined || y < top)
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
