import { belowDeck, soffit } from './enies/layout.js'
import { shoreTarget } from './coast.js'
import { jettyAt, lowRail, roofed, sheltered } from './shallows.js'
import { openSea } from './access.js'
import { mantle, nearestBank } from '../../../shared/mantle.js'
import {
  axis,
  berth,
  crossings,
  mouths,
  jetties,
  radius,
  streetHeight,
  walkable,
  waterways,
} from './route.js'

export const moorings = [
  [-7.7, 54, 0.05],
  [7.7, 25, -0.04],
  [-7.7, 12, 0.06],
  [7.7, 60, -0.05],
]
const width = (center) => (center ? 7 : 10)

const mouthWidth = (c) => (mouths.find((m) => m.x === c)?.half ?? 4) - 0.68

// Open water, with nothing overhead. People dive into it and climb out of it.
export function swimmable(x, z) {
  if (x > 310) return openSea(x, z, true)
  if (z >= 94) {
    if (z < 101 && Math.abs(x) < 115) return x <= 9 || z > 98.3
    return openSea(x, z, true)
  }
  if (Math.abs(x) > 112.55 && Math.abs(x) < 117 && z >= 83.4 && z < 93.99) return true
  if (Math.abs(x) > 112 || z < -2) return openSea(x, z, true)
  if (z > 93.72) return x < 9
  // East outlet runs below the station. Cross to the centre before the low railway.
  if (z > 82.4 && z < 87.6 && x >= 0 && x <= 60) return true
  const center = waterways.find(
    (c) => Math.abs(c - x) < (z > 76.5 ? mouthWidth(c) : width(c) - 0.62),
  )
  if (center === undefined || z < -1.49 || (center === 60 && z > 92.6)) return false
  // The curved spillway apron projects beyond the north bank.
  if (center === 0 && z < 1.07) return false
  return true
}

// A swimmer also fits under the decks and the railway, between the posts.
export const passable = (x, z) => swimmable(x, z) || sheltered(x, z)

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
  if (z >= 89 && x < 9 && Math.abs(x) < 111) return { x, z: 95.2 }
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

// Bridge decks pass over the canals. Nobody climbs through one or dives under it.
export const covered = (x, z) =>
  (z > 76.5 && z < 93.5 && waterways.some((c) => Math.abs(x - c) < mouthWidth(c))) ||
  (z > -2 &&
    z < 77 &&
    waterways.some((c) => Math.abs(x - c) < width(c)) &&
    crossings.some((b) => Math.abs(z - b) < 3.1))
const quayside = (x, z) => walkable(x, z) && !covered(x, z)

export function climb(p) {
  // Nobody climbs up through the boards above them.
  if (roofed(p.x, p.z)) return undefined
  return landing(p) ?? (p.x < 600 ? nearestBank(p.x, p.z, 0, quayside)?.to : undefined)
}
function landing(p) {
  if (p.x > 600) return shoreTarget(p, false, walkable, swimmable)
  if (p.z < -100 && radius(p.x, p.z) < 267) {
    const jetty = jettyAt(p.x, p.z)
    if (jetty && Math.abs(jetty.across) < 5.8) {
      const out = Math.max(250, Math.min(259, jetty.out))
      return { x: out * Math.sin(jetty.a), z: axis + out * Math.cos(jetty.a) }
    }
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

export function dive(p, boat, entry, altitude = 0, velocity = 0, leapt = false) {
  const from = { ...p, y: boat ? (boat.eye ?? 1.39) : streetHeight(p.x, p.z) + 1.69 + altitude }
  const home = boat ? (boat.origin ?? berth(boat.bank, p.z)) : from
  Object.assign(p, entry)
  return {
    from,
    home,
    heading:
      p.x === from.x && p.z === from.z ? p.yaw + Math.PI : Math.atan2(p.x - from.x, p.z - from.z),
    leapt,
    arc: altitude > 0 ? Math.max(-0.86, Math.min(0.86, velocity * 0.19)) : leapt ? 1.5 : 0.89,
    cycle: 0,
    entry: 1,
    elapsed: 0,
    motion: 0,
    duration: leapt ? 0.98 : boat ? 0.36 : 0.83,
  }
}

// Distance out from the keel and along it. Boats without a yaw lie north to south.
function beside(b, x, z) {
  const c = Math.cos(b.yaw ?? 0),
    s = Math.sin(b.yaw ?? 0)
  const dx = x - b.x,
    dz = z - b.y
  return [Math.abs(dx * c - dz * s), Math.abs(dz * c + dx * s)]
}

// Entry points must not land inside a boat: step out of every boat box
// along the shortest side that stays in open water. An exit further than
// a short splash-out is no entry at all (the boat fills the water between
// the jumper and the far side), so the caller cancels instead of diving
// across the hull.
export function clearOfBoats(x, z, boats) {
  const inside = (px, pz) =>
    boats.some((b) => {
      const [u, v] = beside(b, px, pz)
      return u < 1.16 && v < 2.94
    })
  if (!inside(x, z)) return { x, z }
  let best = null
  for (const [dx, dz] of [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ]) {
    for (let d = 0.25; d <= 4; d += 0.25) {
      const px = x + dx * d,
        pz = z + dz * d
      if (!inside(px, pz)) {
        if (swimmable(px, pz) && (!best || d < best.d)) best = { x: px, z: pz, d }
        break
      }
    }
  }
  return best ? { x: best.x, z: best.z } : null
}

export function stroke(p, state, dx, dz, dt, boats) {
  state.elapsed += dt
  const t = Math.min(1, state.elapsed / state.duration)
  state.entry = 1 - t
  state.cycle += dt * (2.46 + state.motion * 3.15)
  if (t < 1) return t
  const free = (x, z) => {
    if (!(state.allowed??passable)(x,z)) return false
    for (const b of boats) {
      const [u, v] = beside(b, x, z)
      if (u >= 1.16 || v >= 2.94) continue
      // Already inside a boat box: only accept steps that head out of it,
      // so a swimmer the box has swallowed can still escape.
      const pen = (px, pz) => {
        const [s, t] = beside(b, px, pz)
        return Math.min(1.16 - s, 2.94 - t)
      }
      if (pen(x, z) >= pen(p.x, p.z)) return false
    }
    return true
  }
  const n = Math.ceil(Math.hypot(dx, dz) / 0.15)
  const x = p.x,
    z = p.z
  for (let i = 0; i < n; i++) {
    const u = p.x,
      v = p.z
    if (free(p.x + dx / n, p.z)) p.x += dx / n
    if (free(p.x, p.z + dz / n)) p.z += dz / n
    if (Math.hypot(p.x - u, p.z - v) > Math.hypot(dx, dz) / n / 4) continue
    // Slip round a post that has open water behind it.
    const far = 1.5 / Math.hypot(dx, dz)
    if (!free(u + dx * far, v + dz * far)) continue
    const side = [1, -1].find((s) => free(u - (s * dz) / n, v + (s * dx) / n))
    if (side) Object.assign(p, { x: u - (side * dz) / n, z: v + (side * dx) / n })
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
// Find the lip between the swimmer and the landing, then stand just past it.
export function climbOut(from, land) {
  const dx = land.x - from.x,
    dz = land.z - from.z,
    length = Math.hypot(dx, dz) || 1
  const at = (d) => ({ x: from.x + (dx / length) * d, z: from.z + (dz / length) * d })
  // Swimmers stop just short of the wall and walkers just short of the edge.
  // The stone lip lies between those two limits.
  let wet = 0,
    firm = 0
  while (wet < length && swimmable(at(wet).x, at(wet).z)) wet += 0.05
  while (firm < length && !walkable(at(firm).x, at(firm).z)) firm += 0.05
  const lip = Math.min(firm, wet + 0.2)
  const step = [0.1, 0.35, 0.6].find((d) => walkable(at(firm + d).x, at(firm + d).z))
  const to = step ? at(firm + step) : land
  return {
    to,
    path: mantle(
      { x: from.x, y: -1.27, z: from.z },
      { edge: at(lip), to },
      streetHeight(to.x, to.z),
    ),
  }
}

// A jump at the water's edge becomes a dive when open water lies within a
// leap in the direction of travel.
export function leapEntry(p, dx, dz) {
  const length = Math.hypot(dx, dz)
  if (!length || !waterEntry(p, null, dx, dz)) return null
  const u = dx / length,
    v = dz / length
  // A bridge is a fine place to jump from. Clear its own deck, never a second.
  let deck = covered(p.x, p.z)
  const reach = deck ? 5.6 : 4.6
  for (let d = 0.3; d <= reach; d += 0.15) {
    if (covered(p.x + u * d, p.z + v * d)) {
      if (deck) continue
      return null
    }
    deck = false
    if (!swimmable(p.x + u * d, p.z + v * d)) continue
    // Clear the wall by a body length where the channel allows it.
    for (const more of [1.9, 1.4, 0.9, 0.45, 0])
      if (
        swimmable(p.x + u * (d + more), p.z + v * (d + more)) &&
        !covered(p.x + u * (d + more), p.z + v * (d + more))
      )
        return { x: p.x + u * (d + more), z: p.z + v * (d + more) }
  }
  return null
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
  const y = state.cellar ? state.surface : (from.y - 1.02) * (1 - t * t) + (state.arc ?? 0.89) * Math.sin(Math.PI * t) + wave
  const sx = Math.sin(p.yaw),
    sz = Math.cos(p.yaw)
  let boom = 0,
    cap = state.cellar ? 0.73-y : 4
  for (let i = 0; i <= 23; i++) {
    const d = i * 0.155,
      u = p.x + sx * d,
      v = p.z + sz * d
    if (
      i &&
      (!(state.allowed??passable)(u,v) ||
        wakes.some((b) => {
          const [s, t] = beside(b, u, v)
          return s < 1.24 && t < 3.03
        }))
    )
      break
    if (Math.abs(u) < 68 && ((v > 75.9 && v < 94) || crossings.some((b) => Math.abs(b - v) < 3.64)))
      cap = 1.11
    // Stay below the boards of a pier.
    if (roofed(u, v)) cap = Math.min(cap, 1.11)
    // Reserve near-plane clearance along the entire boom, including wave crests.
    if (belowDeck(u, v)) cap = Math.min(cap, soffit - 0.14 - 0.51 - y)
    boom = d
  }
  const angle = Math.max(0.09, Math.min(1.22, 0.25 - pitch))
  // Raise the camera over the shoulder at a wall instead of burying it in
  // the head. Retract immediately, then ease back out once the bank clears.
  state.boom = Math.min(boom, (state.boom ?? boom) + Math.max(0, now - (state.last ?? now)) * 5.7)
  state.last = now
  let follow = state.boom * Math.cos(angle)
  // At the bank the boom points almost straight down. Keep both the
  // recovering arm and the trailing feet within the vertical field of view.
  const overhead = p.x > 600 ? 3.12 - state.boom * 0.69 : 1.62 - state.boom * 0.57
  const high = Math.min(cap, Math.max(overhead, state.boom * Math.sin(angle)))
  // Falling past a bridge, stay on the open side of its deck.
  const level = 0.51 + y + high
  if (level > 1.6 && level < 5.8 && !covered(x, z))
    while (follow > 0.2 && covered(x + sx * follow, z + sz * follow)) follow -= 0.1
  camera.position.set(x + sx * follow, level, z + sz * follow)
  camera.rotation.set(-Math.atan2(high + 0.22, follow + 0.38), p.yaw, 0, 'YXZ')
  const duck = lowRail(p.x, p.z) ? 0.8 : 0
  state.duck = (state.duck ?? 0) + (duck - (state.duck ?? 0)) * 0.14
  return { x, y: y - state.duck, z, yaw: state.heading }
}
