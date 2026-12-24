import { hallGround, hallObstacle } from './castlegate.js'
import { shrineObstacle, landing, ridgePath, shrine } from './shrine.js'
// Coordinates in metres. The snowy trail and the grove are compressed connections.
export const estates = [
  ['sound', 'Sound · Endurance Court', 0xb73f39],
  ['water', 'Water · Stillwater House', 0x28517b],
  ['mist', 'Mist · Paper Crane Dojo', 0x478b88],
  ['love', 'Love · Blossom Pavilion', 0xd36c85],
  ['serpent', 'Serpent · Biwa Hall', 0x423b58],
  ['wind', 'Wind · Sparring Court', 0x446939],
  ['stone', 'Stone · Mountain Hermitage', 0x775540],
  ['butterfly', 'Butterfly · Recovery House', 0x7f5699],
]
export const stops = [
  ['village', 'Swordsmith Village', 0, 38, 0],
  ['summit', 'Charcoal Ridge · Kiln Yard', 0, 142, Math.PI],
  ['pass', 'Cedar Pass · Split Stone', 0, 91, 0.3],
  ['grove', 'Wisteria Hollow · Votive Shrine', -49, 7, -2.35],
  ['castlegate', 'Ruined Biwa Hall', -46, 16, Math.PI],
  ['inn', 'The Mountain Inn', 0, -30, 0],
  ['spring', 'Mistwater Springs', 48, -25, 0],
  ['overlook', 'Amber Overlook', -112, -26, -1.77],
  ['crown', 'Windward Crown', 122, 63, 1.09],
  ['bridge', 'River Crossing', 31, 0, -Math.PI / 2],
  ['training', 'Hashira Training · South Gate', -20.6, -66, 0],
  ['estate', 'Corps Meeting Estate', -20, -155, 0],
  ['falls', 'Stone Training · Cloudfall', -55, -143, 1.41],
  ...estates.map(([id, name], i) => [
    id,
    name,
    -20 + (i % 2 ? 12 : -12),
    -84 - 24 * Math.floor(i / 2) + ((i % 3) - 1) * 0.77,
    (i % 2 ? -1 : 1) * (1.57 - ((i % 3) - 1) * 0.117),
  ]),
  ['shallows', 'Kingfisher Bend', 25, 15, -1.57],
  ['orchard', 'Cloud Cherry Pass', 48, -176, 0],
  ['shrine', 'Wisteria Gate · Summit Shrine', landing.x, landing.z, landing.yaw],
  ['bell', 'East Ridge · Bell of Dawn', 48, -120, -Math.PI / 2],
]
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function ease(a, b, v) {
  const u = clamp((v - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}
export const river = (z) => 31 + 3 * Math.sin(z * 0.08) + 1.2 * Math.sin(z * 0.19)
export const channel = (x, z) => Math.abs(x - river(z))
export const trail = (z) => 5 * Math.sin((z - 91) * 0.075) * ease(52, 72, z) * ease(145, 122, z)
export const plateau = (z) => 32 * ease(50, 147, z)
// A nearly constant walking grade, with matched horizontal tangents at
// both landings. The original cubic concentrated the climb at the centre.
function ramp(a, b, value) {
  const t = clamp((value - a) / (b - a), 0, 1)
  const u = Math.min(t, 1 - t)
  const h = (u < 0.14 ? (u * u) / 0.28 : u - 0.07) / 0.86
  return t > 0.5 ? 1 - h : h
}
const terrace = (z) =>
  8 * ramp(-55, -75, z) + 6 * ramp(-91, -101, z) + 6 * ramp(-115, -125, z) + 6 * ramp(-139, -149, z)
function trainingPath(x, z) {
  if (z > -38 || z < -189 || x < -76 || x > 12) return Infinity
  const aisle = Math.abs(x + 20) - 2.65 + Math.max(0, -z - 178, z + 51)
  const link = Math.abs(x + 20) - 1.7 + Math.max(0, z + 39, -z - 54)
  const row = Math.abs(z + 84 - 24 * Math.round((z + 84) / 24))
  const courts = Math.max(row - 6.7, Math.abs(x + 20) - 17, -z - 163, z + 77)
  const falls = Math.max(Math.abs(z + 143) - 1.75, Math.abs(x + 44) - 24)
  return Math.min(aisle, link, courts, falls)
}
export function path(x, z) {
  return Math.min(
    ridgePath(x, z),
    trainingPath(x, z),
    Math.max(Math.abs(x - 48) - 2.3, Math.abs(z + 171) - 51),
    Math.max(Math.abs(z + 120) - 1.82, Math.abs(x - 21) - 41),
    Math.max(0, z - 155, -z - 49) + Math.abs(x - trail(z)) - (4.1 - 2.55 * ease(47, 69, z)),
    Math.abs(z) - 2.25 + Math.max(0, Math.abs(x) - 52),
    Math.abs(x - 49) - 1.75 + Math.max(0, z, -z - 38),
    Math.abs(z + 28) - 1.65 + Math.max(0, Math.abs(x - 23) - 25),
  )
}
export const bridges = [0, -28]
export const span = (z) => bridges.some((v) => Math.abs(z - v) < 2)
export const bath = (x, z) => Math.hypot((x - 49) / 6, (z + 39) / 4)
// Raw metre-grid elevations. Model the cliffs as part of the terrain so
// the same surface supports walking, shadows, tree roots and camera collision.
// Reuse the metre samples already evaluated for the highland meshes when
// seeding forest tiles. Keep fractional queries and off-atlas hikes exact.
const heights = new Float64Array(640 * 640).fill(NaN)
export function elevation(x, z) {
  if (!Number.isInteger(x) || !Number.isInteger(z) || x < -320 || x >= 320 || z < -300 || z >= 340)
    return heightAt(x, z)
  const i = (z + 300) * 640 + x + 320
  if (Number.isNaN(heights[i])) heights[i] = heightAt(x, z)
  return heights[i]
}
function heightAt(x, z) {
  const range = Math.abs(x)
  const shore = channel(x, z)
  const uplands = Math.max(range - 64, -61 - z, z - 160)
  const valley = plateau(z)
  const shelf = ease(7, 84, uplands)
  const outer = ease(102, 205, uplands)
  const ridge = ease(0, 58, uplands)
  const saddle = ease(6, 64, shore)
  let mountains = 0
  if (ridge > 0) {
    const bend = 6 * Math.sin(z * 0.047) + 3 * Math.sin(x * 0.063)
    const strata = Math.sin((x + bend) * 0.082 + z * 0.035) * Math.cos(z * 0.064)
    const peaks = 13 * Math.sin(0.028 * x + z * 0.029) + 9 * Math.sin(0.056 * z - 0.017 * x)
    const cuts = Math.sin(z * 0.155 - x * 0.12) + 0.47 * Math.sin(0.32 * z + 0.17 * x + strata)
    // The first shoulders frame the village. Beyond them, high passes alternate
    // with broad valleys and rolling foothills rather than a flat outer shelf.
    const fold =
      Math.abs(Math.sin(x * 0.21 + z * 0.137 + strata)) +
      0.46 * Math.abs(Math.cos(z * 0.57 + x * 0.127 - strata))
    const spurs = ease(24, 86, uplands)
    // Broad glacial shoulders with smaller saddles across the main watershed.
    const spine = Math.sin(0.035 * x + 0.032 * z + 0.36 * strata + 0.17 * Math.sin(0.079 * z))
    const ridgeLine = 1 / (1 + 3.2 * spine * spine)
    const summit =
      54 +
      12 * ease(46, 93, uplands) * Math.sin(0.033 * x + 0.016 * z + 0.54 * strata) ** 2 +
      peaks +
      8 * strata +
      1.25 * cuts +
      1.45 * (0.82 - fold) +
      spurs * (24 * ridgeLine + 1.7 * cuts - 1.1 * fold)
    mountains =
      ridge *
      (summit +
        outer * (7 * Math.sin((x + bend) * 0.044) + 6 * Math.sin(z * 0.038) - 21) +
        shelf * 3)
    for (const [, , sx, sz] of mountainStops) {
      const r2 = (sx - x) ** 2 + (sz - z) ** 2
      if (r2 < 2304) {
        const rise = ease(48, 23, Math.sqrt(r2)) * ease(0, 15, uplands)
        const front = Math.max(0, (sx - x) * Math.sign(sx) - 1)
        const edge =
          (sx > 0 ? 72 : 56) - 1.06 * front + ease(1, 14, front) * (1.2 * cuts - 1.9 * fold)
        mountains += rise * (edge - mountains)
      }
    }
  }
  const slope =
    ease(1, 6, path(x, z)) * Math.max(ease(20, 55, range), ease(54, 75, z), ease(-57, -84, z))
  const rough =
    slope *
    (0.19 * Math.sin(x * 0.48) * Math.cos(z * 0.31) + 0.12 * Math.sin(z * 0.86 + x * 0.37)) *
    ease(1, 2, bath(x, z))
  const natural =
    valley +
    mountains * saddle +
    rough * ease(5, 10, shore) -
    2.08 * ease(5.45, 1.4, shore) -
    0.85 * ease(1.2, 0.78, bath(x, z))
  if (z > 138 && z < 158 && x < 2 && x > shrine.x - 10) {
    const w = ease(3, 0, ridgePath(x, z))
    return natural + (shrine.y - natural) * w
  }
  const east = ease(8, 2.8, Math.abs(z + 120)) * ease(-17, -7, x) * ease(78, 63, x)
  const pass = 17 + 32 * ramp(5, 49, x)
  if (x > 29) {
    const branch = natural + (pass - natural) * east
    // The path joins the bell terrace at its actual height. Continue beyond
    // the last gate before descending, keeping the horizon behind the posts.
    const bed = 49 + 24 * ramp(-121, -174, z) - 34 * ramp(-198, -275, z)
    const bank = ease(29, 6, Math.abs(x - 48)) * ease(29, 37, x)
    return branch + (bed - branch) * bank * ease(-120, -122, z) * ease(-334, -235, z)
  }
  if (z > -57 || x < -94) return natural
  const ravine = ease(11, 6, Math.abs(z + 143))
  const weight =
    ease(-57, -63, z) *
    ease(-221, -188, z) *
    ease(-81 - 13 * ravine, -53 - 18 * ravine, x) *
    ease(29, 11, x)
  const apron =
    terrace(z) +
    (23 - terrace(z)) * ease(-28, -49, x) * ravine -
    0.4 * ease(6, 3, Math.hypot(x + 66, z + 143))
  const base = natural + (apron - natural) * weight
  return base + (pass - base) * east
}

const mountainStops = stops.filter(([id]) => id === 'overlook' || id === 'crown')

// Sample the exact two triangles used by the near terrain, including the
// diagonal between the southern and eastern vertices. Avoid floating on ridges.
export function ground(x, z) {
  const a = Math.floor(x),
    b = Math.floor(z)
  const u = x - a,
    v = z - b
  if (u === 0 && v === 0) return elevation(a, b)
  if (u + v <= 1)
    return (1 - u - v) * elevation(a, b) + u * elevation(a + 1, b) + v * elevation(a, b + 1)
  return (
    (u + v - 1) * elevation(a + 1, b + 1) +
    (1 - v) * elevation(a + 1, b) +
    (1 - u) * elevation(a, b + 1)
  )
}
export function floor(x, z) {
  if (span(z) && bridges.some((v) => Math.abs(z - v) < 2 && Math.abs(x - river(v)) < 7))
    return 0.12 + 0.62 * (1 - ((x - river(bridges.find((v) => Math.abs(z - v) < 2))) / 7) ** 2)
  return ground(x, z)
}
export function swimming(x, z) {
  if (channel(x, z) > 5.5) return 0
  return ease(0.55, 1.18, plateau(z) - 0.44 - floor(x, z))
}
export const buildings = []
function add(x, z, w, d, floors, kind, yaw = 0) {
  buildings.push({
    x,
    z,
    w,
    d,
    floors,
    kind,
    yaw,
    y: plateau(z) - 0.03,
    rx: (yaw ? d : w) / 2,
    rz: (yaw ? w : d) / 2,
  })
}
add(0, -52, 18, 11, 3, 'inn')
for (const side of [-1, 1]) {
  for (const [i, z] of [-39, -18, -7.8, 9, 21, 34].entries()) {
    if (side < 0 && i === 1) continue
    add(
      side * (9.8 + (i % 3) * 0.52),
      z,
      i === 0 ? 14 : i === 3 ? 11 : 9,
      9,
      i === 2 || (i + (side > 0 ? 1 : 0)) % 3 ? 2 : 1,
      i === 2 || i === 4 ? 'forge' : 'house',
      (-side * Math.PI) / 2,
    )
  }
  for (let i = 0; i < 4; i++)
    add(-30 + side * 6, -39 + i * 11, 9, 7, 2, 'house', (-side * Math.PI) / 2)
}
add(-14.7, -55, 9, 10, 2, 'house')
add(14.7, -55, 9, 10, 2, 'house')
add(-25, 18, 14, 10, 2, 'hall')
add(-52, -8, 13, 9, 2, 'hall')
add(49, -50, 16, 9, 2, 'bath')
add(56, -14, 10, 8, 1, 'house', -Math.PI / 2)
add(0, 154, 9, 7, 1, 'cabin')
for (const [i, [id, name, tint]] of estates.entries()) {
  const z = -84 - 24 * Math.floor(i / 2)
  add(
    i % 2 ? 2 : -42,
    z,
    i === 7 ? 18 : i === 3 ? 10 : 14,
    i === 7 ? 12 : 10,
    [1, 2, 3, 7].includes(i) ? 2 : 1,
    'estate',
    i % 2 ? -Math.PI / 2 : Math.PI / 2,
  )
  Object.assign(buildings.at(-1), { id, name, tint, y: terrace(z) - 0.03 })
}
add(-20, -178, 26, 14, 2, 'hall')
Object.assign(buildings.at(-1), {
  id: 'estate',
  name: 'Corps Meeting Estate',
  tint: 0x542748,
  y: 25.97,
})
export const posts = [
  [-4, 48],
  [4, 48],
  [-3, 85],
  [3, 85],
]
export const sites = [
  [-5.85, 87.4, 2.08],
  [4.1, 146.7, 1.6],
  [-44.3, 12.1, 1.56],
  [53.4, -32.9, 0.76],
]
export const trainingPosts = [
  [-23.6, -72],
  [-16.4, -72],
]
export const approachLamps = [-67, -77, -91, -101, -115, -125, -139, -149, -164]
for (const z of approachLamps)
  for (const sign of [-1, 1]) trainingPosts.push([-20 + sign * 3.61, z])
for (let i = 0; i < 5; i++)
  for (const sign of [-1, 1]) trainingPosts.push([-20 + sign * 4.85, -74 - 24 * i])
export const gatePost = (x, z, r) =>
  z < -65 && trainingPosts.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < (0.28 + r) ** 2)
// Suspended lanterns project inward and forward from the posts at camera height.
const hanging = [
  [-23.07, -71.53],
  [-16.93, -71.53],
]
export const gateCamera = (x, z) =>
  gatePost(x, z, 0.19) ||
  (z < -65 && hanging.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 0.54 ** 2))
const walls = []
export const courtWall = (x, z, r) =>
  z < -65 && walls.some(([a, b, w, d]) => Math.abs(a - x) < w + r && Math.abs(b - z) < d + r)
for (const b of buildings.filter((b) => b.id)) {
  const dx = Math.sin(b.yaw),
    dz = Math.cos(b.yaw)
  for (const sign of [-1, 1]) {
    hanging.push([b.x + dx * 16.47 + sign * dz * 2.21, b.z + dz * 16.47 - sign * dx * 2.21])
    if (b.id !== 'estate') {
      const u = b.d * 0.5 + 0.77,
        v = sign * (b.w * 0.5 - 1.59)
      walls.push([
        b.x + dx * u + dz * v,
        b.z + dz * u - dx * v,
        0.52 * Math.abs(dx) + 1.14 * Math.abs(dz),
        0.52 * Math.abs(dz) + 1.14 * Math.abs(dx),
      ])
    }
    walls.push([
      b.x + dx * 16 + sign * dz * 5.32,
      b.z + dz * 16 - sign * dx * 5.32,
      Math.abs(dx) > 0.5 ? 0.19 : 2.5,
      Math.abs(dx) > 0.5 ? 2.5 : 0.19,
    ])
    trainingPosts.push([b.x + dx * 16 + sign * dz * 2.74, b.z + dz * 16 - sign * dx * 2.74])
    for (const u of [8.8, 11.1, 13.4])
      sites.push([b.x + dx * u + sign * dz * 4.7, b.z + dz * u - sign * dx * 4.7, 0.82])
  }
}
export const beacons = [-7, 3, 11, 19, 27, 35, 43, 51]
for (const x of beacons) for (const sign of [-1, 1]) trainingPosts.push([x, -120 + sign * 2.47])
for (const a of [-1, 1]) for (const b of [-1, 1]) trainingPosts.push([58 + 1.9 * a, -120 + 2.1 * b])
sites.push([58, -120, 1.05])
export const orchardLamps = []
for (let i = 0; i < 10; i++) {
  for (const side of [-1, 1]) {
    const pole = [48 + side * 2.46, -127 - 6.8 * i]
    orchardLamps.push(pole)
    trainingPosts.push(pole)
  }
}
for (const side of [-1, 1]) trainingPosts.push([48 + side * 2.74, -191])
export const orchard = []
for (let i = 0; i < 10; i++)
  for (const sign of [-1, 1]) {
    const tree = [48 + sign * (4.1 + 0.38 * Math.cos(i * 4)), -128 - i * 6.8 + sign * 0.62, 0.54]
    orchard.push(tree)
    sites.push(tree)
  }
sites.push([-68, -143, 2.3], [-61, -147, 1.5])
export const nearSite = (x, z, r) =>
  sites.some(([a, b, size]) => (x - a) ** 2 + (z - b) ** 2 < (size + r) ** 2)
export const overlaps = (x, z, r = 0) =>
  buildings.some((b) => Math.abs(x - b.x) < b.rx + r && Math.abs(z - b.z) < b.rz + r)
export function clear(x, z, r) {
  if (hallGround(x, z, r)) return false
  if (Math.abs(z - 15) < 3 + r && Math.abs(x - 34) < 12 + r) return false
  // Keep the gate exit and a west-facing break in the trees navigable.
  if (z < -191 && z > -224 && Math.abs(x - 48) < 3.2 + r) return false
  if (r > 1 && x > 25 && x < 48 && Math.abs(z + 200) < 5 + 0.33 * (48 - x)) return false
  if (Math.abs(x - 48) < 7 + r && z < -119 && z > -194) return false
  if (x >= -20 && x < 65 && Math.abs(z + 120) < 3.65 + r) return false
  if (
    z < -60 &&
    z > -190 &&
    x > -52 &&
    x < 10 &&
    (Math.abs(x + 20) < 5 || z < -158 || trainingPath(x, z) < r + 0.9)
  )
    return false
  if (Math.abs(z + 143) < 6 && x < -42 && x > -74) return false
  // Natural breaks in tall cover open a sightline down to the valley.
  for (const [, , a, b, angle] of mountainStops) {
    const dx = x - a,
      dz = z - b
    if (dx * dx + dz * dz < (r + 5) ** 2) return false
    if (r < 1) continue
    const forward = -dx * Math.sin(angle) - dz * Math.cos(angle)
    if (
      forward > 0 &&
      forward < 37 &&
      Math.abs(dx * Math.cos(angle) - dz * Math.sin(angle)) < 5 + 0.38 * forward
    )
      return false
  }
  if (
    r > 1 &&
    (Math.hypot(x + 49, z - 7) < 7 || (z > 51 && z < 160 && Math.abs(x - trail(z)) < 5.3))
  )
    return false
  return (
    !courtWall(x, z, r) &&
    !nearSite(x, z, r) &&
    !posts.some(([a, b]) => Math.hypot(a - x, b - z) < r + 1) &&
    path(x, z) > r &&
    channel(x, z) > 5.6 + r &&
    bath(x, z) > 1.28 + r * 0.22 &&
    !overlaps(x, z, r + 1.3)
  )
}
export function blocked(x, z, trunks = []) {
  if (shrineObstacle(x, z) || hallObstacle(x, z)) return true
  if (z < -34.2 && z > -44.3 && Math.abs(Math.abs(x - 49) - 8) < 0.4) return true
  if (Math.abs(z + 44) < 0.38 && Math.abs(x - 49) > 1.7 && Math.abs(x - 49) < 8.25) return true
  return (
    courtWall(x, z, 0.27) ||
    nearSite(x, z, 0.26) ||
    lamps.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 0.49 ** 2) ||
    bridges.some((v) => Math.abs(Math.abs(z - v) - 1.9) < 0.28 && Math.abs(x - river(v)) < 7.1) ||
    overlaps(x, z, 0.5) ||
    gatePost(x, z, 0.26) ||
    posts.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 0.57 ** 2) ||
    trunks.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < (p.r + 0.26) ** 2)
  )
}

export const lamps = []
for (const side of [-1, 1]) {
  for (const z of [-43, -33, -22, -13, -4, 5, 15, 26, 37, 45]) lamps.push([side * 3.88, z])
  for (const z of bridges) lamps.push([river(z) + side * 7.85, z + 1.9 * side])
}
for (let i = 0; i < 10; i++) {
  const z = 56 + i * 9.7
  lamps.push([trail(z) + (i === 9 ? -3.2 : (i % 2 ? 1 : -1) * 2.34), z])
}
