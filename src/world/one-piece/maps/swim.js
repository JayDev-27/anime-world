import { shoreTarget } from './coast.js'
import { openSea } from './access.js'
import {
  axis,
  berth,
  crossings,
  jetties,
  radius,
  streetHeight,
  walkable,
  waterways,
} from './route.js'

export const moorings = [
  [-6.8, 54, 0.14],
  [6.6, 25, -0.08],
  [-7, 12, 0.18],
  [7.1, 60, -0.05],
]
const width = (center) => (center ? 7 : 10)

export function swimmable(x, z) {
  if (x > 310) return openSea(x, z, true)
  if (z >= 94) {
    if (z < 101 && Math.abs(x) < 115) return (x <= 9 || z > 98.3) && Math.abs(x - 104) > 2
    return openSea(x, z)
  }
  if (Math.abs(x) > 112.55 && Math.abs(x) < 117 && z >= 83.4 && z < 93.99) return true
  if (Math.abs(x) > 112 || z < -2) return openSea(x, z)
  if (z > 93.72) return x < 9
  // East outlet runs below the station. Cross to the centre before the low railway.
  if (z > 82.4 && z < 87.6 && x >= 0 && x <= 60) return true
  const center = waterways.find((c) => Math.abs(c - x) < (z > 76.5 ? 3.32 : width(c) - 0.62))
  if (center === undefined || z < -1.49 || (center === 60 && z > 92.6)) return false
  // The curved spillway apron projects beyond the north bank.
  if (center === 0 && z < 1.07) return false
  if (center !== 0 || z > 65) return true
  return !moorings.some(([mx, mz, yaw]) => {
    const u = x - mx,
      v = z - mz
    return (
      Math.abs(u * Math.cos(yaw) - v * Math.sin(yaw)) < 1.45 &&
      Math.abs(v * Math.cos(yaw) + u * Math.sin(yaw)) < 3.69
    )
  })
}

function pier(x, z, range) {
  return jetties.find(
    (a) => Math.hypot(x - 261 * Math.sin(a), z - axis - 261 * Math.cos(a)) < range,
  )
}
export function waterEntry(p, boat, dx = 0, dz = 0) {
  const { x, z, yaw } = p
  if (boat) return swimmable(x, z) ? { x, z } : null
  if (x > 600) return shoreTarget(p, true, walkable, swimmable, dx, dz)
  if (z < -100) {
    const a = pier(x, z, 4.7)
    if (a !== undefined) return { x: 264.5 * Math.sin(a), z: axis + 264.5 * Math.cos(a) }
    return null
  }
  if (Math.abs(x) >= 108 && z >= 84 && z <= 92) return { x: Math.sign(x) * 114, z }
  if (z >= 89 && x < 7 && Math.abs(x) < 111) return { x, z: 95.2 }
  if (z < -6.25 || z > 80.25) return null
  for (const c of waterways) {
    const w = width(c)
    if (Math.abs(x - c) > w + 3.25) continue
    const bridge = crossings.find((b) => Math.abs(b - z) < 3.3)
    const side = Math.sign(x - c)
    const tx = c + side * Math.min(Math.abs(x - c), w - 1.45)
    const tz = Math.max(
      c ? -0.45 : 1.32,
      bridge ? bridge + (Math.cos(yaw) >= 0 ? -5 : 5) : Math.max(-0.45, Math.min(z, 75.25)),
    )
    for (const a of [tx, tx - side * 0.86, tx - side * 1.76, tx - side * 2.7, tx - side * 3.6])
      if (swimmable(a, tz)) return { x: a, z: tz }
  }
  return null
}

export function climb(p) {
  if (p.x > 600) return shoreTarget(p, false, walkable, swimmable)
  if (p.z < -100 && radius(p.x, p.z) < 267) {
    const a = pier(p.x, p.z, 5.8)
    if (a !== undefined) return { x: 259 * Math.sin(a), z: axis + 259 * Math.cos(a) }
  }
  if (Math.abs(p.x) > 112 && Math.abs(p.x) < 116.5 && p.z >= 83.4 && p.z < 94)
    return { x: Math.sign(p.x) * 109, z: Math.min(91, p.z) }
  if (p.z >= 93 && p.z < 97.8 && p.x < 9 && Math.abs(p.x) < 111) return { x: p.x, z: 90.5 }
  if (p.z > 76.5 || p.z < -1.5) return
  for (const c of waterways) {
    const d = p.x - c
    if (Math.abs(d) > width(c)) continue
    if (p.z < 1.79 && walkable(p.x, -4)) return { x: p.x, z: -4 }
    if (p.z > 74 && walkable(p.x, 79)) return { x: p.x, z: 79 }
    if (Math.abs(d) > width(c) - 2.5) return berth(c + Math.sign(d) * width(c), p.z)
  }
}

export function dive(p, boat, entry, altitude = 0, velocity = 0) {
  const from = { ...p, y: boat ? 1.39 : streetHeight(p.x, p.z) + 1.69 + altitude }
  const home = boat ? (boat.sea ? boat.origin : berth(boat.bank, p.z)) : from
  Object.assign(p, entry)
  return {
    from,
    home,
    heading:
      p.x === from.x && p.z === from.z ? p.yaw + Math.PI : Math.atan2(p.x - from.x, p.z - from.z),
    arc: altitude > 0 ? Math.max(-0.86, Math.min(0.86, velocity * 0.19)) : 0.89,
    cycle: 0,
    entry: 1,
    elapsed: 0,
    motion: 0,
    duration: boat ? 0.36 : 0.83,
  }
}

export function stroke(p, state, dx, dz, dt, boats) {
  state.elapsed += dt
  const t = Math.min(1, state.elapsed / state.duration)
  state.entry = 1 - t
  state.cycle += dt * (2.46 + state.motion * 3.15)
  if (t < 1) return t
  const free = (x, z) =>
    swimmable(x, z) && !boats.some((b) => Math.abs(x - b.x) < 1.16 && Math.abs(z - b.y) < 2.94)
  const n = Math.ceil(Math.hypot(dx, dz) / 0.15)
  const x = p.x,
    z = p.z
  for (let i = 0; i < n; i++) {
    if (free(p.x + dx / n, p.z)) p.x += dx / n
    if (free(p.x, p.z + dz / n)) p.z += dz / n
  }
  if (p.x !== x || p.z !== z) {
    const turn = Math.atan2(p.x - x, p.z - z) - state.heading
    state.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 10))
  }
  state.motion +=
    (Math.min(1, Math.hypot(x - p.x, z - p.z) / Math.max(0.001, dt * 2)) - state.motion) *
    Math.min(1, dt * 7)
  return t
}

// Only cross a real water edge. A lamp or wall stopping an axis must not
// launch the player out of a nearby street.
export function stepsOff(p, dx, dz) {
  const x = p.x + dx,
    z = p.z + dz
  if (walkable(x, z)) return false
  if (p.x > 600) return !!shoreTarget(p, true, walkable, swimmable, dx, dz)
  if (!waterEntry(p, null)) return false
  if (p.z < -100) return radius(x, z) > 261.41
  if (Math.abs(x) > 111 && p.z >= 84) return true
  if (z > 92 && p.x < 7) return true
  return waterways.some(
    (c) =>
      Math.abs(x - c) < width(c) &&
      z > -2 &&
      z < 77 &&
      !crossings.some((b) => Math.abs(z - b) < 2.45),
  )
}

// Rise clear of the quay before carrying the leading knee over its edge.
export function climbPose(from, to, elapsed) {
  const t = Math.min(1, elapsed / 0.72)
  const across = Math.max(0, (t - 0.42) / 0.58)
  const slide = across * across * (3 - 2 * across)
  const up = Math.min(1, t / 0.51)
  const y = streetHeight(to.x, to.z)
  return {
    x: from.x + (to.x - from.x) * slide,
    z: from.z + (to.z - from.z) * slide,
    y: y - (y + 1.27) * (1 - up) ** 2 + 0.32 * Math.sin(t * Math.PI),
    yaw: Math.atan2(to.x - from.x, to.z - from.z),
    air: Math.sin(t * Math.PI),
    done: t === 1,
  }
}

export function swimView(camera, p, state, t, pitch, wakes, now) {
  const { from } = state
  const reach = t * (2 - t)
  const outer =
    Math.min(1, Math.max(0, (Math.max(Math.abs(p.x), p.z) - 100) / 60)) *
    Math.min(1, Math.max(0, (radius(p.x, p.z) - 264) / 46))
  const wave =
    outer *
    (0.21 * Math.sin(p.z * 0.19 + now * 1.32) +
      0.084 * Math.sin(p.x * 0.23 - p.z * 0.12 - now * 1.57))
  const x = from.x + (p.x - from.x) * reach,
    z = from.z + (p.z - from.z) * reach
  const y = (from.y - 1.02) * (1 - t * t) + (state.arc ?? 0.89) * Math.sin(Math.PI * t) + wave
  const sx = Math.sin(p.yaw),
    sz = Math.cos(p.yaw)
  let boom = 0,
    cap = 4
  for (let i = 0; i <= 23; i++) {
    const d = i * 0.155,
      u = p.x + sx * d,
      v = p.z + sz * d
    if (
      i &&
      (!swimmable(u, v) || wakes.some((b) => Math.abs(b.x - u) < 1.24 && Math.abs(b.y - v) < 3.03))
    )
      break
    if (Math.abs(u) < 68 && ((v > 75.9 && v < 94) || crossings.some((b) => Math.abs(b - v) < 3.64)))
      cap = 1.11
    boom = d
  }
  const angle = Math.max(0.09, Math.min(1.22, 0.25 - pitch))
  // Raise the camera over the shoulder at a wall instead of burying it in
  // the head. Retract immediately, then ease back out once the bank clears.
  state.boom = Math.min(boom, (state.boom ?? boom) + Math.max(0, now - (state.last ?? now)) * 5.7)
  state.last = now
  const follow = state.boom * Math.cos(angle)
  // At the bank the boom points almost straight down. Keep both the
  // recovering arm and the trailing feet within the vertical field of view.
  const overhead = p.x > 600 ? 3.12 - state.boom * 0.69 : 1.62 - state.boom * 0.57
  const high = Math.min(cap, Math.max(overhead, state.boom * Math.sin(angle)))
  camera.position.set(x + sx * follow, 0.51 + y + high, z + sz * follow)
  camera.rotation.set(-Math.atan2(high + 0.22, follow + 0.38), p.yaw, 0, 'YXZ')
  return { x, y, z, yaw: state.heading }
}
