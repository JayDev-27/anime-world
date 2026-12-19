import { random } from '../leaf/route.js'
export const tau = 2 * Math.PI
export const center = -500,
  convoy = 362
export function rim(a) {
  return (
    582 +
    25 * Math.sin(3 * a) +
    16 * Math.sin(7 * a) +
    9 * Math.sin(15 * a) +
    4 * Math.sin(29 * a)
  )
}
export const edge = (x, z) =>
  Math.hypot(x, z - center) - rim(Math.atan2(x, z - center))
export function gap(z) {
  const t = Math.max(0, Math.min(1, (z - 88) / 222))
  return (
    5 +
    Math.sin(Math.PI * t) ** 2 * (6 + 3 * Math.sin(t * 18)) +
    Math.max(0, z - 294) * 0.64
  )
}
export function relief(x, z) {
  const f = Math.min(
    1,
    Math.max(0, (edge(x, z) - 117) / 128),
    Math.max(0, (Math.abs(x) - 70) / 120) + Math.max(0, (z - 399) / 95),
  )
  return (
    f *
    (9 +
      5 * Math.sin(x * 0.021 + Math.sin(z * 0.029)) +
      3 * Math.sin(0.041 * z + x * 0.012) +
      1.2 * Math.sin(x * 0.063 + z * 0.054))
  )
}
export function boundary(x, z) {
  if (Math.abs(x) > 1497 || z < -1997 || z > 997) return false
  if (z > 54 && z <= 310 && Math.abs(x) < 40) return Math.abs(x) <= gap(z)
  const d = edge(x, z)
  if (z > 310 && Math.abs(x) < 55) return true
  return d < -4 || d > 102
}
export const regions = [
  'Gate Gardens',
  'Copper Ward',
  'East School',
  'Signal Heights',
  'Wind Guard',
  'North Wells',
  'Observatory',
  'Quiet Steps',
  'Healers’ Rise',
  'Loom Court',
  'Potters’ Bend',
  'Caravan Row',
]
export const landmarks = [
  ['Sand Hospital', -130, -440, 23],
  ['Kazekage Residence', 0, -562, 28],
  ['West Aviary', -230, -590, 14],
  ['Glass Gardens', -272, -452, 17],
  ['Marionette Vault', 175, -362, 16],
  ['Watch Academy', 230, -474, 20],
  ['High Cistern', 66, -753, 15],
  ['Solitude Court', -98, -649, 14],
  ['Wind Barracks', 128, -614, 17],
  ['Caravanserai', -108, -227, 15],
  ['Sun Dial', -15, -362, 12],
  ['Puppet Theatre', 321, -553, 16],
].map(([name, x, z, r], i) => ({
  name,
  x,
  z,
  r,
  id: 'wind.site.' + i,
  h: i === 1 ? 54 : i === 0 ? 18 : 12 + (i % 4) * 3,
  kind: i,
  open: true,
}))
export const roads = []
export const polar = (a, d) => [Math.sin(a) * d, center + Math.cos(a) * d]
function distanceToPath(x, z, points) {
  let min = Infinity
  for (let i = 1; i < points.length; i++) {
    const [u, v] = points[i - 1],
      [p, q] = points[i]
    const t = Math.max(
      0,
      Math.min(
        1,
        ((x - u) * (p - u) + (z - v) * (q - v)) / ((p - u) ** 2 + (q - v) ** 2),
      ),
    )
    min = Math.min(min, (x - u - t * (p - u)) ** 2 + (z - v - t * (q - v)) ** 2)
  }
  return Math.sqrt(min)
}
for (let j = 0; j < 12; j++)
  roads.push(
    Array.from({ length: 32 }, (_, i) => {
      const d = 39 + 16 * i
      return polar((j * tau) / 12 + 0.11 * Math.sin(d * 0.014 + j), d)
    }),
  )
for (const d of [106, 222, 346, 477])
  roads.push(
    Array.from({ length: 161 }, (_, i) =>
      polar((i * tau) / 160, d + 16 * Math.sin((i * tau) / 32 + d)),
    ),
  )
export function districts() {
  const rand = random(42981)
  const plots = []
  for (let j = 0; j < 12; j++) {
    let count = 0
    for (let n = 0; n < 1500 && count < 28; n++) {
      const d = 88 + rand() * 435,
        a = ((j + (rand() - 0.5) * 0.96) * tau) / 12
      const [x, z] = polar(a, d)
      const r = 6 + rand() * 8
      if ((z > -92 && Math.abs(x) < 85) || edge(x, z) > -r - 18) continue
      if (
        [...landmarks, ...plots].some(
          (p) => (x - p.x) ** 2 + (z - p.z) ** 2 < (r + p.r + 5) ** 2,
        )
      )
        continue
      if (
        landmarks.some(
          (p) =>
            Math.abs(x - p.x) < r + 10 && z > p.z && z < p.z + p.r + r + 22,
        )
      )
        continue
      if (roads.some((path) => distanceToPath(x, z, path) < r + 5)) continue
      const family = (count + j * 5) % 26,
        open = count < 4
      plots.push({
        x,
        z,
        r,
        h: Math.round(7 + rand() * 15 + 6 * (family === 6)),
        family,
        open,
        ward: j,
        name: regions[j] + ' ' + (count + 1),
        id: 'wind.' + j + '.' + count,
        yaw: open ? 0 : a + rand(),
      })
      count++
    }
  }
  return plots
}
export const plots = districts()
export const outer = [...landmarks, ...plots]
export const addresses = outer.filter((p) => p.open)
const cells = new Map()
for (const p of outer) {
  for (
    let i = Math.floor((p.x - p.r - 2) / 64);
    i <= Math.floor((p.x + p.r + 2) / 64);
    i++
  )
    for (
      let j = Math.floor((p.z - p.r - 2) / 64);
      j <= Math.floor((p.z + p.r + 2) / 64);
      j++
    ) {
      const id = i * 100 + j
      if (!cells.has(id)) cells.set(id, [])
      cells.get(id).push(p)
    }
}
export function lotAt(x, z) {
  return cells
    .get(Math.floor(x / 64) * 100 + Math.floor(z / 64))
    ?.find((a) => (a.x - x) ** 2 + (a.z - z) ** 2 < (a.r + 0.4) ** 2)
}
