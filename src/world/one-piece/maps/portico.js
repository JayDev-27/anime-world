import { cream, iron, gold, pi } from './kit.js'
import { departments } from './precinct.js'

// The first floor spans the covered footpath. All dimensions here are
// relative to the building centre, including the shared collision grid.
export function arcadeFront(k, b, paint) {
  const { box, part, post, beam, sign } = k
  const { w, d, h, walk, dept } = b
  const { side, depth, piers } = walk
  const edge = (side * w) / 2,
    wall = edge - side * depth,
    mid = (edge + wall) * 0.5
  const ink = [0x285878, 0x934135, 0x047560, 0x78373b, 0x3e5a7a, 0x295952][dept]
  const wood = 0x774330
  box(paint, 0, 4 + (h - 4) / 2, 0, w, h - 4, d)
  box(paint, (-side * depth) / 2, 2, 0, w - depth, 4, d)
  box(wood, mid, 3.94, 0, depth, 0.14, d)
  box(0x9caca9, mid, 0.006, 0, depth, 0.018, d)
  for (const s of [-1, 1]) {
    box(cream, mid + s * 1.37, 0.018, 0, 0.21, 0.018, d)
    box(ink, mid + s * 1.18, 0.019, 0, 0.07, 0.018, d)
  }
  for (const v of piers) {
    post(cream, edge, 1.75, v, 0.386, 3.5, 0.386)
    for (const [y, width, height, c] of [
      [0.17, 0.68, 0.35, iron],
      [0.394, 0.59, 0.1, gold],
      [0.517, 0.48, 0.11, cream],
      [2.42, 0.433, 0.09, gold],
      [3.12, 0.49, 0.145, cream],
      [3.28, 0.59, 0.18, gold],
      [3.45, 0.68, 0.18, cream],
    ])
      post(c, edge, y, v, width, height, width)
    box(wood, mid, 3.69, v, depth + 0.55, 0.36, 0.31)
    box(gold, mid, 3.495, v, depth + 0.21, 0.044, 0.093)
    beam(wood, [edge, 2.9, v], [edge - side * 0.84, 3.61, v], 0.176)
    box(ink, wall + side * 0.082, 1.85, v, 0.184, 3.7, 0.199)
  }
  const length = piers[1] - piers[0]
  for (let j = 0; j < piers.length - 1; j++) {
    const z = piers[j] + length / 2
    part('arch', cream, edge, 2.72, z, length - 0.23, 1.87, 3.65, (side * pi) / 2)
    part('arch', gold, edge + side * 0.17, 2.72, z, length - 0.24, 1.82, 0.76, (side * pi) / 2)
    for (const s of [-1, 1]) {
      box(wood, mid + s * 0.92, 3.83, z, 0.105, 0.125, length - 0.31)
      box(cream, mid + s * 0.91, 0.021, z, 0.195, 0.019, 0.195, pi / 4)
    }
    box(ink, wall + side * 0.069, 1.47, z, 0.18, 2.94, length - 0.23)
    box(0x132d3a, wall + side * 0.17, 1.92, z, 0.088, 1.73, length - 0.44)
    for (const y of [0.19, 0.88, 2.89])
      box(gold, wall + side * 0.189, y, z, 0.072, 0.064, length - 0.21)
    box(wood, wall + side * 0.344, 0.972, z, 0.71, 0.14, length - 0.21)
    for (let n = -3; n <= 3; n++)
      box(
        n % 2 ? wood : 0x93512c,
        wall + side * 0.15,
        0.537,
        z + (n * (length - 0.31)) / 7,
        0.081,
        0.56,
        (length - 0.4) / 7,
      )
    const front = wall + side * 0.312
    const radius = (length - 0.52) / 2
    // A separate upper shelf is clear of the player's head.
    if (dept >= 2) {
      box(wood, front, 1.86, z, 0.46, 0.081, length - 0.4)
      box(gold, front + side * 0.237, 1.86, z, 0.027, 0.032, length - 0.4)
    }
    for (let n = -1; n <= 1; n++) {
      const v = z + n * radius * 0.67
      const seed = 11 * j + 5 * n + b.i
      const stain = [0x357382, 0xa94a36, 0x518964, 0xc58b41][Math.abs(seed) % 4]
      if (dept === 0) {
        // Tide dials, rolled charts and brass bezels.
        const r = 0.583 + 0.088 * Math.sin(seed)
        for (const [hue, size, offset] of [
          [gold, r + 0.1, 0],
          [iron, r, 0.061],
          [cream, r - 0.062, 0.113],
        ]) {
          post(hue, front + side * offset, 2.03, v, size, 0.114, size, 0, 0, pi / 2)
        }
        for (let j = 0; j < 8; j++) {
          const a = (j * pi) / 4
          box(
            iron,
            front + side * 0.182,
            2.03 + (r * 0.5 - 0.073) * Math.cos(a),
            v + (r * 0.5 - 0.073) * Math.sin(a),
            0.018,
            0.059,
            0.018,
            0,
            a,
          )
        }
        box(stain, front + side * 0.199, 2.03, v, 0.017, r * 0.621, 0.043, 0, seed * 0.29)
        for (const s of [-1, 1]) {
          post(cream, front + side * (0.12 + s * 0.079), 1.156, v, 0.154, 0.69, 0.154, 0, pi / 2)
          post(stain, front + side * (0.12 + s * 0.079), 1.156, v, 0.163, 0.069, 0.163, 0, pi / 2)
        }
      } else if (dept === 1) {
        for (let r = 0; r < 3; r++) {
          box(wood, front, 1.17 + r * 0.17, v, 0.32, 0.147, 0.768)
          box(gold, front + side * 0.17, 1.17 + r * 0.17, v, 0.046, 0.047, 0.178)
        }
        box(cream, front, 2.18, v, 0.043, 0.841, 0.616, 0, 0.08 * Math.sin(seed))
        for (let r = 0; r < 5; r++)
          box(
            iron,
            front + side * 0.032,
            2.49 - r * 0.102,
            v,
            0.014,
            r ? 0.019 : 0.055,
            0.358 + 0.112 * Math.cos(seed + r),
          )
        part('ball', 0xaf3921, front + side * 0.045, 1.866, v + 0.158, 0.059, 0.118, 0.118)
      } else if (dept === 2) {
        for (let r = 0; r <= 2; r++) post(cream, front, 1.08 + r * 0.05, v, 0.41, 0.04, 0.41)
        part('ball', n % 2 ? 0xe79a33 : 0xce6d31, front, 1.31, v, 0.46, 0.27, 0.46)
        part('ball', 0xffcc78, front, 1.428, v, 0.215, 0.036, 0.271)
        for (const s of [-1, 1]) {
          const x = v + s * 0.195
          post(s < 0 ? stain : cream, front, 2.11, x, 0.27, 0.393, 0.27)
          for (const y of [1.96, 2.25]) post(gold, front, y, x, 0.277, 0.024, 0.277)
          post(wood, front, 2.332, x, 0.297, 0.065, 0.297)
          part('ball', gold, front, 2.39, x, 0.088, 0.094, 0.088)
        }
      } else {
        for (let q = -2; q <= 2; q++) {
          const height = 0.431 + 0.185 * Math.cos(n * 3 + q + j)
          const hue = [ink, wood, stain, 0xa79254, 0x437364][q + 2]
          const at = v + q * 0.156
          box(hue, front, 1.04 + height * 0.5, at, 0.25, height, 0.139)
          for (const y of [1.101, 1.029 + height * 0.81])
            box(gold, front + side * 0.128, y, at, 0.022, 0.02, 0.113)
          box(cream, front + side * 0.13, 1.047 + height * 0.54, at, 0.02, 0.06, 0.088)
        }
        if (dept === 4) {
          for (let q = 0; q < 4; q++) {
            const l = 0.57 + 0.1 * Math.cos(seed + q)
            box(q % 2 ? ink : stain, front, 1.981 + q * 0.148, v, 0.27, 0.14, l)
            box(cream, front + side * 0.136, 1.981 + q * 0.148, v, 0.014, 0.091, l - 0.087)
          }
        } else if (dept === 5) {
          part('glass', 0xffc569, front, 2.164, v, 0.296, 0.44, 0.296)
          for (const y of [1.965, 2.393]) post(wood, front, y, v, 0.383, 0.097, 0.383)
          part('cone', gold, front, 2.509, v, 0.366, 0.163, 0.366)
          for (const s of [-1, 1])
            box(iron, front + side * 0.136, 2.17, v + s * 0.108, 0.032, 0.392, 0.032)
        } else {
          box(stain, front, 2.12, v, 0.364, 0.409, 0.694)
          for (const s of [-1, 1]) box(iron, front, 2.12, v + s * 0.214, 0.392, 0.421, 0.053)
          box(wood, front, 2.343, v, 0.405, 0.068, 0.75)
          box(gold, front + side * 0.23, 2.273, v, 0.068, 0.179, 0.114)
        }
      }
    }
    for (const offset of [-1, 1])
      box(cream, wall + side * 0.42, 1.94, z + offset * (length - 0.48) * 0.5, 0.087, 1.75, 0.109)
    post(iron, mid, 3.69, z, 0.042, 0.59, 0.042)
    part('glass', 0xffda8e, mid, 3.21, z, 0.285, 0.42, 0.285)
    for (const y of [2.99, 3.43]) post(iron, mid, y, z, 0.34, 0.066, 0.34)
    for (let i = -4; i <= 4; i++) {
      const v = z + (i * length) / 9
      const c = i % 2 ? cream : ink
      box(c, edge + side * 0.426, 3.772, v, 1.02, 0.062, length / 9 + 0.004, 0, 0, -side * 0.273)
      box(c, edge + side * 0.911, 3.55, v, 0.055, 0.229, length / 9 + 0.003)
    }
  }
  sign(departments[dept][0].toUpperCase(), mid, 3.661, d / 2 + 0.081, 3.12, 0.429)
}
