import { waystations } from './dunes.js'
import { boundary, relief, lotAt, addresses } from './basin.js'
import { blocked, hasSteps, stairHeight } from './steps.js'
import { neighbor, frontage } from './quarters.js'
import { domeRise } from './roofs.js'
import { apron } from './west.js'
import { venues } from './districts.js'
import { random } from '../leaf/route.js'
export function layout() {
  const rand = random(407)
  const blocks = []
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 8; i++) {
        if (!row && i > 4) continue
        const z = 42 - 15 * i
        const center = venues.find(
          (v) => v.side === side && v.z === z + 15 * (i % 2),
        )
        const lot = row === 0 ? -1 : (row - 1) * 2 + (i % 2)
        const venue =
          lot < 0
            ? frontage(side, i)
            : lot === 0
              ? center
              : neighbor(center, lot)
        const r = 5 + rand(),
          h = 7 + Math.floor(rand() * 4) * 3,
          dome = rand() > 0.55
        blocks.push({
          id: 'sand.' + [side, row, i].join('.'),
          x:
            side *
            (11 + 16 * row + (row === 2 ? 1 + Math.sin(i * 2 + side) : 0)),
          z,
          venue,
          entry: row === 0 && Math.abs(z) < 18 ? -side : side,
          r: lot < 0 ? Math.min(5.14, r) : lot > 0 ? Math.min(5.32, r) : r,
          h: lot === 2 ? Math.min(10, h) : lot === 1 ? Math.min(13, h) : h,
          side,
          dome: lot === 1 ? false : dome,
        })
      }
  return blocks
}
export const houses = layout()
export const stairHomes = houses.filter(hasSteps)
export function floor(x, z, elevation = Infinity) {
  if (!boundary(x, z)) return Infinity
  if (z > 344 && z < 397 && Math.abs(x) < 72) return apron(x, z - 180)
  const outer = lotAt(x, z)
  if (outer) return outer.h
  if (z < -75 || z > 65 || Math.abs(x) > 64) return relief(x, z)
  if (blocked(x, z)) return Infinity
  if (Math.abs(x) > 46)
    for (const a of stairHomes) {
      const h = stairHeight(a, (x - a.x) * a.side, z - a.z, elevation)
      if (h !== null) return h
    }
  const radius = Math.hypot(x, z + 49)
  if (radius < 13.4 && radius > 11.5 && (Math.abs(x) > 1 || z < -49))
    return Infinity
  if (Math.abs(x) < 2.75 && Math.abs(z + 50) < 1) return Infinity
  if (Math.abs(Math.abs(x) - 5) < 2.3 && Math.abs(z + 56) < 0.9) return Infinity
  if (Math.abs(Math.abs(x) - 4.6) < 0.65 && Math.abs(z - 52) < 0.7)
    return Infinity
  if (
    houses.some(
      (a) =>
        Math.abs(a.x) < 16 &&
        Math.abs(a.z) < 18 &&
        Math.abs(z - a.z) < 2.3 &&
        Math.abs(x - a.x + a.side * (a.r + 1.7)) < 0.68,
    )
  )
    return Infinity
  for (const a of houses) {
    const dx = x - a.x,
      dz = z - a.z,
      dist = dx * dx + dz * dz
    if (a.venue && elevation < 3.6 && dist < (a.r + 2) ** 2) {
      const local = -a.entry * dx
      if (local > a.r - 0.8 && Math.abs(dz) < 0.87)
        return local > a.r + 1.86
          ? 0
          : local > a.r + 1.25
            ? 0.09
            : local > a.r + 0.65
              ? 0.18
              : 0.27
      if (dist < (a.r - 0.8) ** 2) {
        if (
          (Math.abs(dz) > 1.85 && Math.abs(local) < 2.2) ||
          (Math.abs(dz) < (a.venue.lot && a.venue.lot !== 2 ? 1.31 : 1.78) &&
            Math.abs(local + (a.venue.role === 'Home' ? 3 : 1.6)) < 0.8)
        )
          return Infinity
        return 0.24
      }
    }
    if (dist < (a.r + 0.35) ** 2) {
      if (a.dome && Number.isFinite(elevation)) {
        const cap = 1 - dist / (a.r - 0.24) ** 2
        return (
          a.h + Math.max(0, domeRise(a) * Math.sqrt(Math.max(0, cap)) - 0.025)
        )
      }
      return a.h
    }
  }
  return 0
}
export const sites = [
  ['Desert', 362],
  ['Gate', 49],
  ['Market', 10],
  ['Plaza', -21],
  ['Records Office', -34],
]

export const stops = venues.map((v) => [
  v.name,
  v.z,
  18.6 * v.side,
  ((v.side * Math.PI) / 2) * -1,
])
export const ground = (x, z, y = 0) => floor(x, z, y)

export const annexes = houses
  .filter((a) => a.venue.lot && a.venue.lot !== 4)
  .concat(houses.filter((a) => a.venue.lot === 4))
export const destinations = [
  ...sites,
  ...stops,
  ...annexes.map((a) => [
    a.venue.name,
    a.z,
    a.x - a.entry * (a.r + 2.96),
    (-a.entry * Math.PI) / 2,
  ]),
  ...addresses.map((a) => [a.name, a.z + a.r + (a.kind <= 1 ? 14 : 3), a.x, 0]),
  ...waystations.map(([name, x, z]) => [name, z + 9, x, 0]),
]
export function inside(x, y, z) {
  if (y >= 3.6) return
  return houses.find(
    (a) => a.venue && (a.x - x) ** 2 + (a.z - z) ** 2 < (a.r - 0.8) ** 2,
  )?.venue
}

export function advance(x, z, y, dx, dz, encounter) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.16))
  for (let i = 0; i < count; i++) {
    const nx = x + dx / count,
      nz = z + dz / count
    if (
      (!encounter || Math.hypot(nx - 35, z - 362) > 1.35) &&
      ground(nx, z, y) <= y + 0.21
    )
      x = nx
    if (
      (!encounter || Math.hypot(x - 35, nz - 362) > 1.35) &&
      ground(x, nz, y) <= y + 0.21
    )
      z = nz
    const top = ground(x, z, y)
    if (top > y && top <= y + 0.21) y = top
  }
  return { x, z, y }
}
