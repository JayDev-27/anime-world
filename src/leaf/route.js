export const regionId = 'leaf.village'
export const limits = { west: -3.61, east: 3.61, north: -43.15, south: 77 }
export const eye = 1.65
export const views = [
  { id: 'skyline', name: 'Village overlook', at: [-21, 28, 71], to: [1, 27, -46] },
  { id: 'gate', name: 'Main gate', at: [0, eye, 75], to: [0, 10, 45] },
  { id: 'market', name: 'Market street', at: [0, eye, 32], to: [0, 5, 12] },
  { id: 'shop', name: 'Tea house', at: [-1.6, eye, 24], to: [-6, 2.3, 19] },
  { id: 'plaza', name: 'Tower square', at: [0, eye, -25], to: [0, 19, -66] },
  { id: 'roof', name: 'Rooftop terrace', at: [1.9, 13.8, 41], to: [-9, 9.4, 24] },
]
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function move(x, z, yaw, forward, right, distance) {
  const step = distance / Math.max(1, Math.hypot(forward, right))
  const dx = right * Math.cos(yaw) - forward * Math.sin(yaw)
  const dz = -forward * Math.cos(yaw) - right * Math.sin(yaw)
  return [
    clamp(x + dx * step, limits.west, limits.east),
    clamp(z + dz * step, limits.north, limits.south),
  ]
}
export function travel(seconds) {
  const distance = (seconds * 4) % 156
  return 43 - Math.min(distance, 156 - distance)
}
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
