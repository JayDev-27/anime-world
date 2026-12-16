import { slide } from './city.js'
export const regionId = 'leaf.village'
export const eye = 1.65
export const summit = {
  id: 'summit',
  name: 'Summit trail',
  at: [1, 82.5 + eye, -149.5],
  to: [1, 0, -5],
  y: 82.5,
  free: (x, z) => Math.abs(x) < 89 && z > -156.8 && z < -148.8,
}
// The uploaded panorama spans 2,172 pixels at .094 m per pixel. Project
// that width at the stone eye plane and keep the camera parallel to it.
export function carvingCamera(aspect, fov = 48) {
  const size = 2172 * 0.094
  const distance = size / (2 * Math.tan((fov * Math.PI) / 360) * Math.min(3, Math.max(1.12, aspect)))
  return [-34 * 0.094, 85 - 362 * 0.094, -151 + 125 * 0.094 + distance]
}
export const views = [
  { id: 'skyline', name: 'Village overlook', at: [-21, 28, 71], to: [1, 27, -46] },
  { id: 'gate', name: 'Main gate', at: [0, eye, 75], to: [0, 10, 45] },
  { id: 'market', name: 'Market street', at: [0, eye, 32], to: [0, 5, 12] },
  { id: 'shop', name: 'Tea house', at: [-1.6, eye, 24], to: [-6, 2.3, 19] },
  { id: 'plaza', name: 'Tower square', at: [0, eye, -25], to: [0, 19, -66] },
  { id: 'roof', name: 'Rooftop terrace', at: [1.9, 13.8, 41], to: [-9, 9.4, 24] },
  {
    id: 'monument',
    name: 'Hokage Rock',
    at: carvingCamera(16 / 9),
    to: [-34 * 0.094, 85 - 362 * 0.094, -151],
  },
  summit,
]
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function move(x, z, yaw, forward, right, distance, free) {
  const step = distance / Math.max(1, Math.hypot(forward, right))
  const dx = right * Math.cos(yaw) - forward * Math.sin(yaw)
  const dz = -forward * Math.cos(yaw) - right * Math.sin(yaw)
  return slide(x, z, dx * step, dz * step, free)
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
