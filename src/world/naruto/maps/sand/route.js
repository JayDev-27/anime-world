import { terraceFloor } from './terraces.js'
import { bridgeHeight } from './links.js'
import { waystations } from './dunes.js'
import { boundary, relief, lotAt, addresses } from './basin.js'
import { blocked, hasSteps, stairHeight } from './steps.js'
import { domeRise } from './roofs.js'
import { apron } from './west.js'
import { venues } from './districts.js'
import { houses, archive } from './precincts.js'
export { houses, layout } from './precincts.js'
export const stairHomes = houses.filter(hasSteps)
// The sign spans the lane between the inspection halls from 7.3 to 8.7 m.
export const underLintel = (x, z) => Math.abs(x) < 4.95 && Math.abs(z - 52) < 1.05
export function floor(x, z, elevation = Infinity, broken) {
  if (!boundary(x, z)) return Infinity
  if (z > 344 && z < 397 && Math.abs(x) < 72) return apron(x, z - 180)
  const terrace = terraceFloor(x, z)
  if (terrace !== undefined) return terrace
  const outer = lotAt(x, z)
  if (outer) return broken?.has(outer.id) ? 0 : outer.h
  const deck = Number.isFinite(elevation)
    ? bridgeHeight(x, z, elevation)
    : undefined
  if (deck !== undefined) return deck
  if (z > 65 || z < -650 || Math.abs(x) > 250) return relief(x, z)
  if (
    blocked(x, z) ||
    Math.hypot(Math.abs(x) - 10, z - 53) < 4.8 ||
    (Math.abs(Math.abs(x) - 6.9) < 2.1 && Math.abs(z - 48.75) < 1.5)
  )
    return Infinity
  if (Math.abs(x) > 30)
    for (const a of stairHomes) {
      const h = stairHeight(a, (x - a.x) * a.side, z - a.z, elevation)
      if (h !== null) return h
    }
  const ax = x - archive.x,
    radius = Math.hypot(ax, z - archive.z)
  if (radius < 13.4 && radius > 11.5 && (Math.abs(ax) > 1 || z < archive.z))
    return Infinity
  if (Math.abs(ax) < 2.75 && Math.abs(z + 50) < 1) return Infinity
  if (Math.abs(Math.abs(ax) - 5) < 2.3 && Math.abs(z + 56) < 0.9)
    return Infinity
  if (Number.isFinite(elevation) && elevation > 5.45 && underLintel(x, z))
    return Math.abs(x) > 3.4 ? 10.5 : 8.7
  if (Math.abs(Math.abs(x) - 4.6) < 0.65 && Math.abs(z - 52) < 0.7)
    return Infinity
  if (
    houses.some(
      (a) =>
        !broken?.has(a.id) &&
        Math.abs(a.x) < 16 &&
        Math.abs(a.z) < 18 &&
        Math.abs(z - a.z) < 2.3 &&
        Math.abs(x - a.x + a.side * (a.r + 1.7)) < 0.68,
    )
  )
    return Infinity
  for (const a of houses) {
    if (broken?.has(a.id)) continue
    const dx = x - a.x,
      dz = z - a.z,
      dist = dx * dx + dz * dz
    if (a.venue && elevation < 3.6 && dist < (a.r + 2) ** 2) {
      const local = -a.entry * dx
      if (local > a.r - 1 && Math.abs(dz) < 1.1)
        return local > a.r + 1.62
          ? 0
          : local > a.r + 1.08
            ? 0.09
            : local > a.r + 0.54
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
  [archive.name, archive.z + 15, archive.x],
]

export const stops = venues.map((v) => [
  v.name,
  v.z,
  v.x - 8.4 * v.side,
  ((v.side * Math.PI) / 2) * -1,
])
export const ground = (x, z, y = 0, broken) => floor(x, z, y, broken)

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
  ...addresses.map((a) => {
    const d = a.r + (a.kind <= 1 ? 14 : 3),
      heading = a.yaw || 0
    return [
      a.name,
      a.z + d * Math.cos(heading),
      a.x + d * Math.sin(heading),
      heading,
    ]
  }),
  ...waystations.map(([name, x, z]) => [name, z + 9, x, 0]),
]
export function inside(x, y, z, broken) {
  if (y >= 3.6) return
  return houses.find(
    (a) =>
      !broken?.has(a.id) &&
      a.venue &&
      (a.x - x) ** 2 + (a.z - z) ** 2 < (a.r - 0.8) ** 2,
  )?.venue
}

export function advance(x, z, y, dx, dz, encounter, solid, sample = ground) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.16))
  for (let i = 0; i < count; i++) {
    const nx = x + dx / count,
      nz = z + dz / count
    if (
      (!encounter || Math.hypot(nx - 35, z - 362) > 1.35) &&
      !solid?.(nx, z, y) &&
      sample(nx, z, y) <= y + 0.21
    )
      x = nx
    if (
      (!encounter || Math.hypot(x - 35, nz - 362) > 1.35) &&
      !solid?.(x, nz, y) &&
      sample(x, nz, y) <= y + 0.21
    )
      z = nz
    const top = sample(x, z, y)
    if (top > y && top <= y + 0.21) y = top
  }
  return { x, z, y }
}
