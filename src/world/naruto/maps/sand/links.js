import { infill } from './basin.js'
// Pair adjacent residential landings, retaining clear streets underneath.
const taken = new Set()
export const bridges = []
for (const a of infill) {
  if (taken.has(a) || a.family % 3) continue
  const b = infill.find(
    (p) =>
      p !== a &&
      !taken.has(p) &&
      p.ward === a.ward &&
      p.h === a.h &&
      Math.hypot(p.x - a.x, p.z - a.z) < a.r + p.r + 8,
  )
  if (!b) continue
  taken.add(a)
  taken.add(b)
  const length = Math.hypot(b.x - a.x, b.z - a.z)
  bridges.push({
    a,
    b,
    length,
    dx: (b.x - a.x) / length,
    dz: (b.z - a.z) / length,
  })
}
export const landings = [...taken]
export function bridgeHeight(x, z, y) {
  if (y < 6) return
  for (const { a, length, dx, dz } of bridges) {
    if (y < a.h - 0.21 || Math.abs(x - a.x) > 36 || Math.abs(z - a.z) > 36)
      continue
    const u = x - a.x,
      v = z - a.z,
      along = u * dx + v * dz
    if (along >= 0 && along <= length && Math.abs(u * dz - v * dx) < 1.31)
      return a.h
  }
}
export function drawLinks(k) {
  for (const { a, b, length, dx, dz } of bridges) {
    const from = a.r - 0.82,
      to = length - b.r + 0.82,
      mid = (from + to) / 2
    k.origin(a.x + dx * mid, a.h, a.z + dz * mid, Math.atan2(dx, dz))
    k.box(0x81513b, 0, -0.21, 0, 2.85, 0.42, to - from)
    for (let j = 0; j < to - from; j += 0.63)
      k.box(0xbc8459, 0, 0.009, j - (to - from) / 2, 2.76, 0.018, 0.05)
    for (const side of [-1, 1]) {
      k.beam(
        0x5e392e,
        [side * 1.12, -1.72, (side * (to - from)) / 2],
        [side * 1.12, -0.27, 0],
        0.23,
      )

      k.box(0xb5764a, side * 1.39, 0.54, 0, 0.16, 0.18, to - from)
      for (let j = 0; j <= 4; j++)
        k.post(
          0x673d2e,
          side * 1.39,
          0.31,
          (to - from) * (j / 4 - 0.5),
          0.13,
          0.72,
          0.13,
        )
    }
  }
  k.origin()
}
