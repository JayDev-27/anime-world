import { clearFloor } from './households.js'
import { walkable, streetHeight } from './route.js'
import { swimmable } from './swim.js'

// Keep the character facing their last direction of travel while orbiting.
// Distance, not key state, drives the stride so blocked movement stays idle.
export function locomotion(body, x, y, z, yaw, dt, jump = 0, vehicle = false, reset = false) {
  const dx = x - body.x,
    dz = z - body.z
  const length = Math.hypot(dx, dz)
  const cut = reset || !Number.isFinite(length) || length > Math.max(1.1, dt * 12)
  const speed = cut || vehicle || dt === 0 ? 0 : length / dt
  if (cut || vehicle) body.yaw = yaw + Math.PI
  else if (speed > 0.02) body.yaw = Math.atan2(dx, dz)
  const weight = cut ? 1 : 1 - Math.exp(-dt * 16)
  const run = Math.min(1, Math.max(0, (speed - 5) / 5))
  body.run = (body.run ?? 0) * (1 - weight) + run * weight
  body.gait = (body.gait ?? 0) * (1 - weight) + Math.min(1, speed / 3) * weight
  body.altitude = jump
  body.air = Math.min(1, jump * 3.8)
  body.stride =
    (body.stride ?? 0) + (speed > 0 && !jump ? (length * Math.PI) / (0.87 + run * 0.55) : 0)
  body.x = x
  body.z = z
  body.y = y
  body.reset = cut
  return body
}

// The interaction camera stays at the traveler's eyes. Only the rendered
// camera retreats. Trace along the boom to avoid crossing the next wall.
export function follow(camera, state, body, yaw, pitch, dt, room, vehicle) {
  const { x, y, z } = body
  const angle = 0.19 - Math.max(-1.1, Math.min(1.16, pitch)) * 0.82
  const sx = Math.sin(yaw),
    sz = Math.cos(yaw)
  const desired = room ? 2.9 : vehicle ? 4.95 : 4.18
  const target = desired * Math.cos(angle)
  let boom = target
  for (let i = 1; i <= 24; i++) {
    const t = (target * i) / 24,
      u = x + sx * t,
      v = z + sz * t
    let solid
    if (room) solid = !clearFloor(room.plan, u, v)
    else if (vehicle) solid = vehicle === 'boat' && !swimmable(u, v)
    else solid = walkable(u, v) ? streetHeight(u, v) > y + 1.05 : !(x > 600 && swimmable(u, v))
    if (solid) {
      boom = Math.max(0.01, t - target / 24 - 0.08)
      break
    }
  }
  if (body.reset || state.boom === undefined) state.boom = boom
  state.boom = Math.min(boom, state.boom + dt * 6.7)
  const d = state.boom
  const aim = 1.39 + Math.max(-0.35, Math.min(1.51, pitch * 1.41))
  const height = Math.max(2.98 - 0.68 * d, Math.min(room ? 3 : 5.2, aim + d * Math.tan(angle)))
  camera.position.set(x + sx * d, y + height, z + sz * d)
  camera.rotation.set(Math.atan2(Math.min(aim, 1.31 + d * 0.49) - height, d + 0.1), yaw, 0, 'YXZ')
}

// Test the line between the lens and the traveler's back, without changing
// the positions, dialogue ranges or movement of passers-by.
export function blocksView(eye, player, x, z) {
  const dx = eye.x - player.x,
    dz = eye.z - player.z
  const length = dx * dx + dz * dz
  if (length < 0.04) return false
  const u = x - player.x,
    v = z - player.z
  const t = Math.min(1, (u * dx + v * dz) / length)
  return t > 0 && (u - dx * t) ** 2 + (v - dz * t) ** 2 < (0.47 + 0.33 * t) ** 2
}
