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

export type Arm = { boom?: number; eye?: number; aim?: number; air?: boolean; orbit?: number }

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
const spread = [0.07, 0.15, 0.24, 0.35, 0.48, 0.62]
const thin = 0.72

/** The camera arm every realm walks with. It looks to both sides as well as
 * back, and begins to shorten before a corner arrives behind the traveler, so
 * the view glides past buildings instead of jumping when the corner cuts in.
 * Lamp posts and pillars are left to pass through the picture. */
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
    return blocked(u + dz * thin, v - dx * thin, s) || blocked(u - dz * thin, v + dx * thin, s)
  }
  let hard = traceBoom(x, z, dx, dz, reach, radius, solid)
  // The lens itself never rests inside a post.
  for (let i = 0; i < 12 && hard > 0.4 && blocked(x + dx * hard, z + dz * hard, hard); i++)
    hard -= 0.12
  let soft = hard
  for (const side of [-1, 1]) {
    let wall = reach
    for (const angle of spread) {
      const c = Math.cos(angle),
        s = Math.sin(angle) * side
      const u = dx * c - dz * s,
        v = dz * c + dx * s
      for (let at = 0.3; at < wall; at += 0.24)
        if (solid(x + u * at, z + v * at, at)) {
          wall = Math.max(0, at - 0.24 - radius)
          break
        }
      const t = angle / 0.7
      soft = Math.min(soft, wall + (reach - wall) * t * t * (3 - 2 * t))
    }
  }
  const last = state.boom
  if (cut || last === undefined) return (state.boom = hard)
  if (soft > last) return (state.boom = settleBoom(last, soft, dt))
  // Closing in: quick, but always over several frames. A blocked main ray
  // (a wall right behind) still retracts fast; a corner only clipping the
  // side rays eases in, so grazing it cannot pump the arm in and out.
  const next = Math.max(soft, last - Math.max(5 * dt, (last - soft) * (1 - Math.exp(-8 * dt))))
  return (state.boom = Math.max(Math.min(next, hard), last - (hard < reach ? 15 : 10) * dt))
}
