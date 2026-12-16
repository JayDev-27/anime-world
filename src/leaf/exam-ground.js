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
export function examHeight(x, z) {
  const d = Math.abs(z - stream(x))
  return grade(x, z) + 0.48 * Math.max(0, 1 - (d / 6) ** 2)
}
export function inGround(x, z) {
  if (z <= 77) return false
  if (z < 83) return Math.abs(x - 133) < 4.5
  if (radius(x, z) > 100.8) return false
  return Math.abs(z - stream(x)) > 4.1 || crossings.some((k) => Math.abs(k - x) < 1.69)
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
      radius(x, z) > 98 ||
      radius(x, z) < 21 ||
      isPath(x, z) ||
      Math.abs(z - stream(x)) < 5 + r ||
      clearings.some(([a, b]) => Math.hypot(a - x, b - z) < 5.6)
    )
      continue
    trees.push({ x, z, r, h: 17 + r * 6 + hash(i - 55, j + 78) * 7, y: grade(x, z) })
  }
