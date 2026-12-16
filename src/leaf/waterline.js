import { stream, crossings, radius } from './exam-ground.js'

export const bridges = [-55, -1, 35]
export const naka = -0.18,
  creek = -0.025
export const floatDepth = 1.12
function slope(t) {
  const k = Math.min(1, Math.max(0, t))
  return k * k * (3 - 2 * k)
}
export function bed(x, z) {
  return 0 - 1.85 * slope(Math.min(6 - Math.abs(x - 100), 53 - z) / 4.65)
}
export function levelAt(x, z) {
  if (z >= -101 && z <= 53 && Math.abs(x - 100) < 6 && !bridges.some((k) => Math.abs(z - k) < 3))
    return naka
  if (
    z > 205 &&
    radius(x, z) < 99 &&
    Math.abs(z - stream(x)) < 4.25 &&
    !crossings.some((k) => Math.abs(x - k) < 2.1 && Math.abs(z - stream(k)) < 6.7)
  )
    return creek
  return null
}

export function travelSpeed(x, z, fast) {
  const speed = fast ? 8.5 : 2.45
  const level = levelAt(x, z)
  if (level === null) return speed
  const depth =
    level === naka ? level - bed(x, z) : 0.7 * slope((4.4 - Math.abs(z - stream(x))) / 2.7)
  return speed + ((fast ? 3.2 : 1.62) - speed) * slope(depth / floatDepth)
}

// Foot contact and retained moisture have different lifetimes. A jump over
// the stream must never leave a wake or overwrite a deeper soak.
export function immersion() {
  const water = { level: null, depth: 0, damp: 0, line: 0, swim: 0, entry: false, mode: 'dry' }
  return (dt, x, y, z, outdoors) => {
    const level = outdoors ? levelAt(x, z) : null
    const depth = level === null ? 0 : Math.max(0, level - y)
    water.entry = depth > 0.025 && water.depth <= 0.025
    water.depth = depth
    water.level = level
    water.swim = slope((depth - 0.8) / 0.31)
    water.damp = Math.max(0, water.damp - dt / 22)
    if (depth > 0.01) {
      water.line = Math.max(depth + 0.09 + 0.25 * water.swim, water.line)
      water.damp = 1
    }
    if (water.damp === 0) water.line = 0
    water.mode =
      depth > 0.01 ? (water.swim > 0.5 ? 'swimming' : 'wading') : water.damp ? 'wet' : 'dry'
    return water
  }
}

// Deck, rails and walking surface follow the same 14 m arch.
export function bridgeDeck(x) {
  return 0.05 + 1.42 * Math.sin(((x - 93) * Math.PI) / 14)
}
export const berths = [
  { side: -1, z: 6.83, covered: true },
  { side: 1, z: 15, covered: false },
  { side: 1, z: -10, covered: true },
  { side: -1, z: -43, covered: false },
  { side: -1, z: 25, covered: true },
]
