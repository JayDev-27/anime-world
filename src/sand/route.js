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
        blocks.push({
          id: 'sand.' + [side, row, i].join('.'),
          x: side * (11 + 16 * row),
          z: 42 - 15 * i,
          venue:
            row === 1
              ? venues.find((v) => v.side === side && v.z === 42 - 15 * i)
              : undefined,
          r: 5 + rand(),
          h: 7 + Math.floor(rand() * 4) * 3,
          side,
          dome: rand() > 0.55,
        })
      }
  return blocks
}
export const houses = layout()
export const width = (z) => (z > 164 ? 68 : z > 51 ? 5 : 59)
export function floor(x, z, elevation = Infinity) {
  if (z < -74 || z > 214 || Math.abs(x) > width(z)) return Infinity
  if (z > 164) return apron(x, z)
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
      const local = -a.side * dx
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
          (Math.abs(dz) < 1.78 && Math.abs(local + 1.6) < 0.8)
        )
          return Infinity
        return 0.24
      }
    }
    if (dist < (a.r + 0.35) ** 2) return a.h
  }
  return 0
}
export const sites = [
  ['Desert', 182],
  ['Gate', 49],
  ['Market', 10],
  ['Plaza', -21],
  ['Residence', -34],
]

export const stops = venues.map((v) => [
  v.name,
  v.z,
  18.6 * v.side,
  ((v.side * Math.PI) / 2) * -1,
])
export const ground = (x, z, y = 0) => floor(x, z, y)
