import { buildings, groundLevel } from './city.js'
import { clamp, eye } from './route.js'

// Walk on the flat portion of each roof. Keep the player off the sloping
// tiles and clear of water tanks, chimney stacks, parapets and cupolas.
export function roof(a) {
  if (!a) return
  const { x, z, w, d } = a
  const surface = (y, rx, rz, avoid = () => false, dx = 0, dz = 0) => {
    const free = (X, Z) => Math.abs(X - x) < rx && Math.abs(Z - z) < rz && !avoid(X - x, Z - z)
    const obstructed = (X, Z) => Math.abs(X - x) < rx && Math.abs(Z - z) < rz && avoid(X - x, Z - z)
    return { a, free, obstructed, y, at: [x + dx, y + eye, z + dz] }
  }
  if (a.kind === 'exam')
    return surface(
      39.15,
      1.84,
      1.84,
      (u, v) => Math.hypot(u, v) > 1.84 || Math.hypot(u + 1.15, v - 0.7) < 0.69,
    )
  if (a.id === 'tower') return surface(32.6, 1.1, 1.1)
  if (a.id === 'academy') return surface(21.99, 2.9, 2.9, (u, v) => Math.hypot(u, v) < 1.2, 0, 2)
  if (a.id === 'aviary') return surface(22.02, 1.8, 1.8)
  if (a.id === 'hospital')
    return surface(
      17.74,
      11.9,
      7.2,
      (u, v) => Math.hypot(Math.abs(u) - 7, v + 3) < 2.8 || (Math.abs(u) < 2.5 && v > 6.7),
      0,
      4,
    )
  if (a.market) {
    if (a.z % 18 === 0)
      return surface(
        a.height + 2.32,
        2.81,
        2.69,
        (u, v) => Math.hypot(u, v - 0.8) < 1.42 || Math.hypot(u + 1.96, v - 0.74) < 1.14,
        0,
        -1.54,
      )
    return surface(a.height + 4.44, 1.79, 1.49, (u, v) => Math.hypot(u + 1, v) < 0.37)
  }
  if (a.height || a.round) {
    const r = w / 2,
      h = a.height || 13
    const edge = a.round ? r * 0.54 - 0.24 : r * 0.61 - 0.22
    return surface(
      h + (a.round ? 2.31 : r * 0.54 + 0.134),
      edge,
      edge,
      (u, v) =>
        (a.round && Math.hypot(u, v) > edge) ||
        Math.hypot(u - 0.71, v) < 1.59 ||
        Math.hypot(u + 0.8, v + 0.9) < 0.7 ||
        (a.id === 'apartment' && Math.hypot(u, v) < 1.65),
      0,
      edge - 0.17,
    )
  }
  return surface(
    (a.kind === 'estate' || a.kind === 'shrine' ? 1 : a.kind === 'police' ? 3 : 2) * 4.4 + 3.32,
    w * 0.295,
    d * 0.295,
    (_, v) => Math.abs(v) < 0.42,
    0,
    1.8,
  )
}

export function nextRoof(pos, yaw, current) {
  let best,
    cost = Infinity
  for (const a of buildings) {
    if (a === current?.a) continue
    const dx = a.x - pos.x,
      dz = a.z - pos.z
    const r = Math.hypot(dx, dz)
    const facing = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / r
    if (facing < 0.52 || r > (current ? 34 : 24)) continue
    const score = r * (1 + 2.25 * (1 - facing))
    if (score < cost) {
      best = roof(a)
      cost = score
    }
  }
  return best
}
export function flight(pos, from, to) {
  const start = [pos.x, pos.y, pos.z]
  const [x, z] = (from || to).a.door
  const end = to ? to.at : [x, eye + groundLevel(x, z), z]
  const duration = 0.92 + Math.hypot(end[0] - start[0], end[2] - start[2]) * 0.019
  let elapsed = 0
  return (dt) => {
    elapsed += dt
    const t = clamp(elapsed / duration, 0, 1)
    const peak = Math.max(start[1], end[1]) + 5
    const height =
      t < 0.5 ? peak - (peak - start[1]) * (1 - 2 * t) ** 2 : peak - (peak - end[1]) * (2 * t - 1) ** 2
    const phase = clamp((t - (from ? 0.15 : 0.39)) / (from && to ? 0.7 : 0.46), 0, 1)
    const f = phase * phase * (3 - 2 * phase)
    pos.set(start[0] + (end[0] - start[0]) * f, height, start[2] + (end[2] - start[2]) * f)
    return t === 1
  }
}
