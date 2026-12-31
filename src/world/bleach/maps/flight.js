import { airFloor, blocked, clamp, edge, footing, overhead } from './plan.js'

// Sample presses at input time so two taps can arrive in one rendered frame.
export function jumpGesture() {
  let last = -Infinity
  return {
    reset() { last = -Infinity },
    press(now) {
      const twice = now - last <= 320
      last = twice ? -Infinity : now
      return twice
    },
  }
}

export function takeOff(x, z, y, raised = false, surface) {
  if (!raised) {
    const roof = surface ? surface.height(x, z, overhead(x, z)) : airFloor(x, z, y)
    if (blocked(x, z) || roof > footing(x, z) + 0.3) return null
  }
  return { y, vy: 10, landing: false }
}

// Stay on the same connected roof or deck until the player takes off.
export function traverse(surface, x, z, y, dx, dz) {
  const count = Math.ceil(Math.hypot(dx, dz) / 0.16)
  for (let i = 0; i < count; i++) {
    const u = x + dx / count, v = z + dz / count
    const ceiling = y < overhead(u, v) ? overhead(u, v) : Infinity
    const h = surface.height(u, v, ceiling)
    if (Math.abs(h - y) > 0.45 || !surface.supported(u, v, h, ceiling) || Math.hypot(u, v) >= edge) break
    x = u
    z = v
    y = h
  }
  return { x, z, y }
}

// The same point can be below a lintel or above its tiled roof.
function coverAt(x, z, y) {
  const lintel = overhead(x, z)
  return y <= lintel - 2.1 ? lintel : Infinity
}

// Sweep the central arm over actual roof triangles. The walker's wall
// footprints miss overhangs and the open space beneath a gate or tower.
export function flightArm(surface, x, y, z, sx, cz, aimY, boom, incline) {
  let cover = overhead(x, z, y)
  const count = Math.ceil(boom / 0.24)
  for (let i = 1; i <= count; i++) {
    const d = (i * boom) / count
    const u = x + sx * d, v = z + cz * d
    const ceiling = coverAt(u, v, y)
    const top = Math.max(footing(u, v), surface.height(u, v, ceiling))
    if (top > aimY - 0.3) {
      boom = Math.max(0, d - 0.42)
      break
    }
    cover = Math.min(cover, ceiling)
    incline = Math.max(incline, (top + 0.3 - aimY) / d)
  }
  cover = Math.min(cover, overhead(x + sx * boom, z + cz * boom, y))
  return { boom, incline, cover }
}

export function fly(state, x, z, dx, dz, rise, dt, surface) {
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3)
  function floorAt(u, v) {
    if (!surface) return airFloor(u, v, state.y)
    const top = surface.height(u, v, coverAt(u, v, state.y))
    const base = footing(u, v)
    if (top > base + 0.03) return top
    return blocked(u, v) ? airFloor(u, v, state.y) : base
  }
  const clear = (u, v) => Math.hypot(u, v) < edge && floorAt(u, v) <= state.y
  for (let i = 0; i < steps; i++) {
    if (dx && clear(x + dx / steps, z)) x += dx / steps
    if (dz && clear(x, z + dz / steps)) z += dz / steps
  }
  const base = footing(x, z)
  const floor = floorAt(x, z)
  const ceiling = coverAt(x, z, state.y)
  const open = floor <= base + 0.01 && !blocked(x, z)
  const raised = state.landing && !open && surface && floor > base + 0.01 &&
    surface.supported(x, z, floor, ceiling)
  const target = state.landing ? -clamp((state.y - floor) * 2, 3, 24) : rise * 18
  // Integrate the eased velocity over the frame. Sampling only its final
  // value made a short boost or a reversal travel farther on slow frames.
  const change = (target - state.vy) * (1 - Math.exp(-5 * dt))
  state.vy += change
  const lower = state.landing && (open || raised) ? floor : floor + 0.4
  const upper = state.y < ceiling ? Math.min(180, ceiling - 2.1) : 180
  state.y = clamp(state.y + target * dt - change / 5, lower, upper)
  if ((state.y === lower && state.vy < 0) || state.y === upper) state.vy = 0
  const landed = !!(state.landing && (open || raised) && state.y === floor)
  // Collision proxies such as trunks are not horizontal shadow receivers.
  const support = surface ? Math.max(base, surface.height(x, z, ceiling)) : base
  return { x, z, landed, raised: landed && raised ? floor : null, support }
}
