import { mantle, nearestBank } from '../../../shared/mantle.js'
import { canalWater } from './access.js'
import { roofed } from './shallows.js'
import { covered } from './swim.js'
import { streetHeight, walkable } from './route.js'

// Riding Yagara Bulls: how they keep apart, and how people get on and off.
// A bull faces (-sin yaw, -cos yaw), like the traveler's camera.
export const seat = 0.34
const spread = [-1.6, 0, 1.6]
const apart = 2.3
const ring = (b) =>
  b.yaw === undefined
    ? [[b.x, b.z]]
    : spread.map((d) => [b.x + d * Math.sin(b.yaw), b.z + d * Math.cos(b.yaw)])

/** Clear water between two bodies. Below zero they overlap. */
export function gap(a, b) {
  if (Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 12) return 12
  let least = Infinity
  const others = ring(b)
  for (const [x, z] of ring(a))
    for (const [u, v] of others) least = Math.min(least, Math.hypot(x - u, z - v))
  return least - apart
}
/** A move is fine if it stays clear, or leads out of an overlap. */
export const clear = (from, to, bodies) =>
  bodies.every((b) => {
    const next = gap(to, b)
    return next >= 0 || next > gap(from, b)
  })

/** The bull within an arm's reach of someone, on foot or in the water. */
export function nearest(p, bulls, side = 2.7, length = 3.8) {
  let best = null
  for (const b of bulls) {
    const dx = p.x - b.x,
      dz = p.z - b.z
    const u = Math.abs(dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw)),
      v = Math.abs(dz * Math.cos(b.yaw) + dx * Math.sin(b.yaw))
    const d = Math.hypot(dx, dz)
    if (u < side && v < length && (!best || d < best.d)) best = { d, bull: b }
  }
  return best?.bull ?? null
}

const room = (at, bodies) => canalWater(at.x, at.z) && bodies.every((b) => gap(at, b) > 0.1) && at

/** Open water beside a swimmer where a called bull can surface. */
export function callSpot(p, heading, bodies) {
  for (const reach of [2.1, 3])
    for (const turn of [1, -1, 0.5, -0.5, 1.5, -1.5, 0, 2]) {
      const a = heading + (turn * Math.PI) / 2
      const at = room(
        { x: p.x + reach * Math.sin(a), z: p.z + reach * Math.cos(a), yaw: heading + Math.PI },
        bodies,
      )
      if (at) return at
    }
  return null
}

/** Water beside the bank a rider stands on, as close as the traffic allows. */
export function bankSpot(p, center, bodies) {
  const side = Math.sign(p.x - center) || 1
  const yaw = Math.cos(p.yaw) >= 0 ? 0 : Math.PI
  const far = center ? 5.1 : 8.1
  for (let out = far; out > -far; out -= 0.5)
    for (const dz of [0, 2, -2, 4, -4]) {
      const at = room({ x: center + side * out, z: p.z + dz, yaw }, bodies)
      if (at) return at
    }
  return null
}

const smooth = (t) => {
  const k = Math.max(0, Math.min(1, t))
  return k * k * (3 - 2 * k)
}
/** A leap between the saddle and dry ground. `sit` settles into the seat. */
export function hop(from, to, sit = false) {
  const run = Math.hypot(to.x - from.x, to.z - from.z)
  const rise = to.y - from.y
  const duration = 0.62 + run * 0.055 + Math.max(0, rise) * 0.08
  const arc = 0.55 + Math.max(0, rise) * 0.42 + run * 0.05
  const yaw = Math.atan2(to.x - from.x, to.z - from.z)
  return {
    yaw,
    duration,
    at(elapsed) {
      const t = Math.min(1, elapsed / duration)
      const lift = 4 * arc * t * (1 - t)
      return {
        x: from.x + (to.x - from.x) * t,
        z: from.z + (to.z - from.z) * t,
        y: from.y + rise * smooth(t) + lift,
        altitude: lift,
        air: Math.sin(Math.PI * t),
        sitting: sit ? smooth((t - 0.78) / 0.22) : 0,
        yaw,
        done: t === 1,
      }
    },
  }
}

/** A swimmer hauls themself over the side and drops into the seat. */
export function haulIn(p, bull) {
  const dx = p.x - bull.x,
    dz = p.z - bull.z
  const side = Math.sign(dx * Math.cos(bull.yaw) - dz * Math.sin(bull.yaw)) || 1
  const rail = 0.95 * side
  return mantle(
    { x: p.x, y: -1.27, z: p.z },
    {
      edge: { x: bull.x + rail * Math.cos(bull.yaw), z: bull.z - rail * Math.sin(bull.yaw) },
      to: bull,
    },
    seat,
  )
}

const dry = (x, z) => walkable(x, z) && !covered(x, z) && streetHeight(x, z) < 4.7
/** The bank a rider can leap to from here, if one is close enough. */
export function ashore(p) {
  if (roofed(p.x, p.z) || covered(p.x, p.z)) return null
  const bank = nearestBank(p.x, p.z, p.yaw + Math.PI, dry, 6.2)
  return bank && { ...bank.to, y: streetHeight(bank.to.x, bank.to.z) }
}
/** Water beside the saddle for a rider who slips over the side. */
export function overside(p, open) {
  for (const reach of [1.75, 2.4])
    for (const s of [1, -1]) {
      const at = { x: p.x + s * reach * Math.cos(p.yaw), z: p.z - s * reach * Math.sin(p.yaw) }
      if (open(at.x, at.z)) return at
    }
  return null
}
