import { southRoad } from './south-road.js'
// The Soul Society layout: pure data and rules, shared by the renderer, the
// walker and the tests. One unit is one metre. East is +x, south is +z, north
// is -z. The scale is compressed: the city wall is 440 m across its radius, so
// a walk from one gate to the centre takes about a minute.

const { cos, sin, atan2, hypot, max, min, abs, PI } = Math

export const wall = { r: 440, high: 22, thick: 6, gap: 13 }
export const ring = 300 // the thirteen barracks stand on this radius
export const span = 1020 // the outer edge of the first twenty districts of each quadrant
export const edge = span + 40

/** Smooth step between two values. */
export const smooth = (x, a, b) => {
  const t = min(1, max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export const clamp = (x, a, b) => min(b, max(a, x))

// The four gates of the Seireitei wall. Each opens toward the centre.
export const gates = [
  { id: 'north', a: -PI / 2 },
  { id: 'east', a: 0 },
  { id: 'south', a: PI / 2 },
  { id: 'west', a: PI },
].map((g) => ({ ...g, x: wall.r * cos(g.a), z: wall.r * sin(g.a), yaw: g.a + PI }))

// Sōkyoku Hill is a rocky mesa at the centre. Senzaikyū, the white prison
// tower, stands on the rise to its west, joined by a bridge.
export const hill = { x: 0, z: 0, r: 58, top: 40 }
// The street-level flare and projecting rock ledges enclose the mesa.
const hillFoot = hill.r + 4.2
export const courtY = hill.top + 0.55
export const stand = {
  x: 43 * Math.SQRT1_2, z: -43 * Math.SQRT1_2, yaw: -PI / 4,
  w: 22, d: 14, batter: 0.9, post: 6.2,
}
export const bollards = Array.from({ length: 36 }, (_, i) => {
  const a = i * PI / 18
  return { x: cos(a) * (hill.r - 2.6), z: sin(a) * (hill.r - 2.6) }
})
export const prison = { x: -104, z: 0, r: 13, base: 16, top: 104 }
export const bridge = { x0: -58, x1: -91, z: 0, half: 4.5, y0: 40, y1: 16 }

// The Senkaimon stands on a raised courtyard atop a tower in the north-east.
export const senkaimon = { x: 150, z: -170, r: 40, top: 26, gate: 34, high: 44 }

const names = [
  'Commander',
  'Guard',
  'Third',
  'Fourth',
  'Fifth',
  'Sixth',
  'Seventh',
  'Eighth',
  'Ninth',
  'Tenth',
  'Eleventh',
  'Twelfth',
  'Thirteenth',
]
const hues = [
  0xe9e4d8, 0xf1e7c6, 0xd9d1c3, 0xf0d9cf, 0xe4e1ee, 0xd7e3d6, 0xe6d6c0, 0xdcd8c8, 0xefe8da,
  0xe0dbc7, 0xd8dfe5, 0xf1e1c2, 0xe9e0c9,
]
// The thirteen Gotei barracks. Division 1 is north; the rest follow clockwise.
// Each compound is 50 by 44 metres and its gate faces the centre.
export const barracks = Array.from({ length: 13 }, (_, k) => {
  const a = -PI / 2 + (k * 2 * PI) / 13
  const x = ring * cos(a),
    z = ring * sin(a)
  const side = abs(x) > abs(z) ? (x > 0 ? 'w' : 'e') : z > 0 ? 'n' : 's'
  return { number: k + 1, name: names[k], a, x, z, w: 50, d: 44, gate: side, hue: hues[k] }
})

// Compounds that are not on the ring. Each gate faces the centre.
export const compounds = [
  { id: 'central46', name: 'Central 46', x: -134, z: -134, w: 84, d: 74, gate: 'e' },
  { id: 'kuchiki', name: 'Kuchiki Manor', x: 134, z: 134, w: 84, d: 74, gate: 'w' },
  { id: 'academy', name: "Shin'ō Academy", x: -170, z: 332, w: 66, d: 48, gate: 'n' },
]

// Districts of the Rukongai. Each quadrant has 80 districts in the game; the
// first pass builds the nearest twenty of each, in five rings of four.
export const districts = []
for (const [q, from] of [
  ['NE', -PI / 2],
  ['SE', 0],
  ['SW', PI / 2],
  ['NW', PI],
])
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 4; k++) {
      const r = 500 + j * 120
      const a = from + ((k + 0.5) * PI) / 8
      const number = j * 4 + k + 1
      districts.push({
        id: q + number,
        quadrant: q,
        number,
        x: r * cos(a),
        z: r * sin(a),
        r,
        a,
        w: 104,
        d: 104,
      })
    }

/** Height of the ground at a point, in metres. Walking uses this. */
export function ground(x, z) {
  const d = hypot(x, z)
  let y = hill.top * (1 - smooth(d, hill.r - 2, hill.r + 2))
  const p = hypot(x - prison.x, z - prison.z)
  y = max(y, prison.base * (1 - smooth(p, prison.r + 10, prison.r + 22)))
  const s = hypot(x - senkaimon.x, z - senkaimon.z)
  y = max(y, senkaimon.top * (1 - smooth(s, senkaimon.r - 1, senkaimon.r + 2)))
  return y
}

// Beyond the playable ring the ground rises into the mountain mesh.
export function foothill(x, z) {
  const r = hypot(x, z)
  if (r <= edge + 8) return 0
  const f = min(1, (r - edge - 8) / 130)
  return f * f * (9 + sin(x * 0.014) * 5 + cos(z * 0.012) * 4 + sin((x + z) * 0.008) * 4)
}
export function mountainHeight(a, t) {
  const peak = (sin(a * 5 + 0.7) * 0.35 + cos(a * 11 - 0.4) * 0.3 +
    sin(a * 19 + 1.9) * 0.2 + cos(a * 29) * 0.12 + 0.95) *
    (1 - 0.55 * Math.pow(max(0, -sin(a)), 6))
  return Math.pow(sin(t * PI), 0.75) * (62 + peak * 115) - 6
}

// Interpolate the exact angular triangles used by the distant mountain ring.
export function backdrop(x, z) {
  let height = foothill(x, z)
  const angle = PI / 64
  const i = Math.floor(atan2(z, x) / angle)
  const a = i * angle, b = a + angle
  const u = (x * sin(b) - z * cos(b)) / sin(angle)
  const v = (z * cos(a) - x * sin(a)) / sin(angle)
  const step = (2150 - 1140) / 8
  const j = Math.floor((u + v - 1140) / step)
  if (j < 0 || j >= 8) return height
  const r = 1140 + j * step
  const t = (u + v - r) / step
  const low = mountainHeight(a, j / 8), high = mountainHeight(b, (j + 1) / 8)
  if (v / r <= 1 - t)
    height = max(height, low * (1 - t - v / r) + mountainHeight(a, (j + 1) / 8) * t + mountainHeight(b, j / 8) * v / r)
  else
    height = max(height, high * (t - u / (r + step)) + mountainHeight(b, j / 8) * (1 - t) +
      mountainHeight(a, (j + 1) / 8) * u / (r + step))
  return height
}

/** Solid boxes: compound walls, halls and the stone of the city wall. */
export const solids = []
export const compoundFoot = 2.35
const barriers = []
for (const { x, z } of bollards) barrier(x, z, 0, 0, 0, 0.72, 0.72, courtY + 1.55)
barrier(stand.x, stand.z, stand.yaw, 0, 0, stand.w + 2 * stand.batter,
  stand.d + 2 * stand.batter, courtY + 3.18)
for (const side of [-1, 1]) {
  barrier(stand.x, stand.z, stand.yaw, side * stand.post, 0, 3.6, 3.6, courtY + 45)
  barrier(stand.x, stand.z, stand.yaw, side * 10.2, -2.6, 1.6, 0.3, courtY + 14.9)
  barrier(stand.x, stand.z, stand.yaw, side * 8.6, 3.2, 2.4, 2.4, courtY + 4.5)
}
// Reserve the crossbeam span for the camera and flight above the raised plinth.
barrier(stand.x, stand.z, stand.yaw, 0, 0, 19.2, 2.6, courtY + 40.8)
export const approach = { start: 72, end: 43.2, width: 10.2, steps: 120 }
const courtHeight = senkaimon.top + 0.225
const drumRadius = senkaimon.r * 1.15
const terraceRadius = prison.r + 22

// Access to the raised court is through its south stair, between the two parapets.
function towerFloor(x, z, pad) {
  const u = abs(x - senkaimon.x), v = z - senkaimon.z
  if (u > drumRadius + pad || abs(v) > approach.start + pad) return 0
  const r = hypot(u, v)
  if (r < senkaimon.r - 2 - pad) return courtHeight
  const { start, end, width } = approach
  if (v > 0 && v <= start + pad && u < width / 2 - pad)
    return courtHeight * clamp((start - v) / (start - end), 0, 1)
  if (r < drumRadius + pad || (v > 0 && v < start + pad && u < width / 2 + 0.6 + pad)) return null
  return 0
}

for (const side of [-1, 1]) {
  const { x, z, gate, top, high } = senkaimon
  barrier(x, z, 0, side * gate / 2, 14, 10, 10, top + high)
  barrier(x, z, 0, side * (gate / 2 - 4.8), 14, 5.2, 0.7, top + high - 4.8)
  barrier(x, z, 0, side * (gate / 2 + 10), 6, 3, 3, top + 6)
  barrier(x, z, 0, side * (gate / 2 - 5.5), 20, 2.8, 2.8, top + 3)
}
for (const i of [4, 9]) {
  const t = (i + 0.5) / 14
  barrier(bridge.x0 + (bridge.x1 - bridge.x0) * t, bridge.z, 0, 0, 0, 3.6, bridge.half * 2 + 0.8,
    bridge.y0 + (bridge.y1 - bridge.y0) * t)
}
for (const g of gates)
  for (let radius = 92; radius <= 414; radius += 34)
    for (const side of [-1, 1])
      barrier(radius * cos(g.a), radius * sin(g.a), PI / 2 - g.a, side * 11.4, 0, 1.5, 1.5, 3.4)

function barrier(cx, cz, yaw, u, v, w, d, h, turn = 0) {
  const x = cx + u * cos(yaw) + v * sin(yaw)
  const z = cz - u * sin(yaw) + v * cos(yaw)
  barriers.push({ x, z, yaw: yaw + turn, w, d, h })
}

// Door leaves rotate about the jamb, not their centre.
function openLeaf(x, z, yaw, side, pivot, offset, length, depth, angle, height) {
  const u = side * (pivot - length / 2 * cos(angle))
  const v = offset - length / 2 * sin(angle)
  barrier(x, z, yaw, u, v, length, depth, height, -side * angle)
}

const box = (id, x0, x1, z0, z1, top) => solids.push({ id, x0, x1, z0, z1, top })

/**
 * A compound wall, open in one gap at the middle of the side named `gate`.
 * The walls are boxes, so they block a body and show from outside.
 */
function walled(id, cx, cz, w, d, gate, high = 3.4) {
  const x0 = cx - w / 2,
    x1 = cx + w / 2,
    z0 = cz - d / 2,
    z1 = cz + d / 2,
    t = compoundFoot / 2,
    g = wall.gap / 2
  // A run along x at height z, or along z at x, with a gap if this side has one.
  const run = (side, lo, hi, fixed, axis) => {
    if (gate !== side)
      return box(
        id + ':' + side,
        ...(axis === 'x' ? [lo, hi, fixed - t, fixed + t] : [fixed - t, fixed + t, lo, hi]),
        high,
      )
    const mid = (lo + hi) / 2
    box(
      id + ':' + side + 'a',
      ...(axis === 'x' ? [lo, mid - g, fixed - t, fixed + t] : [fixed - t, fixed + t, lo, mid - g]),
      high,
    )
    box(
      id + ':' + side + 'b',
      ...(axis === 'x' ? [mid + g, hi, fixed - t, fixed + t] : [fixed - t, fixed + t, mid + g, hi]),
      high,
    )
  }
  run('n', x0, x1, z0, 'x')
  run('s', x0, x1, z1, 'x')
  run('w', z0, z1, x0, 'z')
  run('e', z0, z1, x1, 'z')
  for (const x of [x0, x1])
    for (const z of [z0, z1]) barrier(x, z, 0, 0, 0, 3.8, 3.8, high)
  const [gx, gz, yaw] = {
    n: [cx, z0, PI], s: [cx, z1, 0], e: [x1, cz, PI / 2], w: [x0, cz, -PI / 2],
  }[gate]
  const half = g - 0.3
  for (const side of [-1, 1]) {
    barrier(gx, gz, yaw, side * (half + 0.4), 0, 4.3, 5.1, high)
    openLeaf(gx, gz, yaw, side, half - 0.65, -0.3, 4.2, 0.26, 1.18, 4.85)
    barrier(gx, gz, yaw, side * (half + 2.4), 3.4, 1.4, 1.4, 3)
  }
}

for (const b of barracks) {
  walled('div' + b.number, b.x, b.z, b.w, b.d, b.gate)
  // The hall stands at the back of the compound, away from the gate.
  const onX = b.gate === 'e' || b.gate === 'w'
  const back = b.gate === 'n' || b.gate === 'w' ? 1 : -1
  const hx = onX ? b.x + back * 10 : b.x
  const hz = onX ? b.z : b.z + back * 9
  const hw = onX ? 14 : 30,
    hd = onX ? 26 : 14
  box('div' + b.number + ':hall', hx - hw / 2, hx + hw / 2, hz - hd / 2, hz + hd / 2, 9)
}
for (const c of compounds) {
  walled(c.id, c.x, c.z, c.w, c.d, c.gate)
  // Half-extents of each rotated hall including the battered stone foundation.
  const [u, v] = { central46: [10.9, 13.9], kuchiki: [10.25, 14.25], academy: [14.25, 10.25] }[c.id]
  box(c.id + ':hall', c.x - u, c.x + u, c.z - v, c.z + v, 12)
}

// Each gate is an opening 24 metres wide, flanked by two towers of 10 metres.
export const gapHalf = 12
for (const g of gates) {
  const vertical = abs(g.x) > abs(g.z)
  for (const s of [-1, 1]) {
    const o = gapHalf + 5
    const x = g.x + (vertical ? 0 : s * o)
    const z = g.z + (vertical ? s * o : 0)
    box('gate:' + g.id + s, x - 6.7, x + 6.7, z - 6.7, z + 6.7, 30)
    const yaw = atan2(-cos(g.a), -sin(g.a))
    openLeaf(g.x, g.z, yaw, s, gapHalf - 0.5, -1.6, 10.4, 0.55, 1.25, 19.3)
    for (const v of [-9.8, 9.8])
      barrier(g.x, g.z, yaw, s * (gapHalf + 1.8), v, 2.1, 2.1, 4.5)
  }
}

// The city wall, a ring of stone, open at the four gates.
export const wallRing = []
for (let i = 0; i < 240; i++) {
  const a0 = (i / 240) * 2 * PI,
    a1 = ((i + 1) / 240) * 2 * PI,
    mid = (a0 + a1) / 2
  if (gates.some((g) => abs(atan2(sin(g.a - mid), cos(g.a - mid))) * wall.r < gapHalf)) continue
  const r = wall.r
  wallRing.push({ x0: r * cos(a0), z0: r * sin(a0), x1: r * cos(a1), z1: r * sin(a1) })
}

export const districtHouses = []
export const districtWells = []
{
  let hSeed = 11
  const hRnd = () => (hSeed = (hSeed * 16807) % 2147483647) / 2147483647
  for (const d of districts) {
    const inner = d.number <= 8
    // Keep the exact district centre (d.x, d.z) clear for tests & open courtyard circulation.
    districtWells.push({ id: `well:${d.id}`, x: d.x - 10, z: d.z - 8, r: 2.35, inner, a: d.a })
    for (let row = -1; row <= 1; row++)
      for (let col = -1; col <= 1; col++) {
        if (!row && !col) continue
        const x = d.x + col * 32
        const z = d.z + row * 32
        const w = (inner ? 18 : 15.5) + hRnd() * 3.5
        const depth = (inner ? 10.5 : 9.5) + hRnd() * 2.5
        const h = (inner ? 6.2 : 5.4) + hRnd() * 1.6
        const yaw = atan2(d.x - x, d.z - z) + (inner ? 0 : (hRnd() - 0.5) * 0.14)
        districtHouses.push({
          id: `house:${d.id}:${row}_${col}`,
          district: d.id,
          inner,
          x,
          z,
          w,
          d: depth,
          h,
          yaw,
          doorW: 3.4,
          wallT: 0.45,
          seed: Math.floor(hRnd() * 100000),
        })
      }
  }
}

export const cityResidences = []
{
  let cSeed = 47
  const cRnd = () => (cSeed = (cSeed * 16807) % 2147483647) / 2147483647
  const rings = [
    { r: 138, count: 24, wBase: 14, dBase: 10, ornateChance: 0.45 },
    { r: 178, count: 32, wBase: 16, dBase: 11, ornateChance: 0.55 },
    { r: 216, count: 38, wBase: 15, dBase: 10, ornateChance: 0.35 },
    { r: 350, count: 56, wBase: 16, dBase: 11, ornateChance: 0.3 },
    { r: 392, count: 64, wBase: 15, dBase: 10, ornateChance: 0.2 },
  ]
  const clearCitySpot = (x, z, pad) => {
    const r = hypot(x, z)
    if (r > wall.r - pad - 18 || r < hill.r + pad + 26) return false
    if (abs(x) < 22 + pad || abs(z) < 22 + pad) return false
    if (r > 240 - pad && r < 270 + pad) return false
    if (hypot(x - prison.x, z - prison.z) < prison.r + pad + 32) return false
    if (hypot(x - senkaimon.x, z - senkaimon.z) < senkaimon.r + pad + 22) return false
    if (abs(x - senkaimon.x) < 16 + pad && z > senkaimon.z && z < senkaimon.z + 110) return false
    for (const b of barracks)
      if (abs(x - b.x) < b.w / 2 + pad + 10 && abs(z - b.z) < b.d / 2 + pad + 10) return false
    for (const c of compounds)
      if (abs(x - c.x) < c.w / 2 + pad + 14 && abs(z - c.z) < c.d / 2 + pad + 14) return false
    return true
  }
  for (const ringDef of rings) {
    for (let i = 0; i < ringDef.count; i++) {
      const a = (i / ringDef.count) * 2 * PI + (cRnd() - 0.5) * 0.04
      const rad = ringDef.r + (cRnd() - 0.5) * 8
      const x = cos(a) * rad
      const z = sin(a) * rad
      const w = ringDef.wBase + cRnd() * 5
      const d = ringDef.dBase + cRnd() * 3
      const pad = hypot(w, d) * 0.52 + 2.5
      if (!clearCitySpot(x, z, pad)) continue
      const h = 5.2 + cRnd() * 2.1
      const yaw = atan2(-x, -z)
      const ornate = cRnd() < ringDef.ornateChance
      const warm = cRnd() >= 0.6
      const darkRoof = cRnd() >= 0.5
      cityResidences.push({ id: `res:${cityResidences.length}`, x, z, w, d, h, yaw, ornate, warm, darkRoof })
    }
  }
}

// The camera samples hundreds of points per frame. Index each building in
// every cell its rotated footprint can touch, including four metres of pad.
// Larger queries fall back to the full list and keep the same precise tests.
function neighborhood(items) {
  const cells = new Map()
  const cell = (v) => Math.floor(v / 32)
  const key = (i, j) => i * 128 + j
  const empty = []
  for (const item of items) {
    const radius = hypot(item.w / 2 + 4, item.d / 2 + 4)
    for (let i = cell(item.x - radius); i <= cell(item.x + radius); i++)
      for (let j = cell(item.z - radius); j <= cell(item.z + radius); j++) {
        const k = key(i, j)
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(item)
      }
  }
  return (x, z, pad) => pad > 4 ? items : (cells.get(key(cell(x), cell(z))) ?? empty)
}
const housesNear = neighborhood(districtHouses)
export const districtFences = []
for (const district of districts) {
  const inner = district.number <= 8
  for (const u of [-43, 43])
    for (const v of [-22, 22]) {
      const x = district.x + u, z = district.z + v
      districtFences.push({ x, z, inner, w: 0.25, d: 32, h: inner ? 1.65 : 1.05, yaw: 0 })
    }
}
barriers.push(...districtFences)
for (const house of districtHouses)
  if (house.inner)
    for (const side of [-1, 1])
      barrier(house.x, house.z, house.yaw, side * (house.doorW / 2 + 0.85), house.d / 2 + 1.15, 0.24, 0.24, 3.48)

export function gardenWall(w, d) {
  return { z: -d / 2 - 1.2, w: w + 2.4, depth: 0.8, height: 2.66 }
}
for (const r of cityResidences) {
  barrier(r.x, r.z, r.yaw, 0, 0, r.w + 1, r.d + 1, r.h)
  barrier(r.x, r.z, r.yaw, r.w / 2 + 0.7, r.d / 2 + 1.8, 1.1, 1.1, 2.4)
  barrier(r.x, r.z, r.yaw, 0, r.d / 2 + 0.55, r.w * 0.62, 1.2, 0.66)
  const rear = gardenWall(r.w, r.d)
  barrier(r.x, r.z, r.yaw, 0, rear.z, rear.w, rear.depth, rear.height)
}
export const south = southRoad()
for (const { x, z, kind, scale } of south.trees) {
  const w = (kind === 'oak' ? 0.84 : 0.94) * scale
  barrier(x, z, 0, 0, 0, w, w, (kind.startsWith('pine') ? 14 : 8) * scale)
}
for (const { x, z } of south.lanterns) barrier(x, z, 0, 0, 0, 1.42, 1.42, 3.1)
for (const { x, z, length } of south.rails) barrier(x, z, 0, 0, 0, 0.34, length + 0.33, 1.19)
for (const { x, z } of south.boards) barrier(x, z, -Math.sign(x) * 0.71, 0, 0, 3.32, 0.52, 3.8)
const barriersNear = neighborhood(barriers)
function barrierTop(x, z, pad) {
  let top = 0
  for (const item of barriersNear(x, z, pad)) {
    const [u, v] = toLocal(x, z, item.x, item.z, item.yaw)
    if (abs(u) < item.w / 2 + pad && abs(v) < item.d / 2 + pad) top = max(top, item.h)
  }
  return top
}

// Wall chords deviate from the circle by less than 4 cm.
function touchesWall(x, z, pad) {
  const radius = (wall.thick + 2.8) / 2 + pad
  if (abs(hypot(x, z) - wall.r) > radius + 0.04) return false
  for (const p of wallRing) {
    const dx = p.x1 - p.x0,
      dz = p.z1 - p.z0,
      len2 = dx * dx + dz * dz,
      t = clamp(((x - p.x0) * dx + (z - p.z0) * dz) / len2, 0, 1)
    if (hypot(x - (p.x0 + dx * t), z - (p.z0 + dz * t)) < radius) return true
  }
  return false
}

/** Transform world point (x, z) into local box coordinates (lx, lz) for an entity rotated by yaw. */
function toLocal(x, z, cx, cz, yaw) {
  const dx = x - cx
  const dz = z - cz
  const c = cos(yaw)
  const s = sin(yaw)
  // Inverse of Three.js Y rotation (x' = c*x + s*z, z' = -s*x + c*z)
  return [dx * c - dz * s, dx * s + dz * c]
}

// The deck runs along local Z. Use the same polygon and segmented arch for
// drawing and walking, including the two flat stone approaches.
export const garden = { x: 154, z: 114, level: 0.22, bed: 0.08 }
export const moonBridge = {
  x: garden.x - 0.5, z: garden.z + 0.2, y: 0.28, yaw: 0.45,
  span: 24.4, width: 2.8, archH: 2.35, segments: 24,
}
export const bankRadius = (a) => 11.5 + sin(a * 2 + 0.5) * 2.4 + cos(a * 3 - 0.8) * 1.4
export const archRise = (t) => moonBridge.archH * sin(PI * t)

export const gravelRadius = (a) => 16.5 + sin(a * 2 + 0.5) * 2.2 + cos(a * 3 - 0.8) * 1.2
export const shoreRocks = []
{
  const { x: px, z: pz } = garden
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2
    // Bridge lies along yaw=0.45 rad from center (ends near PI/2 - 0.45 and -PI/2 - 0.45)
    const d1 = Math.abs(Math.atan2(sin(a - 1.12), cos(a - 1.12)))
    const d2 = Math.abs(Math.atan2(sin(a - (1.12 + PI)), cos(a - (1.12 + PI))))
    if (d1 < 0.42 || d2 < 0.42) continue
    const rad = bankRadius(a) + 0.3
    const bx = px + cos(a) * rad * 1.15
    const bz = pz + sin(a) * rad * 0.88
    const sc = 0.72 + ((i * 7) % 5) * 0.18
    shoreRocks.push({ i, bx, bz, sc })
  }
}

function gardenFloor(x, z, pad, camera = false) {
  const b = moonBridge
  const [across, along] = toLocal(x, z, b.x, b.z, b.yaw)
  if (abs(along) <= b.span / 2) {
    const rail = abs(across) > b.width / 2 - 0.21 - pad
    if (abs(across) <= b.width / 2 + pad) {
      if (rail && !camera) return null
      const segment = (along / b.span + 0.5) * b.segments
      const i = Math.floor(segment)
      const from = archRise(i / b.segments)
      return b.y + (rail ? 1.12 : 0) + from + (archRise((i + 1) / b.segments) - from) * (segment - i)
    }
  } else if (abs(along) <= b.span / 2 + 1.4 && abs(across) < b.width / 2 + 0.25) {
    return b.y
  }
  for (const { bx, bz, sc } of shoreRocks)
    if (hypot((x - bx) / (1.25 * sc + pad), (z - bz) / (0.95 * sc + pad)) < 1) return camera ? sc * 0.9 : null
  // The gravel continues under the water. Only the rails and rocks obstruct wading.
  const u = (x - garden.x) / 1.16
  const v = (z - garden.z) / 0.9
  return hypot(u, v) < gravelRadius(atan2(v, u)) ? garden.bed : 0
}

const inGarden = (x, z) => abs(x - garden.x) < 24 && abs(z - garden.z) < 19

/** True where a body of radius `pad` cannot stand. */
export function blocked(x, z, pad = 0.34) {
  const d = hypot(x, z)
  if (inGarden(x, z) && gardenFloor(x, z, pad) === null) return true
  // A solid rim separates the summit from the street. Flight can clear it.
  if (d < hillFoot + pad) return d >= hill.r - pad || barrierTop(x, z, pad) > 0
  if (d > edge) return true
  if (towerFloor(x, z, pad) === null) return true
  if (hypot(x - prison.x, z - prison.z) < terraceRadius + pad) return true
  for (const s of solids)
    if (s.top > 0.6 && x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad)
      return true
  if (touchesWall(x, z, pad)) return true
  // Rukongai courtyard wells are solid stone curbs.
  for (const wl of districtWells)
    if (abs(x - wl.x) < wl.r + pad && hypot(x - wl.x, z - wl.z) < wl.r + pad) return true
  // Rukongai houses: SOLID perimeter walls with open front doorways into furnished interiors!
  for (const hs of housesNear(x, z, pad)) {
    const [lx, lz] = toLocal(x, z, hs.x, hs.z, hs.yaw)
    const hw = hs.w / 2
    const hd = hs.d / 2
    const t = hs.wallT
    if (abs(lx) > hw + pad || abs(lz) > hd + pad) continue
    // Back wall
    if (lz < -hd + t + pad && lz > -hd - pad) return true
    // Left & right side walls
    if (lx < -hw + t + pad && lx > -hw - pad) return true
    if (lx > hw - t - pad && lx < hw + pad) return true
    // Front wall — open doorway centered at lx = 0!
    if (lz > hd - t - pad && lz < hd + pad && abs(lx) > hs.doorW / 2 - pad) return true
    // Interior irori hearth / low table obstacle slightly behind centre
    if (abs(lx) < 1.1 + pad && lz > -1.35 - pad && lz < 0.75 + pad) return true
  }
  return barrierTop(x, z, pad) > 0
}

/** Keep each collision sample shorter than a fence even during a lunge. */
export function slide(x, z, dx, dz) {
  const steps = Math.ceil(max(abs(dx), abs(dz)) / 0.16)
  for (let i = 0; i < steps; i++) {
    const u = x + dx / steps, v = z + dz / steps
    const limit = footing(x, z) + 0.5
    if (dx && !blocked(u, z) && footing(u, z) < limit) x = u
    if (dz && !blocked(x, v) && footing(x, v) < limit) z = v
  }
  return [x, z]
}

/** The compound wall, hall or stone a point stands in, if any. */
export function within(x, z) {
  for (const s of solids) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) return s.id
  return null
}

/** Where a walker comes through a gate: just inside it, facing the centre. */
export function gate(id) {
  const g = gates.find((item) => item.id === id) ?? gates[0]
  return { x: g.x - 10 * cos(g.a), z: g.z - 10 * sin(g.a), yaw: g.yaw }
}

/** The stops of the map: where a traveler may appear (yaw = camera heading: 0 north, PI south). */
export const stops = [
  { id: 'gate', name: 'Seireitei North Gate', x: 0, z: -wall.r + 22, yaw: PI },
  { id: 'centre', name: 'Sōkyoku Hill', x: 0, z: 96, yaw: 0 },
  { id: 'senzaikyu', name: 'Senzaikyū Prison Tower', x: -104, z: 54, yaw: 0 },
  { id: 'senkaimon', name: 'Senkaimon Gate', x: senkaimon.x, z: senkaimon.z + 88, yaw: 0 },
  {
    id: 'barracks',
    name: 'First Division barracks',
    x: barracks[0].x,
    z: barracks[0].z + 40,
    yaw: 0,
  },
  { id: 'div4', name: 'Fourth Division · Medical', x: barracks[3].x - 36, z: barracks[3].z, yaw: -PI / 2 },
  { id: 'div6', name: 'Sixth Division · Noble', x: barracks[5].x - 36, z: barracks[5].z, yaw: -PI / 2 },
  { id: 'div12', name: 'Twelfth Division · Research', x: barracks[11].x + 36, z: barracks[11].z + 18, yaw: Math.atan2(36, 18) },
  { id: 'central46', name: 'Central 46', x: -82, z: -134, yaw: PI / 2 },
  { id: 'kuchiki', name: 'Kuchiki Manor', x: 82, z: 134, yaw: -PI / 2 },
  { id: 'academy', name: "Shin'ō Academy", x: -170, z: 298, yaw: PI },
  { id: 'east-gate', name: 'Seireitei East Gate', x: wall.r - 22, z: 0, yaw: PI / 2 },
  { id: 'south-gate', name: 'Seireitei South Gate', x: 0, z: wall.r - 22, yaw: 0 },
  { id: 'west-gate', name: 'Seireitei West Gate', x: -wall.r + 22, z: 0, yaw: -PI / 2 },
  {
    id: 'rukongai',
    name: 'Rukongai, NE District 1',
    x: districts[0].x + 12,
    z: districts[0].z + 18,
    yaw: 0.65,
  },
  {
    id: 'rukongai-sw',
    name: 'Rukongai, SW District 1',
    x: districts[40].x + 12,
    z: districts[40].z + 18,
    yaw: 0.65,
  },
]

/** The stop nearest a point. */
export function nearest(x, z) {
  if (hypot(x, z) <= hill.r) return stops.find((s) => s.id === 'centre')
  let best = stops[0],
    bd = Infinity
  for (const s of stops) {
    const d = hypot(s.x - x, s.z - z)
    if (d < bd) [best, bd] = [s, d]
  }
  return best
}

/** The height a body stands on: terrain ground plus raised doma / tatami floors inside Rukongai houses. */
export function footing(x, z) {
  if (hypot(x, z) <= hill.r) return courtY
  if (inGarden(x, z)) return gardenFloor(x, z, 0) ?? 0
  const base = towerFloor(x, z, 0) || ground(x, z)
  if (hypot(x, z) < wall.r) return base
  for (const hs of housesNear(x, z, 0)) {
    const [lx, lz] = toLocal(x, z, hs.x, hs.z, hs.yaw)
    const hw = hs.w / 2
    const hd = hs.d / 2
    if (abs(lx) < hw - hs.wallT * 0.5 && abs(lz) < hd - hs.wallT * 0.5) {
      const target = hs.inner ? 0.44 : 0.36
      // Smooth entry ramp across the doma threshold so walking indoors never snaps or vibrates.
      if (lz > hd - 2.6) {
        const t = clamp((hd - hs.wallT * 0.5 - lz) / (2.6 - hs.wallT * 0.5), 0, 1)
        return base + target * (t * 0.55 + 0.45)
      }
      return base + target
    }
  }
  return base
}

/** Height of the top of the wall or hall at a point, or null in the open. */
export function topAt(x, z, pad = 0) {
  const radius = hypot(x, z)
  if (radius < hillFoot + pad)
    return max(radius <= hill.r + 0.55 + pad ? courtY : hill.top, barrierTop(x, z, pad))
  if (hypot(x - prison.x, z - prison.z) < terraceRadius + pad) return prison.base
  let top = inGarden(x, z) ? gardenFloor(x, z, pad, true) : towerFloor(x, z, pad) ?? courtHeight
  for (const well of districtWells)
    if (abs(x - well.x) < well.r + pad && hypot(x - well.x, z - well.z) < well.r + pad) return 3.5
  for (const s of solids)
    if (x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad && s.top > 0.6)
      top = top === null ? s.top : max(top, s.top)
  if (touchesWall(x, z, pad)) top = max(top ?? 0, wall.high)
  for (const hs of housesNear(x, z, pad)) {
    const [lx, lz] = toLocal(x, z, hs.x, hs.z, hs.yaw)
    const hw = hs.w / 2
    const hd = hs.d / 2
    if (abs(lx) < hw + pad && abs(lz) < hd + pad) {
      const t = hs.wallT + pad
      const onBack = lz < -hd + t
      const onSide = abs(lx) > hw - t
      const onFront = lz > hd - t && abs(lx) > hs.doorW / 2 - pad
      if (onBack || onSide || onFront) top = top === null ? hs.h : max(top, hs.h)
    }
  }
  return max(top ?? 0, barrierTop(x, z, pad)) || null
}

// The walker can pass under gates and enter homes. For flight reserve the
// whole roof footprint, including its overhang, until the rider clears it.
const estates = [...barracks, ...compounds]
const roofsNear = neighborhood([
  ...districtHouses.map((h) => ({ ...h, h: h.h + 5 })),
  ...cityResidences.map((r) => ({ ...r, h: r.h + (r.ornate ? 7 : 4) })),
])
// Lintels are ceilings only inside a passage. Clearance is measured to
// the underside so a flyer can pass below or cross above the same arch.
export function overhead(x, z, cameraFeet) {
  const ax = abs(x), az = abs(z)
  const dist = hypot(x - prison.x, z - prison.z)
  // The camera starts lowering before a passage and recovers on the way
  // out. The physical ceiling still stops exactly at the edge of the roof.
  let cover = Infinity
  function lintel(gap, height) {
    if (cameraFeet === undefined) {
      if (gap < 0) cover = min(cover, height)
    } else if (cameraFeet <= height - 2.1) {
      cover = min(cover, height + max(0, gap) * 0.65)
    }
  }
  lintel(max(15.3 - dist, dist - 22), prison.base + prison.top - 9)
  lintel(max(abs(max(ax, az) - wall.r) - 11, min(ax, az) - 9.8), 17.25)
  lintel(max(abs(x - senkaimon.x) - 9, abs(z - senkaimon.z - 14) - 11.5),
    senkaimon.top + senkaimon.high - 4)
  const margin = cameraFeet === undefined ? 0 : 24
  if (max(ax, az) < 80 - margin || max(ax, az) > 365 + margin) return cover
  for (const c of estates) {
    const u = x - c.x, v = z - c.z
    const onX = c.gate === 'e' || c.gate === 'w'
    const sign = c.gate === 'w' || c.gate === 'n' ? -1 : 1
    const offset = sign * (onX ? c.w : c.d) / 2
    lintel(max(abs(onX ? v : u) - 4.4, abs((onX ? u : v) - offset) - 5), 5.35)
  }
  return cover
}

export function airFloor(x, z, y = Infinity) {
  let floor = footing(x, z)
  const r = hypot(x, z)
  if (r > edge) return Infinity
  const ceiling = overhead(x, z)
  if (ceiling < Infinity && y < ceiling && !blocked(x, z)) return floor
  if (r < hillFoot + 1) return max(courtY, barrierTop(x, z, 0.34))
  const tower = hypot(x - prison.x, z - prison.z)
  if (tower < 22) return prison.base + prison.top + 21
  if (tower < terraceRadius + 0.4) floor = max(floor, prison.base + 3)
  if (x >= bridge.x1 && x <= bridge.x0 && abs(z - bridge.z) < bridge.half + 0.6)
    floor = max(floor, bridge.y0 + 2)
  if (abs(x - senkaimon.x) < 30 && abs(z - senkaimon.z - 14) < 12)
    floor = max(floor, senkaimon.top + senkaimon.high + 14)
  if (abs(r - wall.r) < 11 && min(abs(x), abs(z)) < 26) floor = max(floor, 38)
  if (ceiling < Infinity) floor = max(floor, 13)
  for (const h of roofsNear(x, z, 2)) {
    const [u, v] = toLocal(x, z, h.x, h.z, h.yaw)
    if (abs(u) <= h.w / 2 + 2 && abs(v) <= h.d / 2 + 2) floor = max(floor, h.h)
  }
  for (const s of solids)
    if (s.id.endsWith(':hall') && x > s.x0 - 4 && x < s.x1 + 4 && z > s.z0 - 4 && z < s.z1 + 4)
      floor = max(floor, 30)
  const obstacle = topAt(x, z, 0.34) ?? 0
  return max(floor, obstacle > floor + 0.01 ? obstacle + 2 : floor)
}
