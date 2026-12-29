import { crossing, paving as floor } from './enies/layout.js'
export const gallery = {
  axis: 22.75,
  outer: 54.75,
  start: crossing.start,
  steps: 26,
  tread: 0.5,
  rise: 0.18,
  width: 6.5,
  depth: 10,
  end: crossing.end,
}
const { axis, outer, start, steps, tread, rise, width, depth, end } = gallery
const top = start - steps * tread
const landing = end + steps * tread
export function galleryWalk(x, z) {
  if (z > start || z < end) return false
  const u = Math.abs(x)
  if (z < top - depth + 0.53) return Math.abs(u - axis) < width / 2 - 0.53
  if (z <= top - 0.59) return u > axis - width / 2 + 0.53 && u < outer + width / 2 - 0.53
  return Math.min(Math.abs(u - axis), Math.abs(u - outer)) < width / 2 - 0.53
}
export function galleryHeight(x, z) {
  if (!galleryWalk(x, z)) return floor
  // Interpolate the risers so the eye travels smoothly up either flight.
  return floor + Math.min(steps, (start - z) / tread, steps + (z - landing) / tread) * rise
}
