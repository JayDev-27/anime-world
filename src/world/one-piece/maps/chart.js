import { points } from './route.js'
import { landfalls, approach, oceanArch } from './landfalls.js'

export const charts = [
  { name: 'Water Seven', x: 0, z: -192, w: 570, h: 750 },
  { name: 'Enies Lobby', x: 760, z: -134, w: 396, h: 604 },
  { name: 'Grand Line', x: 325, z: -60, w: 1320, h: 1040 },
]
export const destinations = [
  ...landfalls.map((gate, stop) => ({
    ...gate,
    stop,
    name: stop ? 'Ivory Tribunal' : 'Tide Clock',
    kind: 'Portal',
    landing: approach(gate),
  })),
  ...points.map((point, i) => ({
    ...point,
    stop: Number(i === 4 || i >= 15),
    index: i,
    kind: i === 2 || i === 4 ? 'Station' : 'Landmark',
    landing: point,
  })),
  { ...oceanArch, name: 'Open Sea', kind: 'Rescue', stop: 2 },
]
export function initialChart(player) {
  const region = charts[player.stop]
  return player.atSea ||
    Math.abs(player.x - region.x) > region.w * 0.46 ||
    Math.abs(player.z - region.z) > region.h * 0.46
    ? 2
    : player.stop
}
export function bearing(yaw) {
  return ((Math.round((-yaw * 180) / Math.PI) % 360) + 360) % 360
}
export function project(view, point) {
  return {
    x: view.width / 2 + (point.x - view.x) * view.scale,
    y: view.height / 2 + (point.z - view.z) * view.scale,
  }
}
export function fit(region, width, height, player = region) {
  // Offshore launches and swimmers can be outside the normal rail and island bounds.
  const extentX = Math.max(region.w, Math.abs(player.x - region.x) * 2.45)
  const extentZ = Math.max(region.h, Math.abs(player.z - region.z) * 2.45)
  return {
    width,
    height,
    x: region.x,
    z: region.z,
    scale: Math.min(width / extentX, height / extentZ),
  }
}
export function zoom(view, ratio, x = view.width / 2, y = view.height / 2) {
  const scale = Math.max(0.05, Math.min(12, view.scale * ratio))
  view.x += (x - view.width / 2) * (1 / view.scale - 1 / scale)
  view.z += (y - view.height / 2) * (1 / view.scale - 1 / scale)
  view.scale = scale
}
