import { kit, pi, cream, iron, gold, green, brick } from './kit.js'
import { bridgeHeight, crossings } from './route.js'
import { falls } from './water.js'

export function city(scene, clock) {
  const { origin, box, post, part, ball, beam, rand, pick, sign, finish } = kit(scene)
  const lime = 0xead6b5,
    wood = 0x764432
  function tree(x, y, z, h) {
    post(wood, x, y + h * 0.38, z, 0.26, h * 0.76, 0.26)
    for (let i = 0; i < 12; i++) {
      const r = h * 0.19 * rand(),
        d = h * (0.24 + rand() * 0.27)
      part(
        'crown',
        pick([0x589c52, 0x62993b, 0x387754, 0x94b843]),
        x + Math.sin(i * 2.4) * r,
        y + h * (0.6 + rand() * 0.4),
        z + Math.cos(i * 2.4) * r,
        d * 0.72,
        d * 0.82,
        d * 0.72,
        i,
      )
    }
  }
  function house(w, h, detail = false) {
    const tint = pick([
      0xffbd74, 0xffdc9e, 0xfa9e74, 0xffedc4, 0xe47e61, 0xf6cd73, 0xb3d4c3, 0xf0b8a3,
    ])
    const roof = pick([brick, 0xe46437, 0xcc4924, 0xcd553b, 0xa73b30])
    const trim = pick([green, 0x324758, 0x366868, 0x753735, 0x457c8b])
    box(tint, 0, h / 2, 0, w, h, 7)
    box(lime, 0, 0.4, 0, w + 0.16, 0.8, 7.22)
    box(cream, 0, h, 0, w + 0.5, 0.38, 7.7)
    for (const s of [-1, 1]) {
      box(roof, 0, h + 1.08, s * 2, w + 0.75, 0.34, 4.65, 0, s * 0.45)
      box(cream, s * (w / 2 - 0.21), h / 2, 3.55, 0.36, h, 0.18)
    }
    post(roof, 0, h + 2.14, 0, 0.42, w + 0.88, 0.42, 0, 0, pi / 2)
    if (rand() > 0.35) {
      box(lime, w * 0.26, h + 2, 1, 1, 2.4, 1)
      box(roof, w * 0.26, h + 3.2, 1, 1.35, 0.32, 1.35)
    }
    const cols = Math.max(2, Math.floor(w / 2.5))
    for (let j = detail ? 1 : 0; j < Math.floor(h / 3.45); j++) {
      const y = j * 3.45 + 1.9
      if (detail) box(cream, 0, y - 1.44, 3.56, w, 0.18, 0.26)
      for (let i = 0; i < cols; i++) {
        const x = w * ((i + 0.5) / cols - 0.5)
        box(cream, x, y, 3.55, 1.45, 2.16, 0.23)
        box(0x245062, x, y, 3.7, 1.15, 1.88, 0.09)
        box(lime, x, y - 0.99, 3.78, 1.68, 0.15, 0.48)
        if (!detail) continue
        box(cream, x, y, 3.79, 0.074, 1.9, 0.08)
        box(cream, x, y + 0.26, 3.79, 1.18, 0.07, 0.08)
        for (const s of [-1, 1]) {
          box(trim, x + s * 0.94, y, 3.7, 0.48, 1.9, 0.15)
          for (let k = 0; k < 6; k++)
            box(0x283e41, x + s * 0.94, y - 0.68 + k * 0.26, 3.79, 0.39, 0.046, 0.08)
        }
        if (rand() < 0.47) {
          box(wood, x, y - 0.85, 3.98, 1.3, 0.36, 0.39)
          for (let k = 0; k < 8; k++) {
            ball(0x448734, x - 0.54 + 0.15 * k, y - 0.64, 4, 0.35, 0.35, 0.39)
            ball(
              pick([0xff5053, 0xffda57, 0xe7446f]),
              x - 0.54 + 0.15 * k,
              y - 0.5 + rand() * 0.15,
              4.09,
              0.16,
              0.18,
              0.14,
            )
          }
        }
      }
    }
    if (!detail) return
    for (let i = 0; i < w * 3; i++)
      post(roof, -w * 0.5 + i / 3, h + 1.25, 2, 0.2, 4.6, 0.2, 0, pi / 2 + 0.45)
    box(wood, 0, 1.47, 3.65, 2.2, 2.94, 0.27)
    for (const s of [-1, 1]) {
      box(trim, s * 0.52, 1.44, 3.81, 0.96, 2.72, 0.12)
      box(0x152e3c, s * 0.52, 1.97, 3.89, 0.8, 1.22, 0.1)
      ball(gold, s * 0.19, 1.16, 4, 0.13, 0.13, 0.13)
      box(wood, s * w * 0.32, 1.75, 3.6, w * 0.26, 2.3, 0.3)
      box(0x294b5c, s * w * 0.32, 1.75, 3.81, w * 0.23, 2.04, 0.14)
      box(cream, s * w * 0.32, 1.75, 3.91, 0.09, 2.14, 0.14)
    }
    const awning = pick([brick, green, 0xe49328, 0x2e6c9c])
    for (let i = 0; i < 15; i++) {
      const x = ((i - 7) * w) / 16,
        c = i % 2 ? cream : awning
      box(c, x, 3.34, 4.56, w / 16 + 0.006, 0.11, 2.25, 0, 0.32)
      box(c, x, 2.83, 5.63, w / 16, 0.32, 0.09)
      ball(c, x, 2.69, 5.63, w / 16, 0.29, 0.1)
    }
    box(lime, 0, 7, 3.96, w, 0.23, 1.46)
    for (let i = 0; i < w * 4; i++) box(iron, i / 4 - w / 2, 7.55, 4.62, 0.045, 1, 0.05)
    box(iron, 0, 8, 4.62, w, 0.1, 0.1)
  }
  // The tier radii leave a central gap for the continuous spillway.
  for (const [r, y, n] of [
    [100, 12, 60],
    [74, 28, 46],
    [49, 45, 31],
    [26, 61, 17],
  ]) {
    origin(0, 0, -116)
    post(0xe2b38c, 0, (y - 2) / 2, 0, r * 2, y + 2, r * 2)
    for (let j = 0; j < 3; j++)
      post(j === 1 ? brick : cream, 0, y - j * 0.64, 0, 2 * r + 2, 0.51, 2 * r + 2)
    for (let i = 0; i < n; i++) {
      const a = (2 * pi * i) / n
      const x = Math.sin(a) * (r - 5)
      if (Math.abs(x) < 11 && Math.cos(a) > 0) continue
      origin(x, y + 0.25, -116 + Math.cos(a) * (r - 5), a)
      house(((2 * pi * (r - 5)) / n) * 0.96, 7 + rand() * 9)
      if (i % 4 === 1) tree(-4, 0, 3, 7)
    }
    for (const s of [-1, 1]) {
      origin()
      box(cream, s * 10.6, y - 4, -116 + r + 1, 1.8, 11, 5)
      post(gold, s * 10.6, y + 2, -116 + r + 1, 1, 3, 1)
      ball(gold, s * 10.6, y + 4, -116 + r + 1, 1.45, 1.45, 1.45)
    }
  }
  origin()
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = s * (16 + j * 13),
        z = -22 - j * 8,
        h = 21 + j * 2
      origin(x, 0, z)
      post(j % 2 ? lime : 0xf9bd85, 0, h / 2, 0, 8, h, 8)
      for (let l = 0; l < 5; l++) {
        post(cream, 0, h - l * 4, 0, 8.7, 0.55, 8.7)
        for (let i = 0; i < 10; i++) {
          const a = (i * pi) / 5
          box(iron, Math.sin(a) * 4, h - 2.2 - l * 4, Math.cos(a) * 4, 1.23, 2.35, 0.22, a)
        }
      }
      ball(j % 2 ? green : brick, 0, h, 0, 8.4, 10, 8.4)
      post(gold, 0, h + 5, 0, 0.23, 5, 0.23)
      box(brick, 1.25, h + 6, 0, 2.5, 1.4, 0.12)
    }
    for (let j = 0; j < 12; j++) {
      const x = s * (68 + (j % 3) * 11),
        z = -27 + Math.floor(j / 3) * 15
      origin(x, 0, z)
      box(0xaa866f, 0, 0.2, 0, 11.1, 4.6, 15.05)
      origin(x, 2.5, z)
      house(10.5, 9 + rand() * 9)
    }
  }
  origin()
  for (let i = 0; i < 4; i++) {
    const [z, h] = [
      [-14, 13],
      [-40, 29],
      [-65, 46],
      [-88, 62],
    ][i]
    const bottom = [0, 13, 29, 46][i]
    falls(scene, clock, 0, z, 19, h, bottom, i ? 23 : 0)
    for (let k = 0; k < 28; k++)
      ball(
        0xdbfffb,
        -9.3 + rand() * 18.6,
        bottom + rand() * 0.48,
        z + 1 + rand() * 1.5,
        1 + rand() * 2,
        1 + rand(),
        1.6,
      )
  }
  for (const [y, r] of [
    [66, 21],
    [80, 16],
    [92, 10],
  ]) {
    post(cream, 0, y - 6, -116, 11, 14, 11)
    part('cone', 0xf6d18a, 0, y - 2, -116, r * 2, 5, r * 2, 0, pi)
    post(gold, 0, y + 0.45, -116, r * 2 + 0.8, 1.1, r * 2 + 0.8)
    for (let i = 0; i < 36; i++) {
      const a = (i * pi) / 18
      ball(0x91eeff, Math.sin(a) * r, y + 1, -116 + Math.cos(a) * r, 4, 2.5, 4)
      const height = y === 66 ? 6 : 12
      post(0x6bdcf6, Math.sin(a) * r, y - height / 2, -116 + Math.cos(a) * r, 1.7, height, 1.7)
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = (pi * i) / 12,
      r = i % 2 ? 9 : 4,
      h = i % 2 ? 13 : 23
    let prev = [0, 93, -116]
    for (let k = 1; k <= 12; k++) {
      const u = k / 12
      const next = [Math.cos(a) * r * u, 93 + 4 * h * u * (1 - u), -116 + Math.sin(a) * r * u]
      beam(i % 2 ? 0x79e4ff : 0xc1ffff, prev, next, 0.85)
      prev = next
    }
  }
  function pave(x, z, w, d) {
    box(0xac8970, x, 0.8, z, w, 3.4, d)
    box(0xe3c9a2, x, 2.48, z, w, 0.12, d)
  }
  pave(0, 85, 124, 16)
  pave(0, -6.25, 38, 8.5)
  for (const s of [-1, 1]) {
    pave(s * 36, 37.5, 53, 79)
    for (let i = 0; i < 8; i++) {
      const z = 3 + i * 9.85
      origin(22 * s, 2.54, z, (-s * pi) / 2)
      house(9.6, 10.6 + Math.floor(rand() * 3) * 3.45, true)
      if (i % 2 === 1) sign(pick(['CAFFÈ', 'VELA', 'ACQUA', 'POSTA']), 0, 4, 3.83, 4.6, 0.88)
      if (i % 2 === 0) tree(-3, 0, 6.5, 5 + rand() * 2)
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 10; i++) {
        origin((33 + j * 12) * s, 2.5, -22 + i * 10.2, (s * pi) / 14)
        house(10, 11 + rand() * 12)
      }
    origin()
    for (let j = 0; j < 65; j++) {
      const z = -1.3 + j * 1.21
      box(pick([lime, cream, 0xd9bd92]), s * 9.55, 2.4, z, 0.8, 0.44, 1.19)
      if (j % 6 === 0) {
        post(wood, s * 9.2, 0.92, z, 0.41, 3.86, 0.41)
        for (let k = 0; k < 4; k++)
          post(k % 2 ? cream : brick, s * 9.2, 2.74 + k * 0.24, z, 0.43, 0.25, 0.43)
      }
    }
    for (let i = 0; i < 7; i++) {
      const z = 1 + i * 11.8
      post(iron, s * 10.4, 4.62, z, 0.14, 4.2, 0.14)
      post(iron, s * 10.4, 2.94, z, 0.4, 0.86, 0.4)
      part('cone', gold, s * 10.4, 6.7, z, 0.71, 0.39, 0.71)
      ball(0xffda85, s * 10.4, 6.27, z, 0.56, 0.76, 0.56)
    }
  }
  for (const z of crossings) {
    for (let k = -20; k <= 20; k++) {
      const x = k * 0.5,
        y = bridgeHeight(x, z),
        angle = -Math.atan(0.039 * x)
      box(0xcfaa82, x, 2.18 + y, z, 0.57, 0.69, 5.69, 0, 0, angle)
      for (const side of [-1, 1]) {
        box(k % 2 ? lime : cream, x, 1.94 + y, z + side * 2.86, 0.526, 1.04, 0.21, 0, 0, angle)
        post(cream, x, 3.01 + y, z + side * 2.7, 0.135, 0.98, 0.135)
        box(lime, x, 3.53 + y, z + side * 2.7, 0.57, 0.2, 0.37, 0, 0, angle)
        if (k % 10 === 0) {
          box(lime, x, 3 + y, z + side * 2.7, 0.53, 1.25, 0.55)
          ball(gold, x, 3.81 + y, z + side * 2.7, 0.35, 0.35, 0.35)
        }
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    const z = 11 + j * 17
    for (let i = 0; i < 22; i++) {
      const x = i * 1.36 - 14.28
      const y = 9 + 2.6 * (x / 15) ** 2
      beam(wood, [x - 0.7, y - 0.025 * x, z], [x + 0.7, y + 0.025 * x, z], 0.046)
      part(
        'cone',
        pick([brick, green, gold, cream, 0x3b89af]),
        x,
        y - 0.56,
        z,
        0.81,
        1.12,
        0.085,
        0,
        pi,
      )
    }
  }
  // Moored launches with raised prows, slatted benches and striped canopies.
  for (const [x, z, a] of [
    [-6.8, 54, 0.14],
    [6.6, 25, -0.08],
    [-7, 12, 0.18],
    [7.1, 60, -0.05],
  ]) {
    origin(x, 0.12, z, a)
    const hull = pick([brick, green, iron])
    for (let k = -10; k <= 10; k++) {
      const w = 2.13 * (1 - (k / 10.6) ** 2),
        h = 0.35 + 0.37 * (k / 10) ** 4
      box(wood, 0, 0.2, k * 0.32, w, 0.26, 0.34)
      for (const s of [-1, 1]) {
        box(hull, (s * w) / 2, h, k * 0.32, 0.19, 0.63, 0.37)
        box(gold, (s * w) / 2, h + 0.3, k * 0.32, 0.2, 0.07, 0.39)
      }
      if (k % 5 === 0) box(lime, 0, h + 0.08, k * 0.32, w, 0.13, 0.29)
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) post(wood, s * 0.9, 1.21, t * 1.15, 0.076, 1.92, 0.076)
    for (let i = -5; i <= 5; i++)
      ball(i % 2 ? cream : hull, i * 0.198, 2.23 - 0.1 * (i / 5) ** 2, 0, 0.32, 0.29, 3.6)
  }
  origin()
  // Dock One and the twin gantries.
  for (const x of [-55, -34]) {
    for (const s of [-1, 1]) box(iron, x + s * 2, 10, 74, 0.6, 15, 0.7)
    for (let j = 0; j < 7; j++) beam(gold, [x - 2, 3 + j * 2, 74], [x + 2, 5 + j * 2, 74], 0.28)
    box(iron, x, 18, 75, 1.4, 1.4, 16)
    beam(iron, [x, 18, 82], [x, 24, 74], 0.19)
    post(iron, x, 15, 82, 0.08, 6, 0.08)
    ball(gold, x, 12, 82, 0.64, 0.75, 0.64)
  }
  box(0x285462, -44, 9, 75, 18, 14, 3)
  for (let i = -7; i <= 7; i++) box(wood, -44 + i, 7, 76.6, 0.96, 9, 0.4)
  sign('DOCK   1', -44, 14, 76.8, 13, 3.5)
  finish()
}
