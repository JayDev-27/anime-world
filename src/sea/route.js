export const stops = [40, 760]
export const rideSeconds = 27
export const crossings = [5, 38, 69]
export const points = [
  { name: 'Grand Canal', x: 1.6, z: 67.8, yaw: 0 },
  { name: 'Dock One', x: -45, z: 88, yaw: 0 },
  { name: 'Blue Station', x: 37, z: 86, yaw: -2.65 },
  { name: 'Fountain Quay', x: 0, z: -5, yaw: 0 },
  { name: 'Judicial Pier', x: 762, z: 86, yaw: 0 },
]
export function walkable(x, z) {
  const u = Math.abs(x)
  for (const station of stops) {
    const local = Math.abs(x - station)
    if (local <= 17 && z >= 83) {
      if (
        (Math.abs(z - 84) < 0.52 || Math.abs(z - 92) < 0.52) &&
        Math.abs(local - 8 * Math.round(local / 8)) < 0.55
      )
        return false
      if (Math.abs(local - 12) < 1.85 && (Math.abs(z - 86) < 0.7 || Math.abs(z - 90) < 0.7))
        return false
    }
  }
  if (Math.abs(x - stops[1]) <= 30 && z >= 21 && z <= 92) return z >= 72 || Math.abs(x - 760) < 8
  if (u > 61 || z < -10 || z > 92) return false
  if (z >= 77) {
    if (z < 77.42 && x >= -53.3 && x <= -34.7) return false
    return true
  }
  if (Math.abs(u - 10.4) < 0.49 && Math.abs((z - 1) / 11.8 - Math.round((z - 1) / 11.8)) < 0.042)
    return false
  if (Math.abs(u - 15.5) < 0.5) {
    for (let i = 0; i < 8; i += 2)
      if (Math.abs(z - (3 + i * 9.85 - 3 * Math.sign(x))) < 0.5) return false
  }
  if (z <= -2) return u <= 18
  if (u < 10) return crossings.some((v) => Math.abs(z - v) < 2.45)
  return u <= 18
}
export function move(p, dx, dz) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2))
  for (let i = 0; i < count; i++) {
    if (walkable(p.x + dx / count, p.z)) p.x += dx / count
    if (walkable(p.x, p.z + dz / count)) p.z += dz / count
  }
}
export function aboard(p, stop) {
  return Math.abs(p.x - stops[stop]) <= 13 && p.z >= 84 && p.z <= 92
}
export function trainX(stop, t) {
  const u = Math.min(1, Math.max(0, t / rideSeconds))
  return stops[stop] + (stops[1 - stop] - stops[stop]) * u * u * (3 - 2 * u)
}

export function bridgeHeight(x, z) {
  return crossings.some((v) => Math.abs(z - v) <= 2.85) ? Math.max(0, 1 - (x / 10) ** 2) * 1.95 : 0
}
