import { lanes, wallX } from './neighborhoods.js'
import { moorings } from './moorings.js'
import { bed, berths, bridgeDeck } from './waterline.js'
import { frontages } from './frontages.js'
import { buildings, bridges, gardenLots, groundLevel } from './city.js'
import { tau } from './build.js'
import { random } from './route.js'
import { onQuay } from './wharf.js'

const dark = 0x4a2d23,
  wood = 0x965431,
  jade = 0x315f5a,
  cream = 0xffe1ac,
  red = 0xb13626
const names = {
  aviary: '通信所',
  intelligence: '情報部',
  dojo: '道場',
  academy: '忍者学校',
  hospital: '木ノ葉病院',
  apartment: 'うずまき',
  hyuga: '日向',
  police: '警務部',
  shrine: '南賀神社',
  uchiha: 'うちは',
  grill: '焼肉Ｑ',
  dumplings: '団子',
  library: '図書館',
  missions: '任務',
  post: '郵便',
  inn: '旅館',
  bakery: 'パン',
  bbq: '秋道',
}
function doors(b, kit, a) {
  const { box, part } = b
  const { x, z, d } = a
  const Z = z + d / 2 + 0.05
  box(dark, x, 1.5, Z + 0.08, 2.48, 3, 0.28, 'wood')
  for (const sign of [-1, 1]) {
    const X = x + sign * 0.53
    box(wood, X, 1.44, Z + 0.245, 1.01, 2.57, 0.13, 'wood')
    box(0xd8b371, X, 1.82, Z + 0.33, 0.85, 1.44, 0.04, 'window')
    for (let j = -2; j <= 2; j++) box(dark, X + 0.17 * j, 1.82, Z + 0.38, 0.031, 1.48, 0.042)
    for (let j = -1; j <= 1; j++) box(dark, X, 1.82 + j * 0.4, Z + 0.39, 0.89, 0.036, 0.04)
    box(0xd3a151, x + sign * 0.125, 1.22, Z + 0.44, 0.08, 0.29, 0.1, 'metal')
    if (a.landmark) kit.lantern(x + sign * 1.72, 2.42, Z + 0.66, 1.1)
  }
  box(dark, x, 2.96, Z + 0.31, 3.85, 0.26, 1.08, 'wood')
  part('hip', 'tile', a.kind === 'hospital' ? jade : 0x405259, x, 3.09, Z + 0.29, 4.16, 0.67, 1.51)
  box(0xb0a18b, x, 0.055, Z + 0.61, 3, 0.21, 1.21, 'rock')
  if (names[a.id]) {
    box(dark, x, 4.35, Z + 1.05, 4.11, 1.18, 0.33, 'wood')
    kit.paint(names[a.id], x, 4.35, Z + 1.223, 3.89, 0.95)
  }
}
function emblem(b, x, y, z, s = 1) {
  // Lacquered round crest with a tapered handle
  b.part('drum', 'plain', cream, x, y, z, 1.42 * s, 0.18, 1.42 * s, 0, Math.PI / 2)
  b.part('drum', 'plain', red, x, y + 0.18 * s, z + 0.057, 1.33 * s, 0.18, 1.33 * s, 0, Math.PI / 2)
  b.box(cream, x, y - 0.69 * s, z, 0.22 * s, 1.15 * s, 0.16)
}
function civicLot(b, kit, a) {
  const { x, z, w, d, kind, id } = a
  const { box, drum, beam, part } = b
  const hospital = kind === 'hospital',
    school = kind === 'academy',
    shrine = kind === 'shrine'
  const floors = hospital
    ? 4
    : school || kind === 'police'
      ? 3
      : kind === 'estate' || shrine
        ? 1
        : 2
  const roof = hospital
    ? 0x629e96
    : school
      ? red
      : id === 'uchiha' || id === 'police'
        ? 0x334457
        : shrine
          ? 0x4f695a
          : 0x684236
  const H = 4.4
  for (let f = 0; f < floors; f++) {
    const y = f * H
    box(hospital ? 0xe4ebde : shrine ? 0xa63920 : cream, x, y + H / 2, z, w, H, d, 'plaster')
    for (const side of [-1, 1]) {
      const Z = z + side * (d / 2 + 0.07),
        X = x + side * (w / 2 + 0.08)
      box(hospital ? jade : dark, x, y + 0.44, Z, w, 0.8, 0.19, 'wood')
      box(hospital ? jade : dark, X, y + 0.44, z, 0.18, 0.8, d, 'wood')
      for (let j = -Math.floor(w / 4); j <= Math.floor(w / 4); j++) {
        if (side === 1 && Math.abs(j) < 2 && f === 0) continue
        box(dark, x + j * 1.87, y + 2.36, Z, 1.64, 2.32, 0.19)
        box(
          hospital ? 0x568396 : 0x455358,
          x + j * 1.87,
          y + 2.36,
          Z + side * 0.11,
          1.52,
          2.18,
          0.06,
          'window',
        )
        for (const k of [-0.45, 0, 0.45])
          box(
            hospital ? cream : wood,
            x + j * 1.87 + k,
            y + 2.36,
            Z + side * 0.17,
            0.064,
            2.17,
            0.07,
          )
        box(wood, x + j * 1.87, y + 1.25, Z + side * 0.15, 1.77, 0.14, 0.35)
      }
      for (let j = -Math.floor(d / 4); j <= Math.floor(d / 4); j++) {
        box(0x384956, X, y + 2.21, z + j * 1.8, 0.2, 1.78, 1.3, 'window')
        box(wood, X + side * 0.12, y + 2.21, z + j * 1.8, 0.16, 1.91, 0.084)
      }
      for (const k of [-1, 1])
        box(hospital ? jade : red, X, y + H / 2, z + (k * d) / 2, 0.37, H, 0.41, 'wood')
    }
    box(hospital ? jade : dark, x, y + H - 0.15, z, w + 1.15, 0.34, d + 1.15, 'wood')
    if (!hospital) part('hip', 'tile', roof, x, y + H, z, w + 2.2, 3.24, d + 2.2)
  }
  const h = H * floors
  if (hospital) {
    box(0x484b47, x, h, z, w + 0.5, 0.223, d + 0.5, 'rock')
    const tiles = random(374)
    // Cast each paver separately. Dark grout and raised edges give the
    // player a scale cue during sprint, takeoff and landing.
    const pitchX = w / 26,
      pitchZ = d / 17
    const concrete = [0xb2b3a5, 0xabaca2, 0xb3b5ab, 0xa3acaa, 0xb6b6ae]
    for (let j = 0; j < 17; j++)
      for (let i = 0; i < 26; i++) {
        const X = x + (i - 12.5) * pitchX,
          Z = z + (j - 8) * pitchZ
        const tint = concrete[Math.floor(tiles() * concrete.length)]
        box(tint, X, h + 0.122, Z, pitchX - 0.015, 0.039, pitchZ - 0.015, 'rock')
        if (tiles() > 0.83) {
          const side = tiles() > 0.5 ? 1 : -1
          box(
            0x70716c,
            X + side * 0.367,
            h + 0.142,
            Z + 0.401,
            0.144,
            0.003,
            0.009,
            'plain',
            0.47 * side,
          )
        }
      }
    for (const side of [-1, 1]) {
      for (let j = -7; j <= 7; j++) {
        box(0x58574b, x + side * 11.94, h + 0.148, z + j, 0.256, 0.033, 0.956, 'metal')
        for (let i = -4; i <= 4; i++)
          box(0x252830, x + side * 11.94, h + 0.168, z + j + i * 0.103, 0.193, 0.013, 0.034)
      }
    }
    for (const s of [-1, 1]) {
      kit.tank(x + s * 7, h, z - 3, 2.31)
      for (let i = -12; i <= 12; i++) box(jade, x + i, h + 1, z + s * 7.96, 0.052, 2, 0.052)
      for (let k = 0; k < 6; k++) box(jade, x, h + 0.36 * k, z + s * 7.96, w, 0.03, 0.043)
    }
    box(cream, x, h + 1.8, z + 7.6, 4.3, 4, 0.57)
    for (const [w, d] of [
      [3.1, 0.91],
      [0.91, 3.1],
    ])
      box(red, x, h + 1.95, z + 7.98, w, d, 0.22)
  } else {
    box(roof, x, h + 3.18, z, (w + 2.2) * 0.6, 0.25, (d + 2.2) * 0.6, 'tile')
    box(dark, x, h + 3.38, z, w * 0.58, 0.23, 0.33)
    if (school) {
      drum(red, x, h + 3, z, 5.82, 5.73, 'plaster')
      kit.drumRoof(x, h + 5.85, z, 7, 2.9, 0xb84620, true)
      drum(cream, x, h + 8.64, z, 4.23, 0.29)
      drum(red, x, h + 9.12, z, 0.77, 1.21)
      kit.paint('忍', x, h + 3.74, z + 5.95, 3.74, 3.74, 0, '#281f1e', '#f9d497', true)
    }
  }
  if (kind === 'police' || id === 'uchiha') emblem(b, x + 4, H - 0.8, z + d / 2 + 0.31, 1.64)
  if (kind === 'estate' || shrine) {
    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++)
        drum(red, x + side * (w / 2 - 0.29), 2.3, z + k * d * 0.47, 0.24, 4.6, 'wood')
      beam(
        roof,
        [x + side * w * 0.3, h + 3.29, z],
        [x + side * (w / 2 + 1.43), h + 0.67, z + d / 2 + 1.18],
        0.33,
      )
    }
  }
}

function river(b, tree) {
  const rng = random(9137)
  const { box, beam, part } = b
  for (const side of [-1, 1]) {
    const x = 100 + 6 * side
    for (let i = 0; i < 76; i++) {
      const z = -99 + i * 2
      if (bridges.some((k) => Math.abs(z - k) < 4)) continue
      if (berths.some((a) => a.side === side && Math.abs(z + 1 - a.z) < 3.65)) continue
      const entry = Math.abs(z - 14) < 4
      if (!entry && i % 7 === 1) tree(x + side * 1.36, z, 8 + rng() * 4, true)
      for (let j = 0; j < 14; j++) {
        const r = 0.046 + rng() ** 3 * (entry ? 0.12 : 0.52),
          d = rng() * 3.83
        const X = x - side * d,
          Z = z + rng() * 2
        if (onQuay(X, Z)) continue
        part(
          'rock',
          'rock',
          rng() > 0.5 ? 0x857965 : 0x5a6661,
          X,
          bed(X, Z) - 0.09,
          Z,
          r,
          r * 0.74,
          r * 1.24,
          rng() * 6,
        )
      }
      if (entry || onQuay(x, z) || rng() < 0.29) continue
      part('bush', 'leaf', 0x769b38, x + side * 0.27, -0.016, z, 0.78, 0.59, 0.82)
      for (let j = 0; j < 21; j++) {
        const h = 0.32 + rng() * 0.89
        const X = x - side * (0.48 + rng() * 0.69),
          Z = z + rng() * 0.83
        const Y = bed(X, Z)
        const top = [X + (rng() - 0.5) * 0.43, Y + h, Z + (rng() - 0.5) * 0.26]
        beam(j % 2 ? 0x789648 : 0x999734, [X, Y - 0.04, Z], top, 0.024, 'wood')
        if (j % 4 === 0) part('ball', 'wood', 0x79462d, ...top, 0.073, 0.26, 0.068)
      }
    }
  }
  moorings(b)
  for (const z of bridges) {
    for (let i = 0; i < 42; i++) {
      const x = 93 + (i + 0.5) / 3,
        y = groundLevel(x, z)
      box(
        i % 2 ? 0xa6714c : 0x976644,
        x,
        y - 0.111,
        z,
        0.33,
        0.24,
        6,
        'wood',
        0,
        0,
        Math.atan(3 * (bridgeDeck(x + 1 / 6) - bridgeDeck(x - 1 / 6))),
      )
    }
    for (const sign of [-1, 1])
      for (let j = 0; j <= 14; j++) {
        const x = 93 + j,
          y = groundLevel(x, z),
          Z = z + sign * 2.91
        box(red, x, y + 0.59, Z, 0.16, 1.44, 0.16, 'wood')
        b.drum(0x52453a, x, y + 1.29, Z, 0.15, 0.13, 'metal')
        part('ball', 'metal', 0xb58c48, x, y + 1.45, Z, 0.23, 0.24, 0.23)
        b.drum(0xc29d59, x, y + 1.56, Z, 0.05, 0.14, 'metal')
        if (j) {
          const prev = bridgeDeck(x - 1)
          const slope = Math.atan(y - prev)
          const width = Math.hypot(1, y - prev) + 0.017
          for (const h of [-0.16, -0.37, 1.19])
            box(
              h > 0 ? red : 0x553328,
              x - 0.5,
              (y + prev) / 2 + h,
              Z,
              width,
              0.196,
              0.243,
              'wood',
              0,
              0,
              slope,
            )
          box(0x473931, x, y - 0.27, Z, 0.145, 0.49, 0.29, 'metal')
          part('ball', 'metal', 0xd2a663, x, y - 0.22, Z + sign * 0.155, 0.065, 0.065, 0.04)
          box(red, x - 0.5, (y + prev) / 2 + 0.57, Z, 0.078, 0.46, 0.1, 'wood')
        }
        if (j)
          for (const h of [0.38, 0.79])
            beam(red, [x - 1, groundLevel(x - 1, z) + h, Z], [x, y + h, Z], 0.116, 'wood')
      }
  }
}
function arena(b, kit) {
  const { box, drum, part } = b
  drum(0xd2b487, 150, -0.087, 13, 19, 0.16, 'earth')
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * tau,
      s = Math.sin(a),
      c = Math.cos(a)
    const step = (r, y, w, h, d, t, m = 'plain') =>
      box(t, 150 + s * r, y, 13 + c * r, w, h, d, m, a)
    step(23.8, 8.81, 1.96, 2.73, 0.96, 0xb1ae91, 'plaster')
    step(23.8, 10.29, 1.99, 0.28, 1.13, 0x5f634c)
    if (i % 20 < 2 || i % 20 > 18) {
      step(21.5, 6, 1.94, 0.41, 5.38, dark, 'wood')
      if (i % 20 === 0)
        kit.paint(
          '忍',
          150 + s * 18.78,
          5.9,
          13 + c * 18.78,
          2.49,
          2.49,
          a + Math.PI,
          '#fff0c4',
          '#963421',
          true,
        )
      continue
    }
    step(23.8, 3.75, 1.94, 7.5, 0.9, 0xa5ab8c, 'plaster')
    for (let j = 0; j < 7; j++) {
      const h = 1.51 + j * 0.78
      step(19.24 + j * 0.61, h * 0.5, 1.6 + j * 0.05, h, 0.76, 0x907e68, 'rock')
      step(
        19.24 + j * 0.61,
        h + 0.06,
        1.6 + j * 0.05,
        0.15,
        0.48,
        j % 2 ? 0xb16a43 : 0xad8c62,
        'wood',
      )
    }
    if (i % 4 === 2) {
      step(19.03, 5.3, 0.22, 10.63, 0.23, dark, 'wood')
      step(18.86, 7.5, 1.32, 4.11, 0.12, i % 8 === 2 ? red : jade, 'plaster')
    }
    step(21.8, 10.84, 1.93, 0.41, 6.87, 0x396567, 'tile')
  }
  for (const s of [-1, 1]) part('bush', 'leaf', 0x6f8b34, 150 + s * 11, 0, 3, 3, 2.7, 3)
}
export function districts(b, kit, tree) {
  const { box, part, drum, beam, rng } = b
  for (const a of buildings) {
    if (a.market || a.kind === 'exam' || a.kind === 'tower') continue
    if (a.height || a.round) kit.district({ ...a, height: a.height || 13 })
    else civicLot(b, kit, a)
    doors(b, kit, a)
    if (a.id === 'aviary') {
      for (let i = 0; i < 22; i++) {
        const t = (i * tau) / 22
        box(
          dark,
          a.x + 3.5 * Math.sin(t),
          17.25,
          a.z + 3.5 * Math.cos(t),
          0.081,
          4.4,
          0.081,
          'wood',
          t,
        )
        box(
          cream,
          a.x + 3.54 * Math.sin(t),
          16.14,
          a.z + 3.54 * Math.cos(t),
          1.02,
          0.13,
          0.4,
          'wood',
          t,
        )
      }
      kit.drumRoof(a.x, 19.4, a.z, 4.55, 2.5, jade, true)
      drum(red, a.x, 21.8, a.z, 2.75, 0.36)
    }
    if (a.id === 'apartment') {
      for (let i = 0; i < 18; i++) {
        const t = i * 0.16 + 0.36
        box(
          wood,
          a.x + 7.18 * Math.sin(t),
          0.16 + i * 0.23,
          a.z + 7.18 * Math.cos(t),
          1.48,
          0.16,
          1.36,
          'wood',
          t,
        )
      }
      kit.tank(a.x, 15.29, a.z, 1.22)
    }

    if (a.kind === 'dojo') {
      for (let i = -2; i <= 2; i++) kit.lantern(a.x + i * 2.3, 4.2, a.z + 6.53, 0.75)
    }
    const Z = a.z + a.d / 2 + 1
    for (let j = 0; j < 3; j++) {
      const x = a.x + a.w * 0.35 + rng() * 0.4
      part('bush', 'leaf', 0x7d9b43, x, 0.02, Z + j * 0.3, 0.62, 0.73, 0.63)
    }
  }
  const plant = random(752)
  for (const { x, z } of gardenLots) {
    box(0x8c9571, x, -0.077, z, 13, 0.12, 13, 'earth')
    box(0x756957, x, 0.18, z, 2.42, 0.48, 2.42, 'rock')
    for (let i = 0; i < 94; i++) {
      const a = i * 2.4,
        d = 1.5 + 4.61 * plant()
      const X = x + Math.cos(a) * d,
        Z = z + Math.sin(a) * d
      const h = 0.43 + plant() * 0.6
      if (i % 13 === 0)
        part('bush', 'leaf', i % 2 ? 0x709747 : 0x527342, X, 0, Z, h, h * 0.73, h * 0.94, a)
      else
        part(
          i % 4 ? 'tuft' : 'bloom',
          'leaf',
          i % 4 ? 0x96bc50 : i % 8 ? 0xffdeb1 : 0xffabc0,
          X,
          -0.02,
          Z,
          h,
          h,
          h,
          a,
        )
    }
  }
  for (const s of [-1, 1]) {
    for (let i = -5; i <= 2; i++) {
      const z = -1 + i * 18
      if (s === -1) box(0xe1bf90, -96, -0.055, z, 172, 0.064, 5.4, 'earth')
      else {
        box(0xe1bf90, 52, -0.055, z, 83, 0.064, 5.4, 'earth')
        box(0xe1bf90, 144, -0.055, z, 75, 0.064, 5.4, 'earth')
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = s * (19 + i * 18)
      if (x !== 109 && x !== 91) box(0xdcb68a, x, -0.064, -22, 4.85, 0.06, 144, 'earth')
    }
    for (let i = 0; i < 12; i++) {
      const z = -93 + i * 13
      box(0xbc8e69, (wallX + 1.5) * s, 4, z, 2, 8.16, 13, 'plaster')
      box(0x3e4d4a, (wallX + 1.5) * s, 8.26, z, 2.41, 0.47, 13)
      box(wood, (wallX + 0.45) * s, 4, z, 0.33, 8.14, 0.48)
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const x = side * 3.5 - 109.5,
        z = -22 + j * 4
      box(0x777670, x, 0.18, z, 1.32, 0.43, 0.83, 'rock')
      box(0x474848, x, 0.99, z, 0.91, 1.33, 0.48, 'rock')
      box(0x92908b, x, 1.71, z, 1.07, 0.18, 0.63, 'rock')
      for (let k = 0; k < 5; k++) box(0xb2a585, x, 0.68 + k * 0.17, z + 0.245, 0.164, 0.057, 0.029)
      part('bush', 'leaf', 0x608840, x + 0.57, 0.04, z, 0.46, 0.64, 0.42)
    }
    drum(red, 133 + side * 5.8, 4, 79, 0.66, 8, 'wood')
  }
  box(dark, 133, 7.67, 79, 14, 0.79, 1.33, 'wood')
  box(cream, 133, 6.43, 78.55, 4.77, 1.94, 0.34)
  box(dark, 133, 6.43, 79.52, 4.94, 1.99, 0.33, 'wood')
  kit.paint('木ノ葉隠れの里', 133, 6.43, 79.71, 4.65, 1.54, 0, '#ffe3a7', '#653820')
  for (const s of [-1, 1]) {
    kit.lantern(133 + s * 4.02, 6.38, 79.61, 1.55)
    for (const y of [0.58, 1.06, 5.75, 7.18])
      drum(0x373d38, 133 + s * 5.8, y, 79, 0.714, 0.184, 'metal')
  }
  kit.paint('第四十四演習場', 133, 6.43, 78.362, 4.65, 1.55, Math.PI)
  for (let i = 0; i < 25; i++) tree(-178 + i * 2.13, 46, 12 + rng() * 9)
  for (let i = 0; i < 10; i++) tree(-181, -23 + i * 6, 13 + rng() * 7, true, 0, true)
  for (let i = 0; i < 17; i++) tree(-180 + i * 3.4, -2, 10 + rng() * 5)
  box(0x81924a, -150, -0.049, 12, 59, 0.08, 69, 'earth')
  drum(0xd4b17d, -150, -0.04, 17, 9, 0.094, 'earth')
  for (const x of [-154, -150, -146]) {
    drum(0x947344, x, 1.43, 17, 0.43, 2.9, 'wood')
    drum(0xe7be7c, x, 2.88, 17, 0.43, 0.033)
    for (let i = 0; i < 4; i++) drum(0x655139, x, 0.94 + i * 0.12, 17, 0.447, 0.055)
  }
  box(0x444443, -144, 0.25, -18, 3, 0.64, 2.1, 'rock')
  box(0x343a3b, -144, 1.51, -18, 1.87, 2.18, 1.05, 'rock', 0, 0.1)
  kit.paint('慰霊碑', -144, 1.53, -17.3, 0.58, 1.76, 0, '#e9dfbf', '#384140')
  tree(-148, -21, 13, true)
  for (const [x, z] of [
    [136, -29],
    [164, -67],
  ]) {
    for (const s of [-1, 1]) {
      drum(red, x + s * 4, 3.05, z, 0.32, 6.17, 'wood')
      drum(dark, x + s * 4, 0.57, z, 0.39, 1.14)
      kit.lantern(x + s * 3.27, 4.08, z, 1.77)
    }
    box(red, x, 5.01, z, 10, 0.37, 0.53)
    box(dark, x, 6.01, z, 12, 0.46, 0.84)
    box(red, x, 5.65, z, 11, 0.41, 0.63)
    if (x === 136) emblem(b, x, 5.27, z + 0.46, 1.31)
  }
  // The low swing next to the academy.
  for (const x of [-64, -60]) beam(wood, [x, 0, -48], [x, 3.55, -48], 0.23, 'wood')
  beam(wood, [-64.5, 3.5, -48], [-59.5, 3.5, -48], 0.25)
  for (const x of [-62.68, -61.32]) beam(cream, [x, 0.66, -48], [x, 3.61, -48], 0.044)
  box(wood, -62, 0.62, -48, 1.64, 0.142, 0.54, 'wood')
  tree(-65, -49, 15, true, 0, true)
  for (let i = 0; i < 12; i++) {
    const x = -5.16,
      z = -3.5 + i * 0.62
    box(wood, x, 0.37, z, 0.67, 0.69, 0.58, 'wood')
    box(0x513929, x, 0.715, z, 0.602, 0.052, 0.55, 'earth')
    part('bush', 'leaf', 0x768530, x, 0.714, z, 0.381, 0.514, 0.39, i*2.39996)
    for (let j = 0; j < 8; j++)
      part(
        'floret',
        'leaf',
        b.pick([0xfaacc9, 0xff8276, cream]),
        x + (rng() - .5) * 0.48,
        .722,
        z + (rng() - .5) * 0.5,
        0.096,
        .49 + rng() * .32,
        0.093,
        j * 2.4 + i,
      )
  }
  for (let i = 0; i < 13; i++) {
    const x = -61 - i * 0.67
    box(wood, x, 0.29, 38, 0.69, 0.63, 0.7, 'wood')
    box(0x46321d, x, 0.607, 38, 0.63, 0.044, 0.64, 'earth')
    part('bush', 'leaf', 0x638443, x, 0.605, 38, 0.48, 0.535, 0.42, i * 2.4)
    for (let j = 0; j < 11; j++)
      part(
        'floret',
        'leaf',
        b.pick([0xffc7d2, 0xff8e76, 0xecbe72, cream]),
        x + rng() * 0.55 - 0.275,
        0.612,
        37.73 + rng() * 0.54,
        0.094,
        .47 + rng() * .33,
        0.089,
        j * 2.4 + i,
      )
  }
  for (const lane of lanes) {
    for (let j = 1; j < lane.length; j++) {
      const [x, z] = lane[j - 1],
        [u, v] = lane[j]
      const angle = Math.atan2(u - x, v - z)
      const d = Math.hypot(u - x, v - z)
      box(0xddbf96, (x + u) / 2, -0.046, (z + v) / 2, 4.85, 0.052, d + 0.12, 'earth', angle)
      for (const s of [-1, 1]) {
        box(
          0x88735b,
          (x + u) / 2 + 2.49 * s * Math.cos(angle),
          0.013,
          (z + v) / 2 - 2.49 * s * Math.sin(angle),
          0.18,
          0.11,
          d + 0.03,
          'rock',
          angle,
        )
      }
    }
  }
  for (const s of [-1, 1])
    for (let row = 0; row <= 7; row++)
      box(0xe0c398, s * 232, -0.059, -92 + row * 20, 104, 0.064, 3.35, 'earth')
  river(b, tree)
  streets(b, kit)
  frontages(b, buildings)
  arena(b, kit)
}

// Drain covers, shop valances, paving, timber bracing and planting follow
// each facade. Keep the clear centre strip and all door approach cells open.
function streets(b, kit) {
  const rng = random(112)
  const { box, beam, part } = b
  for (const a of buildings) {
    if (a.market || a.kind === 'exam' || a.kind === 'tower') continue
    const { x, z, w, d, kind } = a
    const front = z + d / 2
    const food = ['ramen', 'shop', 'cafe', 'inn', 'grill'].includes(kind)
    const trim = [0x8b3128, 0x3a6d64, 0xc29247, 0x485166][Math.floor(rng() * 4)]
    for (const side of [-1, 1]) {
      const col = x + side * w * 0.32
      if (!a.round) {
        box(dark, col, 1.54, front + 0.14, 0.12, 3.17, 0.22, 'wood')
        box(wood, col, 3.16, front + 0.27, w * 0.32, 0.15, 0.97, 'wood')
        box(0x475d62, col, 3.38, front + 0.29, w * 0.33, 0.125, 1.19, 'tile', 0, 0.18)
        for (const s of [-1, 1]) {
          const X = col + s * w * 0.126
          beam(dark, [X, 2.61, front + 0.12], [X, 3.16, front + 0.72], 0.1, 'wood')
        }
        if (food) {
          for (let j = -2; j <= 2; j++) {
            const X = col + w * 0.06 * j
            box(trim, X, 2.666, front + 0.81, w * 0.057, 0.789 + rng() * 0.043, 0.047, 'plaster')
            box(cream, X, 2.38, front + 0.84, w * 0.057, 0.033, 0.012)
          }
        }
        if (!food && a.landmark) {
          box(wood, col, 0.32, front + 0.47, w * 0.209, 0.62, 0.62, 'wood')
          for (let i = 0; i < 6; i++)
            part(
              'bush',
              'leaf',
              rng() > 0.5 ? 0x92a336 : 0x517441,
              col + w * 0.183 * (rng() - 0.5),
              0.629,
              front + 0.46,
              0.41,
              0.51,
              0.46,
            )
        }
      }
    }
    if (food && !a.landmark) {
      kit.lantern(x + 1.66, 2.42, front + 0.67, 0.97)
    }
    const n = Math.floor(w / 1.4)
    for (let i = -n; i <= n; i++) {
      const X = x + i * 0.68
      box(rng() > 0.5 ? 0x978574 : 0xa6977f, X, -0.024, front + 1.29, 0.663, 0.085, 0.617, 'rock')
      if (Math.abs(i) < 2) continue
      box(0x786956, X, -0.049, front + 1.76, 0.67, 0.081, 0.148, 'rock')
      if (i % 4 === 0)
        for (let j = -2; j <= 2; j++)
          box(dark, X + j * 0.106, 0.001, front + 1.76, 0.04, 0.02, 0.146, 'metal')
    }
    for (let j = 0; j < 16; j++) {
      const r = 0.04 + rng() * 0.08
      part(
        'rock',
        'rock',
        rng() > 0.5 ? 0x998775 : 0xb1a38e,
        x + (rng() - 0.5) * w,
        -0.055,
        front + 1.9 + rng() * 0.84,
        r,
        r * 0.64,
        r * 0.75,
        rng() * 6,
      )
    }
  }
}
