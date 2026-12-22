import { cream, gold, iron, brick, green, pi } from './kit.js'

// Put the larger exhibits over existing fixtures or above head height.
// Everything here uses the room's existing instance batches.
export function shopfront(k, plan, height, stock) {
  const { box, ball, beam, post, part, pick, rand } = k
  const { wood, trim, width, depth, address, blocks, focus } = plan
  const trade = address.trade.stock
  const stand = blocks.at(-1)
  const palette = [cream, brick, green, 0x418ac6, gold, 0x804782]
  const z = focus === 'island' ? 1.88 : focus === 'gallery' ? 2.57 : 1.28
  const cord = (x, y, v, c = iron) => beam(c, [x, height - 0.16, v], [x, y, v], 0.019)
  const hoop = (c, x, y, v, r) => {
    for (const a of [0, pi]) part('arch', c, x, y, v, r, r, r, 0, 0, a)
  }
  // Layered valances, window boxes or lattice transoms distinguish households.
  for (const side of [-1, 1]) {
    const x = side * (width - 0.55)
    for (let j = 0; j < plan.win; j++) {
      const v = ((j - (plan.win - 1) / 2) * depth * 1.6) / plan.win
      if (focus === 'alcove' || trade === 'inn') {
        for (let i = -4; i <= 4; i++) {
          const h = 0.26 + 0.32 * (i / 4) ** 2
          box(i % 2 ? trim : cream, x, 3.46 - h / 2, v + i * 0.19, 0.087, h, 0.19)
          ball(gold, x, 3.42 - h, v + i * 0.19, 0.088, 0.103, 0.088)
        }
      } else if (focus === 'corner' || trade === 'coffee') {
        box(wood, x, 1.36, v, 0.27, 0.21, 1.44)
        for (let i = -5; i <= 5; i++) {
          ball(
            pick([green, 0x407439, 0x829b42]),
            x,
            1.45 + rand() * 0.16,
            v + i * 0.13,
            0.267,
            0.28,
            0.222,
          )
          ball(
            pick(palette),
            x - side * 0.09,
            1.58 + rand() * 0.19,
            v + i * 0.13,
            0.082,
            0.084,
            0.09,
          )
        }
      } else {
        for (let i = -2; i <= 2; i++)
          for (const s of [-1, 1])
            beam(trim, [x, 2.74, v + i * 0.238], [x, 3.39, v + i * 0.238 + s * 0.303], 0.027)
      }
    }
  }
  if (['rope', 'cloth', 'oar', 'keel'].includes(trade)) {
    const x = -width * 0.47
    box(iron, x, 3.91, z, 4.37, 0.114, 0.14)
    for (const s of [-1, 1]) cord(x + s * 1.81, 3.89, z)
    if (trade === 'cloth') {
      for (let i = -7; i <= 7; i++) {
        const h = 1.74 - 0.078 * (i + 7)
        box(
          i % 4 === 0 ? trim : cream,
          x + i * 0.253,
          3.87 - h / 2,
          z + 0.056 * Math.cos(i * 2),
          0.263,
          h,
          0.065,
        )
        box(brick, x + i * 0.253, 3.93 - h, z + 0.051 * Math.cos(i * 2), 0.265, 0.061, 0.092)
      }
    } else if (trade === 'oar') {
      for (let i = -4; i <= 4; i++) {
        const u = x + i * 0.412
        post(wood, u, 3.41, z, 0.07, 1.26, 0.07)
        ball(i % 2 ? trim : brick, u, 2.52, z, 0.292, 0.814, 0.089)
        box(cream, u, 2.51, z, 0.284, 0.068, 0.1)
        box(gold, u, 2.63, z, 0.269, 0.032, 0.1)
      }
    } else if (trade === 'rope') {
      for (let i = -2; i <= 2; i++) {
        const u = x + i * 0.81
        for (let j = 0; j < 5; j++)
          hoop(j % 2 ? 0xc08952 : 0xe2b578, u, 3.285, z + j * 0.049, 0.586 + j * 0.026)
        post(wood, u, 3.723, z, 0.085, 0.36, 0.082)
        for (let j = 0; j < 3; j++) box(iron, u, 3.48 + j * 0.043, z + 0.089, 0.143, 0.033, 0.27)
      }
    } else {
      for (const s of [-1, 1]) {
        const u = x + 1.21 * s
        for (const y of [3.55, 2.75]) {
          hoop(iron, u, y, z, 0.43)
          ball(wood, u, y, z, 0.36, 0.36, 0.08)
          ball(gold, u, y, z + 0.05, 0.116, 0.116, 0.049)
        }
        for (const a of [-1, 1])
          beam(0xc08642, [u + 0.183 * a, 3.88, z], [u + 0.183 * a, 2.74, z], 0.044)
        beam(iron, [u, 2.71, z], [u, 2.12, z], 0.047)
        part('arch', iron, u, 2.094, z, 0.26, 0.29, 0.287, 0, 0, pi)
      }
    }
  } else if (['mail', 'customs', 'coin', 'chart', 'book'].includes(trade)) {
    const x = -2.967,
      y = 2.57
    const v = trade === 'book' ? 1.46 : 0.48
    for (const s of [-1, 1]) cord(x + 1.04 * s, y + 0.69, v)
    box(wood, x, y, v, 2.66, 1.49, 0.124)
    box(trade === 'chart' ? 0x73b4bd : 0x283641, x, y, v + 0.071, 2.48, 1.32, 0.043)
    if (trade === 'chart') {
      for (let i = -4; i <= 4; i++) {
        box(cream, x + i * 0.26, y, v + 0.103, 0.009, 1.27, 0.012)
        box(cream, x, y + i * 0.14, v + 0.105, 2.41, 0.009, 0.011)
        ball(
          0xeac783,
          x + i * 0.208,
          y + 0.33 * Math.sin(i * 1.14),
          v + 0.12,
          0.27 + rand() * 0.163,
          0.14 + rand() * 0.32,
          0.05,
        )
        ball(brick, x + i * 0.207, y + 0.33 * Math.sin(i * 1.14), v + 0.15, 0.058, 0.058, 0.029)
      }
      hoop(cream, x + 0.89, y + 0.395, v + 0.14, 0.338)
    } else if (trade === 'coin') {
      for (let i = -2; i <= 2; i++) {
        hoop(gold, x + i * 0.446, y, v + 0.108, 0.34)
        ball(i % 2 ? 0xd2d9e0 : gold, x + i * 0.446, y, v + 0.119, 0.291, 0.291, 0.052)
        box(iron, x + i * 0.446, y, v + 0.154, 0.083, 0.083, 0.021, 0, 0, 0.78)
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        box(wood, x, y + i * 0.42 - 0.207, v + 0.15, 2.49, 0.044, 0.264)
        for (let j = -3; j <= 3; j++) {
          const a = x + j * 0.35,
            b = y + i * 0.42
          if (trade === 'book') {
            for (const s of [-1, 0, 1]) stock.item(a + s * 0.109, b - 0.18, v + 0.18, 'book')
          } else {
            box(wood, a - 0.168, b, v + 0.132, 0.036, 0.4, 0.234)
            box(
              trade === 'customs' ? pick(palette) : cream,
              a,
              b,
              v + 0.18,
              0.287,
              0.188,
              0.067,
              0,
              0,
              0.107 * Math.cos(i + j),
            )
            box(brick, a, b, v + 0.22, 0.07, 0.065, 0.023, 0, 0, 0.727)
          }
        }
      }
    }
  } else {
    const cx = trade === 'coffee' ? stand.x - 0.79 : -2.58
    const v = trade === 'coffee' ? stand.z : z
    box(wood, cx, 3.31, v, 3.3, 0.102, 0.088)
    for (const s of [-1, 1]) cord(cx + 1.45 * s, 3.31, v)
    const n = trade === 'glass' ? 5 : 3
    for (let i = -n; i <= n; i++) {
      const a = cx + (i * 1.37) / n,
        b = 2.36 + 0.32 * Math.cos(i * 1.62)
      if (trade === 'coffee' || trade === 'bread') {
        const h = trade === 'bread' ? b - 0.156 : b
        box(wood, a, h - 0.039, v, 0.409, 0.078, 0.458)
        for (const s of [-1, 1]) beam(gold, [a + s * 0.147, 3.3, v], [a + s * 0.19, h, v], 0.024)
      } else beam(gold, [a, 3.3, v], [a, b + 0.23, v], 0.023)
      if (trade === 'glass') {
        const c = pick([0x1ea7a1, 0x4082ae, 0xe66d57, 0xd99231])
        ball(c, a, b + 0.173, v, 0.249, 0.407, 0.248)
        post(gold, a, b + 0.39, v, 0.077, 0.099, 0.081)
        ball(cream, a - 0.049, b + 0.246, v + 0.109, 0.04, 0.101, 0.018, 0, 0, -0.37)
        ball(c, a, b - 0.094, v, 0.076, 0.118, 0.076)
      } else if (trade === 'bread') {
        ball(0xbe6327, a, b + 0.21, v, 0.263, 0.719, 0.257, 0, 0, 0.148)
        for (let j = -1; j <= 1; j++)
          ball(
            0xffc674,
            a - 0.014 * j,
            b + 0.21 + j * 0.135,
            v + 0.121,
            0.191,
            0.032,
            0.029,
            0,
            0,
            0.43,
          )
      } else if (trade === 'inn') {
        hoop(gold, a, b + 0.291, v, 0.153)
        post(gold, a, b + 0.084, v, 0.042, 0.311, 0.043)
        box(gold, a + 0.055, b - 0.023, v, 0.119, 0.066, 0.042)
      } else if (trade === 'fish') {
        ball(i % 2 ? 0x427487 : 0x598e99, a, b + 0.142, v, 0.241, 0.57, 0.179)
        part('gable', iron, a, b + 0.536, v, 0.264, 0.202, 0.064, 0, 0, pi)
        ball(cream, a - 0.039, b - 0.012, v + 0.073, 0.048, 0.051, 0.032)
      } else stock.item(a, b, v, trade)
    }
  }
}
