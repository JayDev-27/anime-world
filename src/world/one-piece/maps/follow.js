import { aimBoom, flightOrbit, frameTorso, glideBoom, lensRadius } from '../../../render/boom.ts'
import { clearFloor } from './households.js'
import { walkable, streetHeight } from './route.js'
import { swimmable } from './swim.js'
import { strideLength } from '../../../shared/traveler.js'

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
  const run = Math.min(1, Math.max(0, (speed - 4) / 4.6))
  const flying = !!body.flying
  body.run = (body.run ?? 0) * (1 - weight) + (flying ? 0 : run) * weight
  body.gait = (body.gait ?? 0) * (1 - weight) + (flying ? 0 : Math.min(1, speed / 3)) * weight
  body.altitude = jump
  body.air = flying ? 1 : Math.min(1, jump * 3.8)
  body.stride =
    (body.stride ?? 0) + (speed > 0 && !jump && !flying ? (length * 2 * Math.PI) / strideLength(body.run) : 0)
  body.x = x
  body.z = z
  body.y = y
  body.reset = cut
  return body
}

// The interaction camera stays at the traveler's eyes. Only the rendered
// camera retreats. Trace along the boom to avoid crossing the next wall.
export function follow(camera, state, body, yaw, pitch, dt, room, vehicle, passage) {
  const { x, y, z } = body
  const angle = 0.19 - Math.max(-1.1, Math.min(1.16, pitch)) * 0.82
  const sx = Math.sin(yaw),
    sz = Math.cos(yaw)
  const desired = room ? 2.9 : vehicle ? 4.95 : 4.18
  const target = desired * Math.cos(angle)
  const obstacle = (u, v) => {
    if (room) return !clearFloor(room.plan, u, v)
    if (vehicle) return vehicle === 'boat' && !swimmable(u, v)
    if (body.flying) return walkable(u, v) && streetHeight(u, v) > y + 1.05
    if (passage?.(u, v)) return false
    if (walkable(u, v)) return streetHeight(u, v) > y + 1.05
    // The view may swing out over water. The stone rim between a street and
    // the channel belongs to neither, so look a little further along.
    return ![0, 0.6, 1.2, 1.8, -0.6, -1.2, -1.8].some((d) => swimmable(u + sx * d, v + sz * d))
  }
  const d = glideBoom(state, x, z, sx, sz, target, lensRadius(camera), obstacle, dt, body.reset)
  // Height and pitch come from a floored arm: a wall behind the traveler
  // pulls the lens in, and aiming with that short arm would pitch the
  // view at the traveler's feet. The lens stays at the traced distance.
  const aim = aimBoom(d, 1.8)
  // Keep the orbit until contact. Releasing it halfway down raises the
  // lens again when its ground guard is already resting on the pavement.
  const soar = body.flying || (body.altitude > 0 && state.orbit > 0)
  const orbit = flightOrbit(state, !!soar, dt, body.reset)
  const point = 1.39 + (1 - orbit) ** 2 * Math.max(-0.35, Math.min(1.51, pitch * 1.41))
  const floor = 2.98 - 0.68 * aim - orbit * Math.min(5, body.altitude ?? 0)
  const height = Math.max(floor, Math.min(room ? 3 : 5.2, point + aim * Math.tan(angle)))
  camera.position.set(x + sx * d, y + height, z + sz * d)
  const look = Math.atan2(Math.min(point, 1.31 + aim * 0.49) - height, aim + 0.1)
  const grounded = room || vehicle ? look : frameTorso(look, d, height - 1.03, camera.fov, 1.03)
  camera.rotation.set(grounded, yaw, 0, 'YXZ')
  return obstacle
}

export { blocksView } from '../../../shared/passers.js'
