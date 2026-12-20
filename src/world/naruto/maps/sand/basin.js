import { archive, houses } from './precincts.js'
import { venues } from './districts.js'
import { parcels } from './parcels.js'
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
// Same diagonal as PlaneGeometry. Physics samples the rendered triangles.
export function relief(x, z) {
  const a = Math.floor(x / 8) * 8,
    b = Math.floor(z / 8) * 8
  const u = (x - a) / 8,
    v = (z - b) / 8
  if (!u && !v) return dune(a, b)
  const h = dune(a + 8, b),
    k = dune(a, b + 8)
  return u + v <= 1
    ? (1 - u - v) * dune(a, b) + u * h + v * k
    : (u + v - 1) * dune(a + 8, b + 8) + (1 - v) * h + (1 - u) * k
}
function dune(x, z) {
  const f = Math.min(
    1,
    Math.max(0, (edge(x, z) - 117) / 128),
    Math.max(0, (Math.abs(x) - 70) / 120) + Math.max(0, (z - 399) / 95),
  )
  if (!f) return 0
  return (
    f *
    (9 +
      5 * Math.sin(x * 0.021 + Math.sin(z * 0.029)) +
      3 * Math.sin(0.041 * z + x * 0.012) +
      1.2 * Math.sin(x * 0.063 + z * 0.054))
  )
}
export function boundary(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false
  if (z > 54 && z <= 313 && Math.abs(x) < gap(z) + 51) {
    if (Math.abs(x) > gap(z)) return false
    for (const ledge of [84, 172, 254]) {
      if (
        Math.abs(Math.abs(x) - gap(ledge) + 1.05) < 0.32 &&
        Math.abs(z - ledge) <= 4.3 &&
        Math.abs(z - ledge - Math.round((z - ledge) / 4) * 4) < 0.32
      )
        return false
    }
    return true
  }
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
  ['Kazekage Residence', 0, center, 28],
  ['West Aviary', -230, -590, 14],
  ['Glass Gardens', -272, -452, 17],
  ['Marionette Vault', 204, -362, 16],
  ['Watch Academy', 239, -446, 20],
  ['High Cistern', 66, -753, 15],
  ['Solitude Court', -98, -649, 14],
  ['Wind Barracks', 172, -617, 17],
  ['Caravanserai', -108, -227, 15],
  ['Sun Dial', -48, -362, 12],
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
export const dome = landmarks[1]
export const plazaRadius = 54
export const sectorAt = (x, z) =>
  Math.floor((((Math.atan2(x - dome.x, z - dome.z) + tau) % tau) * 8) / tau)
export const sectors = Array.from({ length: 8 }, (_, id) => ({
  id,
  start: (id * tau) / 8,
  end: ((id + 1) * tau) / 8,
}))
const obstacles = [
  ...landmarks,
  archive,
  ...venues.map((v) => ({ x: v.x + v.side * 9, z: v.z - 7.5, r: 23 })),
]
export const roads = []
export const polar = (a, d) => [Math.sin(a) * d, center + Math.cos(a) * d]
function bend(points, width) {
  const out = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i],
      steps = Math.ceil(Math.hypot(u - x, v - z) / 4)
    for (let k = 1; k <= steps; k++)
      out.push([x + ((u - x) * k) / steps, z + ((v - z) * k) / steps])
  }
  for (const b of obstacles) {
    const r = b.r + width + 3
    // Pick one bank of the obstacle for each crossing, even on a centre hit.
    let normal
    for (let i = 0; i < out.length; i++) {
      const p = out[i],
        dx = p[0] - b.x,
        dz = p[1] - b.z
      if (Math.hypot(dx, dz) >= r) {
        normal = null
        continue
      }
      if (!normal) {
        const end = out[Math.min(out.length - 1, i + 5)],
          start = out[Math.max(0, i - 5)]
        let a = end[1] - start[1],
          c = start[0] - end[0]
        const l = Math.hypot(a, c) || 1,
          sign = dx * a + dz * c < 0 ? -1 : 1
        normal = [(sign * a) / l, (sign * c) / l]
      }
      const [a, c] = normal,
        d = dx * a + dz * c
      const offset = Math.sqrt(Math.max(0, r * r - (dx * c - dz * a) ** 2)) - d
      p[0] += a * offset
      p[1] += c * offset
    }
  }
  // Keep the outer ring inside the cliff foot. The two southern lanes
  // pass through existing market cross streets, between the drum walls.
  for (const p of out) {
    const [x, z] = p
    if (z > -65 && Math.abs(x) < 45 && roads.length >= 14) {
      const target = roads.length === 14 ? -10.5 : 19.5
      p[1] += (target - z) * Math.min(1, (45 - Math.abs(x)) / 29)
    }
    const d = edge(...p) + width + 10
    if (d > 0) {
      const l = Math.hypot(p[0], p[1] - center)
      p[0] -= (p[0] / l) * d
      p[1] -= ((p[1] - center) / l) * d
    }
  }
  // Where two reserved parcels touch, the larger landmark takes precedence.
  for (const b of landmarks)
    for (const p of out) {
      const d = Math.hypot(p[0] - b.x, p[1] - b.z),
        r = b.r + width + 2
      if (d < r) {
        p[0] = b.x + ((p[0] - b.x) * r) / d
        p[1] = b.z + ((p[1] - b.z) * r) / d
      }
    }
  // Resample sharp deviations before reserving space for adjacent facades.
  for (let i = out.length - 1; i > 0; i--) {
    const [x, z] = out[i - 1],
      [u, v] = out[i]
    const count = Math.ceil(Math.hypot(x - u, z - v) / 7)
    for (let j = count - 1; j > 0; j--)
      out.splice(i, 0, [x + ((u - x) * j) / count, z + ((v - z) * j) / count])
  }
  out.width = width
  out.kind = 'connector'
  roads.push(out)
}
export const avenues = sectors.map(({ id, start }) => {
  const length = id ? 520 : 549
  const n = Math.ceil((length - plazaRadius) / 4)
  const line = Array.from({ length: n + 1 }, (_, i) =>
    polar(start, plazaRadius + ((length - plazaRadius) * i) / n),
  )
  return Object.assign(line, {
    id,
    angle: start,
    width: 10,
    kind: 'primary',
    name: [
      'South',
      'Southeast',
      'East',
      'Northeast',
      'North',
      'Northwest',
      'West',
      'Southwest',
    ][id],
  })
})
roads.push(...avenues)
for (const d of [95, 150, 207, 273, 341, 405, 469, 514]) {
  bend(
    Array.from({ length: 241 }, (_, i) => {
      const a = (i * tau) / 240
      return polar(
        a,
        d + 12 * Math.sin(4 * a + 0.3) + 7 * Math.sin(7 * a + d * 0.03),
      )
    }),
    d === 273 || d === 405 || d === 150 ? 4.5 : 3,
  )
}
export const connectors = roads.slice(avenues.length)
// Terminate each outer approach exactly on the outer cross street.
// The south axis continues through the existing checkpoint.
for (const road of avenues.slice(1)) {
  const rimRoad = connectors.at(-1)
  const s = Math.sin(road.angle),
    c = Math.cos(road.angle)
  const across = ([x, z]) => x * c - (z - center) * s
  for (let i = 1; i < rimRoad.length; i++) {
    const p = rimRoad[i - 1],
      q = rimRoad[i]
    const u = across(p),
      v = across(q)
    if (u * v > 0 || u === v) continue
    const t = u / (u - v)
    const length =
      (p[0] + t * (q[0] - p[0])) * s + (p[1] - center + t * (q[1] - p[1])) * c
    if (length < 400) continue
    while (Math.hypot(road.at(-1)[0], road.at(-1)[1] - center) > length - 1)
      road.pop()
    road.push(polar(road.angle, length))
    break
  }
}
export const patrolStreets = regions.map((_, i) =>
  i % 3 === 1
    ? connectors[1 + Math.floor(i / 3) * 2]
    : avenues[Math.round((i * 8) / 12) % 8],
)
function readLot([id, x, z, r, h, ward, family, open, yaw, name]) {
  return {
    id,
    x,
    z,
    r,
    h,
    ward,
    family,
    open: !!open,
    yaw,
    name,
    sector: sectorAt(x, z),
  }
}
export function districts() {
  return parcels.plots.map(readLot)
}
export const plots = districts(),
  infill = parcels.infill.map(readLot),
  outlying = parcels.outlying.map(readLot)
export const outer = [...landmarks, ...plots, ...infill, ...outlying]
export const city = [archive, ...houses, ...outer]
export const addresses = outer.filter((a) => a.open)
for (const p of outer) p.sector = sectorAt(p.x, p.z)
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

// Short access lanes join each four-address court to the nearest clear
// public street. Test the whole segment against the occupied footprints.
function access(x, z) {
  let best = 90,
    point
  for (const road of [...avenues, ...connectors])
    for (const [u, v] of road) {
      const length = Math.hypot(u - x, v - z)
      if (length >= best || length < 1) continue
      if (
        city.some((a) => {
          const t = Math.max(
            0,
            Math.min(
              1,
              ((a.x - x) * (u - x) + (a.z - z) * (v - z)) / (length * length),
            ),
          )
          return (
            Math.hypot(a.x - x - t * (u - x), a.z - z - t * (v - z)) <
            a.r + 1.15
          )
        })
      )
        continue
      point = [u, v]
      best = length
    }
  if (point) roads.push(Object.assign([[x, z], point], { width: 1.16 }))
}
for (const v of venues) {
  const x = v.x + v.side * 8.5,
    z = v.z - 7.5
  roads.push(
    Object.assign(
      [
        [x, z - 10],
        [x, z + 10],
      ],
      { width: 1.41 },
    ),
  )
  const front = v.x - v.side * 8.4
  roads.push(
    Object.assign(
      [
        [front, z],
        [x, z],
      ],
      { width: 1.12 },
    ),
  )
  access(front, z)
}
for (const a of [archive, ...landmarks.filter((a) => a !== dome)])
  access(a.x, a.z + a.r + 3)
