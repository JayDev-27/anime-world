import { damp } from '../character/ease.js'
import { blocked, clamp, grade, ground, roof, sea, way } from './plan.js'

const { atan2, cos, hypot, max, min, sin } = Math
const ceiling = 210
// The longest twig reaches 1.6 m behind the seat as the rider turns.
const radius = 1.65

export const walkable = (x, z) =>
  !blocked(x, z) && !(ground(x, z) > 0 && grade(x, z) > 1.15 && way(x, z).d > 0) && z < 520

export const clearForBroom = (x, z) => roof(x, z, radius) === null
export const landable = (x, z) => ground(x, z) >= sea && clearForBroom(x, z) && walkable(x, z)

export function flight(x, y, z, vy = 0) {
  return { x, y, z, vx: 0, vy, vz: 0, turn: 0, landing: false }
}

/** Advance one fixed tick. A landing can drift out of the open space where it began. */
export function fly(s, dt, { forward, right, yaw, tilt, fast, climb, descend }) {
  const speed = (fast ? 34 : 17) / max(1, hypot(forward, right))
  const slope = clamp(0.16 - tilt, -0.9, 0.8)
  const vx = (right * cos(yaw) - forward * sin(yaw)) * speed
  const vz = (-forward * cos(yaw) - right * sin(yaw)) * speed
  const vy = forward * speed * slope + (climb ? 10 : 0) - (descend ? 11 : 0)
  const old = atan2(s.vx, s.vz)
  const cruising = hypot(s.vx, s.vz) > 0.7
  s.vx = damp(s.vx, s.landing ? 0 : vx, s.landing ? 8 : 2.6, dt)
  s.vz = damp(s.vz, s.landing ? 0 : vz, s.landing ? 8 : 2.6, dt)
  if (!blocked(s.x + s.vx * dt, s.z, radius, s.y)) s.x += s.vx * dt
  else s.vx = 0
  if (!blocked(s.x, s.z + s.vz * dt, radius, s.y)) s.z += s.vz * dt
  else s.vz = 0

  const under = roof(s.x, s.z, radius)
  const bed = max(ground(s.x, s.z), sea, under ?? -Infinity)
  const missed = s.landing && !landable(s.x, s.z)
  if (missed) s.landing = false
  const sink = -clamp((s.y - bed) * 1.5, 2.6, 15)
  s.vy = damp(s.vy, s.landing ? sink : vy, 3.4, dt)
  // Ease into the hover clearance during takeoff. Never store downward
  // velocity against a roof or upward velocity against the ceiling.
  const floor = bed + (s.landing ? 0 : clamp(s.y - bed + 5.5 * dt, 0, 0.35))
  s.y = clamp(s.y + s.vy * dt, floor, ceiling)
  if ((s.y === floor && s.vy < 0) || (s.y === ceiling && s.vy > 0)) s.vy = 0
  const pace = hypot(s.vx, s.vz)
  const delta = atan2(s.vx, s.vz) - old
  s.turn = cruising && pace > 0.7
    ? clamp(atan2(sin(delta), cos(delta)) / max(dt, 0.004), -2.4, 2.4) * min(1, pace / 12)
    : 0
  if (missed) return 'missed'
  if (s.landing && s.y <= bed + 0.03) return 'landed'
  return 'flying'
}
