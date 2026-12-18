import { axis, rings } from './route.js'

// Each occluder fits inside the inscribed circle of one opaque terrace drum.
// At a common fraction t along the view rays, the entire projected box must
// be inside a single drum. A partial intersection never hides the batch.
const drums = rings.map(({ radius, y }, level) => ({
  r2: (radius + 4.65) ** 2,
  top: y - 1.06,
  base: y - (level ? 12.82 : 26.82),
}))

export function behindTerrace(eye, bounds) {
  const x = eye.x,
    z = eye.z - axis
  const dx = bounds.x - x,
    dz = bounds.z - eye.z
  const length = dx * dx + dz * dz
  if (length < 1600) return false
  const dot = -x * dx - z * dz
  if (dot <= 0) return false
  const closest = dot / length
  const top = bounds.top - eye.y,
    base = bounds.base - eye.y
  for (const drum of drums) {
    let start = 0.002,
      end = 0.994
    if (top > 0) end = Math.min(end, (drum.top - eye.y) / top)
    else if (top < 0) start = Math.max(start, (drum.top - eye.y) / top)
    else if (eye.y > drum.top) continue
    if (base < 0) end = Math.min(end, (drum.base - eye.y) / base)
    else if (base > 0) start = Math.max(start, (drum.base - eye.y) / base)
    else if (eye.y < drum.base) continue
    if (end <= start) continue
    const t = Math.max(start, Math.min(end, closest))
    const u = Math.abs(x + dx * t) + bounds.w * t,
      v = Math.abs(z + dz * t) + bounds.d * t
    if (u * u + v * v < drum.r2) return true
  }
  return false
}

export function envelope({ min, max }) {
  return {
    x: (min.x + max.x) * 0.5,
    z: (min.z + max.z) * 0.5,
    w: (max.x - min.x) * 0.5 + 0.22,
    d: (max.z - min.z) * 0.5 + 0.22,
    top: max.y + 0.22,
    base: min.y - 0.22,
  }
}

// Distance to the nearest Water Seven promenade, not the active station.
// Three.js skips only literal false. A nullable swim state here would make
// the entire port render from the gallery with its last near detail levels.
export function detailedPort({ x, z }) {
  return Math.hypot(x, z - axis) < 549
}
