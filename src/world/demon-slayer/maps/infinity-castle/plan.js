// Infinity Castle: decks, ramps, solids and ferries in metres. East is +x and
// south is +z. Feet, camera, people and the drawn boards all read this file.
// The layout is original. See docs/infinity-castle-plan.md.
const { sin, cos, hypot, abs, max, min, PI } = Math
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export function random(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}
/** How far feet can step up or down without a jump. */
export const stride = 0.55

// Rooms and galleries. `r` makes a round deck.
export const decks = [
  { id: 'gate', x: 0, z: 122, w: 24, d: 20, y: 0 },
  { id: 'causeway', x: 0, z: 103, w: 6, d: 20, y: 0 },
  { id: 'court', x: 0, z: 72, w: 48, d: 48, y: 0 },
  { id: 'loom', x: 0, z: 0, w: 48, d: 46, y: 8 },
  { id: 'west', x: -42, z: 6, w: 40, d: 5, y: 8 },
  { id: 'dye', x: -80, z: 6, w: 40, d: 44, y: 8 },
  { id: 'lotusWalk', x: -121.25, z: 6, w: 43.5, d: 10.6, y: 8 },
  { id: 'doma', x: -183.5, z: 6, w: 44, d: 44, y: 15.6 },
  { id: 'east', x: 41, z: 6, w: 38, d: 5, y: 8 },
  { id: 'garden', x: 80, z: 6, w: 46, d: 46, y: 8 },
  { id: 'landing', x: 0, z: -64, w: 10, d: 20, y: 18 },
  { id: 'reeds', x: 0, z: -78, w: 104, d: 9, y: 18 },
  { id: 'library', x: -74, z: -78, r: 25, y: 18 },
  { id: 'pattern', x: 74, z: -78, w: 50, d: 50, y: 18 },
  { id: 'attic', x: 0, z: -128, w: 30, d: 36, y: 30 },
  { id: 'gallery', x: 0, z: -271, w: 7.6, d: 250.4, y: 30 },
]
/**
 * The Endless Corridor is made of equal bays. Past `turn` the traveler is set
 * back a whole number of bays, so walking on never reaches an end.
 */
export const gallery = { bay: 12, z: -152, turn: -340, back: 96, bays: 40 }
export const endless = (x, z, y) =>
  z < gallery.turn && abs(y - 30) < 6 && abs(x) < 6 ? gallery.back : 0
export const deck = Object.fromEntries(decks.map((d) => [d.id, d]))
// Ramps run along z, from the first end to the second. Each end lies just
// inside its deck, so no lip is higher than a step.
export const ramps = [
  { id: 'warp', x: 0, w: 6, z0: 48.5, y0: 0, z1: 22.7, y1: 8 },
  { id: 'cloth', x: 0, w: 6, z0: -22.7, y0: 8, z1: -54.3, y1: 18 },
  { id: 'weights', x: 0, w: 5, z0: -82.2, y0: 18, z1: -110.3, y1: 30 },
  { id: 'domaStair', axis: 'x', z: 6, w: 10.6, x0: -142.6, y0: 8, x1: -161.6, y1: 15.6 },
]
const over = (d, x, z, pad = 0) =>
  d.r
    ? hypot(x - d.x, z - d.z) <= d.r + pad
    : abs(x - d.x) <= d.w / 2 + pad && abs(z - d.z) <= d.d / 2 + pad
const slope = (r, x, z) => {
  if (r.axis === 'x') {
    const t = (x - r.x0) / (r.x1 - r.x0)
    return abs(z - r.z) <= r.w / 2 && t >= 0 && t <= 1 ? lerp(r.y0, r.y1, t) : null
  }
  const t = (z - r.z0) / (r.z1 - r.z0)
  return abs(x - r.x) <= r.w / 2 && t >= 0 && t <= 1 ? lerp(r.y0, r.y1, t) : null
}

// Ferries: rooms that slide through the castle. They wait, cross and return.
export const ferries = [
  {
    id: 'tide',
    name: 'Drifting room',
    from: [-27, 0, 72],
    to: [-80, 8, 31],
    r: 3.3,
    wait: 7,
    cross: 13,
    at: 0,
    // It climbs clear of the lotus pond before it gets there.
    rise: 0.45,
  },
  {
    id: 'dawn',
    name: 'Rising room',
    from: [80, 8, -20],
    to: [80, 18, -50],
    r: 3.3,
    wait: 7,
    cross: 9,
    at: 5,
  },
]
/** Where a ferry is at time t: position, and whether it stands at a dock. */
export function ferryAt(f, t) {
  const lap = 2 * (f.wait + f.cross),
    k = (t + f.at) % lap
  const u =
    k < f.wait
      ? 0
      : k < f.wait + f.cross
        ? smooth(k, f.wait, f.wait + f.cross)
        : k < 2 * f.wait + f.cross
          ? 1
          : 1 - smooth(k, 2 * f.wait + f.cross, lap)
  return {
    x: lerp(f.from[0], f.to[0], u),
    y: lerp(f.from[1], f.to[1], f.rise ? smooth(u, 0, f.rise) : u),
    z: lerp(f.from[2], f.to[2], u),
    u,
    docked: u === 0 || u === 1,
  }
}

/** The highest surface at or below the feet, or null over the open mist. */
export function surface(x, z, y = Infinity, carriers = []) {
  let best = null
  const take = (h) => {
    if (h !== null && h <= y + stride && (best === null || h > best)) best = h
  }
  for (const d of decks) if (over(d, x, z)) take(d.y)
  for (const r of ramps) take(slope(r, x, z))
  for (const c of carriers) if (hypot(x - c.x, z - c.z) <= c.r) take(c.y)
  return best
}

// ---- Things that stand on the decks ----
export const solids = []
const box = (x, z, w, d, y, h, o) => solids.push({ x, z, w: w / 2, d: d / 2, y, top: y + h, ...o })
const post = (x, z, r, y, h, o) => solids.push({ x, z, r, y, top: y + h, ...o })
/** The Hall of Pillars: two rows each side of the aisle. */
export const columns = [-18, -9, 9, 18].flatMap((x) => [55, 63, 81, 89].map((z) => [x, z]))
// Each pillar is as wide as the stone it stands on, corners and all.
for (const [x, z] of columns) box(x, z, 2, 2, 0, 13)
/** The Crimson Hall's lacquered posts. */
export const redPosts = [-20, 20].flatMap((u) => [-20, -10, 10, 20].map((v) => [80 + u, 6 + v]))
for (const [x, z] of redPosts) box(x, z, 1.4, 1.4, 8, 9)
/** Doma's Lotus Hall colossal crimson pillars & raised gilded lotus throne dais. */
export const domaColumns = [-170, -180, -190, -198].flatMap((x) => [-8, 20].map((z) => [x, z]))
for (const [x, z] of domaColumns) post(x, z, 0.95, 15.6, 15)
export const domaDais = { x: -199.5, z: 6, w: 8.4, d: 14, y: 15.6, h: 2.8 }
box(domaDais.x, domaDais.z, domaDais.w, domaDais.d, domaDais.y, domaDais.h)
// Gate pillars framing Doma's open grand portal doorway (10.6 m clear opening)
for (const s of [-1, 1]) box(-162, 6 + s * 6.4, 1.5, 1.5, 15.6, 13)
/** The lantern tower at the middle of the Stacked Court. */
export const tower = { x: -74, z: -78, r: 2.3 }
post(tower.x, tower.z, tower.r, 18, 6)
/** The Open Deck's timber posts. */
export const pillars = [-1, 1].flatMap((a) => [-21, -7, 7, 21].map((v) => [74 + a * 21, -78 + v]))
for (const [x, z] of pillars) box(x, z, 1.2, 1.2, 18, 9)
// The Biwa Chamber. Its doorway is on the south side.
export const chamber = { x: 0, z: -134, w: 17, d: 14, y: 30, h: 5.2, door: 6 }
{
  const { x, z, w, d, y, h, door } = chamber
  box(x, z - d / 2, w + 0.4, 0.4, y, h)
  for (const s of [-1, 1]) {
    box(x + (s * w) / 2, z, 0.4, d, y, h)
    box(x + (s * (w + door)) / 4, z + d / 2, (w - door) / 2, 0.4, y, h)
  }
  // The dais, and the biwa on it, which the lens must not pass through.
  box(x, z - 3.6, 5.2, 2.2, y, 1.5)
  box(x, z - 3.7, 1.2, 0.8, y, 2.9)
  // The screen behind them, closed to the back wall: nobody gets lost there.
  box(x, z - 6.25, 6, 1.5, y, 3.4)
}
// The floating lanterns of the cube hall: a ceiling of them, walls of them.
export const cubes = []
{
  const rng = random(77)
  const step = 6
  for (let i = -8; i <= 8; i++)
    for (let j = -7; j <= 7; j++)
      for (let layer = 0; layer < 5; layer++) {
        const x = i * step,
          z = j * step,
          y = 4 + layer * step + ((i + j) & 1) * 1.6
        const overhead = abs(x) < 28 && abs(z) < 27
        // Nothing hangs where people walk, ride or look out from.
        if (overhead && y < 18) continue
        if (!overhead && y < 24 && (abs(x) < 9 || (abs(z - 6) < 9 && abs(x) < 70))) continue
        if (rng() < (overhead ? 0.28 : 0.62)) continue
        const s = 1.7 + 1.5 * rng()
        const warm = rng() < 0.8
        cubes.push({ x, y, z, s, warm, power: 0.4 + 1.1 * rng() ** 2 })
      }
  // A ring of gold at the foot of the room, open where the two bridges leave.
  const ring = (x, z) => cubes.push({ x, y: 8.4, z, s: 2.1, warm: true, power: 1.2 })
  for (const side of [-1, 1])
    for (let v = -20; v <= 20; v += 5) {
      if (abs(v - 6) > 5) ring(side * 27.5, v)
      if (abs(v) > 8) ring(v, side * 26.5)
    }
}

/** Glowing doorways climbing the first stair, one behind another. */
export const doorways = [49.2, 43, 37, 31, 25]
for (const s of [-1, 1]) post(s * 3.6, doorways[0], 0.3, 0, 6)
/** The way out: the shared portal inside a lacquered gate frame. */
export const threshold = { x: 0, z: 128, y: 0, h: 7 }
export const portal = { id: 'castle', x: 0, y: 0, z: 128, yaw: Math.PI }
for (const s of [-1, 1]) box(s * 4.4, threshold.z, 1.3, 1.6, 0, 7)

/** The floor lamps of the Endless Corridor, two a side in every bay. */
export const corridorLamps = Array.from(
  { length: 19 },
  (_, i) => gallery.z - (i + 1) * gallery.bay,
).flatMap((z) => [-3.25, 3.25].flatMap((x) => [1.2, 7.2].map((o) => [x, 30.5, z + o])))
for (const [x, , z] of corridorLamps) post(x, z, 0.26, 30, 1.2)

// ---- Lanterns: where each one stands. The same list lights and draws them. ----
const rise = (id, z) => {
  const r = ramps.find((one) => one.id === id)
  return lerp(r.y0, r.y1, (z - r.z0) / (r.z1 - r.z0))
}
export const lanterns = []
const stand = (kind, x, y, z) => {
  lanterns.push({ kind, x, y, z })
  // Whatever stands on the boards is something to walk around.
  if (kind !== 'hang') post(x, z, kind === 'post' ? 0.2 : 0.26, y, kind === 'post' ? 2.2 : 0.8)
}
for (const x of [-9, 9]) for (const z of [115, 129]) stand('floor', x, 0, z)
for (const z of [96, 102, 108]) for (const x of [-2.7, 2.7]) stand('post', x, 0, z)
for (const x of [-13.5, 0, 13.5]) for (const z of [59, 72, 85]) stand('hang', x, 7.4, z)
for (const [id, list] of [
  ['warp', [43, 36, 29]],
  ['cloth', [-30, -39, -48]],
  ['weights', [-89, -97, -104]],
])
  for (const z of list) for (const x of [-2.6, 2.6]) stand('post', x, rise(id, z), z)
for (const x of [-21.5, 21.5]) for (const z of [-19, -8, 16, 20]) stand('floor', x, 8, z)
for (const x of [-52, -41, -30, 30, 41, 52]) for (const z of [3.9, 8.1]) stand('post', x, 8, z)
for (const x of [-108, -118, -128, -138]) for (const z of [1.25, 10.75]) stand('post', x, 8, z)
for (const x of [-166, -182, -196]) for (const z of [-13.5, 25.5]) stand('floor', x, 15.6, z)
for (const x of [-174, -186]) for (const z of [-1, 13]) stand('hang', x, 25.4, z)
stand('hang', -180, 26.2, 6)
for (const [x, z] of [
  [-97, -13],
  [-97, 25],
  [-80, -13],
  [-80, 25],
  [-63, -13],
  [-63, 25],
])
  stand('post', x, 8, z)
for (const u of [-19, 0, 19])
  for (const v of [-19, 0, 19])
    if (u || v) stand(u && v ? 'floor' : 'hang', 80 + u, u && v ? 8 : 13, 6 + v)
for (const z of [-58, -68]) for (const x of [-4.4, 4.4]) stand('post', x, 18, z)
for (const x of [8, 14, 20, 26, 32, 38, 44])
  for (const s of [-1, 1]) for (const z of [-3.9, 3.9]) stand('post', s * x, 18, -78 + z)
for (let i = 0; i < 8; i++) {
  const a = ((i + 0.5) / 8) * 2 * PI
  stand('floor', -74 + 22.5 * sin(a), 18, -78 + 22.5 * cos(a))
}
for (const u of [-14, 0, 14]) for (const v of [-14, 0, 14]) stand('hang', 74 + u, 23, -78 + v)
for (const x of [-12, 12]) for (const z of [-114, -143]) stand('floor', x, 30, z)
for (const x of [-4.6, 4.6]) stand('floor', x, 30, -125.6)
stand('hang', 0, 34, -133)

// ---- Thin walls ----
// The deck's edge already stops the feet, but the lens must be told of these.
/** Lattice fences along the bridges: from, to and deck height. */
export const lattices = [
  [-3, 93.5, -3, 112, 0],
  [3, 93.5, 3, 112, 0],
  ...[-1, 1].flatMap((s) => [
    ...[3.5, 8.5].map((z) => [s * 24.2, z, s * (s < 0 ? 60 : 57), z, 8]),
    ...[-82.5, -73.5].map((z) => [s * 5.4, z, s * 49.2, z, 18]),
    [s * 5, -73.4, s * 5, -54.4, 18],
  ]),
]
const paperWalls = [
  ...[-1, 1].flatMap((s) => [
    [s * 12.1, 112, s * 12.1, 132, 0],
    [s * 6.6, 111.9, s * 12.1, 111.9, 0],
    [s * 5.4, 132.2, s * 12.1, 132.2, 0],
  ]),
]
/** Would the lens be inside or behind a screen here? `y` is the feet. */
export function screened(x, z, y) {
  // The corridor is walled its whole length.
  if (abs(y - 30) < 3 && z < -147 && abs(x) > 3.82) return true
  // Doma's Lotus Hall outer perimeter walls stop the camera lens cleanly.
  if (abs(y - 15.6) < 4) {
    if (x < -204.9 && z > -16.5 && z < 28.5) return true
    if (x > -206 && x < -161 && (z < -15.4 || z > 27.4)) return true
    if (abs(x + 161.6) < 0.8 && z > -16 && z < 28 && abs(z - 6) > 5.5) return true
  }
  return [...lattices, ...paperWalls].some(([ax, az, bx, bz, h]) => {
    if (abs(y - h) > 2.5) return false
    const u = bx - ax,
      v = bz - az
    const t = clamp(((x - ax) * u + (z - az) * v) / (u * u + v * v))
    return hypot(x - ax - u * t, z - az - v * t) < 0.2
  })
}

/** Is there something solid here at the height of a standing body? */
export function blocked(x, z, y = 0, pad = 0.34) {
  for (const s of solids) {
    if (y + 1.5 < s.y || y > s.top - 0.05) continue
    const u = abs(x - s.x),
      v = abs(z - s.z)
    if (s.r ? u * u + v * v < (s.r + pad) ** 2 : u < s.w + pad && v < s.d + pad) return true
  }
  return false
}
/** Can somebody whose feet are at y stand here without a jump? */
export function open(x, z, y, carriers) {
  const h = surface(x, z, y, carriers)
  return h !== null && y - h <= stride && !blocked(x, z, h)
}

// ---- Railings: along every edge that has nothing beyond it ----
export const rails = []
{
  const docks = ferries.flatMap((f) => [f.from, f.to])
  const edge = (points, y) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [ax, az, nx, nz] = points[i],
        [bx, bz] = points[i + 1]
      const x = (ax + bx) / 2,
        z = (az + bz) / 2
      const beyond = surface(x + nx * 0.5, z + nz * 0.5, y)
      const dock = docks.some((d) => abs(d[1] - y) < 0.1 && hypot(d[0] - x, d[2] - z) < 4)
      if ((beyond === null || y - beyond > stride) && !dock) rails.push({ ax, az, bx, bz, y })
    }
  }
  for (const d of decks) {
    const list = []
    if (d.r) {
      const n = Math.round((2 * PI * d.r) / 1.5)
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * 2 * PI
        list.push([d.x + d.r * sin(a), d.z + d.r * cos(a), sin(a), cos(a)])
      }
      edge(list, d.y)
    } else
      for (const [nx, nz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const long = nx ? d.d : d.w,
          n = Math.max(1, Math.round(long / 1.5))
        const side = Array.from({ length: n + 1 }, (_, i) => {
          const t = (i / n - 0.5) * long
          return [d.x + (nx * d.w) / 2 + (nx ? 0 : t), d.z + (nz * d.d) / 2 + (nx ? t : 0), nx, nz]
        })
        edge(side, d.y)
      }
  }
}

export const stops = [
  { id: 'gate', name: 'Threshold Room', x: 0, z: 118, yaw: 0 },
  { id: 'court', name: 'Hall of Pillars', x: 0, z: 86, yaw: 0 },
  { id: 'loom', name: 'Lantern Cube Hall', x: 0, z: 19, yaw: 0 },
  { id: 'dye', name: 'Lotus Pond Pier', x: -95, z: 6, yaw: PI / 2 },
  { id: 'doma', name: "Doma's Lotus Hall", x: -176, z: 6, yaw: PI / 2 },
  { id: 'garden', name: 'Crimson Hall', x: 62, z: 6, yaw: -PI / 2 },
  { id: 'reeds', name: 'Lattice Bridge', x: 29, z: -78, yaw: PI / 2 },
  { id: 'library', name: 'Stacked Court', x: -53, z: -78, yaw: PI / 2 },
  { id: 'pattern', name: 'Open Deck', x: 53, z: -78, yaw: -PI / 2 },
  { id: 'attic', name: 'Biwa Chamber', x: 0, z: -115, yaw: 0 },
  { id: 'gallery', name: 'Endless Corridor', x: 0, z: -158, yaw: 0 },
]
export const nearest = (x, z) =>
  stops.reduce((a, b) => (hypot(a.x - x, a.z - z) <= hypot(b.x - x, b.z - z) ? a : b))
/** The deck under a point, for names, footsteps and safe landings. */
export const deckAt = (x, z) => decks.find((d) => over(d, x, z)) ?? null
/** Which room to name: the one underfoot, or the closest from a bridge or stair. */
export const roomAt = (x, z) => {
  const under = deckAt(x, z)
  return stops.find((s) => s.id === under?.id) ?? nearest(x, z)
}
