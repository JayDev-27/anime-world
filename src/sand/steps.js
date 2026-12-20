// Two runs behind each flat-roofed home. Coordinates are local to the
// centre of the drum. Positive u always points towards the cliff.
export function hasSteps(a) {
  return a.venue?.lot === 2 && !a.dome
}
const tread = 8.5 / 25
export function stairHeight(a, u, v, y) {
  if (u >= 6.4 && u <= 10.2 && v >= -7.1 && v < -5.5) return a.h / 2
  if (u >= 3 && u <= 8 && v > 3 && v <= 4.6 && y >= a.h - 0.65) return a.h
  if (v < -5.5 || v > 3) return null
  const i = Math.min(24, Math.floor((v + 5.5) / tread))
  if (Math.abs(u - 9.4) <= 0.8) return (a.h * (25 - i)) / 50
  if (Math.abs(u - 7.2) <= 0.8) return (a.h * (26 + i)) / 50
  return null
}
export function steps(k, a) {
  k.origin(a.x, 0, a.z)
  const stone = 0xcf8a58,
    timber = 0x59322a,
    cream = 0xffd090
  const x = (u) => u * a.side
  for (let i = 0; i < 25; i++) {
    const v = -5.5 + (i + 0.5) * tread
    for (const u of [9.4, 7.2]) {
      const h = stairHeight(a, u, v, 0)
      k.box(stone, x(u), h / 2 - 0.035, v, 1.6, h - 0.07, tread + 0.003)
      k.box(cream, x(u), h - 0.035, v, 1.68, 0.07, tread + 0.02)
      if (i % 4 === 0) k.post(timber, x(u + 0.74), h + 0.44, v, 0.09, 1, 0.09)
    }
  }
  for (const [u, y0, y1] of [
    [9.4, a.h / 2, 0],
    [7.2, a.h / 2, a.h],
  ]) {
    k.beam(
      timber,
      [x(u + 0.74), y0 + 0.97, -5.5],
      [x(u + 0.74), y1 + 0.97, 3],
      0.1,
    )
  }
  k.box(stone, x(8.3), a.h / 4, -6.3, 3.8, a.h / 2, 1.6)
  k.box(timber, x(5.5), a.h - 0.13, 3.8, 5, 0.26, 1.6)
  for (const u of [5.4, 7.6])
    k.post(timber, x(u), a.h / 2, 4.4, 0.24, a.h, 0.24)
  k.box(a.venue.color, x(8.9), 1.45, 3.2, 0.16, 2.9, 0.16)
  k.box(a.venue.color, x(8.43), 2.44, 3.2, 0.84, 0.72, 0.1)
}

export function commons(k) {
  k.origin()
  for (const s of [-1, 1]) {
    const x = 14.5 * s
    // Cistern aprons sit outside the travel line and the patrol loop.
    k.post(0xc7814a, x, 0.34, -29, 3.65, 0.68, 3.65)
    k.post(0xf0c47d, x, 0.76, -29, 3.9, 0.22, 3.9)
    k.post(0x287e84, x, 0.88, -29, 3.21, 0.05, 3.21)
    for (const d of [-1, 1]) {
      k.post(0x603727, x + d * 1.65, 2, -29, 0.16, 4, 0.16)
      k.box(0x77412a, x + d * 1.1, 0.35, -25, 0.21, 0.7, 0.76)
    }
    k.box(0x854932, x, 0.74, -25, 3, 0.18, 0.83)
    k.box(0x653426, x, 3.88, -29, 4.9, 0.21, 0.25)
    k.post(0x734634, x, 3.18, -29, 0.055, 1.44, 0.055)
    k.post(0x885735, x, 2.22, -29, 0.61, 0.55, 0.61)
    for (let j = -3; j <= 3; j++)
      k.box(
        j % 2 ? 0xf3d59b : 0x1d716d,
        x + j * 0.65,
        4.1,
        -29,
        0.66,
        0.12,
        2.84,
        0,
        0.06,
      )
    const gx = s * 4.35
    k.box(0x89422b, gx, 5, 58, 2.5, 0.46, 4.6)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        k.post(0x5a352a, gx + i, 3.56, 58 + j * 2, 0.17, 7.12, 0.17)
    k.box(0xb74732, gx, 7.25, 58, 3, 0.23, 5.4)
    k.box(0x663323, gx, 5.6, 60.1, 2.44, 0.78, 0.1)
  }
}
export function blocked(x, z) {
  const u = Math.abs(x)
  return (
    Math.hypot(u - 14.5, z + 29) < 2.16 ||
    (Math.abs(u - 14.5) < 1.8 && Math.abs(z + 25) < 0.63) ||
    (Math.abs(u - 4.35) < 1.3 && Math.abs(z - 58) < 2.32)
  )
}
