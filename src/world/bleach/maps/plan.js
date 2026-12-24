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

/** Solid boxes: compound walls, halls and the stone of the city wall. */
export const solids = []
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
    t = wall.thick / 2,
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
  box(c.id + ':hall', c.x - 14, c.x + 14, c.z - 10, c.z + 10, 12)
}

// Each gate is an opening 24 metres wide, flanked by two towers of 10 metres.
export const gapHalf = 12
for (const g of gates) {
  const vertical = abs(g.x) > abs(g.z)
  for (const s of [-1, 1]) {
    const o = gapHalf + 5
    if (vertical) box('gate:' + g.id + s, g.x - 6, g.x + 6, g.z + s * o - 5, g.z + s * o + 5, 30)
    else box('gate:' + g.id + s, g.x + s * o - 5, g.x + s * o + 5, g.z - 6, g.z + 6, 30)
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

/** Transform world point (x, z) into local box coordinates (lx, lz) for an entity rotated by yaw. */
function toLocal(x, z, cx, cz, yaw) {
  const dx = x - cx
  const dz = z - cz
  const c = cos(yaw)
  const s = sin(yaw)
  // Inverse of Three.js Y rotation (x' = c*x + s*z, z' = -s*x + c*z)
  return [dx * c - dz * s, dx * s + dz * c]
}

/** True where a body of radius `pad` cannot stand. */
export function blocked(x, z, pad = 0.34) {
  const d = hypot(x, z)
  if (d < hill.r + pad) return true
  if (d > edge) return true
  if (hypot(x - senkaimon.x, z - senkaimon.z) < senkaimon.r + pad) return true
  if (hypot(x - prison.x, z - prison.z) < prison.r + pad) return true
  for (const s of solids)
    if (s.top > 0.6 && x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad)
      return true
  for (const p of wallRing) {
    const dx = p.x1 - p.x0,
      dz = p.z1 - p.z0,
      len2 = dx * dx + dz * dz,
      t = clamp(((x - p.x0) * dx + (z - p.z0) * dz) / len2, 0, 1)
    if (hypot(x - (p.x0 + dx * t), z - (p.z0 + dz * t)) < wall.thick / 2 + pad) return true
  }
  // Rukongai courtyard wells are solid stone curbs.
  for (const wl of districtWells)
    if (hypot(x - wl.x, z - wl.z) < wl.r + pad) return true
  // Rukongai houses: SOLID perimeter walls with open front doorways into furnished interiors!
  for (const hs of districtHouses) {
    if (hypot(x - hs.x, z - hs.z) > max(hs.w, hs.d) * 0.62 + pad) continue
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
  // Seireitei residential city blocks: solid building footprints so players never pass through walls.
  for (const res of cityResidences) {
    if (hypot(x - res.x, z - res.z) > max(res.w, res.d) * 0.62 + pad) continue
    const [lx, lz] = toLocal(x, z, res.x, res.z, res.yaw)
    if (abs(lx) < res.w / 2 + pad && abs(lz) < res.d / 2 + pad) return true
  }
  return false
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
  const base = ground(x, z)
  for (const hs of districtHouses) {
    if (hypot(x - hs.x, z - hs.z) > max(hs.w, hs.d) * 0.62) continue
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
  let top = null
  for (const s of solids)
    if (x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad && s.top > 0.6)
      top = top === null ? s.top : max(top, s.top)
  for (const p of wallRing) {
    const dx = p.x1 - p.x0,
      dz = p.z1 - p.z0,
      len2 = dx * dx + dz * dz,
      t = clamp(((x - p.x0) * dx + (z - p.z0) * dz) / len2, 0, 1)
    if (hypot(x - (p.x0 + dx * t), z - (p.z0 + dz * t)) < wall.thick / 2 + pad)
      top = top === null ? wall.high : max(top, wall.high)
  }
  for (const hs of districtHouses) {
    if (hypot(x - hs.x, z - hs.z) > max(hs.w, hs.d) * 0.62 + pad) continue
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
  for (const res of cityResidences) {
    if (hypot(x - res.x, z - res.z) > max(res.w, res.d) * 0.62 + pad) continue
    const [lx, lz] = toLocal(x, z, res.x, res.z, res.yaw)
    if (abs(lx) < res.w / 2 + pad && abs(lz) < res.d / 2 + pad)
      top = top === null ? res.h : max(top, res.h)
  }
  return top
}
