import { beam, iron, PI, sides } from '../../../province-craft.js'
import { random } from '../../../../shared/terrain-math.js'
import { amber, blue, cyan, hatch, ink, lines, oxide, riser, shaft, slate, zinc } from './iron.js'

const skins = [0x65667a, 0x646f7c, 0x455967, 0x6c5e63, 0x414a60]
const beacon = 0xfd5944
const base = -9.3

// A vertical section through the refineries. Roof mass, the narrower
// boiler room and the antenna each supply their own walkable cap.
function chimney(p, x, z, r, top, i) {
  const at = p.site(x, z, base, (i % 4) * PI / 2)
  const h = top - base, col = skins[i % skins.length]
  const neck = r * (i % 2 ? 0.62 : 0.54)
  const step = i % 3 === 0 ? 0.39 * h : 0.21 * h
  const second = h + step, aerial = 7 + (i * 13 % 23)
  const round = i % 3 === 1
  if (round) at.disk(0, 0, r, h).deck = true
  else at.block('metal', col, 0, 0, 0, r * 2, h, r * 1.85).deck = true
  at.disk(0, 0, neck, second, h).deck = true
  at.disk(0, 0, 0.19, second + aerial, second).deck = true
  at.draw(k => {
    if (round) shaft(k, 0, 0, 0, r, h, col, 12)
    const w = r * 2, d = r * 1.85
    for (const fraction of [0.35, 0.72, 0.966]) {
      const y = Math.max(9.31, h * fraction)
      if (round) k.lathe('metal', blue, 0, y, 0, [[r - 0.27, 0], [r + 0.41, 0], [r + 0.41, 0.69], [r - 0.27, 0.69]], 12)
      else k.box('metal', blue, 0, y, 0, w + 0.6, 0.69, d + 0.6)
    }
    shaft(k, 0, h, 0, neck, step, i % 4 ? slate : oxide, 12)
    k.lathe('metal', ink, 0, second - 2, 0,
      [[neck - 0.22, 0], [neck + 0.44, 0], [neck + 0.44, 1.17], [neck - 0.22, 1.17]], 12)
    k.lathe('metal', zinc, 0, second, 0, [[neck * 0.32, 0], [0.31, 3], [0.16, aerial]], 8)
    k.box('daylight', beacon, 0, second + aerial - 0.63, 0, 0.46, 0.69, 0.46)
    if (round) {
      for (let j = 0; j < 10; j++) k.at(0, 0, 0, j * PI / 5, () => {
        k.box('metal', ink, 0, h * 0.55, r - 0.15, r * 0.38, h * 0.13, 0.46)
        k.box('daylight', j % 3 ? 0x805d43 : amber, 0, h * 0.56, r + 0.104, r * 0.19, h * 0.11, 0.11)
      })
    } else {
      for (let j = 0; j < 4; j++) {
        const reach = (j % 2 ? w : d) * 0.5
        k.at(0, 0, 0, j * PI / 2, () => {
          k.box('metal', ink, 0, h - 9.69, reach + 0.09, r * 1.62, 6.21, 0.26)
          for (let b = -2; b <= 2; b++) {
            const light = (i * 17 + j + b * 3) % 7 === 1
            k.box(light ? 'daylight' : 'metal', light ? amber : slate, r * 0.31 * b, h - 9.32, reach + 0.23, r * 0.16, 5.51, 0.14)
          }
          for (const side of sides) k.box('metal', blue, r * side * 0.81, 7.46, reach + 0.075,
            0.49, h - 17.94, 0.46)
        })
      }
    }
    for (const side of sides) {
      const offset = (i % 3 === 1 ? 0.78 : 0.81) * r * side
      const high = side > 0 ? h + 0.57 : h * 0.57
      shaft(k, offset, high, 0, 0.43, step + 3 + 0.29 * r, zinc, 7)
      k.box('metal', iron, offset, high + 5.3, 0, 0.92, 0.43, 1.94)
      if (side < 0) continue
      k.box('metal', ink, offset, h - 0.08, 0, 1.35, 1.34, 1.56)
    }
    k.box('metal', iron, 0, second + aerial * 0.54, 0, r * 0.81, 0.38, 0.33)
  })
  // High overhead flues can still be landed on. Details that do not
  // change the silhouette are collected in a separate near batch.
  const offset = r * (round ? 0.78 : 0.81)
  at.disk(offset, 0, 0.49, h + 3.57 + step + 0.29 * r, h).deck = true
  at.draw(k => {
    const face = (round ? 0.85 : 0.925) * r
    for (let j = -1; j < 2; j++) {
      const t = (j + 1) * 0.054
      riser(k, r * 0.34 * j, 5.42, face + 0.65, 0.46, h * (0.68 + t), j === 0 ? oxide : zinc, 1.71)
    }
    if (r > 6) k.at(0, h * 0.33, 0, PI, () => hatch(k, 0, 0, (round ? 0.97 : 0.925) * r, 1.21))
  }, 119)
  for (let j = -1; j < 2; j++)
    at.disk(r * 0.34 * j, (round ? 0.85 : 0.925) * r + 0.65, 0.5, 7.13 + h * (0.68 + (j + 1) * 0.054), 5.42)
  return [x, base + second + aerial * 0.54, z]
}

export function refineries(p) {
  // Leave the cuts at 194 and 271 clear. The undulating north bank helps
  // separate the Rain silhouette from Mist without an impassable rim.
  const lots = [
    [55, 151, 6], [67, 172, 7], [62, 199, 8], [66, 221, 6], [80, 239, 9], [104, 244, 7],
    [55, 254, 8], [67, 284, 6], [101, 287, 8], [92, 311, 5],
    [79, 135, 7], [89, 105, 6], [57, 78, 7], [71, 42, 8], [91, 65, 8], [110, 39, 7],
    [120, 80, 9], [138, 45, 8], [151, 83, 7], [151, 123, 6], [171, 53, 9],
    [188, 28, 6], [214, 26, 7], [237, 35, 5], [254, 30, 6], [271, 32, 9],
    [299, 29, 8], [319, 45, 8], [317, 77, 6], [340, 60, 8], [345, 94, 5],
    [364, 111, 8], [379, 78, 7], [378, 133, 8], [403, 159, 6],
    [389, 185, 9], [410, 211, 7], [392, 235, 8], [370, 248, 7],
    [340, 238, 6], [320, 258, 6], [350, 282, 8], [331, 314, 6],
  ]
  const rand = random(3984)
  const points = lots.map(([x, z, r], i) => {
    const h = 19.3 + 27 * rand() + (i % 4) * 10.46 + (i % 7 === 2 ? 22.2 : 0)
    return chimney(p, x, z, r, h, i)
  })
  for (const [i, a] of points.entries()) {
    const b = points[i + 1]
    if (!b || Math.hypot(b[0] - a[0], b[2] - a[2]) > 66 || i % 7 === 3) continue
    p.site(a[0], a[2], 0).draw(k => {
      lines(k, [0, a[1], 0], [b[0] - a[0], b[1], b[2] - a[2]], 4.27 + i % 4, 2, 0.084)
    })
  }
}

export function shop(at, i) {
  // Refurbished booths sit behind the original line of service boxes.
  const navy = i % 2 === 0 ? 0x24415a : 0x6b3541
  const [name, item] = [
    ['雨宿り', 'TEA & RICE'], ['圧力計', 'GAUGES'], ['浮橋', 'ROPE & OIL'],
    ['薬局', 'APOTHECARY'], ['水運', 'FERRY OFFICE'], ['修理屋', 'RADIO REPAIR'],
  ][i % 6]
  at.block('metal', blue, 0, 0, 0, 6.54, 4.4, 2.61)
  at.block('metal', zinc, 0, 3.66, 1.59, 7.07, 0.39, 2.13)
  at.draw(k => {
    k.box('plain', ink, 0, 0.72, 1.38, 6.25, 2.41, 0.14)
    k.box('timber', 0x774234, 0, 0.91, 1.7, 6.49, 0.27, 0.94)
    k.box('glass', 0xd5b887, 0, 1.18, 1.49, 5.87, 1.64, 0.14)
    k.sign(0, 4.44, 1.47, 5.16, 1.22, name, item, i % 3 ? amber : cyan)
    for (let j = -4; j <= 4; j++) {
      k.box('metal', ink, j * 0.71, 1.16, 1.57, 0.066, 1.65, 0.046)
      k.box('cloth', navy, j * 0.735, 2.58 + Math.sin(j) * 0.038, 2.23, 0.714, 1.26, 0.046, { rx: 0.095 })
      k.box('cloth', 0xdac6ad, j * 0.735, 2.66, 2.26, 0.69, 0.081, 0.06)
      const h = 0.24 + ((j + i + 9) % 3) * 0.106
      if (i % 2) shaft(k, j * 0.394, 1.19, 1.92, 0.136, h, j % 2 ? zinc : oxide, 8)
      else k.lathe('plain', j % 2 ? 0xd7c2a4 : 0xabb9ac, j * 0.421, 1.18, 1.94,
        [[0.1, 0], [0.2, h * 0.68], [0.21, h], [0.16, h], [0.07, 0.091]], 10)
    }
    for (const d of sides) {
      k.box('daylight', amber, d * 3.2, 1.03, 1.54, 0.11, 2.31, 0.13)
      k.box('metal', ink, d * 2.92, 0, 2.26, 0.12, 3.7, 0.12)
      beam(k, 'metal', zinc, [d * 3.14, 2.65, 1.36], [d * 3.14, 3.55, 2.53], 0.12)
    }
  }, 121)
  at.hit(0, 1.72, 6.5, 1.02, 1.16)
  at.lamp(0, 0.066, 2.18, amber, 3.78)
}
