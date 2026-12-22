import { ramenCounter } from './ramen.js'
import { buildings } from './city.js'
import { roofSeam } from './architecture.js'
import { color } from './build.js'
import { random } from './route.js'

const wood = 0x704129,
  dark = 0x432c24,
  metal = 0x485053
const stores = [
  '薬屋',
  '金物',
  '寿司',
  '豆腐',
  '花屋',
  '甘味',
  'お茶',
  '団子',
  '食堂',
  '風呂',
  '雑貨',
  '宿屋',
  '書店',
  '果物',
  'そば',
  'ラーメン',
  '茶屋',
  '旅館',
]
const eateries = ['寿司', 'そば', 'お茶', 'ラーメン', '甘味', '食堂']
// Food stalls serve across an open counter instead of a door.
export const counterShop = (a) =>
  eateries.includes(stores[Math.round(a.z / 9) + 4 + (a.x > 0 ? 9 : 0)])
export function market(b, kit) {
  const { part, pick, rng, box, beam } = b
  const { tank, paint, lantern } = kit
  function store(side, i) {
    const z = i * 9,
      x = side * 10.3
    const X = side * 6.1
    const h = buildings.find((a) => a.market && a.x === x && a.z === z).height
    const roof = pick([0x335a65, 0x358177, 0xc14a2d, 0xe08b2a, 0x7e3032, 0x435472])
    const wall = pick([0xf5dab5, 0xf9e9c9, 0xeeba76, 0xfad9aa, 0xf7e7ce])
    const accent = pick([0x334a5d, 0xad3623, 0xa23527, 0x346354])
    const name = stores[i + 4 + (side > 0 ? 9 : 0)]
    const dining = eateries.includes(name)
    const angle = (-side * Math.PI) / 2
    const front = (tint, d, y, offset, w, height, depth, m = 'plain') =>
      box(tint, X - side * d, y, z + offset, depth, height, w, m)
    // Recessed water channels under the eaves. Keep the raised lip inside
    // the existing shop footprint, away from the door interaction line.
    const edge = side * 4.31
    box(0x494039, edge, 0.036, z, 0.28, 0.044, 8.98, 'rock')
    for (let k = -7; k <= 7; k++) {
      const tone = [0x847263, 0x927d66, 0x998472, 0x7c7368][(k + 11 + i + 4) % 4]
      box(tone, side * 4.1, 0.055, z + k * 0.6, 0.18, 0.102, 0.583, 'rock')
      if (Math.abs(k) <= 1 || k === 6)
        for (const a of [-0.17, 0, 0.17])
          box(metal, edge, 0.09, z + k * 0.6 + a, 0.31, 0.043, 0.088)
    }
    // Individually bracketed downpipes and a copper rain collector.
    const end = z + 3.84
    part('pipe', 'plain', metal, side * 5.77, h * 0.52, end, 0.119, h - 0.37, 0.119)
    for (let y = 0.64; y < h; y += 1.7) {
      part('pipe', 'plain', 0x9c7754, side * 5.77, y, end, 0.16, 0.091, 0.16)
      box(dark, side * 5.94, y, end, 0.33, 0.065, 0.064, 'wood')
    }
    beam(metal, [side * 5.77, 0.38, end], [side * 5.46, 0.16, end], 0.121)
    for (const dz of [-3.52, 3.47]) {
      const xx = side * 4.65,
        zz = z + dz
      box(wood, xx, 0.28, zz, 0.51, 0.51, 0.94, 'wood')
      for (const y of [0.11, 0.48]) box(dark, xx, y, zz, 0.54, 0.056, 0.97, 'wood')
      box(0x352929, xx, 0.55, zz, 0.45, 0.035, 0.86, 'earth')
      for (let j = -2; j <= 2; j++) {
        const y = 0.57 + 0.06 * Math.cos(j + z)
        part(
          'bush',
          'leaf',
          j % 2 ? 0x789749 : 0x49683d,
          xx,
          y,
          zz + j * 0.17,
          0.21,
          0.33,
          0.24,
          j + z,
        )
        for (const a of [-1, 1]) {
          const tint = [0xf8b650, 0xf19186, 0xffe1ca][(i + 5) % 3]
          part(
            'rock',
            'plain',
            tint,
            xx + 0.13 * a,
            y + 0.29 + 0.042 * Math.sin(j * a),
            zz + j * 0.17,
            0.101,
            0.073,
            0.098,
            j,
          )
        }
      }
    }
    const ramen = name === 'ラーメン'
    if (ramen) {
      box(wall, x, (h + 3.18) / 2, z, 8.4, h - 3.18, 8.7, 'plaster')
      box(wall, 12.2, 1.6, z, 4.58, 3.2, 8.7, 'plaster')
    } else box(wall, x, h / 2, z, 8.4, h, 8.7, 'plaster')
    if (!ramen) box(0x897869, x, 0.38, z, 8.58, 0.76, 8.81, 'rock')
    // Projecting rafters, roof deck, ridge caps and a break in the roofline.
    box(dark, x, h - 0.09, z, 10.12, 0.25, 10, 'wood')
    part('hip', 'tile', roof, x, h, z, 10.4, 2.23, 10.1)
    box(roof, x, h + 2.19, z, 6.34, 0.22, 6.18, 'tile')
    for (const a of [-1, 1])
      for (const c of [-1, 1]) {
        roofSeam(beam, color(roof, 0.92), x, h, z, a * 5.2, c * 5.05, 2.23, 0.17)
      }
    for (let k = -9; k <= 9; k++) {
      const dx = k * 0.51
      for (const sign of [-1, 1]) {
        roofSeam(beam, color(roof, 0.95), x, h, z, dx, sign * 5.05, 2.23, 0.059)
        roofSeam(beam, color(roof, 0.95), x, h, z, sign * 5.2, dx, 2.23, 0.059)
      }
    }
    for (let k = -10; k <= 10; k++) front(wood, 0.37, h - 0.26, k * 0.46, 0.16, 0.21, 1.13, 'wood')
    if (i % 2 === 0) {
      tank(x, h + 2.33, z + 0.8, 1.06)
      tank(x - 1.96, h + 2.33, z + 0.74, 0.68)
    } else {
      box(wall, x, h + 3.12, z, 3.8, 2, 3.1, 'plaster')
      box(wood, x, h + 4.2, z, 4.04, 0.28, 3.35, 'wood')
      for (const a of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          box(metal, x + k, h + 3.3, z + 1.56 * a, 0.83, 1.11, 0.12)
          box(wood, x + k, h + 3.3, z + 1.64 * a, 0.06, 1.11, 0.09)
        }
        box(wood, x + 1.9 * a, h + 3.1, z, 0.19, 2, 3.24, 'wood')
        box(wood, x, h + 2.88, z + 1.57 * a, 3.83, 0.14, 0.41, 'wood')
      }
      box(roof, x, h + 4.37, z, 4.34, 0.12, 3.61, 'tile')
      beam(metal, [x - 1, h + 4.32, z], [x - 1, h + 5.38, z], 0.16)
    }
    for (const dz of [-4.29, 4.29]) {
      front(wood, 0.065, h / 2, dz, 0.22, h, 0.23, 'wood')
      for (let k = 0; k < 3; k++) {
        const xx = x + (k - 1) * 2.05
        box(0x494849, xx, h - 1.55, z + dz * 1.024, 1.16, 1.61, 0.14, 'window')
        for (const dx of [-0.52, 0, 0.52])
          box(wood, xx + dx, h - 1.55, z + dz * 1.043, 0.072, 1.72, 0.09)
        box(dark, xx, h - 2.46, z + dz * 1.048, 1.56, 0.16, 0.44)
        box(wood, xx, 2.05, z + dz * 1.034, 1.72, 2.83, 0.16, 'wood')
        box(0xaf763a, xx, 2.8, z + dz * 1.061, 1.43, 1.07, 0.08, 'window')
        for (let l = -4; l <= 4; l++)
          box(dark, xx + l * 0.16, 2.8, z + dz * 1.077, 0.052, 1.17, 0.08)
      }
      box(dark, x, 3.75, z + dz * 1.07, 8.68, 0.32, 0.9, 'wood')
      box(roof, x, 4.06, z + dz * 1.07, 8.82, 0.215, 1.27, 'tile', 0, Math.sign(dz) * 0.36)
    }
    for (let y = h - 1.6; y > 3.68; y -= 2.8) {
      front(wood, 0.071, y - 1.04, 0, 8.7, 0.18, 0.19, 'wood')
      for (const dz of [-2.32, 0, 2.32]) {
        front(dark, 0.065, y, dz, 2.03, 1.77, 0.16, 'wood')
        front(0x4a5d60, 0.161, y, dz, 1.84, 1.62, 0.05, i + dz * side > 0 ? 'window' : 'metal')
        for (let k = -2; k <= 2; k++)
          front(wood, 0.218, y, dz + k * 0.317, 0.048, 1.66, 0.085, 'wood')
        for (const delta of [-0.5, 0.48])
          front(wood, 0.21, y + delta, dz, 1.92, 0.069, 0.085, 'wood')
        front(0x815644, 0.21, y - 0.89, dz, 2.21, 0.12, 0.48, 'wood')
      }
      if (i % 3 !== 0 && y > 5.64) {
        front(wood, 0.44, y - 0.97, 0, 7.78, 0.11, 0.89, 'wood')
        front(dark, 0.85, y - 0.16, 0, 7.88, 0.092, 0.1, 'wood')
        for (let k = -13; k <= 13; k++)
          front(wood, 0.85, y - 0.58, k * 0.29, 0.056, 0.85, 0.07, 'wood')
      }
    }
    if (ramen) {
      ramenCounter(b, kit, z)
      return
    }
    front(wood, 0.22, 3.14, 0, 8.65, 0.29, 0.86, 'wood')
    front(dark, 0.06, 1.53, 0, 7.7, 2.97, 0.22)
    front(0x93532d, 0.31, 0.19, 0, 7.85, 0.29, 1.04, 'wood')
    for (const dz of [-3.67, -1.32, 1.32, 3.67]) {
      front(wood, 0.22, 1.62, dz, 0.21, 2.97, 0.36, 'wood')
      front(metal, 0.23, 0.55, dz, 0.25, 0.54, 0.41, 'metal')
    }
    for (const dz of [-2.5, 2.5]) {
      front(0xd79b5a, 0.19, 1.66, dz, 2.08, 2.06, 0.06, 'window')
      for (let j = -5; j <= 5; j++) front(dark, 0.263, 1.66, dz + j * 0.183, 0.052, 2.07, 0.08)
      for (let j = -2; j <= 2; j++) front(wood, 0.261, 1.65 + j * 0.37, dz, 2.1, 0.055, 0.07)
      front(wood, 0.28, 0.71, dz, 2.12, 0.83, 0.12, 'wood')
    }
    if (dining) {
      front(0x241f1c, 0.13, 1.37, 0, 2.6, 2, 0.1, 'window')
      for (let k = -4; k <= 4; k++) {
        const j = k * 0.24,
          tint = k % 2 ? 0xdccb9a : 0x728673
        part('pipe', 'plain', tint, X - side * 0.35, 1.5, j + z, 0.154, 0.32, 0.154)
        part('pipe', 'metal', tint, X - side * 0.35, 1.69, j + z, 0.076, 0.12, 0.076)
      }
      front(wood, 0.35, 1.3, 0, 2.55, 0.12, 0.48, 'wood')
      for (let k = 0; k < 7; k++) front(dark, 0.21, 1.95, (k - 3) * 0.36, 0.058, 0.63, 0.08)
      front(wood, 0.55, 0.67, 0, 2.64, 0.7, 0.79, 'wood')
      front(0xcc9052, 0.71, 1.034, 0, 2.93, 0.112, 0.98, 'wood')
      for (const offset of [-0.84, 0, 0.84]) {
        const x = X - side * 1.45
        part('pipe', 'wood', dark, x, 0.4, z + offset, 0.118, 0.54, 0.118)
        part('drum', 'plain', 0xa73321, x, 0.67, z + offset, 0.455, 0.115, 0.455)
        part('drum', 'metal', metal, x, 0.2, z + offset, 0.365, 0.075, 0.365)
        part('drum', 'plain', 0xd8cec5, X - side * 0.88, 1.16, z + offset, 0.227, 0.13, 0.227)
        part('drum', 'plain', 0x674422, X - side * 0.88, 1.226, z + offset, 0.19, 0.007, 0.19)
        beam(
          wood,
          [X - side * 0.88, 1.21, z + offset + 0.04],
          [X - side * 0.83, 1.46, z + offset + 0.12],
          0.013,
        )
      }
    } else
      for (let k = -5; k <= 5; k++) front(0x805037, 0.18, 1.26, k * 0.222, 0.16, 1.84, 0.08, 'wood')
    box(roof, X - side * 0.72, 3.38, z, 1.87, 0.14, 8.95, 'tile', 0, 0, 0.38 * side)
    front(dark, 1.56, 3.03, 0, 9.04, 0.129, 0.21, 'wood')
    for (let k = -18; k <= 18; k++) {
      beam(
        color(roof, 0.8),
        [X, 3.78, z + k * 0.243],
        [X - side * 1.55, 3.08, z + k * 0.243],
        0.057,
      )
    }
    for (let k = -2; k <= 2; k++)
      front(accent, 0.55, 2.58 + rng() * 0.035, k * 0.547, 0.53, 0.78, 0.054, 'plaster')
    front(dark, 0.68, 3.94, 0, 3.31, 0.93, 0.18, 'wood')
    if (dining)
      paint(name[0], X - side * 0.59, 2.57, z, 0.45, 0.45, angle, '#4e331a', '#ffdea4', true)
    paint(
      name === 'ラーメン' ? '一楽ラーメン' : name === '花屋' ? '山中花店' : name,
      X - side * 0.78,
      3.94,
      z,
      3.11,
      0.76,
      angle,
    )
    if (i % 2 === 0 || i === -1) {
      front(wood, 1.02, 5.7, 3.8, 0.14, 0.15, 2.1, 'wood')
      front(dark, 1.34, 4.38, 3.8, 0.19, 2.52, 0.98, 'wood')
      paint(name, X - side * 1.34, 4.38, z + 3.909, 0.82, 2.35, 0, '#ffe2b3', '#9d3021')
      paint(name, X - side * 1.34, 4.38, z + 3.691, 0.82, 2.35, Math.PI, '#ffe2b3', '#9d3021')
    }
    for (const dz of [-3.21, 3.21]) {
      if (dz > 0 && i % 2) continue
      lantern(X - side * 1.36, 2.52, z + dz, dining ? 1.38 : 0.94)
      front(wood, 1.36, 2.96, dz, 0.039, 0.3, 0.043)
    }
    if (i % 3 === 0) {
      for (let k = 0; k < 2; k++) {
        const x = X - side * 1.02,
          Z = z - 3.36 + k * 0.83
        part('drum', 'wood', wood, x, 0.58, Z, 0.78, 0.93, 0.78)
        for (let j = 0; j < 3; j++)
          part('drum', 'metal', metal, x, 0.26 + j * 0.31, Z, 0.82, 0.059, 0.82)
        part('drum', 'wood', 0xb68449, x, 1.066, Z, 0.713, 0.054, 0.713)
      }
    } else if (i % 3 === 1) {
      front(wood, 0.83, 0.62, -2.68, 2, 0.8, 0.71, 'wood')
      for (let k = 0; k < 8; k++) {
        const Z = z - 3.5 + k * 0.22
        part('bush', 'leaf', pick([0x749842, 0x537736]), X - side * 0.85, 1, Z, 0.29, 0.56, 0.32, k)
        part(
          'ball',
          'plain',
          pick([0xff866a, 0xffb563, 0xffdcc5]),
          X - side * 0.98,
          1.34 + rng() * 0.15,
          Z,
          0.16,
          0.16,
          0.16,
        )
      }
    } else
      for (let k = 0; k < 3; k++) {
        const dz = -3.7 + 0.65 * k
        front(0x93623b, 0.86, 0.55, dz, 0.583, 0.63, 0.6, 'wood')
        for (const y of [0.33, 0.72]) front(wood, 0.88, y, dz, 0.62, 0.087, 0.65)
        for (let l = 0; l < 7; l++) {
          part(
            'ball',
            'plain',
            pick([0xe28320, 0xc04821, 0xbdba4e]),
            X - side * (0.73 + rng() * 0.27),
            0.91,
            z + dz - 0.2 + rng() * 0.4,
            0.165,
            0.183,
            0.175,
          )
        }
      }
    const pipeX = X - side * 0.29
    beam(metal, [pipeX, 0.3, z + 4], [pipeX, h, z + 4], 0.175, 'metal')
    for (let k = 0; k < 4; k++) front(metal, 0.31, 0.79 + k * 1.64, 4, 0.28, 0.11, 0.28, 'metal')
    front(wood, 0.96, 0.55, 2, 0.48, 0.11, 1.2, 'wood')
    for (const d of [0.57, 1.34]) front(wood, d, 0.32, 2, 0.41, 0.49, 0.123, 'wood')
    if (i % 2) {
      const tint = side > 0 ? 0x355968 : 0xb3351c
      const pole = side * 4.66
      beam(wood, [pole, 0.1, z + 1.37], [pole, 3.6, z + 1.37], 0.067)
      beam(wood, [pole, 3.53, z + 1.37], [pole - side * 0.73, 3.53, z + 1.37], 0.053)
      box(tint, pole - side * 0.38, 2.31, z + 1.37, 0.68, 2.37, 0.033, 'plaster')
      for (const y of [1.29, 3.38])
        box(0xeece88, pole - side * 0.38, y, z + 1.37, 0.68, 0.029, 0.052)
      paint(
        name,
        pole - side * 0.38,
        2.33,
        z + 1.39,
        0.55,
        1.74,
        0,
        '#ffedc7',
        side > 0 ? '#294855' : '#96271b',
      )
    }
  }
  for (const side of [-1, 1]) for (let i = -4; i <= 4; i++) if (i !== -2 && i !== 1) store(side, i)

  // A crate tipped off the produce stall's verge: persimmons fan out over the
  // paving with a few split ones, loose slats, splinters and stone grit.
  const spill = random(5117)
  box(0xa27548, 4.52, 0.27, -2.75, 0.54, 0.5, 0.62, 'wood', 0.3, 0, 1.33)
  for (const e of [-1, 1])
    box(0x6f4e33, 4.52 + e * 0.02, 0.27, -2.75 + e * 0.28, 0.6, 0.06, 0.07, 'wood', 0.3, 0, 1.33)
  for (let k = 0; k < 5; k++) {
    const a = spill() * 1.4 - 0.2,
      r = 0.6 + spill() * 0.9
    box(
      k % 2 ? 0xa27548 : 0x8a6440,
      4.1 - r * Math.cos(a),
      0.018 + k * 0.004,
      -2.6 + r * Math.sin(a),
      0.09,
      0.025,
      0.5 + spill() * 0.15,
      'wood',
      spill() * 3,
    )
  }
  for (let k = 0; k < 26; k++) {
    const a = spill() * 1.9 - 0.45,
      r = 0.25 + spill() ** 0.7 * 1.9
    const x = Math.min(4.2, 4.25 - r * Math.cos(a)),
      z = -2.7 + r * Math.sin(a),
      turn = spill() * 6.3
    if (k % 6 === 5) {
      // Split fruit: a flattened shell with its flesh showing.
      part('ball', 'plain', 0xd8681c, x, 0.03, z, 0.19, 0.07, 0.17, turn)
      part('drum', 'plain', 0xf3a347, x, 0.066, z, 0.156, 0.012, 0.156)
      continue
    }
    const tint = [0xdc7120, 0xe8822a, 0xffae37, 0xc85f1a][k % 4]
    part('ball', 'plain', tint, x, 0.077, z, 0.182, 0.146, 0.17, turn)
    part('ball', 'leaf', 0x4f7126, x, 0.15, z, 0.086, 0.015, 0.049, turn)
  }
  for (let k = 0; k < 30; k++) {
    const x = 3.1 + spill() * 1.15,
      z = -3.6 + spill() * 3.4,
      s = 0.03 + spill() ** 2 * 0.09
    if (k % 3)
      part('rock', 'rock', spill() > 0.5 ? 0x8a8378 : 0x6f6a62, x, 0.01, z, s, s * 0.6, s, k)
    else box(0xb48a5c, x, 0.012, z, 0.018, 0.014, 0.08 + spill() * 0.1, 'wood', spill() * 6)
  }
  function wire(a, c, sag) {
    let prev = a
    for (let j = 1; j <= 14; j++) {
      const t = j / 14
      const next = a.map((v, k) => v + (c[k] - v) * t - (k === 1 ? 4 * t * (1 - t) * sag : 0))
      beam(0x231d18, prev, next, 0.029)
      prev = next
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 4.97
    for (let j = -2; j <= 2; j++) {
      const z = j * 18 + 4.4
      beam(0x765340, [x, 0, z], [x, 9.56, z], 0.21, 'wood')
      for (const y of [7.8, 9]) {
        box(metal, x, y, z, 2, 0.12, 0.18)
        for (const i of [-0.78, 0, 0.78]) {
          part('pipe', 'plain', 0x504638, x + i, y + 0.17, z, 0.088, 0.29, 0.088)
          if (j < 2) wire([x + i, y + 0.3, z], [x + i, y + 0.3, z + 18], 0.46 + Math.abs(i) * 0.57)
        }
      }
      if (side === 1 && (j === 1 || j === -1)) {
        wire([-x, 6.7, z], [x, 6.7, z], 1.09)
        wire([-x, 7.74, z], [x, 7.74, z], 0.52)
        for (let n = 1; n < 14; n++) {
          const t = n / 14,
            u = x * (2 * t - 1),
            drop = 4 * t * (1 - t)
          const color = [0xc94126, 0xffdfaa, 0x365969][n % 3]
          box(
            color,
            u,
            7.51 - 0.52 * drop,
            z,
            0.352,
            0.466,
            0.024,
            'plaster',
            0,
            0.13 * Math.sin(n),
            0.16 * (1 - 2 * t),
          )
          if (n % 2) {
            const y = 6.7 - 1.09 * drop
            beam(dark, [u, y, z], [u, y - 0.28, z], 0.023)
            kit.lantern(u, y - 0.45, z, 0.86)
          }
        }
      }
      if (side === 1 && j % 2 === 0) {
        wire([-x, 8.16, z], [x, 8.16, z], 1.4)
        wire([-x, 7.96, z], [x, 7.96, z], 1.03)
      }
    }
  }
}
