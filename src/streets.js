import { stairBase, riser, steps, stairTop, stepDepth, cap } from './districts.js'
import { randomAt } from './valley.js'

const wood = 0x824534
const beam = 0x522e2e
const paint = 0xbc3728
const ivory = 0xffdf9d

function backStair(box) {
  box(0x998773, 14.55, 1.5, -29.55, 15.1, 0.12, 3.1)
  for (let i = 0; i < steps; i++) {
    const z = -28 + stepDepth * (i + 0.5)
    const top = stairBase + (i + 1) * riser
    box(i % 2 ? wood : 0xa55d39, 21, top - riser / 2, z, 2.1, riser, stepDepth)
    box(0xd79057, 21, top - 0.018, z - stepDepth / 2, 2.12, 0.04, 0.052)
    if (i % 4 === 0) {
      for (const x of [20.04, 21.96]) box(beam, x, (top + 2.55) / 2, z, 0.14, top - 0.45, 0.14)
    }
  }
  for (const x of [20.04, 21.96]) {
    for (const h of [-0.23, 0.99]) {
      box(h < 0 ? beam : paint, x, (stairTop + stairBase) / 2 + h, -22,
        Math.hypot(12, stairTop - stairBase), 0.16, 0.16, Math.atan2(riser, stepDepth), -Math.PI / 2)
    }
  }
  box(wood, 20.6, stairTop - 0.11, -15, 2.9, 0.22, 2.01)
  for (const z of [-16, -14]) box(beam, 21.96, 5, z, 0.15, 7, 0.15)
  box(paint, 21.96, stairTop + 1, -15, 0.15, 0.15, 2.15)
  box(paint, 20.85, stairTop + 1, -14, 2.3, 0.15, 0.15)
  for (const centre of [-12, -20]) {
    box(beam, 16, cap - 0.54, centre, 3.2, 0.2, 1.24)
    box(wood, 16, cap - 0.33, centre, 2.66, 0.22, 1.24)
    box(beam, 16, cap - 0.17, centre, 2.06, 0.1, 1.23)
    for (let i = -2; i <= 2; i++) box(wood, 16, cap - 0.055, centre + i * 0.25, 2.1, 0.14, 0.24)
    for (const x of [15.15, 16.85]) box(0xd99e54, x, cap + 0.03, centre, 0.07, 0.05, 1.28)
  }
}

function court(add, box, lantern) {
  box(0xb88051, -16, 1.53, 0, 11.2, 0.08, 8.9)
  for (const r of [1.14, 3.14]) {
    const n = r > 2 ? 48 : 24
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n
      box(ivory, -16 + Math.cos(a) * r, 1.58, Math.sin(a) * r, 0.095, 0.012, 6.32 * r / n, 0, -a)
    }
  }
  for (const sign of [-1, 1]) {
    const z = sign * 4.36
    box(ivory, -16 + sign * 1.9, 1.58, 0, 0.11, 0.012, 1.4)
    for (const y of [1.82, 2.28]) box(wood, -16.6, y, z, 9.7, 0.16, 0.16)
    for (let i = 0; i < 5; i++) {
      const x = -21.4 + i * 2.4
      box(beam, x, 2.03, z, 0.19, 1.1, 0.19)
      box(ivory, x, 2.56, z, 0.2, 0.07, 0.2)
    }
    for (const x of [-20, -12]) {
      box(paint, x, 3.44, z, 0.14, 3.86, 0.14)
      box(beam, x, 5.11, z, 1.48, 0.12, 0.12)
      box(0xcc3d26, x, 3.92, z, 1.14, 2.32, 0.055)
      for (const y of [3, 4.88]) box(ivory, x, y, z, 1.14, 0.065, 0.08)
      box(ivory, x, 4, z, 0.57, 0.57, 0.09, Math.PI / 4)
      box(paint, x, 4, z, 0.29, 0.29, 0.1, Math.PI / 4)
    }
    lantern(-20.55, 3.7, sign * 2.85)
  }
  // Timber pavilion at the back of the practice circle.
  box(0xd7aa73, -21.25, 2.78, 0, 0.15, 2.52, 8.78)
  for (let i = -3; i <= 3; i++) box(beam, -21.07, 2.87, i * 1.42, 0.24, 2.76, 0.21)
  for (const y of [1.84, 3.78, 4.13]) box(wood, -21, y, 0, 0.29, 0.18, 8.92)
  box(0x31455b, -21, 4.36, 0, 1.77, 0.21, 9.25, -0.17)
  for (const s of [-1, 1]) {
    box(0x284554, -20.83, 3.14, 1.05 * s, 0.1, 1.9, 1.85)
    add('hoop', ivory, -20.76, 3.15, 1.05 * s, 0.76, 0.06, 0.76, Math.PI / 2)
    box(paint, -20.72, 3.15, 1.05 * s, 0.09, 0.38, 0.38, Math.PI / 4, Math.PI / 2)
  }
}

export function streets(add, box, lantern) {
  for (const side of [-1, 1]) {
    for (let i = -28; i < 28; i++) {
      const stone = randomAt(i, side) > 0.5 ? 0xac9984 : 0xb3a390
      for (const x of [7.9, 11.27]) {
        box(stone, side * x, 1.542, i + 0.5, 0.43, 0.035, 0.977)
      }
      for (let j = 0; j < 3; j++) {
        const x = side * (8.64 + j * 0.96)
        const tint = randomAt(i, j, side) > 0.55 ? 0xd5b797 : 0xcbae90
        box(tint, x, 1.537, i + 0.5, 0.931, 0.022, 0.968)
      }
    }
  }
  backStair(box)
  court(add, box, lantern)
}
