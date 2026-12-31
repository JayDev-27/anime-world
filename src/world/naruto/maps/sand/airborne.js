import { flightVelocity } from '../../../../shared/flight-gesture.js'
import { cliff } from './collision.js'
import { underLintel } from './route.js'
import { relief } from './basin.js'

// Movement, landing and the camera share one envelope. The walking map's
// Infinity means "impassable", never a valid height for the actor or lens.
export function airspace({sample, blocked, room}) {
  function landing(x, z, y) {
    const h = sample(x, z, y)
    if (!Number.isFinite(h) || blocked(x, z, h) || room(x, h, z)) return null
    return h
  }
  function clearance(x, z, y) {
    const h = landing(x, z, y)
    if (h !== null) return h
    // The canyon spires are taller than the gate towers. Leave room to
    // cross them, but keep the pilot hovering until clear of the footprint.
    if (cliff(x, z)) return 165
    return relief(x, z) + (z > 330 ? 12 : 24)
  }
  function move(x, y, z, v, dx, dz, climb, dt) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.16))
    // Retain positions beyond the flight limits when taking off on foot.
    const west = Math.min(x, -800), east = Math.max(x, 800)
    const north = Math.min(z, -1300), south = Math.max(z, 520)
    for (let i = 0; i < steps; i++) {
      const u = x + dx / steps, w = z + dz / steps
      if (dx && u >= west && u <= east && clearance(u, z, y) <= y + 0.001) x = u
      if (dz && w >= north && w <= south && clearance(x, w, y) <= y + 0.001) z = w
    }
    v = flightVelocity(v, climb, dt)
    const floor = landing(x, z, y)
    const limit = floor ?? Math.min(y, clearance(x, z, y))
    const ceiling = underLintel(x, z) && y <= 5.45 ? 5.45 : 240
    y = Math.max(limit, Math.min(ceiling, y + v * dt))
    if ((y === limit && v < 0) || (y === ceiling && v > 0)) v = 0
    if (climb < 0 && floor !== null && y <= floor + 0.05)
      return { x, y: floor, z, v: 0, flying: false }
    return { x, y, z, v, flying: true }
  }
  return { move, landing, clearance }
}
