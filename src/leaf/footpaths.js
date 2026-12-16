// Long lanes with semicircular returns keep foot traffic out of the central
// camera route. Distances, including those around bends, are in metres.
const lanes = [
  [-2.05, -39, 48, 8],
  [2.05, -38, 50, 8],
  [-55, -49, 45, 5],
  [-90, -80, 48, 6],
  [72, -76, 48, 6],
  [90, -77, 49, 7],
  [110, -80, 48, 6],
  [150, -19, 45, 4],
]
const r = 0.53,
  turn = Math.PI * r
export const walkers = lanes.flatMap(([x, north, south, n], lane) => {
  const length = south - north,
    lap = 2 * (length + turn)
  return Array.from({ length: n }, (_, i) => ({
    x,
    north,
    south,
    length,
    lap,
    offset: lap * ((i + 0.13 + 0.23 * (lane % 3)) / n),
    speed: 1.19 + (lane % 4) * 0.11,
  }))
})

export function along(path, t, out) {
  const { x, north, south, length, lap, offset, speed } = path
  let d = (offset + t * speed) % lap
  const returning = d >= length + turn
  if (returning) d -= length + turn
  const angle = Math.max(0, d - length) / r
  const side = returning ? -1 : 1
  out.x = x - side * r * Math.cos(angle)
  out.z = (returning ? south : north) + side * (Math.min(d, length) + r * Math.sin(angle))
  out.yaw = angle + (returning ? Math.PI : 0)
  return out
}
