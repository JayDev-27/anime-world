import { planters, keep, onKeep, pierPlanter } from './greens.js'

import { courtX } from './enies/layout.js'
export { courtX }
// Half-plan, in local metres. Split the longitudinal boards at the crosspiece
// so their surfaces meet without overlapping or leaving a seam.
export const piers = [
  [26, 32, 27, 52],
  [16, 48, 52, 60],
  [26, 32, 60, 72],
]
export function pierDeck(u, z, margin = 0) {
  return piers.some(
    ([left, right, front, back]) =>
      u >= left - margin && u <= right + margin && z >= front - margin && z <= back + margin,
  )
}
export function pierWalk(u, z) {
  if (z >= 52.5 && z <= 59.5) return u >= 15 && u <= 47.5
  return u >= 26.5 && u <= 31.5 && z >= 26 && z <= 72
}
// The solid stone at Enies Lobby, without the timber piers.
export function onQuay(u, z, clearance) {
  if (z <= 27 + clearance && u < 37 + clearance) return true
  if (z >= 72 - clearance && u < 31 + clearance) return true
  return z <= 72 && u < 17.9 + clearance
}
export function tidalWater(x, z, clearance = 0.72) {
  const u = Math.abs(x - courtX)
  if (Math.hypot(u, z + 128) < 150 + clearance + 1.1) return false
  if (z < -260) {
    if (z >= -319 && u < 7.25 + clearance) return false
    if(Math.abs(x-courtX-14)<3+clearance && z< -377+clearance && z> -401-clearance) return false
    return !onKeep(u, z, -clearance)
  }
  if (z < 16 || z > 93 + clearance || u > 48 + clearance) return true
  if (onQuay(u, z, clearance)) return false
  return !pierDeck(u, z, clearance)
}

// Candidate outward normals. Reject edges facing rails or the waterfall.
// The same segments work in reverse to climb out at a different landing.
const shores = [
  [48, 52, 60, 1, 0],
  [32, 27, 52, 1, 0],
  [32, 60, 72, 1, 0],
  [26, 27, 52, -1, 0],
  [26, 60, 72, -1, 0],
  [16, 28, 71, 1, 0],
  [31, 72, 93, 1, 0],
  [27, 16, 37, 0, 1],
  [72, 16, 31, 0, -1],
  [52, 16, 48, 0, -1],
  [60, 16, 48, 0, 1],
]
export function shoreTarget(p, leaving, walkable, wet, dx = 0, dz = 0) {
  const side = Math.sign(p.x - courtX) || 1,
    u = Math.abs(p.x - courtX)
  if (leaving && (dx || dz) && pierPlanter(u + side * dx, p.z + dz)) return null
  let best,
    min = leaving ? 2.8 : 3.8
  function edge(a, b, nx, nz, reach = 2.23) {
    const x = courtX + side * a
    nx *= side
    const d = Math.hypot(p.x - x, p.z - b)
    if (d > min || ((dx || dz) && (dx * nx + dz * nz <= 0 || d > 1.65))) return
    const wx = x + nx * reach,
      wz = b + nz * reach
    if (!wet(wx, wz)) return
    for (const inset of [1.7, 2.1, 2.5, 2.9, 3.3]) {
      const lx = x - nx * inset,
        lz = b - nz * inset
      if (!walkable(lx, lz)) continue
      min = d
      best = leaving ? { x: wx, z: wz } : { x: lx, z: lz }
      break
    }
  }
  if(side>0 && p.z< -378 && p.z> -405 && u>7 && u<21) {
    for(const a of [11,17]) edge(a,Math.max(-400.2,p.z),Math.sign(a-14),0)
    edge(Math.max(11.6,Math.min(16.4,u)),-401,0,-1)
  }
  if (p.z < -308 && p.z >= -386 && u < 52) {
    const angle = Math.atan2(u / keep.rx, (p.z - keep.z) / keep.rz)
    const a = Math.sin(angle),
      b = Math.cos(angle)
    edge(a * keep.rx, keep.z + b * keep.rz, a, b, 2.48)
  } else if (p.z >= 24 && p.z <= 94 && u <= 52) {
    for (const [v, low, high, nx, nz] of shores) {
      let k = Math.max(low + 0.57, Math.min(high - 0.57, nx ? p.z : u))
      // Never vault through the trunk between a valid patch of deck and the water.
      if (nx && v === 32) {
        for (const centre of planters) {
          if (Math.abs(k - centre) < 1.86) k = centre + (k < centre ? -1.86 : 1.86)
        }
      }
      if (nx && v === 16 && k >= 52 && k <= 60) continue
      edge(nx ? v : k, nx ? k : v, nx, nz, v === 16 ? 3.64 : 2.23)
    }
  }
  return best ?? null
}
