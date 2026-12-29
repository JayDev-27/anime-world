import { hitsPillar, hitsShip } from './shallows.js'
import { tidalWater, courtX } from './coast.js'

// The Going Merry in her own frame: bow at -v, starboard at +u, metres above
// the waterline. Proportions follow Oda's exterior and cross-section drawings
// for chapter 99, scaled so the decks suit a standing traveler.
export const length = 20
export const decks = { main: 2.8, fore: 4.7, aft: 4.9, roof: 7.5 }
export const bulkhead = { fore: -3.6, aft: 2.6 }
export const lounge = { front: 5, back: 7.8, half: 2.15 }
export const mast = { v: -0.6, r: 0.42 }
export const mizzen = { v: 8.5, r: 0.2 }
export const gangway = { v: 0, half: 0.95 }
export const helm = { u: 0, v: 3.5 }

export function outline(v) {
  const s = Math.min(1, Math.abs(v) / 10)
  return v < 0 ? 4 * (1 - s ** 2.8) ** 0.6 : 4 * (1 - 0.32 * s ** 2.2)
}
const flights = [
  // u from, u to, v at the foot, v at the head, upper deck
  [-3, -1.75, -1.75, bulkhead.fore, decks.fore],
  [-3.2, -1.95, 0.72, bulkhead.aft, decks.aft],
  [1.95, 3.2, 1.05, bulkhead.aft, decks.aft],
]
export const stairs = flights
export function deckAt(u, v) {
  const inner = outline(v) - 0.52
  if (Math.abs(u) > inner || v < -9 || v > 9.35) return null
  if (Math.hypot(u, v - mast.v) < 0.85 || Math.hypot(u, v - mizzen.v) < 0.5) return null
  if (v <= bulkhead.fore) return decks.fore
  if (v >= bulkhead.aft) {
    if (Math.abs(u) < lounge.half + 0.32 && v > lounge.front - 0.32 && v < lounge.back + 0.32)
      return null
    return decks.aft
  }
  for (const [left, right, foot, head, top] of flights) {
    const t = (v - foot) / (head - foot)
    if (u >= left && u <= right && t >= 0) return decks.main + (top - decks.main) * Math.min(1, t)
  }
  // Keep clear of the barrels by the port rail and the bulkheads.
  if (v < bulkhead.fore + 0.35 || v > bulkhead.aft - 0.35) return null
  return decks.main
}
export function walkDeck(p, du, dv) {
  const n = Math.max(1, Math.ceil(Math.hypot(du, dv) / 0.08))
  const step = (u, v) => {
    const next = deckAt(u, v)
    if (next === null || Math.abs(next - deckAt(p.u, p.v)) > 0.42) return
    p.u = u
    p.v = v
  }
  for (let i = 0; i < n; i++) {
    step(p.u + du / n, p.v)
    step(p.u, p.v + dv / n)
  }
  return deckAt(p.u, p.v)
}

export function toWorld(ship, u, v) {
  const a = Math.cos(ship.yaw),
    b = Math.sin(ship.yaw)
  return { x: ship.x + u * a + v * b, z: ship.z - u * b + v * a }
}
export function toShip(ship, x, z) {
  const a = Math.cos(ship.yaw),
    b = Math.sin(ship.yaw)
  return { u: (x - ship.x) * a - (z - ship.z) * b, v: (x - ship.x) * b + (z - ship.z) * a }
}

// Starboard faces the quay at both berths, so the gangplank always fits.
export const berths = [
  { name: 'Dock One', stop: 0, x: -45, z: 98.5, yaw: Math.PI / 2, shore: { x: -45, z: 90.7 } },
  {
    name: 'Judicial Pier',
    stop: 1,
    x: courtX + 52.6,
    z: 56,
    yaw: Math.PI,
    shore: { x: courtX + 46, z: 56 },
  },
  { name:'Transfer Pier', stop:1, x:courtX+22, z:-393, yaw:Math.PI, shore:{x:courtX+15,z:-393} },
]
export function berthNear(ship, range = 30) {
  return berths.find((b) => Math.hypot(b.x - ship.x, b.z - ship.z) < range)
}

// Everything afloat between the two islands and well beyond them. The rail
// viaduct is the one barrier: round its eastern end, or pass north of the city.
export function deep(x, z) {
  const city = Math.hypot(x, z + 248),
    court = Math.hypot(x - courtX, z + 128)
  if (city > 700 && court > 560) return false
  if (z >= 94.2 && Math.abs(x) < 118 && x < 6) return true
  if (x > 6 && x < 789 && Math.abs(z - 96) < 4.6) return false
  if (hitsPillar(x, z, 0.5)) return false
  if (court <= 435) return tidalWater(x, z, 0.1)
  if (city < 263) return false
  if (Math.abs(x) < 116 && z < 98 && z > -42) return false
  return !hitsShip(x, z, 0.5)
}
const keel = [
  [0, -12],
  [0, 10],
  [-3, -7],
  [3, -7],
  [-4, 0],
  [4, 0],
  [-3.4, 8],
  [3.4, 8],
]
export function aground(ship,channel) {
  let n = 0
  for (const [u, v] of keel) {
    const { x, z } = toWorld(ship, u, v)
    if (!deep(x, z) || (channel && !channel.sea(x,z,1))) n++
  }
  return n
}

export const cruise = 13,
  fullSail = 22
// Sails pull, the rudder needs way on, and a hull that touches ground stops.
export function steer(ship, { throttle, turn, boost }, dt, channel) {
  const target = throttle > 0 ? throttle * (boost ? fullSail : cruise) : throttle * 3.2
  ship.speed += (target - ship.speed) * (1 - Math.exp(-dt * (throttle ? 0.6 : 0.34)))
  if (!throttle && Math.abs(ship.speed) < 0.04) ship.speed = 0
  ship.rudder += (turn - ship.rudder) * (1 - Math.exp(-dt * 2.6))
  const way = Math.max(0.3, Math.min(1, Math.abs(ship.speed) / 8))
  const swing = -ship.rudder * 0.44 * way * (ship.speed < -0.2 ? -1 : 1) * dt
  const ground=hull=>aground(hull,channel)
  const drift=channel?.flow(ship,dt)
  const now = ground(ship)
  const turned = { ...ship, yaw: ship.yaw + swing }
  if (ground(turned) <= now) ship.yaw = turned.yaw
  const x = ship.x + (drift?.x??0) - Math.sin(ship.yaw) * ship.speed * dt,
    z = ship.z + (drift?.z??0) - Math.cos(ship.yaw) * ship.speed * dt
  const moved = { ...ship, x, z }
  if (ground(moved) <= now) {
    ship.x = x
    ship.z = z
    return false
  }
  // Slide along the shore rather than sticking to it.
  const hit = Math.abs(ship.speed) > 2
  if (ground({ ...ship, x }) <= now) ship.x = x
  else if (ground({ ...ship, z }) <= now) ship.z = z
  ship.speed *= Math.exp(-dt * 5)
  return hit
}

const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (t) => Math.min(1, Math.max(0, t))
// Matches the swell the ocean shader draws outside the harbours.
export function swell(x, z, t) {
  const offshore =
    smooth(clamp((Math.hypot(x, z + 248) - 264) / 46)) *
    smooth(clamp((Math.max(Math.abs(x), z) - 100) / 60))
  return (
    offshore *
    (0.21 * Math.sin(z * 0.19 + t * 1.32) + 0.084 * Math.sin(x * 0.23 - z * 0.12 - t * 1.57))
  )
}
