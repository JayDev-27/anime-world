import { cream, iron, gold, pi } from './kit.js'

export function streetFront(k, b, side) {
  const { box, part, post } = k,
    { w, d, h, i } = b
  for (let y = 2.41, row = 0; y < h - 1.84; y += 3.86, row++) {
    for (let j = -2; j <= 2; j++) {
      const u = j * w * 0.183,
        v = j * d * 0.184
      const tint = (i * 7 + row + j * 3) % 5 === 0 ? 0xaf642b : 0x091d33
      if (row || (j !== 0 && (!b.walk || j * b.walk.side < 0))) {
        part('fanlight', tint, u, y, side * (d * 0.5 + 0.041), 1.48, 2.32, 1, side < 0 ? pi : 0)
        box(cream, u, y - 1.13, side * d * 0.5, 1.65, 0.169, 0.47)
        box(iron, u, y - 1.254, side * d * 0.5, 1.32, 0.092, 0.281)
        box(cream, u, y + 1.1, side * (d * 0.5 + 0.06), 0.22, 0.32, 0.18)
      }
      if (!row && b.walk?.side === side) continue
      const face = side * w * 0.5
      part('fanlight', tint, face + side * 0.044, y, v, 1.48, 2.32, 1, side * pi * 0.5)
      box(cream, face, y - 1.13, v, 0.48, 0.17, 1.71)
      if (row) {
        box(cream, face + side * 0.071, y + 1.109, v, 0.213, 0.282, 0.19)
        if ((i + row + j) % 3 === 0) {
          box(0xa34f38, face + side * 0.334, y - 1.03, v, 0.398, 0.292, 1.37)
          box(0xd88760, face + side * 0.334, y - 0.907, v, 0.446, 0.087, 1.43)
          for (let n = -2; n <= 2; n++) {
            part(
              'bloom',
              n % 2 ? 0x417346 : 0x77a43e,
              face + side * 0.36,
              y - 0.779,
              v + n * 0.246,
              0.39,
              0.32,
              0.428,
            )
            part(
              'bloom',
              n % 2 ? 0xffbd56 : 0xf46864,
              face + side * 0.484,
              y - 0.689,
              v + n * 0.237,
              0.14,
              0.166,
              0.149,
            )
          }
        }
      }
    }
  }
  const edge = side * (d * 0.5 + 0.38)
  box(iron, 1.95, 3.12, edge, 0.104, 0.111, 0.81)
  part('glass', 0xffd48e, 1.95, 2.72, edge + side * 0.35, 0.324, 0.55, 0.324)
  part('cone', iron, 1.95, 3.06, edge + side * 0.35, 0.48, 0.249, 0.48)
  post(iron, 1.95, 2.415, edge + side * 0.35, 0.39, 0.073, 0.39)
  for (const a of [-1, 1]) box(iron, 1.95 + a * 0.14, 2.72, edge + side * 0.49, 0.035, 0.61, 0.041)
}

export function boulevard(k) {
  const { box, part, post } = k
  const stone = 0x8d9d9c,
    jade = 0x236459
  for (const side of [-1, 1]) {
    for (let i = 0; i < 47; i++) {
      const z = -43.1 - 2.2 * i
      box(i % 2 ? stone : 0xb2bcb5, side * 5.13, 2.548, z, 0.52, 0.027, 2.19)
      box(jade, side * 4.79, 2.55, z, 0.082, 0.027, 2.2)
      if (i % 2 === 0) box(cream, side * 5.13, 2.564, z, 0.29, 0.023, 0.29, pi / 4)
    }
  }
  // A compass rose in each crossing. Layer the stonework above the pavement.
  for (const z of [-47, -69, -91, -113, -135]) {
    for (const [r, y, c] of [
      [5, 2.547, stone],
      [4.79, 2.555, cream],
      [4.36, 2.563, jade],
      [4.12, 2.571, 0xe2d3b6],
    ]) {
      part('disk', c, 0, y, z, r, 0.029, r)
    }
    for (let n = 0; n < 8; n++) {
      const a = (n * pi) / 4
      const length = n % 2 ? 0.69 : 0.99
      const x = Math.sin(a) * length,
        v = z + Math.cos(a) * length
      box(n % 2 ? stone : jade, x, 2.59, v, 0.335, 0.02, length * 1.73, a)
      box(iron, x * 1.66, 2.598, z + (v - z) * 1.66, 0.31, 0.022, 0.31, a + pi / 4)
    }
    post(gold, 0, 2.611, z, 1.39, 0.025, 1.39)
    post(jade, 0, 2.629, z, 1.11, 0.018, 1.11)
    box(cream, 0, 2.645, z, 0.6, 0.023, 0.6, pi / 4)
  }
  // Coffers and pendants leave both entrance thresholds clear.
  for (let j = 0; j < 6; j++) {
    const z = -148.15 - j * 5.12
    box(jade, 0, 9.98, z, 13.94, 0.17, 4.93)
    box(0x163a4b, 0, 9.896, z, 11.95, 0.091, 4.34)
    for (const side of [-1, 1]) {
      box(gold, side * 5.91, 9.821, z, 0.097, 0.084, 4.42)
      box(gold, 0, 9.821, z + side * 2.17, 11.91, 0.084, 0.08)
    }
    post(gold, 0, 9.31, z, 0.124, 1.14, 0.124)
    part('glass', 0xffd08b, 0, 8.33, z, 1.18, 1.36, 1.18)
    for (const y of [7.79, 8.88]) post(iron, 0, y, z, 1.15, 0.14, 1.15)
  }
}
