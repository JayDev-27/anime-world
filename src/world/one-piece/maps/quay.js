import { gold, cream, pi, brick, green, iron } from './kit.js'
const wood = 0x764432,
  bronze = 0x233443,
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

// The harbour quay carried high over a canal mouth, between two solid ramps.
export function quayArch(k, { x: center, half, span }) {
  const { box, post, ball, beam } = k
  const rise = (u) => 1.95 * (1 - (u / span) ** 2)
  const tilt = (u) => -Math.atan((3.9 * u) / (span * span))
  for (let i = -2 * span; i <= 2 * span; i++) {
    const u = i * 0.5,
      x = center + u,
      y = rise(u),
      a = tilt(u)
    const over = Math.abs(u) < half
    box(0xe3c9a2, x, 2.47 + y, 85, 0.54, 0.14, 16.9, 0, 0, a)
    // A solid ramp stands on the quay. Over the water the deck is a thin vault.
    if (over) box(0x785a46, x, 2.23 + y, 85, 0.56, 0.36, 16.8, 0, 0, a)
    else if (y > 0.05) box(0xac8970, x, 2.42 + y / 2, 85, 0.51, y, 16.7)
    for (const [z, out] of [
      [76.72, -1],
      [93.28, 1],
    ]) {
      if (over) {
        // Voussoirs on both faces, with a bead course and a dark shadow line.
        box(i % 2 ? 0xc9a278 : 0xe4c09c, x, 2.02 + y, z, 0.535, 0.62, 0.44, 0, 0, a)
        box(0x956b50, x, 2.29 + y, z + out * 0.22, 0.56, 0.08, 0.06, 0, 0, a)
      }
      box(cream, x, 2.45 + y, z + out * 0.1, 0.56, 0.17, 0.5, 0, 0, a)
      post(cream, x, 2.98 + y, z, 0.13, 0.92, 0.13)
      ball(cream, x, 2.96 + y, z, 0.24, 0.4, 0.24)
      box(0xe6dcc6, x, 3.47 + y, z, 0.56, 0.18, 0.36, 0, 0, a)
    }
    if (over && i % 4 === 0) box(wood, x, 2.02 + y, 85, 0.24, 0.2, 16.2, 0, 0, a)
  }
  for (const s of [-1, 1]) {
    // Stone cutwaters, the ends of the ramps and warm lanterns to steer by.
    box(0xac8970, center + s * (half + 0.12), 1.05, 85, 0.36, 3.9, 16.8)
    for (const z of [76.72, 93.28]) {
      const x = center + s * (half + 0.2)
      box(0xd1a982, x, 1.05 + rise(half) / 2, z, 1, 3 + rise(half), 0.86)
      for (let j = 0; j < 6; j++) box(cream, x, 0.4 + j * 0.43, z, 1.02, 0.08, 0.9)
      const end = center + s * span
      box(cream, end, 3.05, z, 0.56, 1.24, 0.56)
      box(gold, end, 3.7, z, 0.62, 0.07, 0.62)
      ball(gold, end, 3.92, z, 0.36, 0.36, 0.36)
    }
    for (const z of [79, 85, 91]) {
      const x = center + s * (half - 0.16)
      beam(wood, [x, 1.2, z], [x - s * 1.1, 1.92 + rise(half - 1.3), z], 0.2)
      ball(0xffcf69, x - s * 0.2, 1.17, z + 0.3, 0.25, 0.51, 0.25)
      for (const y of [0.87, 1.46]) post(iron, x - s * 0.2, y, z + 0.3, 0.31, 0.1, 0.31)
    }
  }
  // The city's compass over the seaward keystone.
  for (const [z, out] of [
    [76.6, -1],
    [93.4, 1],
  ]) {
    box(cream, center, 3.95, z, 1.22, 1.06, 0.42)
    post(gold, center, 3.98, z + out * 0.23, 1.02, 0.12, 1.02, 0, pi / 2)
    post(green, center, 3.98, z + out * 0.31, 0.86, 0.12, 0.86, 0, pi / 2)
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      box(
        gold,
        center + 0.21 * Math.sin(a),
        3.98 + 0.21 * Math.cos(a),
        z + out * 0.38,
        0.05,
        0.3,
        0.03,
        0,
        0,
        -a,
      )
    }
  }
}
