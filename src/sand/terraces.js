import { dome } from './basin.js'
// Clear pockets surveyed between the avenues. Local +Z descends toward town.
export const terraces = [
  [116, -210, 14],
  [338, -234, 23],
  [350, -654, 28],
  [134, -828, 32],
  [-52, -810, 21],
  [-412, -624, 36],
  [-364, -258, 25],
  [-154, -258, 15],
  [-550, -624, 78],
  [-388, -900, 76],
  [410, -876, 80],
  [428, -156, 75],
].map(([x, z, n]) => {
  const yaw = Math.atan2(-x, dome.z - z)
  return {
    x,
    z,
    n,
    yaw,
    c: Math.cos(yaw),
    s: Math.sin(yaw),
    h: n * 0.2,
    run: n * 0.34,
  }
})
export function terraceFloor(x, z) {
  const d = z - dome.z - dome.r
  if (d > 0.35 && d <= 8 && Math.abs(x - dome.x) < 5.6)
    return Math.min(8, Math.ceil((8 - d) / 0.75)) * 0.16
  for (const a of terraces) {
    const dx = x - a.x,
      dz = z - a.z
    if (Math.abs(dx) > 32 || Math.abs(dz) > 32) continue
    const u = Math.abs(dx * a.c - dz * a.s),
      v = dx * a.s + dz * a.c + a.run / 2
    if (u <= 9 && v >= -10 && v <= 0) return a.h
    if (v > 0 && v < a.run && u <= 3.2)
      return 0.2 * (a.n - Math.floor(v / 0.34))
    if (v > 0 && v <= a.run && u <= 6.5)
      return Math.max(0, (1 - v / a.run) * a.h)
  }
}
export function drawTerraces(k) {
  k.origin(dome.x, 0, dome.z + dome.r)
  for (let i = 0; i < 8; i++) {
    const h = (i + 1) * 0.16,
      length = 8 - 0.75 * i
    k.box(
      i % 2 ? 0xf1d4a4 : 0xdca16b,
      0,
      h - 0.08,
      length / 2,
      11.2,
      0.16,
      length,
    )
  }

  for (const { x, z, h, n, yaw, run } of terraces) {
    k.origin(x, h, z, yaw)
    const back = -run / 2
    k.box(0xb37d54, 0, -h / 2 - 0.09, back - 5, 18, h - 0.18, 10)
    k.box(0xefd09b, 0, -0.09, back - 5, 18, 0.18, 10)
    for (let i = 0; i < n; i++) {
      const y = h - i * 0.2
      k.box(
        i % 6 === 0 ? 0xe1b17c : 0xf5d49e,
        0,
        y / 2 - h,
        back + (i + 0.5) * 0.34,
        6.4,
        y,
        0.34,
      )
    }
    const length = Math.hypot(h, run)
    for (const side of [-1, 1]) {
      k.box(
        0xc69263,
        side * 4.85,
        -h / 2 - 0.15,
        0,
        3.3,
        0.3,
        length,
        0,
        Math.atan2(h, run),
      )
      for (let i = 0; i < n; i += 1) {
        const rise = h - (i + 1) * 0.2
        if (rise > 0)
          k.box(
            0xb77c51,
            side * 4.85,
            rise / 2 - h,
            back + (i + 0.5) * 0.34,
            3.25,
            rise,
            0.34,
          )
      }
      for (let j = 0; j < h - 0.5; j += 2) {
        k.box(0xe3b377, side * 9, -j - 0.4, back - 5, 0.32, 0.32, 10)
        k.box(0x966145, side * 7.7, -j - 0.4, back, 2.6, 0.32, 0.32)
      }
      k.box(0xffdfac, side * 8.8, 0.42, back - 5, 0.4, 0.84, 10)
      for (const v of [2, 8])
        k.post(0x693e2f, side * 6, 1.8, back - v, 0.25, 3.6, 0.25)
    }
    k.box(0xefc28a, 0, 0.4, back - 9.8, 17.2, 0.8, 0.4)
    for (let i = -3; i <= 3; i++)
      k.box(
        i % 2 ? 0xedd19e : n > 40 ? 0x924330 : 0x377171,
        i * 1.9,
        3.65,
        back - 5,
        1.9,
        0.13,
        7.2,
        0,
        0.05,
      )
  }
  k.origin()
}
