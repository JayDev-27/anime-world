import { cream, iron, gold, brick, pi } from './kit.js'

// A miniature ship elevation, rulers, battens and a pivoting blue glass lamp.
export function draftingBoard(k, x, y, z, w) {
  const { box, post, beam, ball, part } = k
  const col = 0x315b62
  box(col, x, y + 0.012, z, w, 0.022, 0.754)
  for (let i = -9; i <= 9; i++) box(0x729995, x + (w * i) / 20, y + 0.024, z, 0.004, 0.002, 0.744)
  for (let i = -3; i <= 3; i++) box(0x729995, x, y + 0.024, z + i * 0.096, w, 0.002, 0.004)
  for (let i = -11; i <= 11; i++) {
    const u = i / 11
    const d = 0.09 + 0.082 * (1 - u * u)
    box(cream, x + 0.029 * w * i, y + 0.029, z + 0.13 - 0.058 * u * u, w * 0.03, 0.005, d)
    box(iron, x + 0.029 * w * i, y + 0.033, z + 0.13 - 0.058 * u * u + d / 2, w * 0.03, 0.003, 0.01)
  }
  for (let i = -1; i <= 1; i++) {
    box(cream, x + i * w * 0.193, y + 0.03, z - 0.104, 0.012, 0.006, 0.346)
    for (let j = 0; j < 2; j++)
      box(
        cream,
        x + i * w * 0.193,
        y + 0.029,
        z - 0.186 + j * 0.117,
        w * (0.117 + j * 0.038),
        0.005,
        0.084,
      )
  }
  box(gold, x, y + 0.044, z + 0.297, w * 0.69, 0.039, 0.046, -0.057)
  post(cream, x - w * 0.417, y + 0.08, z, 0.104, 0.708, 0.104, 0, pi / 2)
  const u = x + w * 0.42
  post(iron, u, y + 0.058, z - 0.217, 0.187, 0.077, 0.187)
  beam(iron, [u, y + 0.073, z - 0.217], [u + 0.18, y + 0.44, z - 0.19], 0.023)
  beam(iron, [u + 0.18, y + 0.44, z - 0.19], [u - 0.12, y + 0.61, z - 0.17], 0.023)
  ball(gold, u + 0.18, y + 0.44, z - 0.19, 0.058, 0.058, 0.058)
  part('cone', 0x366685, u - 0.12, y + 0.54, z - 0.17, 0.211, 0.142, 0.211)
  part('glass', 0xffeead, u - 0.12, y + 0.445, z - 0.17, 0.097, 0.085, 0.097)
}

export function tradeDetails(k, plan, height) {
  const { origin, box, part, post, ball, beam, rand, pick, sign } = k
  const b = plan.blocks.find((f) => f.type === 'counter')
  const { layout, wood, trim, keeper, address } = plan
  const length = keeper.yaw ? b.d : b.w
  origin(b.x, b.h, b.z, keeper.yaw)
  if (layout === 'slipway' || (layout === 'office' && !keeper.yaw)) {
    draftingBoard(k, 0, 0.032, 0.034, length * 0.693)
  } else if (layout === 'bar' || layout === 'parlour') {
    const top = 2.04
    for (const s of [-1, 1]) {
      post(
        iron,
        s * length * 0.441,
        (height - b.h + top) * 0.5,
        -0.067,
        0.052,
        height - b.h - top,
        0.052,
      )
      post(gold, s * length * 0.441, top + 0.081, -0.067, 0.134, 0.186, 0.134)
    }
    box(wood, 0, top, 0, length, 0.109, 0.554)
    box(gold, 0, top - 0.047, 0.273, length, 0.029, 0.036)
    for (let j = 0; j < 11; j++) {
      const x = (length * (j - 5)) / 11.5
      if (j % 4 === address.id % 4) continue
      const c = pick([cream, 0x6fa4a9, brick, 0x488476])
      post(c, x, top - 0.219, 0.043, 0.149, 0.212, 0.149)
      post(gold, x, top - 0.313, 0.043, 0.163, 0.022, 0.163)
      part('arch', c, x + 0.066, top - 0.182, 0.043, 0.13, 0.108, 0.29, 0, 0, -pi / 2)
      post(iron, x + 0.109, top - 0.108, 0.043, 0.019, 0.133, 0.019)
      const h = rand() * 0.17 + 0.173
      post(0x234744, x, top + 0.053 + h * 0.5, 0, 0.145, h, 0.145)
      post(cream, x, top + 0.053 + h * 0.5, 0, 0.151, h * 0.38, 0.151)
      post(0x234744, x, top + 0.087 + h, 0, 0.061, 0.108, 0.061)
      post(gold, x, top + 0.131 + h, 0, 0.068, 0.027, 0.068)
    }
    // Boiler, spouts and steam valve.
    const u = length * 0.248
    post(iron, u, 0.124, 0, 0.543, 0.109, 0.543)
    post(0xb45b34, u, 0.41, 0, 0.404, 0.464, 0.404)
    for (const y of [0.215, 0.617]) post(gold, u, y, 0, 0.432, 0.053, 0.432)
    ball(gold, u, 0.637, 0, 0.442, 0.193, 0.442)
    post(iron, u, 0.763, 0, 0.074, 0.116, 0.074)
    post(cream, u, 0.471, 0.208, 0.149, 0.029, 0.149, 0, pi / 2)
    box(iron, u, 0.48, 0.228, 0.009, 0.102, 0.009, 0, 0, -0.71)
    for (const side of [-1, 1]) {
      beam(gold, [u + side * 0.14, 0.32, 0.087], [u + side * 0.208, 0.32, 0.26], 0.039)
      post(iron, u + side * 0.208, 0.285, 0.26, 0.047, 0.093, 0.047)
    }
  } else {
    const accent = pick([trim, brick, iron])
    const span = Math.min(length * 0.71, 2.41)
    const title = {
      market: 'TODAY’S CATCH',
      bakery: 'OVEN HOURS',
      library: 'FIRST EDITIONS',
      gallery: 'HAND FINISHED',
      kiln: 'GLASSWORKS',
      rigging: 'SAIL LOFT',
      office: 'DISPATCH',
    }[layout]
    if (title) {
      for (const s of [-1, 1])
        post(
          gold,
          s * span * 0.423,
          (height - b.h + 1.91) * 0.5,
          0.07,
          0.026,
          height - b.h - 1.91,
          0.026,
        )
      sign(title, 0, 1.91, 0.082, span, 0.35, 0, '#173747')
      box(accent, 0, 1.91, 0.019, span + 0.097, 0.42, 0.082)
    }
  }
  origin()
}
