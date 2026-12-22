// Long lanes with semicircular returns keep foot traffic out of the central
// camera route. Distances, including those around bends, are in metres.
const lanes = [
  [-2.05, -39, 48, 8],
  [2.05, -38, 50, 8],
  [-55, -49, 45, 5],
  [-90, -80, 48, 6],
  [72, -76, 48, 6],
  [90, -77, 49, 7],
  [110, -80, 48, 6],
  [150, -19, 45, 4],
]
const r = 0.53,
  turn = Math.PI * r
export const walkers = lanes.flatMap(([x, north, south, n], lane) => {
  const length = south - north,
    lap = 2 * (length + turn)
  return Array.from({ length: n }, (_, i) => ({
    x,
    north,
    south,
    length,
    lap,
    offset: lap * ((i + 0.13 + 0.23 * (lane % 3)) / n),
    speed: 1.19 + (lane % 4) * 0.11,
  }))
})

export function along(path, t, out) {
  const { x, north, south, length, lap, offset, speed } = path
  let d = (offset + t * speed) % lap
  const returning = d >= length + turn
  if (returning) d -= length + turn
  const angle = Math.max(0, d - length) / r
  const side = returning ? -1 : 1
  out.x = x - side * r * Math.cos(angle)
  out.z = (returning ? south : north) + side * (Math.min(d, length) + r * Math.sin(angle))
  out.yaw = angle + (returning ? Math.PI : 0)
  return out
}

// Both the motor and the renderer consume these same world-space bodies.
// An obstructed walker pauses its path clock instead of catching up later.
export function traffic(paths = walkers) {
  const bodies = paths.map((path) => ({
    ...along(path, 0, {}),
    clock: 0,
    shift: 0,
    speed: path.speed,
  }))
  const next = {}
  const near = []
  const distance = (x, z, p) => (x - p.x) ** 2 + (z - p.z) ** 2
  function step(dt, player, free, motion, held) {
    near.length = 0
    for (let i = 0; i < paths.length; i++) {
      const path = paths[i],
        a = bodies[i]
      // Whoever is on the ground waits there, and the traveler can step over.
      if (held?.(i)) {
        a.speed = 0
        continue
      }
      const h = Math.min(dt, 0.1)
      along(path, a.clock + h, next)
      // For cross traffic a lateral sidestep would race the player down
      // the street. Wait at the crossing or back up along the same path.
      const crossing = player && motion && Math.abs(motion.vx) > Math.max(0.5, Math.abs(motion.vz)) &&
        Math.abs(a.x - player.x) < 2.5 && (a.x - player.x) * motion.vx > 0
      if (crossing && Math.abs(next.z - player.z) < 0.84 &&
          Math.abs(next.z - player.z) < Math.abs(a.z - player.z)) {
        a.speed = 0
        if (Math.abs(a.z - player.z) < 0.72) {
          along(path, a.clock - h, next)
          next.x += a.shift
          if (free(next.x, next.z) && distance(next.x, next.z, player) > distance(a.x, a.z, player)) {
            a.clock -= h
            a.x = next.x
            a.z = next.z
            a.speed = path.speed
          }
        }
        near.push(a)
        continue
      }
      const avoid = !crossing &&
        player && Math.abs(next.z - player.z) < 2.05 && Math.abs(next.x - player.x) < 0.8
      // Yield away from the traveler, even on the outside of the lane.
      const side = (avoid && Math.sign(a.x - player.x)) || Math.sign(next.x - path.x) || 1
      const shift = a.shift + Math.max(-h, Math.min(h, (avoid ? side * 0.86 : 0) - a.shift))
      if (Math.abs(shift) > 0.001 && !free(next.x + shift, next.z)) {
        // Keep the lane clock still while withdrawing from a wall.
        a.shift -= Math.sign(a.shift) * Math.min(h, Math.abs(a.shift))
        a.x = along(path, a.clock, next).x + a.shift
        a.speed = 0
        if (player && distance(a.x, a.z, player) < 25) near.push(a)
        continue
      }
      next.x += shift
      const blocked = player && distance(next.x, next.z, player) < 0.7 ** 2
      // Allow a walker to move out of a fast-travel overlap, never further in.
      if (blocked && distance(next.x, next.z, player) <= distance(a.x, a.z, player)) {
        // At sprint speed the player can reach us before a diagonal step
        // clears their radius. Finish the sidestep without advancing the path.
        const dx = shift - a.shift
        if (dx && Math.abs(shift) > Math.abs(a.shift) &&
            distance(a.x + dx, a.z, player) > distance(a.x, a.z, player) &&
            free(a.x + dx, a.z)) {
          a.x += dx
          a.shift = shift
          a.speed = Math.abs(dx) / h
        } else a.speed = 0
      } else {
        a.speed = h ? Math.hypot(next.x - a.x, next.z - a.z) / h : 0
        a.clock += h
        a.shift = shift
        a.x = next.x
        a.z = next.z
        a.yaw = next.yaw
      }
      if (player && distance(a.x, a.z, player) < 25) near.push(a)
    }
  }
  function clear(x, z, from) {
    for (const a of near) {
      const d = distance(x, z, a)
      if (d < 0.68 ** 2 && d <= distance(from.x, from.z, a)) return false
    }
    return true
  }
  return { bodies, step, clear }
}
