// Coordinates in metres. The snowy trail and the grove are compressed connections.
export const stops = [
  ['village', 'Swordsmith Village', 0, 38, 0],
  ['summit', 'Charcoal Ridge', 0, 142, Math.PI],
  ['pass', 'Cedar Pass', 0, 91, 0.3],
  ['grove', 'Wisteria Hollow', -49, 7, -2.35],
  ['inn', 'The Mountain Inn', 0, -30, 0],
  ['spring', 'Mistwater Springs', 48, -25, 0],
  ['overlook', 'Amber Overlook', -112, -26, -1.77],
  ['crown', 'Windward Crown', 122, 63, 1.09],
  ['bridge', 'River Crossing', 31, 0, -Math.PI / 2],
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
export function path(x, z) {
  return Math.min(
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
export function elevation(x, z) {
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
    const summit = 54 + peaks + 8 * strata + 1.25 * cuts + 4 * (0.82 - fold)
    mountains =
      ridge *
      (summit +
        outer * (7 * Math.sin((x + bend) * 0.044) + 6 * Math.sin(z * 0.038) - 12) +
        shelf * 3)
    for (const [, , sx, sz] of mountainStops) {
      const r2 = (sx - x) ** 2 + (sz - z) ** 2
      if (r2 < 2304) {
        const rise = ease(48, 23, Math.sqrt(r2)) * ease(0, 15, uplands)
        const front = Math.max(0, (sx - x) * Math.sign(sx) - 1)
        const edge =
          (sx > 0 ? 72 : 56) - 1.38 * front + ease(1, 14, front) * (1.2 * cuts - 1.9 * fold)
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
  return (
    valley +
    mountains * saddle +
    rough * ease(5, 10, shore) -
    1.16 * ease(5.8, 2.5, shore) -
    0.85 * ease(1.2, 0.78, bath(x, z))
  )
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
      (i + (side > 0 ? 1 : 0)) % 3 ? 2 : 1,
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
add(-52, -8, 13, 9, 1, 'hall')
add(49, -50, 16, 9, 2, 'bath')
add(56, -14, 10, 8, 1, 'house', -Math.PI / 2)
add(0, 154, 9, 7, 1, 'cabin')
export const posts = [
  [-4, 48],
  [4, 48],
  [-3, 85],
  [3, 85],
]
export const overlaps = (x, z, r = 0) =>
  buildings.some((b) => Math.abs(x - b.x) < b.rx + r && Math.abs(z - b.z) < b.rz + r)
export function clear(x, z, r) {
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
    !posts.some(([a, b]) => Math.hypot(a - x, b - z) < r + 1) &&
    path(x, z) > r &&
    channel(x, z) > 5.6 + r &&
    bath(x, z) > 1.28 + r * 0.22 &&
    !overlaps(x, z, r + 1.3)
  )
}
export function blocked(x, z, trunks = []) {
  if (z < -34.2 && z > -44.3 && Math.abs(Math.abs(x - 49) - 8) < 0.4) return true
  if (Math.abs(z + 44) < 0.38 && Math.abs(x - 49) > 1.7 && Math.abs(x - 49) < 8.25) return true
  return (
    lamps.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 0.49 ** 2) ||
    bridges.some((v) => Math.abs(Math.abs(z - v) - 1.9) < 0.28 && Math.abs(x - river(v)) < 7.1) ||
    overlaps(x, z, 0.5) ||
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
  lamps.push([trail(z) + (i % 2 ? 1 : -1) * 2.34, z])
}
