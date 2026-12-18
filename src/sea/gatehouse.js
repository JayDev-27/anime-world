import { gold, iron, pi } from './kit.js'

const stone = 0xf4f5ee,
  cool = 0xabbfca,
  green = 0x138058,
  blue = 0x21577d

// Window coordinates refer to the sill and the springing line of the arch.
function lancet(k, x, y, z, w, h, trim = stone) {
  const { box, post, part } = k
  box(blue, x, y + h / 2, z, w, h, 0.23)
  post(blue, x, y + h, z, w, 0.22, w, 0, pi / 2)
  part('arch', trim, x, y + h, z + 0.12, w * 1.06, w * 1.06, 2.9)
  for (const s of [-1, 1]) {
    box(trim, x + s * w * 0.53, y + h / 2, z + 0.12, w * 0.078, h, 0.34)
    box(iron, x + s * w * 0.27, y + h * 0.54, z + 0.128, 0.064, h * 1.08, 0.06)
  }
  box(cool, x, y, z, w * 1.26, 0.25, 0.61)
  box(stone, x, y + h * 0.5 + w * 0.23, z + 0.14, 0.082, h + w * 0.46, 0.075)
}

function lantern(k, x, y, z, r) {
  const { post, ball, part } = k
  post(stone, x, y + 1.48 * r, z, r * 2, r * 3, r * 2)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    k.box(
      blue,
      x + Math.sin(a) * r,
      y + 1.61 * r,
      z + Math.cos(a) * r,
      r * 0.32,
      r * 1.54,
      r * 0.09,
      a,
    )
  }
  post(gold, x, y + 3 * r, z, 2.36 * r, 0.27 * r, 2.36 * r)
  ball(cool, x, y + 3.14 * r, z, 2.19 * r, 1.9 * r, 2.19 * r)
  part('cone', gold, x, y + 4.56 * r, z, 0.48 * r, 1.61 * r, 0.48 * r)
}

export function gatehouse(k, flag) {
  const { box, post, part, ball, sign, rand, pick } = k
  for (const [y, w, h, z, depth] of [
    [27, 42, 12, 11.5, 11],
    [39, 33, 12, 11, 10],
    [51, 21, 4, 11, 9],
  ]) {
    box(stone, 0, y + h / 2, z, w, h, depth)
    for (const s of [-1, 1]) {
      box(cool, 0, y + 0.1, z, w + 2, 0.53, depth + 1.53)
      post(stone, s * (w / 2 - 0.8), y + h / 2, z + depth / 2, 1.01, h, 1.01)
      lantern(k, s * (w / 2 - 0.8), y + h, z + depth / 2 - 0.32, 0.91)
    }
    box(gold, 0, y + h - 0.78, z, w + 0.65, 0.17, depth + 0.67)
    box(stone, 0, y + h - 0.31, z, w + 1.5, 0.64, depth + 1.22)
    for (let j = 0; j < w; j += 2)
      box(stone, j - w / 2 + 1, y + h - 1.1, z + depth / 2, 0.56, 0.74, 0.88)
  }
  for (const s of [-1, 0, 1]) {
    const x = 12.43 * s
    box(gold, x, 33.03, 17.12, 11.57, 9.63, 0.4)
    box(green, x, 33.03, 17.34, 10.91, 9.04, 0.12)
    for (const a of [-1, 1]) lancet(k, x + a * 4.19, 32.1, 17.49, 0.76, 2.34, gold)
    lancet(k, x, 28.37, 17.61, s ? 4.41 : 5.84, 4.32)
  }
  for (let j = -4; j <= 4; j++) lancet(k, j * 3.05, 39.76, 16.16, 1.46, 3.01)
  sign('ENIES LOBBY', 0, 46.61, 16.24, 27.3, 4.73, 0, '#f1f3ee', '#182e47')
  for (let i = -2; i <= 2; i++) lancet(k, i * 3.36, 51.47, 15.62, 1.18, 1.63, gold)
  lantern(k, 0, 54.91, 11, 1.79)
  flag(0, 64, 11)
  for (const y of [27.61, 39.3]) {
    const w = y < 30 ? 44 : 34
    box(stone, 0, y, 17.32, w, 0.41, 4.3)
    box(stone, 0, y + 1.14, 19.32, w, 0.17, 0.26)
    for (let i = -w / 2; i <= w / 2; i++) {
      const postWidth = i % 4 === 0 ? 0.48 : 0.16
      box(stone, i, y + 0.63, 19.32, postWidth, 1.19, postWidth)
    }
  }
  post(gold, 0, 25.5, 18.63, 3.47, 0.36, 3.47, 0, pi / 2)
  post(0x6dc4db, 0, 25.5, 18.86, 3.02, 0.18, 3.02, 0, pi / 2)
  for (let i = 0; i < 12; i++)
    box(
      stone,
      1.28 * Math.sin((i * pi) / 6),
      25.5 + 1.28 * Math.cos((i * pi) / 6),
      19,
      0.107,
      0.25,
      0.09,
      0,
      0,
      (-i * pi) / 6,
    )
  k.beam(iron, [0, 25.5, 19.13], [0, 26.76, 19.13], 0.102)
  k.beam(iron, [0, 25.5, 19.14], [-0.91, 25.76, 19.14], 0.139)
  ball(gold, 0, 25.5, 19.24, 0.33, 0.33, 0.28)
  for (const s of [-1, 1]) {
    flag(16.32 * s, 39.7, 17)
    for (let j = 0; j < 3; j++) lancet(k, s * (12.4 + j * 5.07), 14.13, 18.91, 1.77, 4.04, gold)
    for (let j = 0; j < 25; j++) {
      const x = s * (10.75 + 1.18 * rand()),
        z = 21.46 + j * 2.07
      part('cone', 0x8b826b, x, 0.36, z, 7.16, 4.05, 5.13, 0, pi)
      for (let t = 0; t < 3; t++) {
        const w = 1.22 + rand() * 1.64
        part(
          'grove',
          pick([0x5b9c33, 0x98bf37, 0x437934]),
          x + s * rand() * 1.56,
          2.25 + rand() * 1.07,
          z + rand(),
          w,
          0.8 + rand() * 1.61,
          w,
          j + t,
        )
      }
    }
    for (let j = 0; j < 6; j++) {
      const z = 25 + j * 8.43
      post(stone, 8.35 * s, 3.28, z, 0.67, 1.58, 0.67)
      post(gold, 8.35 * s, 4.08, z, 0.84, 0.13, 0.84)
      ball(stone, 8.35 * s, 4.41, z, 0.66, 0.66, 0.66)
    }
  }
  for (let j = 0; j < 48; j++) {
    const z = 20.53 + 1.073 * j
    box(j % 2 ? 0xbac4c2 : 0xb2b8b6, 0, 2.545, z, 15.79, 0.021, 0.046)
    for (const s of [-1, 1]) box(0xb59a65, s * 6.56, 2.546, z, 0.141, 0.025, 1.066)
  }
}

// The rear sentry island begins behind the guard chain, outside the walking grid.
export function rearKeep(k, tower, flag) {
  const { box, post, part, ball, rand } = k
  post(0x807968, 0, -6, -347, 94, 16, 70)
  post(0x81b94b, 0, 1.43, -347, 95, 2, 71)
  box(stone, 0, 18, -343, 55, 32, 32)
  box(stone, 0, 38, -344, 27, 14, 27)
  for (const side of [-1, 1]) {
    tower(side * 26, -330, 5.86, 43)
    tower(side * 13, -346, 3.41, 51)
    for (let i = 0; i < 19; i++) {
      const a = ((i + 0.5) * pi) / 19
      const x = side * (35 + 7 * rand()) * Math.sin(a)
      if (Math.abs(x) > 9)
        part(
          'grove',
          i % 2 ? 0x6eaa3b : 0x468741,
          x,
          2.4,
          -347 + 28 * Math.cos(a),
          5,
          3 + rand() * 3,
          5,
          i,
        )
    }
    for (let j = 0; j < 3; j++) lancet(k, side * (10 + j * 4.17), 9, -326.8, 2.26, 10)
    box(blue, side * 3.46, 11, -326.81, 6.83, 18, 0.41)
    for (let j = 0; j < 6; j++) box(iron, side * (0.31 + j * 1.22), 11, -326.56, 0.14, 18, 0.13)
  }
  post(blue, 0, 20, -326.82, 13.68, 0.36, 13.68, 0, pi / 2)
  part('arch', gold, 0, 20, -326.52, 14, 14, 6)
  ball(gold, 0, 15, -326.21, 3, 3, 0.72)
  for (let i = -2; i <= 2; i++) lancet(k, i * 4.31, 34.85, -330.36, 2.17, 5.27)
  box(stone, 0, 33.43, -343, 56.72, 1.2, 33.65)
  flag(0, 45, -344)
}
