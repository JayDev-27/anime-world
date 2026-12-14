import { facade, furniture, pitch } from './districts.js'
import { randomAt } from './valley.js'

const wood = 0x744136
const beam = 0x482c2c
const cedar = 0xbc7547
const paper = 0xffdf9d
const glazes = [0x468790, 0xf6dbaf, 0x304b75, 0xbb5235, 0x72ac98]

function interior(add, box, room) {
  const { z, furnishing } = room
  const tea = z === 0
  function pot(x, y, z, size, color) {
    add('round', color, x, y + size * 0.45, z, size, size, size)
    add('hoop', color, x, y + size * 0.9, z, size * 0.57, size * 0.3, size * 0.57)
    add('hoop', 0xffd285, x, y + size * 1.03, z, size * 0.63, size * 0.07, size * 0.63)
    add('hoop', beam, x, y + size * 1.07, z, size * 0.47, size * 0.02, size * 0.47)
  }

  box(beam, 16, 1.53, z, 6, 0.11, 6.8)
  for (let i = 0; i < 20; i++) {
    box(i % 3 ? 0xbd8051 : 0xca915e, 16, 1.6, z + (i - 9.5) * 0.34, 6, 0.04, 0.332)
  }
  for (const sign of [-1, 1]) {
    box(0xe9bb89, 16, 2.9, z + sign * 3.34, 6, 2.8, 0.22)
    box(wood, 16, 1.81, z + sign * 3.2, 6, 0.38, 0.1)
    for (const x of [13.28, 15, 17, 18.78]) {
      box(wood, x, 2.92, z + sign * 3.15, 0.16, 2.7, 0.16)
    }
    box(beam, 16, 3.02, z + sign * 3.16, 3.69, 1.65, 0.08)
    add('paper', paper, 16, 3.02, z + sign * 3.1, 3.5, 1.48, 0.03)
    for (let i = -5; i <= 5; i++) box(wood, 16 + i * 0.31, 3.02, z + sign * 3.07, 0.04, 1.48, 0.05)
    for (let i = -1; i <= 1; i++) box(wood, 16, 3.02 + i * 0.36, z + sign * 3.07, 3.5, 0.04, 0.05)
  }
  box(0xe1ac78, 18.88, 2.9, z, 0.24, 2.8, 6.9)
  box(beam, 16, 4.27, z, 6, 0.21, 6.9)
  for (let i = -2; i <= 2; i++) {
    box(wood, 16 + i * 1.2, 4.07, z, 0.19, 0.2, 6.4)
  }
  for (const sign of [-1, 1]) {
    const dz = z + sign * 1.66
    box(beam, 15.4, 4.03, dz, 0.035, 0.25, 0.035)
    add('shade', 0xffb754, 15.4, 3.68, dz, 0.47, 0.48, 0.47)
    for (const y of [3.43, 3.93]) add('hoop', beam, 15.4, y, dz, 0.48, 0.045, 0.48)
  }
  for (const { kind, x, z: centre, w, d } of furniture(room)) {
    if (kind === 'shelf') {
      for (const offset of [-2.85, -0.96, 0.96, 2.85]) box(wood, x, 2.71, centre + offset, w, 2.2, 0.11)
      box(beam, x, 1.88, centre, w - 0.03, 0.52, d)
      for (let i = 0; i < 4; i++) {
        const y = 2.1 + i * 0.55
        box(wood, x, y, centre, w, 0.08, d)
        if (i === 3) break
        for (let j = -4; j <= 4; j++) {
          const size = 0.2 + randomAt(i, j, 251 + z) * 0.21
          const dz = centre + j * 0.62
          if (tea && i !== 1) {
            add('hoop', j % 2 ? 0x48735b : 0xb64430, x, y + 0.04 + size / 2, dz, 0.28, size, 0.28)
            add('hoop', 0xedaf52, x, y + 0.04 + size, dz, 0.29, 0.04, 0.29)
            box(paper, x - 0.14, y + 0.18, dz, 0.02, 0.14, 0.12)
          } else pot(x, y + 0.04, dz, size, glazes[(j + 5 + i * 2) % 5])
        }
      }
      continue
    }
    const y = tea ? 2.04 : 2.39
    box(wood, x, y - 0.08, centre, w, 0.16, d)
    for (const a of [-1, 1]) {
      box(beam, x + a * (w / 2 - 0.19), (y + 1.5) / 2, centre, 0.16, y - 1.6, d - 0.15)
      if (tea) {
        box(0x3e635d, x + a * 0.72, 1.64, centre, 1.4, 0.027, d + 0.8)
        box(0xe2c284, x + a * 0.72, 1.658, centre, 1.33, 0.016, d + 0.68)
      }
    }
    box(furnishing, x, y + 0.01, centre, w * 0.75, 0.02, d * 0.77)
    if (kind === 'bench') {
      for (const offset of [-0.7, 0, 0.7]) box(0x457874, x + offset, y + 0.09, centre, 0.59, 0.14, 0.56)
    } else if (tea) {
      pot(x, y + 0.02, centre, 0.26, 0x315a52)
      for (const a of [-1, 1]) {
        add('hoop', paper, x, y + 0.09, centre + a * 0.32, 0.16, 0.14, 0.16)
        add('hoop', 0x8b6235, x, y + 0.16, centre + a * 0.32, 0.13, 0.01, 0.13)
      }
    } else {
      for (let j = -1; j <= 1; j++) pot(x + 0.64 * j, y + 0.02, centre, j ? 0.41 : 0.62, glazes[j + 2])
    }
  }
}

function tiledRoof(add, box, x, z, edge, roof) {
  const angle = Math.atan(pitch)
  const scale = Math.hypot(1, pitch)
  const peak = edge + 3.8 * pitch
  for (const s of [-1, 1]) {
    const roll = -s * angle
    box(beam, x + s * 1.9, peak - 1.9 * pitch - 0.2, z, 3.8 * scale, 0.25, 7.6, roll)
    for (let row = 0; row < 10; row++) {
      const dx = (row + 0.5) * 0.38
      box(row % 2 ? roof : 0x41536a, x + s * dx, peak - dx * pitch - 0.055, z,
        0.44, 0.106, 7.64, roll - s * 0.03)
    }
    for (let i = -12; i <= 12; i++) {
      const dz = z + i * 0.31
      add('tile', i % 3 ? 0x536880 : 0x4b6074, x + s * 1.9, peak - 1.9 * pitch, dz,
        0.115, 3.81 * scale, 0.115, roll + Math.PI / 2)
    }
    // Close both triangular ends beneath the ridge.
    for (const end of [-1, 1]) {
      box(wood, x + s * 1.89, peak - 1.89 * pitch - 0.19, z + end * 3.76,
        3.8 * scale, 0.2, 0.13, roll)
    }
    add('gable', wood, x, edge + 0.52, z + s * 3.38, 6.3, 1.44, 0.24)
  }
  box(roof, x, peak - 0.04, z, 0.39, 0.32, 7.88)
  for (const s of [-1, 1]) add('hoop', 0xd8a548, x, peak, z + s * 3.95, 0.22, 0.035, 0.22, Math.PI / 2, Math.PI / 2)
}

export function shop(add, box, lantern, side, z) {
  const { home, room, edge, roof, cloth, plaster, slats, offset } = facade(side, z)
  const x = side * 16
  const front = side * 13
  const bottom = room ? 4.18 : 1.5
  box(plaster, x, (bottom + edge) / 2, z, 6, edge - bottom, 6.9)
  if (room) interior(add, box, room)
  for (const dz of [-3.4, -1.25, 1.25, 3.4]) {
    box(wood, front, (edge + 1.5) / 2, z + dz, 0.32, edge - 1.5, 0.18)
  }
  for (const y of [4.1, 4.8, edge - 0.2]) box(wood, x, y, z, 6.28, 0.18, 7.05)
  for (const dz of [-2.25, 0, 2.25]) {
    const door = dz === 0
    const h = door ? 2.46 : 1.58
    if (room && !door) {
      box(plaster, 13.08, 2.87, z + dz, 0.22, 2.72, 2.35)
      box(wood, 13.21, 2.89, z + dz, 0.08, 1.35, 1.72)
      add('paper', paper, 13.26, 2.89, z + dz, 0.03, 1.19, 1.56)
      for (let i = -2; i <= 2; i++) box(wood, 13.29, 2.89, z + dz + i * 0.26, 0.04, 1.2, 0.04)
      box(wood, 13.29, 2.89, z + dz, 0.05, 0.06, 1.6)
      box(wood, 13.22, 2.9, z + Math.sign(dz) * 1.12, 0.16, 2.72, 0.19)
      box(wood, 13.22, 1.84, z + dz, 0.14, 0.41, 2.4)
    }
    if (!room || !door) box(beam, front, 4 - h / 2, z + dz, 0.22, h, 1.95)
    if (home && dz === offset * 2.25) continue
    add('paper', paper, front, 5.72, z + dz, 0.22, 1.32, 1.85)
    for (let i = 0; i <= slats; i++) {
      const p = z + dz + (i / slats - 0.5) * 1.72
      if (!room || !door) box(0xad6741, 12.86 * side, 4 - h / 2, p, 0.07, h, 0.065)
      box(wood, 12.86 * side, 5.72, p, 0.07, 1.32, 0.08)
    }
    box(wood, 12.86 * side, 5.72, z + dz, 0.08, 0.07, 1.91)
  }

  box(roof, 12.36 * side, 4.4, z, 1.82, 0.17, 7.3, side * 0.22)
  box(wood, 11.55 * side, 4.16, z, 0.12, 0.15, 7.26)
  if (home) {
    box(wood, front - 0.69, 5.91, z, 0.055, 0.055, 5.8)
    for (let i = -1; i <= 1; i++) {
      box(i ? cloth : 0xfceacc, front - 0.71, 5.48, z + i * 0.95 + offset, 0.04, i ? 1.04 : 0.86, 0.82)
    }
    for (const dz of [-2.85, 2.85]) box(wood, front - 0.34, 5.91, z + dz, 0.76, 0.08, 0.09)
  } else {
    for (let i = -2; i <= 2; i++) {
      box(cloth, 12.45 * side, 3.97, z + i * 0.47, 0.05, 0.43, 0.445)
      box(0xffe8bb, 12.415 * side, 3.8, z + i * 0.47, 0.03, 0.035, 0.44)
    }
    for (const sign of [-1, 1]) {
      const at = z + sign * 0.47
      if (room && room.z === 0) {
        // A tea bowl with two wisps of steam.
        add('trunk', paper, 12.4, 3.94, at, 0.04, 0.12, 0.26, Math.PI)
        box(paper, 12.4, 3.86, at, 0.05, 0.04, 0.13)
        for (const s of [-1, 1]) box(paper, 12.4, 4.07, at + s * 0.047, 0.025, 0.085, 0.028, 0.24, Math.PI / 2)
      } else {
        add('hoop', paper, 12.41 * side, 3.96, at, 0.26, 0.05, 0.26, Math.PI / 2)
        if (room) {
          box(paper, 12.41, 4.06, at, 0.05, 0.1, 0.14)
          box(paper, 12.41, 4.116, at, 0.05, 0.03, 0.18)
        }
      }
    }
  }
  box(cedar, side * 12.62, 1.554, z, 0.8, 0.132, 6.78)
  for (const sign of [-1, 1]) {
    if (!home || sign === offset) lantern(side * 11.7, 3.54, z + sign * 1.7)
    const planter = z + sign * 2.75
    if (sign !== offset && !room) {
      for (let i = -1; i <= 1; i++) {
        const y = 1.54 + (i ? 0.29 : 0.72)
        box(cedar, side * 12, y, planter + i * 0.3, 0.56, 0.45, 0.59)
        box(wood, side * 12, y + 0.14, planter + i * 0.3, 0.59, 0.05, 0.62)
      }
    } else {
      box(wood, side * 12, 1.76, planter, 0.53, 0.46, 1.22)
      for (let j = -1; j <= 1; j++) {
        add('stone', 0x498232, side * 12, 2, planter + j * 0.38, 0.59, 0.43, 0.56)
        add('round', j ? 0xffba2e : 0xfc6a3f, side * 11.9, 2.21, planter + j * 0.38, 0.21, 0.18, 0.21)
      }
    }
  }
  tiledRoof(add, box, x, z, edge, roof)
}
