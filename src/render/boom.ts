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
export function shoulderLift(reach: number, incline: number) {
  const t = Math.max(0, Math.min(1, (reach - 0.4) / 2.6))
  const clearance = 1.53 - 2.44 * t * t * (3 - 2 * t)
  return Math.max(reach * incline, clearance)
}

export function settleBoom(last: number | undefined, limit: number, dt: number, cut = false) {
  if (cut || last === undefined || last >= limit) return limit
  return Math.min(limit, last + Math.min(6.7 * dt, (limit - last) * (1 - Math.exp(-12 * dt))))
}
