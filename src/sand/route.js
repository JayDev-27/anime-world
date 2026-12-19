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
export function floor(x, z) {
  if (z < -74 || z > 214 || Math.abs(x) > width(z)) return Infinity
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
  for (const a of houses)
    if (Math.hypot(x - a.x, z - a.z) < a.r + 0.35) return a.h
  return 0
}
export const sites = [
  ['Desert', 182],
  ['Gate', 49],
  ['Market', 10],
  ['Plaza', -21],
  ['Residence', -34],
]
