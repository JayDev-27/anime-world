import { keep } from './greens.js'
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
  const { box, post, ball, sign } = k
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
  }
  for (let j = 0; j < 48; j++) {
    const z = 20.53 + 1.073 * j
    box(j % 2 ? 0xbac4c2 : 0xb2b8b6, 0, 2.545, z, 12.9, 0.021, 0.046)
    for (const s of [-1, 1]) box(0xb59a65, s * 6.32, 2.546, z, 0.141, 0.025, 1.066)
  }
}

// An open vaulted passage connects the bridge to the seaward lawn.
export function rearKeep(k, tower, flag) {
  const { box, post, part } = k
  post(0x807968, 0, -6, -347, 94, 16, 70)
  part('disk', 0x72a831, 0, 1.52, keep.z, 2 * keep.rx, 2, 2 * keep.rz)
  box(stone, 0, 27, -343, 55, 14, 32)
  box(cool, 0, 2.52, -341, 13, 0.04, 45)
  for (let j = 0; j < 6; j++) {
    const z = -327.45 - j * 6.22
    part('arch', stone, 0, 11.1, z, 12.68, 14, 9.8)
    for (const side of [-1, 1]) {
      post(stone, side * 6.36, 6.8, z, 0.56, 8.6, 0.56)
      for (const y of [2.86, 10.95]) post(gold, side * 6.36, y, z, 0.83, 0.28, 0.83)
      box(iron, side * 6.08, 5.81, z, 0.66, 0.13, 0.191)
      part('glass', 0xffdda1, side * 5.78, 6.29, z, 0.47, 0.82, 0.47)
    }
  }
  box(stone, 0, 38, -344, 27, 14, 27)
  for (const side of [-1, 1]) {
    tower(side * 26, -330, 5.86, 43)
    tower(side * 13, -346, 3.41, 51)
    box(stone, side * 16.98, 11, -343, 21.04, 18, 32)
    box(green, side * 16.98, 12, -326.87, 19.98, 17, 0.18)
    for (let j = 0; j < 6; j++) {
      const z = -356 + 5.08 * j
      k.origin(side * 27.52, 0, z, (side * pi) / 2)
      lancet(k, 0, 6, 0.08, 1.51, 4.48)
      k.origin()
    }
    for (let j = 0; j < 3; j++) lancet(k, side * (10 + j * 4.17), 9, -326.8, 2.26, 10)
    for (const y of [3.1, 11.24, 19.81]) box(gold, side * 6.56, y, -326.88, 0.53, 0.32, 0.65)
  }
  post(blue, 0, 20, -326.82, 13.68, 0.36, 13.68, 0, pi / 2)
  part('arch', gold, 0, 20, -326.52, 14, 14, 6)
  k.ball(gold, 0, 23, -326.21, 3, 3, 0.72)
  for (let i = -2; i <= 2; i++) lancet(k, i * 4.31, 34.85, -330.36, 2.17, 5.27)
  box(stone, 0, 33.43, -343, 56.72, 1.2, 33.65)
  // Sea-facing elevation. Leave the central passage open to the back walk.
  k.origin(0, 0, -359, pi)
  for (const side of [-1, 1]) {
    box(green, 16.96 * side, 11.31, 0.09, 19.46, 16.63, 0.15)
    for (let j = 0; j < 4; j++) {
      const x = side * (9.54 + 4.98 * j)
      lancet(k, x, 5.93, 0.24, 2.72, 8.95)
      box(gold, x, 17.49, 0.23, 1.09, 1.09, 0.21, 0, 0, pi / 4)
    }
  }
  for (let j = -5; j <= 5; j++) lancet(k, j * 4.76, 22.41, 0.1, 2.32, 5.61)
  for (const y of [20.1, 31.16]) {
    box(cool, 0, y, 0, 55.93, 0.74, 1.21)
    box(gold, 0, y + 0.34, 0.18, 55.94, 0.14, 1.09)
  }
  for (let j = -2; j <= 2; j++) lancet(k, j * 4.31, 34.85, -1.4, 2.17, 5.27)
  k.origin()
  flag(0, 45, -344)
}
