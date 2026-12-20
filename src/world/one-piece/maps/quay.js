import { gold, cream, pi, brick, green } from './kit.js'
const bronze = 0x233443,
  brass = 0xbe8640

export function lamp(k, x, y, z, twin = true) {
  const { post, ball, part, beam } = k
  for (const [h, w, l, c] of [
    [0.1, 0.66, 0.2, bronze],
    [0.26, 0.54, 0.14, brass],
    [0.51, 0.39, 0.47, bronze],
    [0.81, 0.44, 0.12, brass],
    [2.33, 0.144, 3.12, bronze],
    [3.28, 0.27, 0.13, brass],
    [3.41, 0.22, 0.14, bronze],
    [3.9, 0.26, 0.11, brass],
  ])
    post(c, x, y + h, z, w, l, w)
  for (let i = 0; i < 6; i++)
    post(
      brass,
      x + 0.089 * Math.sin((i * pi) / 3),
      y + 1.44,
      z + 0.089 * Math.cos((i * pi) / 3),
      0.026,
      1.18,
      0.026,
    )
  for (const s of twin ? [-1, 0, 1] : [0]) {
    const u = x + s * 0.77,
      h = y + 3.91 - Math.abs(s) * 0.43
    if (s) {
      beam(bronze, [x, y + 2.88, z], [u, h, z], 0.083)
      beam(brass, [x, y + 3.37, z], [u, h, z], 0.08)
      ball(brass, u, h - 0.085, z, 0.19, 0.28, 0.19)
    }
    part('cone', bronze, u, h + 0.08, z, 0.46, 0.24, 0.46, 0, pi)
    post(brass, u, h + 0.19, z, 0.46, 0.067, 0.46)
    part('glass', 0xffe497, u, h + 0.49, z, 0.49, 0.59, 0.49)
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3
      beam(
        bronze,
        [u + 0.202 * Math.sin(a), h + 0.2, z + 0.202 * Math.cos(a)],
        [u + 0.272 * Math.sin(a), h + 0.79, z + 0.272 * Math.cos(a)],
        0.034,
      )
    }
    post(bronze, u, h + 0.8, z, 0.64, 0.094, 0.64)
    part('cone', bronze, u, h + 0.995, z, 0.75, 0.34, 0.75)
    ball(gold, u, h + 1.2, z, 0.14, 0.21, 0.14)
  }
}
export function shadeTree(k, x, y, z, h, seed) {
  const { post, part, beam } = k
  const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const habit = Math.floor(rng() * 4)
  const crownWidth = [1, 0.71, 1.19, 0.94][habit]
  const rise = [0.98, 1.37, 0.7, 1.04][habit]
  const bark = [0x6c4837, 0x685046, 0x725138, 0x4d3a34][habit]
  const spread = h * (0.22 + 0.21 * rng())
  const lean = (rng() - 0.5) * 0.7
  post(cream, x, y + 0.16, z, 1.57, 0.32, 1.57)
  post(0x745437, x, y + 0.325, z, 1.33, 0.05, 1.33)
  const fork = [x + lean, y + h * 0.39, z + 0.12]
  const knee = [x + lean * 0.28, y + h * 0.22, z + 0.11 * (habit - 1)]
  beam(bark, [x, y + 0.29, z], knee, 0.425)
  beam(bark, knee, fork, 0.328)
  post(0xbd9871, x, y + 0.084, z, 1.61, 0.11, 1.61)
  post(0x9e653e, x, y + 0.298, z, 1.58, 0.063, 1.58)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6,
      s = Math.sin(a),
      c = Math.cos(a)
    const l = 0.36 + 0.15 * rng()
    beam(
      i % 3 ? 0x50692d : 0x6f9346,
      [x + s * 0.46, y + 0.356, z + c * 0.46],
      [x + s * 0.694, y + l + 0.21, z + c * 0.694],
      0.076,
    )
    if (i % 3 === 0)
      part(
        'ball',
        habit % 2 ? 0xffbd66 : 0xffe9ad,
        x + s * 0.694,
        y + l + 0.225,
        z + c * 0.694,
        0.122,
        0.079,
        0.127,
      )
    if (i % 2)
      beam(
        0x46312a,
        [x + s * 0.202, y + 0.32, z + c * 0.202],
        [knee[0] + s * 0.159, knee[1], knee[2] + c * 0.159],
        0.039,
      )
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + habit * 1.36 + 0.21 * rng()
    beam(
      i % 2 ? 0x80503a : 0x4e372d,
      [x + 0.51 * Math.sin(a), y + 0.34, z + 0.51 * Math.cos(a)],
      [x + lean * 0.37 + 0.11 * Math.sin(a), y + h * 0.18, z + 0.11 * Math.cos(a)],
      0.104,
    )
    const r = spread * crownWidth * (0.39 + rng() * 0.51)
    const u = x + lean + r * Math.sin(a),
      v = z + Math.cos(a) * r,
      b =
        y +
        h *
          (habit === 1
            ? 0.46 + i * 0.065
            : habit === 2
              ? 0.68 + 0.132 * rng()
              : 0.57 + 0.24 * rng())
    const elbow = [u * 0.57 + fork[0] * 0.43, b - 0.78, v * 0.63 + fork[2] * 0.37]
    beam(bark, fork, elbow, 0.175)
    for (const side of [-1, 1]) {
      const end = [u + side * 0.42 * Math.cos(a), b + side * 0.24, v - side * 0.42 * Math.sin(a)]
      beam(bark, elbow, end, 0.095)
      const d = h * (0.16 + rng() * 0.11)
      const palette =
        side === 1 ? [0x6fbb43, 0x91bd37, 0x81b540, 0x58a348] : [0x33805a, 0x287248, 0x478833]
      part(
        'grove',
        palette[Math.floor(rng() * palette.length)],
        ...end,
        d * 1.12 * crownWidth,
        d * 0.86 * rise,
        d * crownWidth,
        a,
        0.17 * Math.cos(a),
      )
    }
  }
  part(
    'grove',
    0x8cc94d,
    x + lean,
    y + h * 0.85,
    z,
    h * 0.24 * crownWidth,
    h * 0.18 * rise,
    h * 0.26 * crownWidth,
    seed % 7,
  )
}

export function bridgeTrim(k, span, z) {
  const { box, part, post, ball, beam } = k
  for (const s of [-1, 1]) {
    const face = z + 2.99 * s
    for (let j = -span; j <= span; j++) {
      const y = 1.95 * (1 - (j / span) ** 2),
        angle = -Math.atan((3.9 * j) / (span * span))
      box(j % 2 ? 0xcfaa81 : 0xe4c09c, j, 1.51 + y, face, 1.035, 0.18, 0.23, 0, 0, angle)
      box(cream, j, 2.46 + y, face, 1.053, 0.14, 0.26, 0, 0, angle)
      box(0x956b50, j, 2.31 + y, face, 1.045, 0.076, 0.23, 0, 0, angle)
      post(cream, j, 2.73 + y, z + s * 2.7, 0.27, 0.14, 0.27)
      ball(cream, j, 2.96 + y, z + s * 2.7, 0.245, 0.4, 0.245)
    }
    box(cream, 0, 3.83, face, 1.22, 1.16, 0.42)
    post(gold, 0, 3.86, face + s * 0.26, 1.09, 0.14, 1.09, 0, pi / 2)
    post(green, 0, 3.86, face + s * 0.37, 0.93, 0.12, 0.93, 0, pi / 2)
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      box(
        gold,
        0.23 * Math.sin(a),
        3.86 + 0.23 * Math.cos(a),
        face + s * 0.45,
        0.053,
        0.33,
        0.038,
        0,
        0,
        -a,
      )
    }
    for (const side of [-1, 1]) {
      const x = side * (span - 0.52)
      box(0xd1a982, x, 1.33, face, 0.98, 2.92, 0.86)
      box(cream, x, 2.68, face, 1.32, 0.28, 1.16)
      lamp(k, x, 2.8, z + s * 2.76, false)
      for (let j = 0; j < 5; j++) box(cream, x, 0.4 + j * 0.43, face, 0.99, 0.08, 0.89)
    }
  }
  if (z !== 38 || span !== 10) return
  // A covered central span, with side openings high enough for pedestrians.
  for (let i = -2; i <= 2; i++) {
    const x = i * 3.1
    for (const s of [-1, 1]) {
      const edge = z + s * 2.74
      part('arch', cream, x, 7.06, edge, 3.01, 2.84, 4.8)
      for (const t of [-1, 1]) {
        const a = x + t * 1.55
        const ground = 2.54 + 1.95 * (1 - (a / 10) ** 2)
        box(cream, a, (7.1 + ground) / 2, edge, 0.38, 7.1 - ground, 0.47)
        box(0xe1b78e, a, 7, edge, 0.6, 0.31, 0.69)
      }
      box(cream, x, 8.77, edge, 3.17, 0.51, 0.51)
      box(i === 0 ? green : brick, x, 9.38, edge - s * 1.37, 3.17, 0.23, 3.43, 0, s * 0.31)
      for (let j = -5; j <= 5; j++)
        beam(
          i === 0 ? 0x378787 : 0xc85c3a,
          [x + j * 0.287, 9.99, z],
          [x + j * 0.287, 8.97, z + s * 3],
          0.126,
        )
    }
  }
  box(cream, 0, 9.18, z, 16.25, 0.46, 0.62)
  post(gold, 0, 10.56, z, 0.105, 2.46, 0.105)
  box(green, 1.12, 11.13, z, 2.24, 1.24, 0.09)
}
