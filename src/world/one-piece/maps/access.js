import { courtX, tidalWater } from './coast.js'
import { hitsPillar, hitsShip } from './shallows.js'
import { clear, gap } from './saddle.js'
import { trades, kindAt, household, clearFloor } from './households.js'
import { axis, mouths, walkable, streetHeight } from './route.js'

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
  if (hitsPillar(x, z, swimming ? 0.5 : 2.4)) return false
  // The two ocean regions overlap. The radius around Water Seven used
  // to exclude even the station at Enies Lobby.
  if (x > 310 && Math.hypot(x - courtX, z + 128) <= 435) {
    if (x < 789 && Math.abs(z - 96) < 4.6) return false
    return tidalWater(x, z, swimming ? 0.72 : 1.9)
  }
  if (Math.hypot(x, z - axis) > 655 || Math.hypot(x, z - axis) < (swimming ? 259.4 : 263))
    return false
  if (Math.abs(x) < (swimming ? 112.72 : 116) && z < 98 && z > -42) return false
  if (hitsShip(x, z, swimming ? 0.7 : 2.4)) return false
  if (x > 8 && Math.abs(z - 96) < 4.6) return false
  return true
}
export function wharf(p) {
  return p.z > 89 && p.z <= 92 && Math.abs(p.x + 16) < 4
}
export function canalWater(x, z) {
  if (openSea(x, z)) return true
  if (z >= 94.8 && z <= 101 && Math.abs(x) < 112 && (x <= 9 || z > 98.3)) return true
  const center = [-60, 0, 60].find((w) => Math.abs(x - w) < (w ? 5.2 : 8.2))
  if (center === undefined || z < 2.2) return false
  if (z <= 74.5) return true
  // Out below the quay arches. The passage to the East Canal is too low.
  const mouth = mouths.find((m) => m.x === center)
  return !!mouth && z <= 95 && Math.abs(x - center) < mouth.half - 1.7
}
export function sailing(boat, p, forward, strafe, bodies = [],channel,dt=0) {
  const drift=channel?.flow(p,dt)
  const dx = (drift?.x??0) + strafe * Math.cos(p.yaw) - forward * Math.sin(p.yaw)
  const dz = (drift?.z??0) -forward * Math.cos(p.yaw) - strafe * Math.sin(p.yaw)
  const water = (x,z)=>(boat.sea ? openSea : canalWater)(x,z) && (!channel || channel.sea(x,z,2.7))
  const can = (x, z) => water(x, z) && clear(p, { x, z, yaw: p.yaw }, bodies)
  if (can(p.x + dx, p.z)) p.x += dx
  if (can(p.x, p.z + dz)) p.z += dz
  // Turning can swing the tail into another bull. Ease the two apart.
  for (const b of bodies) {
    const over = gap(p, b)
    if (over >= 0) continue
    const u = p.x - b.x,
      v = p.z - b.z,
      push = Math.min(0.06, -over) / (Math.hypot(u, v) || 1)
    if (water(p.x + u * push, p.z)) p.x += u * push
    if (water(p.x, p.z + v * push)) p.z += v * push
  }
}
/** Past the harbour, where a bull can stretch out. */
export const offshore = (p) => p.z > 102 || p.z < 0 || Math.abs(p.x) > 111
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
