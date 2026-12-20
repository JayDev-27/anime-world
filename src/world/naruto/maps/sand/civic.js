import { tau } from './basin.js'
const ochre = 0xca895c,
  red = 0x9b3d2b,
  ivory = 0xffe2ae,
  wood = 0x56352d,
  jade = 0x397d79
// Details are attached to the existing shells and keep each public door axis clear.
export function civic(k, a) {
  const { x, z, h, r, kind } = a
  const { origin, box, post, part } = k
  origin(x, 0, z)
  if (kind === 1) {
    // Use a continuous drum behind each open gallery. The crown must meet the deck at 74.
    for (const [y, d, thickness, color] of [
      [1, 57, 1.8, ochre],
      [2, 56.8, 0.32, ivory],
      [9, 59, 0.35, wood],
      [25, 59, 0.35, wood],
      [42, 59, 0.35, wood],
      [53.7, 60, 0.66, ivory],
      [54.4, 59, 0.75, red],
      [55, 57, 0.45, wood],
    ]) {
      part('shell', color, 0, y, 0, d, thickness, d)
    }
    for (let i = 0; i < 32; i++) {
      origin(x, 0, z, (i * tau) / 32)
      for (const y of [10, 26, 43]) {
        box(ivory, 0, y - 0.04, 29, 6, 0.44, 3)
        box(red, 0, y + 0.95, 30.34, 6.05, 0.23, 0.19)
        for (const s of [-1, 1]) {
          box(wood, 1.49 * s, y + 0.47, 30.34, 0.14, 0.94, 0.15)
          box(ochre, 1.49 * s, y - 0.85, 28.64, 0.51, 2, 0.51, 0, 0.72)
        }
      }
      for (const y of [14.6, 22, 47.3]) {
        box(wood, 0, y, 27.99, 3.81, 1.54, 0.37)
        box(ochre, 0, y - 0.86, 28.15, 4.2, 0.26, 0.73)
        box(ivory, 0, y + 0.88, 28.14, 4.44, 0.24, 0.89)
        for (const u of [-1.14, 0, 1.14])
          box(
            (i + y) % 5 < 1 ? 0xe9a04e : 0x253442,
            u,
            y,
            28.2,
            0.98,
            1.19,
            0.1,
          )
      }
      box(wood, 0, 74.53, 6.81, 0.1, 1.06, 0.1)
      box(red, 0, 75.08, 6.81, 1.39, 0.14, 0.18)
      if (i % 8 === 0) {
        box(wood, 0, 35, 28.65, 11.7, 11.7, 0.33)
        for (const s of [-1, 1]) {
          box(red, 7 * s, 34.8, 28.5, 1.65, 13, 0.18)
          for (const y of [29, 40.6])
            box(ivory, 7 * s, y, 28.65, 1.68, 0.32, 0.12)
        }
      }
      if (i % 8 !== 0 && i % 2 === 0) box(ochre, 0, 5, 27.9, 1.15, 9.6, 1.45)
    }
    origin(x, 0, z)
    for (const s of [-1, 1]) {
      box(wood, 4.9 * s, 7.59, 30.35, 0.42, 0.43, 3.19)
      k.beam(wood, [4.9 * s, 6.41, 29.44], [4.9 * s, 7.59, 31.24], 0.21)
      post(wood, 4.9 * s, 6.92, 31.69, 0.066, 1.22, 0.066)
      k.ball(0xffb440, 4.9 * s, 5.94, 31.69, 0.86, 1.26, 0.86)
      for (const y of [5.37, 6.51])
        post(wood, 4.9 * s, y, 31.69, 0.63, 0.15, 0.63)
      for (let j = 0; j < 7; j++)
        box(
          j % 2 ? ivory : ochre,
          4.9 * s,
          2.2 + 0.71 * j,
          29.85,
          0.41,
          0.41,
          0.11,
          0,
          0,
          0.785,
        )
      post(ochre, 4.9 * s, 4.7, 29, 1.3, 9.4, 1.3)
      for (const y of [0.55, 7.85, 8.65])
        post(ivory, 4.9 * s, y, 29, 1.59, 0.36, 1.59)
      box(red, 4.9 * s, 4.5, 29.75, 1, 5.7, 0.11)
    }
    part('arch', ivory, 0, 5.4, 29.25, 9.8, 5.7, 7)
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) * 0.35
      box(wood, 5 * Math.sin(t), 74.45, -5 * Math.cos(t), 1.72, 0.28, 0.72, -t)
      box(
        red,
        5.3 * Math.sin(t),
        74.8,
        -5.3 * Math.cos(t),
        1.72,
        0.84,
        0.22,
        -t,
      )
    }
    return
  }
  const hue = [
    jade,
    red,
    wood,
    0x508a6c,
    ochre,
    0x566079,
    0x386884,
    0x70575a,
    red,
    ochre,
    ivory,
    red,
  ][kind]
  for (const side of [-1, 1]) {
    const u = side * r * 0.42
    box(wood, u, 9.42, r * 0.82, 1.94, 0.22, r * 0.4 + 1.3)
    box(hue, u, 6, r + 0.5, 1.45, 6.8, 0.13)
    for (const y of [3, 8.9]) box(ivory, u, y, r + 0.59, 1.45, 0.18, 0.1)
    if (kind === 0) {
      box(jade, u, 4.7, r + 1.9, 6, 0.23, 5, 0, 0.09)
      for (const dx of [-2.8, 2.8])
        post(ivory, u + dx, 2.25, r + 4, 0.2, 4.5, 0.2)
    }
    if (kind === 4 || kind === 11) {
      for (let i = 0; i < 8; i++)
        box(wood, u, 6, r + 0.74, 0.29, 2.67, 0.2, 0, 0, (i * tau) / 16)
      part('post', ochre, u, 6, r + 0.89, 1.85, 0.22, 1.85, 0, Math.PI / 2)
    }
    if (kind === 7) {
      for (let i = 0; i < 3; i++) {
        box(0x75615b, side * (5 + i * 1.6), 1.33, r + 1, 1.35, 2.66, 0.63)
        for (let j = 0; j < 5; j++)
          box(
            ivory,
            side * (5 + i * 1.6),
            1.9 - j * 0.25,
            r + 1.33,
            0.64,
            0.05,
            0.07,
          )
      }
    }
    if (kind === 3) {
      // Translucent-looking ribs and planted trays beneath the glasshouse roof.
      for (let i = -2; i <= 2; i++) {
        const at = i * r * 0.32
        part('arch', ivory, at, h, side * r * 0.64, r * 0.32, 3.9, 2.4)
        box(wood, at, h + 0.19, side * r * 0.71, r * 0.28, 0.38, 0.9)
        for (const dx of [-1, 0, 1])
          part(
            'ball',
            dx ? 0x617446 : 0x91a155,
            at + dx,
            h + 0.62,
            side * r * 0.71,
            0.84,
            1.1,
            0.76,
          )
      }
    }
    if (kind === 6) {
      post(jade, side * 6, h + 2, 0, 5, 4, 5)
      for (let y = 0; y <= 4; y += 2)
        post(wood, side * 6, h + y, 0, 5.2, 0.23, 5.2)
    }
    if (kind === 5 || kind === 8)
      for (let i = 0; i < 4; i++)
        box(wood, side * (4 + i * 1.4), h + 0.87, r * 0.65, 1, 1.74, 1)
  }
  origin(x, 0, z)
}
