import { insideLandmark, landmarkStops } from './landmark-plots.js'
import { courtStep } from './enies/surfaces.js'
import { insideKeelhouse } from './keelhouse-plot.js'
import { galleryHeight } from './steps.js'
import { courtStops, courtX, judicialWalk } from './precinct.js'
export const stops = [40, 760]
export const rideSeconds = 27
export const crossings = [5, 38, 69]
// The quay arches over the Grand Canal and West Canal, high enough for a rider
// to sail out to sea below it. The East Canal ends at the railway.
export const mouths = [
  { x: 0, half: 7.5, span: 10 },
  { x: -60, half: 4, span: 7 },
]
// A mooring post on the bank would stand up through a bridge deck here.
export const clearOfBridges = (z) => crossings.every((v) => Math.abs(z - v) > 3.4)
export const jetties = Array.from({ length: 9 }, (_, i) => ((i + 2) * Math.PI) / 6)
export const points = [
  { name: 'Grand Canal', x: 1.6, z: 67.8, yaw: 0 },
  { name: 'Dock One', x: -45, z: 88, yaw: 0 },
  { name: 'Blue Station', x: 37, z: 86, yaw: -2.65 },
  { name: 'Fountain Quay', x: 0, z: -5, yaw: 0 },
  { name: 'Judicial Pier', x: 762, z: 86, yaw: 0 },
  { name: 'Spillway Steps', x: 10, z: -8, yaw: 0, pitch: 0.58 },
  { name: 'Market Terrace', x: 7, z: -110, yaw: 0, pitch: 0.44 },
  { name: 'Crown Walk', x: 7.7, z: -179, yaw: Math.PI - 0.19, pitch: -0.32 },
  { name: 'East Canal', x: 51, z: 54, yaw: 0 },
  { name: 'Shipwright Street', x: -30, z: 66, yaw: 0 },
  { name: 'Canal Café', x: 14.9, z: 30.21, yaw: -Math.PI / 2, pitch: 0.04 },
  { name: 'Harbour Launch', x: -16, z: 90, yaw: Math.PI, pitch: 0 },
  { name: 'Rear Promenade', x: 0, z: -491, yaw: Math.PI, pitch: 0.16 },
  { name: 'Engine View', x: 63, z: 85, yaw: 2.84, pitch: 0.035 },
  { name: 'Outer Jetty', x: 0, z: -505.3, yaw: 0, pitch: -0.29 },
  ...courtStops,
  // Append new stops. Saved menus and tests address earlier entries by index.
  { name: 'Keelhouse', x: -87, z: 84, yaw: Math.PI / 2, pitch: 0.1 },
  { name: 'Going Merry', x: -45, z: 89.6, yaw: Math.PI, pitch: 0.16 },
  { name: 'East Watch Stairs', x: courtX + 18, z: -13, yaw: Math.PI, pitch: 0.12 },
  { name: 'Dispatch Ladder', x: courtX + 47.7, z: -56, yaw: Math.PI/2, pitch: 0.3 },
  { name: 'High Court Stairs', x: courtX, z: -154.1, yaw: 0, pitch: -0.08 },
  { name: 'Island Watch', x:courtX, z:-12, yaw:0, pitch:0.21 },
  { name: 'Justice Stairs', x: courtX, z: -240.1, yaw: 0, pitch: -0.08 },
  ...landmarkStops,
]
export const rings = Array.from({ length: 7 }, (_, i) => ({ radius: 210 - i * 24, y: 22 + i * 12 }))
export const axis = -248
export const waterways = [-60, 0, 60]
const clamp = (t) => Math.min(1, Math.max(0, t))
export function radius(x, z) {
  return Math.hypot(x, z - axis)
}
export function streetHeight(x, z) {
  if (x > 600) return galleryHeight(x - courtX, z)
  if (z >= -10) return 2.54 + bridgeHeight(x, z)
  const angle = Math.atan2(x, z - axis)
  const delta = angle - (Math.round((angle * 6) / Math.PI) * Math.PI) / 6
  const distance = radius(x, z)
  // Steps run on straight axes. Measure along them to keep both edges level.
  const side = Math.abs(distance * Math.sin(delta))
  if (side >= 13.4 && distance > 215) return 2.54
  if (side > 11.1 && distance < 215) {
    const index = Math.round((210 - distance) / 24)
    if (index >= 0 && index < 6 && Math.abs(distance - rings[index].radius) < 7.2)
      return rings[index].y
  }
  const r = side < (distance > 215 ? 13.4 : 10.6) ? distance * Math.cos(delta) : distance
  if (r > 215) return 2.54 + 19.46 * clamp((238 - r) / 23)
  const level = clamp((210 - r) / 144) * 6
  return 22 + 12 * (Math.floor(level) + clamp(((level % 1) * 24 - 5) / 14))
}
export function berth(bank, z) {
  // Step clear of the bridge rails, lamps and planters before returning control.
  const x = Math.sign(bank) * (Math.abs(bank) < 20 ? 12 : Math.abs(bank) < 60 ? 51 : 69)
  for (let n = 0; n < 12; n++) {
    for (const t of [z + n, z - n])
      if (walkable(x, t) && landing(x, t) !== undefined) return { x, z: t }
  }
}
export function landing(x, z) {
  if (z < 10 || z > 70 || crossings.some((v) => Math.abs(z - v) < 4)) return
  return waterways.find((c) => Math.abs(Math.abs(x - c) - (c ? 7 : 10)) < 3.25)
}
function highStreet(x, z) {
  const r = radius(x, z)
  if (r < 62) return false
  const angle = Math.atan2(x, z - axis)
  const lateral = Math.abs(r * Math.sin(angle - (Math.round((angle * 6) / Math.PI) * Math.PI) / 6))
  if (r > 215) {
    if (r > 247.05) return z < -100 && r <= 261.41 && lateral < 2.33
    const delta =
      angle - Math.PI / 12 - (Math.round(((angle - Math.PI / 12) * 6) / Math.PI) * Math.PI) / 6
    if (Math.abs(r * Math.sin(delta)) < 6.98 && r * Math.cos(delta) > 237.95 && r < 241) return true
    return (r >= 238 && r <= 247.05) || (lateral > 6.65 && lateral < 13.35 && r < 238.6)
  }
  const level = Math.round((210 - r) / 24)
  if (
    level >= 0 &&
    level < 6 &&
    lateral >= 12.7 &&
    r >= rings[level].radius - 6.94 &&
    r < rings[level].radius - 4.25
  )
    return true
  const mid =
    angle - Math.PI / 12 - (Math.round(((angle - Math.PI / 12) * 6) / Math.PI) * Math.PI) / 6
  if (
    level > 0 &&
    level < 7 &&
    Math.abs(r - rings[level].radius - 3.3) < 1 &&
    Math.abs(mid * r) < 1
  )
    return false
  const offset = Math.abs(210 - r - 24 * Math.round((210 - r) / 24))
  if (
    r < 211 &&
    r > 70 &&
    Math.abs(lateral - 11.6) < 0.61 &&
    Math.abs(r - (213 - 24 * Math.round((213 - r) / 24))) < 0.68
  )
    return false
  return (
    offset < (lateral < 5 ? 2.45 : 4.35) ||
    (r < 214.3 && lateral > 5.1 && lateral < 10.55) ||
    (r >= 214.3 && lateral > 6.65 && lateral < 10.55)
  )
}
export function lotCenter(i) {
  return 4.5 + i * 8.57 + (i >= 4 ? 6.8 : 0)
}
export function walkable(x, z) {
  const u = Math.abs(x)
  if (z < 0 && insideLandmark(x,z)) return false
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
  if (x > 600) return judicialWalk(x - courtX, z)
  if (z < -10) {
    if (u >= 65 && u <= 111 && z >= -30.8 && radius(x, z) >= 238) return true
    return highStreet(x, z)
  }
  if (u > 111 || z > 92 || Math.hypot(x - 104, z - 88) < 1.4) return false
  if (z < -2.2 && radius(x, z) < 246.5) return true
  if (z >= 77) {
    if (z < 77.42 && x >= -53.3 && x <= -34.7) return false
    if (insideKeelhouse(x, z)) return false
    return true
  }
  // The west row skips its seventh lot, leaving an open yard through
  // the row beside Shipwright Street.
  if (x < -34 && x > -42.2 && z > 66.9 && z < 75.5) return true
  // Canal lamps stand at the same pattern city.js builds, minus the
  // spots a bridge-corner lamp already occupies at a crossing.
  if (
    Math.abs(u - 10.4) < 0.49 &&
    Math.abs((z - 1) / 11.8 - Math.round((z - 1) / 11.8)) < 0.042 &&
    !crossings.some((v) => Math.abs(z - v) < 4.6)
  )
    return false
  if (Math.abs(u - 15.5) < 0.5) {
    for (let i = 0; i < 8; i += 2)
      if (Math.abs(z - (lotCenter(i) - 3 * Math.sign(x))) < 0.5) return false
  }
  if (z <= -2) return true
  if (u < 10 || Math.abs(u - 60) < 7) return crossings.some((v) => Math.abs(z - v) < 2.45)
  for (let j = 0; j < 5; j++) {
    if (j === 2) continue
    const gap = z - 7 - j * 15
    if (Math.abs(gap) < 1.23 && [45, 75, 107].some((v) => Math.abs(u - v) < 1.22)) return false
    // Market crates stand 1.08 m wide at |x| 27.25/92.7 with posts just
    // beyond; keep the zone on the crates, not a step in front of them.
    if (gap > -0.6 && gap < 3.3 && [27.25, 92.7].some((v) => Math.abs(u - v) < 0.56)) return false
  }
  if (z < 0 || Math.abs(z - 38) < 2.88 || z > 76.2) return !(x < -34 && x > -54 && z > 73)
  if (u < 18.08) return true
  if (u > 26 && u < 34) return true
  if (u > 42 && u < 78) return !(x < -34 && x > -54 && z > 73)
  return (u > 86 && u < 95) || u > 103
}
function canStep(p, x, z, free) {
  if (!walkable(x, z)) return false
  if (x > 600 && !courtStep(x - courtX, z, streetHeight(p.x, p.z))) return false
  return !free || free(x, z, p)
}
export function move(p, dx, dz, free) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2))
  for (let i = 0; i < count; i++) {
    const x = p.x + dx / count,
      z = p.z + dz / count
    if (canStep(p, x, p.z, free)) p.x = x
    if (canStep(p, p.x, z, free)) p.z = z
  }
}
export function aboard(p, stop) {
  return Math.abs(p.x - stops[stop]) <= 13 && p.z >= 84 && p.z <= 92
}
export function trainX(stop, t) {
  const u = Math.min(1, Math.max(0, (t - 2.6) / (rideSeconds - 5.2)))
  return stops[stop] + (stops[1 - stop] - stops[stop]) * u * u * (3 - 2 * u)
}

export function bridgeHeight(x, z) {
  if (z >= 76.6 && z <= 93.4) {
    const mouth = mouths.find((m) => Math.abs(x - m.x) < m.span)
    return mouth ? 1.95 * (1 - ((x - mouth.x) / mouth.span) ** 2) : 0
  }
  if (!crossings.some((v) => Math.abs(z - v) <= 2.85)) return 0
  const u = Math.abs(x)
  return Math.max(0, 1 - Math.min((u / 10) ** 2, ((u - 60) / 7) ** 2)) * 1.95
}
