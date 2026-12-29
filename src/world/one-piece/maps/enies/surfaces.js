import { crossing, hesitation, paving } from './layout.js'
import { galleryHeight, galleryWalk } from '../steps.js'

// Queries use local metres. Each slab supplies its upper face and thickness.
// A sloping or moving slab samples its live transform at the contact point.
const headroom = 1.86
const step = 0.23
export function support(slabs, x, z, feet, height = headroom, result = {}) {
  let ground = -Infinity, ceiling = Infinity, id
  for (const slab of slabs) {
    if (!slab.contains(x, z)) continue
    const top = slab.height(x, z)
    if (top > feet + step) {
      ceiling = Math.min(ceiling, top - slab.thickness)
    } else if (top > ground) {
      ground = top
      id = slab.id
    }
  }
  if (!id || ceiling - Math.max(feet, ground) < height) return null
  result.id = id
  result.ground = ground
  result.ceiling = ceiling
  return result
}

const deck = (span) => ({
  id: span.id,
  contains: (x, z) => z <= span.start && z >= span.end &&
    Math.abs(x) < span.width / 2 - span.margin,
  height: () => paving,
  thickness: span.thickness,
})
const gallery = {
  id: 'falls-gallery', contains: galleryWalk, height: galleryHeight, thickness: 0.7,
}
const contact = {}
const spans = [deck(crossing), deck(hesitation), gallery]

// Only the elevated corridors own these sections. Street obstacles and guards
// are checked by the existing movement sweep before stepping onto a span.
export function courtStep(x, z, feet) {
  if ((z < crossing.start && z > crossing.end) ||
      (z < hesitation.start && z > hesitation.end)) {
    const floor = support(spans, x, z, feet, headroom, contact)
    return !!floor && Math.abs(floor.ground - feet) <= step
  }
  return Math.abs(feet - paving) <= step
}
