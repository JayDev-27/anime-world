import { courtX, tidalWater } from './coast.js'
import { trades, kindAt, household, clearFloor } from './households.js'
import { axis, walkable, streetHeight } from './route.js'

export const venues = trades.map((t) => t.name)

// Doors inherit the exact local frame used by the geometry builder.
// Parallel doors can lead to one shop. Every doorway remembers its own return route.
export function addresses() {
  const doors = []
  const houses = []
  let count = 0
  function register(frame, kind, side = 1, id = count, distance = 3.96) {
    const x = frame.x + side * frame.dx * distance,
      z = frame.z + side * frame.dz * distance
    const home = (houses[id] ??= household(id, kind ?? kindAt(frame, id)))
    const entry = { home, x, z, id, kind: home.kind, dx: frame.dx * side, dz: frame.dz * side }
    count = Math.max(count, id + 1)
    doors.push(entry)
    return id
  }
  function nearest(p) {
    let best,
      limit = 3.68 ** 2
    for (const door of doors) {
      const x = p.x - door.x,
        z = p.z - door.z,
        d = x * x + z * z
      if (
        d >= limit ||
        x * door.dx + z * door.dz < -0.25 ||
        Math.abs(x * door.dz - z * door.dx) > 2.25
      )
        continue
      best = door
      limit = d
    }
    return best
  }
  return { doors, houses, register, nearest }
}

export function moveInside(room, dx, dz) {
  const free = (x, z) => clearFloor(room.plan, x, z)
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.14))
  for (let i = 0; i < n; i++) {
    if (free(room.x + dx / n, room.z)) room.x += dx / n
    if (free(room.x, room.z + dz / n)) room.z += dz / n
  }
}

export function openSea(x, z, swimming = false) {
  // The two ocean regions overlap. The radius around Water Seven used
  // to exclude even the station at Enies Lobby.
  if (x > 310 && Math.hypot(x - courtX, z + 128) <= 435) {
    if (x < 789 && Math.abs(z - 96) < 4.6) return false
    if ((Math.abs(x - 660) < 4 || Math.abs(x - 510) < 4) && Math.abs(z - 102) < 5) return false
    return tidalWater(x, z, swimming ? 0.72 : 1.9)
  }
  if (Math.hypot(x, z - axis) > 655 || Math.hypot(x, z - axis) < 263) return false
  if (Math.abs(x) < 116 && z < 98 && z > -42) return false
  if (Math.abs(x) >= 115 && Math.abs(x) < 135 && z > -26 && z < 83) return false
  if (x > 7 && Math.abs(z - 96) < 4.6) return false
  if (Math.abs(x - 104) < 4 && Math.abs(z - 102) < 5) return false
  if (Math.abs(x - 240) < 4 && Math.abs(z - 102) < 5) return false
  if (Math.abs(x - 510) < 4 && Math.abs(z - 102) < 5) return false
  return true
}
export function wharf(p) {
  return p.z > 89 && p.z <= 92 && Math.abs(p.x + 16) < 4
}
export function canalWater(x, z) {
  if (openSea(x, z)) return true
  if (z >= 94.8 && z <= 101 && Math.abs(x) < 112 && (x <= 9 || z > 98.3) && Math.abs(x - 104) > 2)
    return true
  if (z >= 83.0 && z <= 87.2 && x >= -63 && x <= 63) return true
  const center = [-60, 0, 60].find((w) => Math.abs(x - w) < (w ? 5.2 : 8.2))
  if (center === undefined || z < 2.2) return false
  if (z > 74.5 && z < 83.0) return Math.abs(x - center) < 2.7
  return z <= (center === 60 ? 91.5 : 95)
}
export function sailing(boat, p, forward, strafe) {
  const dx = strafe * Math.cos(p.yaw) - forward * Math.sin(p.yaw)
  const dz = -forward * Math.cos(p.yaw) - strafe * Math.sin(p.yaw)
  const can = boat.sea ? openSea : canalWater
  if (can(p.x + dx, p.z)) p.x += dx
  if (can(p.x, p.z + dz)) p.z += dz
}
export function returnToStreet(p, room) {
  Object.assign(p, room.outside)
  // Look back at the doorway while the traveler walks out of it.
  p.yaw = Math.atan2(room.door.dx, room.door.dz)
}
export function threshold(door) {
  for (let i = 0.6; i < 3.4; i += 0.2) {
    const x = door.x + i * door.dx,
      z = door.z + i * door.dz
    if (walkable(x, z)) return { x, z, y: streetHeight(x, z) }
  }
}
