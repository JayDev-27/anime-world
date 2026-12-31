type Lens = { near: number; fov: number; aspect: number }
type Blocked = (x: number, z: number, along: number) => boolean

/** Radius of the near plane, plus clearance for the next simulation tick. */
export function lensRadius({ near, fov, aspect }: Lens) {
  return Math.max(0.09, near * Math.tan((fov * Math.PI) / 360) * Math.hypot(1, aspect) + 0.035)
}

/** Sweep both near-plane corners and the center. Refine the first contact
 * along the arm instead of snapping through a narrow wall at the endpoint. */
export function traceBoom(
  x: number,
  z: number,
  dx: number,
  dz: number,
  reach: number,
  radius: number,
  blocked: Blocked,
) {
  if (reach <= 0) return 0
  const count = Math.ceil(reach / 0.078)
  const test = (s: number) => {
    const u = x + dx * s,
      v = z + dz * s
    return (
      blocked(u, v, s) ||
      blocked(u + dz * radius, v - dx * radius, s) ||
      blocked(u - dz * radius, v + dx * radius, s)
    )
  }
  for (let i = 1; i <= count; i++) {
    let high = (i * reach) / count
    if (!test(high)) continue
    let low = ((i - 1) * reach) / count
    for (let j = 0; j < 5; j++) {
      const mid = (low + high) * 0.5
      if (test(mid)) high = mid
      else low = mid
    }
    return Math.max(0, low - radius)
  }
  return reach
}

// A short arm rises over the shoulders. The cubic joins the free pitch
// continuously so passing a post cannot pop the view a metre vertically.
export function shoulderLift(reach: number, incline: number, flight = 0) {
  const t = Math.max(0, Math.min(1, (reach - 0.4) / 2.6))
  const clearance = 1.53 - 2.44 * t * t * (3 - 2 * t)
  // At altitude the ground no longer constrains the orbit. Keep the
  // shoulder guard on compressed booms and let the floor sweep limit pitch.
  const lift = reach * incline
  return lift + Math.max(0, clearance - lift) * (1 - flight * t * t * (3 - 2 * t))
}

/** Shortening only the vertical component of a low camera orbit pushes the
 * subject into the lens. Swing the unused length back out along the floor.
 * The final sweep still checks the actual surface under the camera. */
export function floorOrbit(angle: number, reach: number, clearance: number) {
  if (angle >= 0 || clearance >= reach) return angle
  return Math.max(angle, -Math.asin(Math.max(0, clearance) / reach))
}

/** At the end of a free orbit the ground can prevent the lens from going
 * any lower. Clamp the angular offset of the torso, not the player's look
 * input, so the same pitch can be restored if the traveler takes off again.
 * Leave very short arms to the doorway and first-person blends. */
export function frameTorso(
  pitch: number, distance: number, above: number, fov: number, chestHeight = 0,
) {
  const t = Math.max(0, Math.min(1, (distance - 1.7) / 0.85))
  const center = Math.atan2(-above, distance)
  const half = Math.tan((Math.PI / 360) * fov)
  // Leave space below the chest for the feet, even on a steep landing.
  const limit = Math.atan(0.34 * half)
  const offset = Math.max(-limit, Math.min(limit, pitch - center))
  // An arm recovering from an obstruction can lag the last metre of a
  // fast fall. Reserve the bottom of the frame for the boots in that gap.
  const lift = above + chestHeight
  const ceiling = chestHeight > 0
    ? Math.max(
        Math.atan2(-lift, distance) + Math.atan(.86 * half),
        // When a wall leaves too little space to fit the whole figure,
        // keep the top of the head visible.
        Math.atan2(1.95 - lift, distance) - Math.atan(.96 * half),
      )
    : Infinity
  return pitch + (Math.min(center + offset, ceiling) - pitch) * t * t * (3 - 2 * t)
}

/** Allow a little extra sky when the lens reaches the floor. Keep the
 * traveler's feet in shot as the flight orbit blends back to walking. */
export function pavementLook(
  tilt: number, aim: number, orbit: number, lens: number,
  target: number, chest: number, fov: number,
) {
  if (tilt >= -0.24) return 0
  const rise = (1 - orbit) ** 2 * aim * Math.min(0.18, Math.tan(-tilt) - Math.tan(0.24))
  const pitch = Math.atan2(target + rise - lens, aim)
  const limit = frameTorso(pitch, aim, lens - chest, fov, .9)
  return Math.max(0, Math.min(rise, lens - target + Math.tan(limit) * aim))
}

export function settleBoom(last: number | undefined, limit: number, dt: number, cut = false) {
  if (cut || last === undefined || last >= limit) return limit
  return Math.min(limit, last + Math.min(6.7 * dt, (limit - last) * (1 - Math.exp(-12 * dt))))
}

/** Arm length to aim with. Pitch maths divides by the arm, so a boom pulled
 * to near zero by a wall behind the traveler would swing the lens angle
 * wildly; aiming with a floored arm keeps the angle steady while the lens
 * itself stays where the wall allows. */
export function aimBoom(distance: number, floor = 1.6) {
  return Math.max(distance, floor)
}

export type Arm = {
  boom?: number
  eye?: number
  aim?: number
  air?: boolean
  orbit?: number
  trail?: { x: number; z: number; dx: number; dz: number; hold: number }
}

/** Follow the measured vertical travel while airborne. Smoothing the entire
 * altitude makes a fast climb put the subject above the frame and reverses
 * that error on descent. Only the residual from a previous step should decay. */
export function followHeight(state: Arm, aim: number, air: boolean, dt: number, cut = false) {
  const last = state.eye ?? aim
  const error = last - (air || state.air ? state.aim ?? aim : aim)
  state.air = air
  state.aim = aim
  const residual = cut ? 0 : Math.max(-0.18, Math.min(0.18, error * Math.exp(-14 * dt)))
  return (state.eye = aim + residual)
}

/** Carry the lens smoothly through jump → free flight → fall → touchdown. */
export function flightOrbit(state: Arm, flying: boolean, dt: number, cut = false) {
  const goal = flying ? 1 : 0
  const delta = ((state.orbit ?? goal) - goal) * Math.exp(-10 * dt)
  return (state.orbit = cut || Math.abs(delta) < 0.001 ? goal : goal + delta)
}
const thin = 0.72

/** A wall alongside the player must not shorten a clear, parallel shot.
 * Predict where the arm is actually sweeping from the change in position
 * and heading. A constant fan of rays also hits the walls of straight alleys
 * and can dial the camera in and out at every shop front. */
export function glideBoom(
  state: Arm,
  x: number,
  z: number,
  dx: number,
  dz: number,
  reach: number,
  radius: number,
  blocked: Blocked,
  dt: number,
  cut = false,
) {
  // Something narrow has open ground on both sides of it.
  const solid: Blocked = (u, v, s) => {
    if (!blocked(u, v, s)) return false
    return blocked(u + dz * thin, v - dx * thin, s) ||
      blocked(u - dz * thin, v + dx * thin, s) ||
      // A diagonal roof corner can be narrow across the hit but deep along it.
      (s + thin <= reach && blocked(u + dx * thin, v + dz * thin, s + thin))
  }
  let hard = traceBoom(x, z, dx, dz, reach, radius, solid)
  // The lens itself never rests inside a post.
  for (let i = 0; i < 12 && hard > 0.4 && blocked(x + dx * hard, z + dz * hard, hard); i++)
    hard -= 0.12
  const last = state.boom
  const trail = state.trail
  if (cut || !trail || last === undefined) {
    state.trail = { x, z, dx, dz, hold: 0 }
    return (state.boom = settleBoom(last, hard, dt, cut))
  }
  const lateral = (x - trail.x) * dz - (z - trail.z) * dx
  const turn = Math.atan2(dx * trail.dz - dz * trail.dx, dx * trail.dx + dz * trail.dz)
  trail.x = x
  trail.z = z
  trail.dx = dx
  trail.dz = dz
  let soft = hard
  if (dt > 0 && Math.abs(lateral) + reach * Math.abs(turn) > 0.16 * dt) {
    // Two short forecasts, scaled in seconds rather than render frames.
    // A future pivot inside masonry is unreachable by the player's collision.
    for (const lead of [0.12, 0.27]) {
      const ahead = lead / Math.max(dt, 1 / 240)
      const shift = Math.max(-1.65, Math.min(1.65, lateral * ahead))
      const ox = x + dz * shift, oz = z - dx * shift
      if (solid(ox, oz, 0)) continue
      const a = Math.max(-0.74, Math.min(0.74, turn * ahead))
      const c = Math.cos(a), sn = Math.sin(a)
      const u = dx * c + dz * sn, v = dz * c - dx * sn
      // The live arm has the full near-plane sweep. Its predictions only
      // need the first depth sample and a conservative buffer.
      for (let at = 0.16; at < soft; at += 0.16) {
        if (!solid(ox + u * at, oz + v * at, at)) continue
        const limit = Math.max(0, at - 0.16 - radius)
        soft = Math.min(soft, limit + (reach - limit) * (lead < 0.2 ? 0.06 : 0.39))
        break
      }
    }
  }
  // Wait a few frames before extending after contact. A shaky input on the
  // exact edge of a wall must not pump the lens in and out every other tick.
  if (hard < reach && hard < last - 0.012) trail.hold = 0.066
  else trail.hold = Math.max(0, trail.hold - dt)
  if (soft > last) return (state.boom = trail.hold ? last : settleBoom(last, soft, dt))
  // Closing in: quick, but always over several frames. A blocked main ray
  // (a wall right behind) still retracts fast; a corner only clipping the
  // side rays eases in, so grazing it cannot pump the arm in and out.
  const next = Math.max(soft, last - Math.max(5 * dt, (last - soft) * (1 - Math.exp(-8 * dt))))
  return (state.boom = Math.max(Math.min(next, hard), last - (hard < reach ? 15 : 10) * dt))
}
