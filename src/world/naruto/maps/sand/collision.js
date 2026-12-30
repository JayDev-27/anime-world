import { fringeBlocked } from './fringe.js'
import { cacti } from './oasis.js'
import { houses, ground, inside } from './route.js'
import { lotAt, edge, gap, outer } from './basin.js'
import { grid } from './streetDetail/engine.js'
import { waystations } from './dunes.js'

const wallGrid = grid(24)
const doorGrid = grid(18)
for (const a of outer) {
  const s = Math.sin(a.yaw || 0),
    c = Math.cos(a.yaw || 0)
  doorGrid.add({ a, s, c, x: a.x + s * a.r, z: a.z + c * a.r })
}
for (const a of houses) wallGrid.add(a)
// The approach uses tapered heights. Check the entire body against the foot
// of the pass and the exposed side of the rim, including after a jump.
export function cliff(x, z) {
  const u = Math.abs(x)
  if (z >= 52.6 && z <= 313.5 && u < gap(z) + 53) return u > gap(z) - 0.24
  const d = edge(x, z)
  if (d < -125 || d > 134) return false
  return d >= -6 && d <= 116
}
export function obstruction(x, z, y, broken) {
  if (cliff(x, z) || fringeBlocked(x, z)) return true
  if (z > 330) {
    for (const [u, v, h] of cacti)
      if (Math.hypot(x - u, z - v) < 0.14 * h + 0.24) return true
    for (const [name, u, v] of waystations) {
      if (name === 'Amber Well' && Math.hypot(x - u, z - v + 1) < 2.84)
        return true
    }
  }
  const a = lotAt(x, z)
  if (a && !broken.has(a.id) && y < a.h - 0.21) return true
  if (y < 4)
    for (const door of doorGrid.around(x, z, 5)) {
      const { a, s, c } = door
      if (broken.has(a.id)) continue
      const u = Math.abs((x - door.x) * c - (z - door.z) * s),
        v = (x - door.x) * s + (z - door.z) * c
      if (v < -0.5 || v > 2.1) continue
      const width = a.kind === undefined ? 1.5 : 2.5
      if (u < width + 0.27 && v < (a.open ? 1 : 0.69)) return true
      if (a.open && u > width - 0.22 && u < width + 1.28) return true
    }
  if (y > 4 || Math.abs(x) > 230 || z > 56 || z < -680) return false
  for (const b of wallGrid.around(x, z, 9)) {
    if (broken.has(b.id)) continue
    const dx = x - b.x,
      dz = z - b.z,
      d = Math.hypot(dx, dz)
    if (d > b.r + 0.61 || d < b.r - 0.84) continue
    if (-b.entry * dx < 0 || Math.abs(dz) > 1.02 || y > 1.68) return true
  }
  return false
}
export function traversal(damage, layout) {
  const { broken } = damage
  const sample = (x, z, y) => damage.debris?.(x, z) ?? ground(x, z, y, broken)
  const blocked = (x, z, y = 0) =>
    obstruction(x, z, y, broken) || layout.blocked(x, z, y, broken)
  return { sample, blocked, room: (x, y, z) => inside(x, y, z, broken) }
}
