import { cream, gold, iron, pi } from './kit.js'
import { office, house } from './landmark-plots.js'
import { star } from './landmarks.js'

const sides = [-1, 1],
  red = 0xae2832,
  blue = 0x17627a
function cog(k, x, y, z, r) {
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8
    k.box(iron, x + r * Math.sin(a), y + r * Math.cos(a), z, 0.22 * r, 0.32 * r, 0.19, 0, 0, -a)
    if (i % 2 === 0) k.beam(gold, [x, y, z], [x + r * Math.sin(a), y + r * Math.cos(a), z], 0.114)
  }
  for (const a of [0, pi]) k.part('arch', iron, x, y, z, 1.88 * r, 1.88 * r, 2.45, 0, 0, a)
  k.post(red, x, y, z, 0.48 * r, 0.37, 0.48 * r, 0, pi / 2)
  k.post(gold, x, y, z + 0.19, 0.24 * r, 0.11, 0.24 * r, 0, pi / 2)
}
export function landmarkFixture(k, b) {
  const { box, post, ball, part, beam } = k
  const { x, z, type } = b
  if (type === 'globe') {
    post(iron, x, 0.13, z, 1.33, 0.22, 1.33)
    post(gold, x, 0.42, z, 0.23, 0.65, 0.23)
    ball(blue, x, 1.52, z, 1.43, 1.43, 1.43)
    for (let i = 0; i < 41; i++) {
      const a = i * 2.4,
        t = Math.sin(i * 0.91) * 0.92
      if (Math.sin(2 * a) * t < -0.02) continue
      const r = Math.sqrt(1 - t * t) * 0.693
      ball(0x76a965, x + r * Math.sin(a), 1.52 + 0.693 * t, z + r * Math.cos(a), 0.23, 0.16, 0.22)
    }
    for (const a of [0, pi]) {
      part('arch', gold, x, 1.52, z, 1.68, 1.68, 0.67, 0, 0, a)
      part('arch', gold, x, 1.52, z, 1.58, 1.58, 0.48, 0, pi / 2, a)
    }
  } else if (type === 'engine') {
    box(iron, x, 0.2, z, 4.21, 0.4, 1.51)
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.68
      post(i % 2 ? red : blue, u, 1.32, z - 0.23, 0.65, 1.92, 0.65)
      for (const y of [0.49, 2.18]) post(gold, u, y, z - 0.23, 0.69, 0.19, 0.69)
      beam(iron, [u, 2.32, z - 0.23], [u, 2.78, z - 0.23], 0.16)
    }
    box(iron, x, 2.8, z - 0.23, 3.33, 0.23, 0.36)
    cog(k, x - 0.68, 1.45, z + 0.54, 0.91)
    cog(k, x + 0.99, 1.17, z + 0.54, 0.63)
  } else if (type === 'salvage') {
    for (const s of sides) {
      const u = x + s * 0.68
      post(red, u, 0.68, z, 1.18, 1.36, 1.18)
      for (const y of [0.11, 0.68, 1.29]) post(iron, u, y, z, 1.22, 0.1, 1.22)
      for (let i = -2; i <= 2; i++) {
        const v = u + i * 0.16
        post(blue, v, 1.59, z, 0.151, 0.46, 0.151)
        post(cream, v, 1.57, z, 0.156, 0.14, 0.156)
        post(blue, v, 1.88, z, 0.079, 0.14, 0.079)
        post(gold, v, 1.96, z, 0.086, 0.032, 0.086)
      }
    }
  } else return false
  return true
}

function officeFittings(k, plan, height) {
  const { box, beam, ball, post, part, sign } = k
  const { wood, trim, depth } = plan
  const desk = plan.blocks.find((b) => b.type === 'counter')
  const { x, z } = desk
  box(wood, x, 0.43, z, desk.w, 0.86, desk.d)
  for (let i = -2; i <= 2; i++) {
    const u = x + i * 0.728
    box(trim, u, 0.44, z + 0.589, 0.65, 0.68, 0.05)
    box(wood, u, 0.45, z + 0.626, 0.56, 0.58, 0.036)
    ball(gold, u, 0.64, z + 0.66, 0.085, 0.085, 0.06)
  }
  box(wood, x, 0.873, z, desk.w + 0.12, 0.13, desk.d + 0.12)
  for (const y of [0.11, 0.84]) box(gold, x, y, z + 0.646, desk.w, 0.043, 0.044)
  sign('MAYOR', x, 0.39, z + 0.662, 0.93, 0.24, 0, '#173c42')
  for (const s of sides) {
    for (let j = 0; j < 4; j++)
      post(cream, x + s * 1.54, 0.993 + j * 0.091, z, 0.089, 0.78, 0.089, 0, pi / 2)
    for (let j = 0; j < 7; j++) {
      const u = x + s * (1.31 + j * 0.142)
      post(j % 2 ? 0x762b32 : red, u, 2.17, -depth + 0.46, 0.218, 3.99, 0.218)
      post(gold, u, 1.64, -depth + 0.46, 0.223, 0.14, 0.223)
    }
  }
  // Tall sash behind the mayor's desk, with the canal skyline in relief.
  box(wood, x, 2.24, -depth + 0.21, 3.65, 3.89, 0.16)
  box(0x98dced, x, 2.24, -depth + 0.31, 3.39, 3.62, 0.08)
  for (let i = -6; i <= 6; i++) {
    const h = 0.66 + 0.31 * Math.cos(i * 2.7)
    box(i % 2 ? cream : 0xd0976b, x + i * 0.22, 0.63 + h / 2, -depth + 0.38, 0.22, h, 0.05)
    part('gable', red, x + i * 0.22, 0.63 + h, -depth + 0.38, 0.23, 0.18, 0.064)
  }
  for (let i = -2; i <= 2; i++) {
    box(cream, x + 0.64 * i, 2.26, -depth + 0.46, 0.053, 3.64, 0.065)
    box(cream, x, 2.26 + 0.84 * i, -depth + 0.46, 2.64, 0.048, 0.065)
  }
  // Carpet sits above the checked tiles and below the contact shadows.
  box(0x88222d, -0.48, 0.023, 0.19, 4.14, 0.015, 8.62)
  for (const s of sides) {
    box(gold, -0.48 + s * 1.93, 0.032, 0.19, 0.056, 0.003, 8.33)
    box(gold, -0.48, 0.032, 0.19 + s * 4.15, 3.88, 0.003, 0.053)
    for (let j = -17; j <= 17; j++)
      box(cream, -0.48 + s * 1.78, 0.033, 0.19 + j * 0.229, 0.09, 0.004, 0.09, pi / 4)
  }
  post(gold, -3.98, height - 0.73, 1.25, 0.065, 1.46, 0.065)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4,
      u = -3.98 + 0.85 * Math.sin(a),
      v = 1.25 + 0.85 * Math.cos(a)
    beam(gold, [-3.98, height - 1.34, 1.25], [u, height - 1.5, v], 0.053)
    ball(0xffd687, u, height - 1.33, v, 0.28, 0.41, 0.28)
  }
}

export function landmarkRoom(k, plan, height) {
  const { box, post, sign, beam } = k
  const { id } = plan.address
  if (id === office.id) {
    officeFittings(k, plan, height)
  } else if (id === house.id) {
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.94
      star(k, x, 3.64, -plan.depth + 0.37, 0.36, i % 2 ? red : blue)
    }
    sign('COLA', -2.23, 2.58, -0.32, 1.42, 0.51, pi / 2, '#aa2535')
    for (const z of [-3.21, 2.91]) {
      box(blue, 0, height - 0.44, z, 14.5, 0.22, 0.29)
      for (let i = -6; i <= 6; i++) {
        box(i % 2 ? gold : iron, i * 0.48, height - 0.43, z + 0.16, 0.29, 0.21, 0.038, 0, 0, 0.43)
      }
    }
  } else if (id === 523) {
    // Two rails and a travelling hoist follow the drydock, never the walking lane.
    const hull = plan.blocks.find((b) => b.type === 'drydock')
    for (const s of sides) {
      const x = hull.x + s * 1.31
      box(iron, x, 4.56, 0, 0.21, 0.33, 9.08)
      for (let j = -8; j <= 8; j++)
        box(j % 2 ? gold : iron, x, 0.016, j * 0.399, 0.16, 0.017, 0.379)
      for (const z of [-3, 0, 3]) beam(iron, [x, 4.58, z], [x, height, z], 0.07)
      post(iron, x, 4.41, -1.46, 0.37, 0.28, 0.37, 0, 0, pi / 2)
    }
    box(gold, hull.x, 4.29, -1.46, 3.11, 0.41, 0.34)
    cog(k, hull.x, 4.21, -1.2, 0.41)
    sign('SLIP  01', hull.x, 3.52, 0.75, 2.07, 0.52, 0, '#832728')
    for (const s of sides) post(iron, hull.x + 0.86 * s, 4.04, 0.75, 0.03, 0.64, 0.03)
    for (let j = -5; j <= 5; j++) {
      const z = j * 0.51
      box(cream, -1.9, 0.014, z, 0.41, 0.012, 0.069)
      for (let i = 1; i <= 4; i++) box(gold, -1.96, 0.014, z + i * 0.102, 0.28, 0.012, 0.026)
    }
  }
}
