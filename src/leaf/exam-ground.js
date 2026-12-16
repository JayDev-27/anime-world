// The portal on the village road is the northernmost point of this ring.
// Keep all coordinate functions independent of Three.js and render order.
export const exam = { x: 133, z: 181, r: 102, gates: 44 }
export const crossings = [76, 133, 191]
export const stream = (x) => 220 + 6 * Math.sin((x - 133) * 0.07) + 2 * Math.sin((x - 133) * 0.137)
export const trail = (z) =>
  133 + 8 * Math.sin(((z - 79) * Math.PI) / 88) ** 2 * Math.sin((z - 79) * 0.084)
export const radius = (x, z) => Math.hypot(x - exam.x, z - exam.z)
const fade = (x) => Math.min(1, Math.max(0, x))
export function grade(x, z) {
  const edge = fade((z - 79) / 12)
  const hills =
    1.31 +
    0.57 * Math.sin(x * 0.12 + z * 0.025) +
    0.4 * Math.sin(z * 0.152) +
    0.19 * Math.cos((x + z) * 0.27)
  const open = fade((radius(x, z) - 15) / 20)
  const bank = fade((Math.abs(z - stream(x)) - 5) / 6)
  return edge * (0.22 + bank * (0.36 + open * (hills - 0.36)))
}
export function creekBed(x, z) {
  const k = fade((4.5 - Math.abs(z - stream(x))) / 3.7)
  return grade(x, z) - 0.98 * k * k * (3 - 2 * k) * fade((99 - radius(x, z)) / 5)
}
export function examHeight(x, z) {
  for (const k of crossings) {
    if (Math.abs(x - k) > 2.1) continue
    const d = Math.abs(z - stream(k))
    if (d < 6.7) return grade(k, z) + 0.48 * Math.max(0, 1 - (d / 6) ** 2)
  }
  return forestGrade(x, z)
}
export const clearings = [
  [133, 100],
  [107, 132],
  [169, 144],
  [133, 153],
  [133, 251],
  ...crossings.map((x) => [x, stream(x)]),
]
export function isPath(x, z) {
  return (
    (z < 175 && Math.abs(x - trail(z)) < 4.8) ||
    (z > 176 && Math.abs(x - 133) < 4.4) ||
    Math.abs(radius(x, z) - 51) < 3.2 ||
    (z > 179 && z < 248 && crossings.some((X) => Math.abs(x - X) < 3.65))
  )
}
function hash(i, j) {
  let n = Math.imul(i + 79, 263198723) ^ Math.imul(j - 311, 502667663)
  n = Math.imul(n ^ (n >>> 13), 0x85ebca6b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
export const trees = []
for (let i = -14; i <= 14; i++)
  for (let j = -14; j <= 14; j++) {
    const x = 133 + i * 7.35 + hash(i, j) * 4.42 - 2.21
    const z = 181 + j * 7.35 + hash(j - 13, i + 31) * 4.42 - 2.21
    const r = 0.64 + hash(i + 24, j - 51) ** 2 * 1.54
    if (
      radius(x, z) > 94 ||
      radius(x, z) < 21 ||
      isPath(x, z) ||
      Math.abs(z - stream(x)) < 5 + r ||
      clearings.some(([a, b]) => Math.hypot(a - x, b - z) < 5.6)
    )
      continue
    trees.push({ x, z, r, h: 17 + r * 6 + hash(i - 55, j + 78) * 7, y: grade(x, z) })
  }

// Continuous terrain outside the exam fence. The central track runs south
// from the village. A second track follows the perimeter through the trees.
export const extent = { west: -186, east: 252, south: 300 }
export const southTrack = (z) =>
  z <= 81 ? 0 : 7 * Math.sin((z - 81) * 0.057) * (1 - Math.exp(-(z - 81) * 0.05))
export function pathDistance(x, z) {
  return Math.min(
    Math.abs(x - southTrack(z)),
    Math.abs(z - 69.5),
    Math.abs(radius(x, z) - 111),
    Math.abs(x - 133) + Math.max(0, z - 85),
  )
}
export function forestGrade(x, z) {
  if (z <= 54) return 0
  const r = radius(x, z)
  if (r < 102) return creekBed(x, z)
  const edge = fade((z - 54) / 5)
  const bank = fade((r - 102) / 9)
  const undulation =
    0.16 + 0.14 * Math.sin(0.215 * x + 0.13 * z) + 0.09 * Math.sin(0.339 * z - 0.11 * x)
  return (
    (1 - bank) * grade(x, z) +
    bank * edge * (0.061 + undulation) * fade((pathDistance(x, z) - 1.9) / 4.2)
  )
}

export const portals = Array.from({ length: exam.gates }, (_, i) => {
  const a = (i * Math.PI * 2) / exam.gates
  const dx = Math.sin(a),
    dz = -Math.cos(a)
  const x = exam.x + dx * exam.r,
    z = exam.z + dz * exam.r
  return { i, x, z, dx, dz, a, y: grade(x, z) }
})
export function portalAt(x, z) {
  const k = Math.round((Math.atan2(x - exam.x, exam.z - z) * exam.gates) / (2 * Math.PI))
  return portals[(k + exam.gates) % exam.gates]
}
export function onForestFloor(x, z) {
  if (x < extent.west || x > extent.east || z > extent.south) return false
  const r = radius(x, z)
  if (r < 100.8)
    return !crossings.some(
      (k) => Math.abs(Math.abs(k - x) - 2) < 0.36 && Math.abs(z - stream(k)) < 6.7,
    )
  if (r > 103.2) return true
  const p = portalAt(x, z)
  return Math.abs((x - p.x) * p.dz - (z - p.z) * p.dx) < (p.i === 0 ? 4.52 : 2.02)
}

export const roadside = []
for (let i = -23; i <= 30; i++)
  for (let j = 0; j <= 30; j++) {
    const x = i * 8.8 + hash(i, j + 72) * 5.3 - 2.65
    const z = 60 + j * 8.48 + hash(j, i + 77) * 5 - 2.5
    if (radius(x, z) < 109 || pathDistance(x, z) < 4.38 || Math.abs(x) < (z < 80 ? 8 : 2.25))
      continue
    const r = 0.41 + 0.5 * hash(i + 70, j - 20)
    const h = 9.6 + 8.8 * hash(j, i + 93)
    roadside.push({ x, z, r, h, y: forestGrade(x, z) })
  }
