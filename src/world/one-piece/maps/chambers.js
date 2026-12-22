import * as T from 'three'
import { kit, cream, gold, iron, brick, pi } from './kit.js'
import { attendant } from '../character/people.js'
import { draftingBoard } from './bench.js'

export function chambers(plan) {
  const scene = new T.Scene()
  const { width: w, depth: d, address } = plan
  const { id, dept } = address
  const grand = dept >= 6,
    h = [6.17, 5.21, 5.92, 6.86, 7.42, 5.46, 11.7, 9.54, 10.62, 8.17][dept]
  const k = kit(scene, 71 * id, { value: 0 }, { value: new T.Vector4(w, d, grand ? 5 : 3, 1) })
  const { box, post, ball, beam, part, pick, rand, sign, origin } = k
  const wood = pick([0x734139, 0x673d31, 0x56322e]),
    light = 0xeecc97
  const accent = [
    0x1b646d, 0x963d33, 0x296761, 0x3f5576, 0x506238, 0x164774, 0x8d3034, 0x2b6257, 0x295378,
    0x245366,
  ][dept]
  const wall = [
    0xcfa461, 0xc6d6c7, 0xf4ddad, 0xb0aba0, 0x8b6147, 0x74879d, 0xc7cfda, 0x8ba6b2, 0x7791af,
    0xa8bcc8,
  ][dept]
  const formal = dept === 6 || dept === 4
  const lookout = [0, 8, 9].includes(dept)
  const timber = [0, 2, 3, 5].includes(dept)
  scene.add(new T.HemisphereLight(0xfff8eb, 0xa4b0c2, 1.85))
  const sun = new T.DirectionalLight(0xfff9e8, 1.97)
  sun.position.set(8, 5, 4)
  scene.add(sun)
  const fill = new T.PointLight(0xffc682, 56, 13)
  fill.position.set(0, 3.9, -d + 4)
  scene.add(fill)
  box(wood, 0, h, 0, 2 * w, 0.24, 2 * d)
  const tiles = Math.ceil(w)
  for (let j = -tiles; j < tiles; j++)
    for (let i = -Math.ceil(d); i < Math.ceil(d); i++) {
      box(
        grand ? pick([0xa1b2c6, 0xb8cadd, 0xb4c2cb]) : pick([0xce975b, 0xad7855, 0xc38b5d]),
        j + 0.5,
        -0.083,
        i + 0.5,
        0.991,
        0.166,
        0.993,
      )
    }
  if (formal) box(accent, 0, 0.008, 0, 2.48, 0.014, d * 2)
  for (const s of [-1, 1]) {
    if (formal) box(gold, 1.11 * s, 0.017, 0, 0.045, 0.006, d * 2)
    box(wall, 0, h / 2, s * d, w * 2, h, 0.29)
    box(wall, s * w, h / 2, 0, 0.29, h, d * 2)
    for (let i = 0; i < 3; i++) {
      const y = [0.57, 1.21, h - 0.27][i],
        col = i === 1 ? gold : wood
      box(col, 0, y, s * (d - 0.14), 2 * w, i === 0 ? 1.12 : 0.15, 0.2)
      box(col, s * (w - 0.14), y, 0, 0.2, i === 0 ? 1.12 : 0.15, 2 * d)
    }
    const n = grand ? 5 : 3
    for (let i = 0; i < n; i++) {
      const z = ((i - (n - 1) * 0.5) * 1.6 * d) / n,
        x = s * (w - 0.21),
        top = h - 1.24
      // Bright frosted panes behind a crossed iron lattice.
      box(iron, x, (top + 1.5) * 0.5, z, 0.15, top - 1.5, 2.53)
      for (let c = -1; c <= 1; c++)
        box(
          c === 0 ? 0xe7fcff : 0x96dcef,
          x - 0.086 * s,
          (top + 1.5) * 0.5,
          z + c * 0.78,
          0.048,
          top - 1.62,
          0.73,
        )
      for (let j = 0; j < Math.floor((top - 1.54) / 0.79); j++) {
        const y = 1.58 + j * 0.79
        for (let a = -1; a <= 1; a++)
          for (const t of [-1, 1])
            beam(
              iron,
              [x - s * 0.14, y, z + a * 0.78 + t * 0.38],
              [x - s * 0.14, y + 0.79, z + a * 0.78 - t * 0.38],
              0.035,
            )
      }
      box(cream, x - s * 0.16, 1.49, z, 0.48, 0.13, 2.74)
      post(cream, x - s * 0.22, h * 0.5, z - 1.51, 0.34, h, 0.34)
      for (const y of [1.23, top, h - 0.45]) post(gold, x - s * 0.22, y, z - 1.51, 0.45, 0.17, 0.45)
      if (s === 1) {
        if (!timber) part('arch', cream, 0, h - 1.93, z - 1.51, 2 * w - 0.9, 3.15, 3.4)
        else {
          box(wood, 0, h - 1.48, z - 1.51, 2 * w, 0.28, 0.28)
          for (const dir of [-1, 1])
            beam(
              wood,
              [dir * (w - 0.41), h - 2.79, z - 1.51],
              [dir * (w - 2.32), h - 1.44, z - 1.51],
              0.249,
            )
        }
        post(iron, 0, h - 1.03, z, 0.051, 2.03, 0.051)
        part('glass', cream, 0, h - 2.21, z, 0.46, 0.55, 0.46)
        post(gold, 0, h - 2.5, z, 0.55, 0.073, 0.55)
      }
    }
  }
  if (timber) {
    for (let j = -Math.floor(w * 4); j <= Math.floor(w * 4); j++)
      box(pick([0xaf825b, 0x986448, 0xb87f58, 0x975f43]), j * 0.246, 0.002, 0, 0.242, 0.009, d * 2)
  }
  if (lookout) {
    // Backlit fanlight and a gallery overlooking the sea.
    for (let i = -4; i <= 4; i++) {
      const u = w * i * 0.195,
        top = h - 1.46 - 0.064 * i * i
      box(iron, u, (top + 1.39) / 2, -d + 0.32, w * 0.193, top - 1.39, 0.14)
      box(0xbce5f8, u, (top + 1.55) / 2, -d + 0.416, w * 0.179, top - 1.69, 0.072)
      for (let j = 0; j < 3; j++)
        box(cream, u, 1.84 + (j * (top - 2)) / 3, -d + 0.48, w * 0.196, 0.083, 0.084)
      box(cream, u, (top + 1.44) / 2, -d + 0.51, 0.094, top - 1.4, 0.086)
      for (const s of [-1, 1])
        beam(
          iron,
          [u + s * w * 0.09, 1.62, -d + 0.55],
          [u - s * w * 0.09, top - 0.23, -d + 0.55],
          0.061,
        )
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const u = s * (w * 0.895 - i * 0.138)
        post(accent, u, h * 0.5, -d + 0.65 + 0.095 * Math.sin(i * 2.77), 0.224, h - 0.31, 0.216)
        post(gold, u, h * 0.42, -d + 0.65 + 0.095 * Math.sin(i * 2.77), 0.244, 0.135, 0.235)
      }
  } else if (formal) {
    for (let i = -3; i <= 3; i++) {
      const x = i * w * 0.259
      box(accent, x, h * 0.483, -d + 0.21, w * 0.242, h * 0.833, 0.16)
      box(gold, x - w * 0.119, h * 0.483, -d + 0.34, 0.047, h * 0.833, 0.062)
    }
    const seal = grand ? 1.95 : 0.98
    for (let i = 0; i < 2; i++)
      part('arch', gold, 0, h * 0.68, -d + 0.43, seal, seal, seal, 0, 0, pi * i)
    for (const r of [0, pi / 2])
      box(cream, 0, h * 0.68, -d + 0.46, 0.065, seal * 1.28, 0.1, 0, 0, r)
    if (dept === 6)
      for (const s of [-1, 1]) {
        for (const t of [2.66, 5.65]) {
          post(cream, s * t, h * 0.5, -d + 0.74, 0.61, h, 0.61)
          for (const y of [1.24, h - 2, h - 1.53]) post(gold, s * t, y, -d + 0.74, 0.78, 0.26, 0.78)
        }
        for (let j = 0; j < 5; j++)
          box(0x522a25, s * 4.84, 1 + j * 0.249, -d + 1.18, 2.73, 0.242, 0.74)
      }
  } else {
    for (let j = -3; j <= 3; j++) {
      const x = j * w * 0.246
      for (let i = 0; i < 6; i++) {
        const y = 1.23 + i * 0.446
        box(wood, x, y, -d + 0.405, w * 0.241, 0.069, 0.48)
        for (let a = -2; a <= 2; a++) {
          const color = pick(dept === 2 ? [0xd77f3f, cream, 0x287060] : [wood, accent, iron, light])
          const u = x + a * 0.043 * w
          if (dept === 2) {
            post(color, u, y + 0.143, -d + 0.392, 0.174, 0.245, 0.174)
            post(color, u, y + 0.281, -d + 0.392, 0.085, 0.136, 0.085)
          } else {
            box(color, u, y + 0.212, -d + 0.389, 0.041 * w, 0.317, 0.35)
            box(cream, u, y + 0.193, -d + 0.57, 0.03 * w, 0.073, 0.029)
          }
        }
      }
    }
  }
  if (dept === 2 || dept === 5)
    for (let j = -6; j <= 6; j++) {
      const x = j * 0.677
      part(
        'gable',
        j % 2 ? accent : cream,
        x,
        h - 2.314 + 0.011 * j * j,
        0.16,
        0.647,
        -0.814,
        0.057,
      )
    }
  const sy = grand ? 4.6 : lookout ? 2.91 : formal ? 2.81 : 3.98
  sign(
    address.name.toUpperCase(),
    plan.station,
    sy,
    -d + 0.82,
    grand ? 5.31 : 3.76,
    grand ? 0.765 : 0.517,
  )
  box(accent, 0, 1.56, d - 0.18, 2.84, 3.12, 0.18)
  for (const s of [-1, 1]) {
    box(wood, s * 0.66, 1.49, d - 0.29, 1.28, 2.98, 0.09)
    for (const [py, ph] of [
      [0.82, 0.92],
      [2.12, 1.1],
    ])
      box(accent, s * 0.66, py, d - 0.34, 0.84, ph, 0.03)
    ball(gold, s * 0.16, 1.26, d - 0.37, 0.095, 0.095, 0.095)
  }
  sign('EXIT', 0, 3.38, d - 0.26, 1.53, 0.43, pi)
  for (const f of plan.blocks) {
    const { type, x, z, w: a, d: b } = f
    origin(x, 0, z)
    function table(y, xspan = a, depth = b) {
      box(wood, 0, y - 0.059, 0, xspan, 0.117, depth)
      for (const s of [-1, 1])
        for (const q of [-1, 1])
          box(wood, s * (xspan * 0.5 - 0.091), y * 0.5, q * (depth * 0.5 - 0.098), 0.123, y, 0.123)
    }
    if (type === 'desk') {
      table(0.99)
      box(wood, 0, 0.49, 0.474, a, 0.928, 0.17)
      for (let i = -2; i <= 2; i++) {
        const u = i * a * 0.194
        box(accent, u, 0.49, 0.57, a * 0.17, 0.711, 0.043)
        box(gold, u, 0.49, 0.601, 0.17, 0.17, 0.024, 0, 0, pi / 4)
      }
      for (let i = 0; i < 6; i++)
        box(i % 2 ? cream : brick, a * 0.32, 1 + i * 0.04, 0.03, 0.53, 0.039, 0.42, rand() * 0.25)
      box(cream, 0, 1.003, 0, 0.58, 0.012, 0.49, 0.33)
      post(iron, -0.51, 1.103, 0, 0.19, 0.207, 0.19)
      beam(gold, [-0.51, 1.13, 0], [-0.638, 1.52, 0], 0.026)
    } else if (type === 'charts') {
      table(0.88)
      draftingBoard(k, 0, 0.885, 0, 1.65)
    } else if (type === 'library' || type === 'pigeonholes') {
      const mail = type === 'pigeonholes'
      const levels = mail ? 6 : grand ? 8 : 5
      box(wood, 0, levels * 0.27, 0, a - 0.05, levels * 0.54, 0.09)
      for (let i = 0; i <= levels; i++) {
        box(wood, 0, 0.071 + 0.54 * i, 0, a, 0.12, b)
        if (i === levels) break
        for (const side of [-1, 1])
          for (let u = -a / 2 + 0.105; u < a / 2 - 0.045; u += mail ? 0.364 : 0.147) {
            const v = side * b * 0.328
            if (mail) {
              box(wood, u, 0.34 + i * 0.54, v, 0.051, 0.48, b * 0.38)
              for (let q = 0; q < 1 + rand() * 3; q++)
                box(
                  cream,
                  u + 0.15,
                  0.16 + i * 0.54 + q * 0.056,
                  v,
                  0.238,
                  0.05,
                  0.48,
                  rand() * 0.19,
                )
            } else {
              const r = 0.281 + rand() * 0.119
              box(
                pick([accent, brick, 0x294757, 0x273f32, 0x935634]),
                u,
                0.125 + i * 0.54 + r * 0.5,
                v,
                0.134,
                r,
                0.328,
              )
              box(gold, u, 0.22 + i * 0.54, v + 0.165 * side, 0.127, 0.017, 0.014)
            }
          }
      }
    } else if (type === 'mess' || type === 'benches') {
      if (type === 'mess') {
        table(0.79, a, 0.93)
        for (let i = -1; i <= 1; i++) {
          post(cream, i * 0.76, 0.813, 0, 0.42, 0.047, 0.42)
          ball(light, i * 0.76, 0.87, 0, 0.28, 0.139, 0.165)
        }
      }
      for (const side of type === 'mess' ? [-1, 1] : [1]) {
        const v = type === 'mess' ? side * 0.846 : 0
        box(wood, 0, 0.41, v, a, 0.16, 0.412)
        for (const q of [-1, 1]) box(wood, q * a * 0.442, 0.23, v, 0.118, 0.46, 0.33)
        if (type === 'benches') {
          box(wood, 0, 0.731, v + 0.185, a, 0.722, 0.112)
          box(gold, 0, 1.089, v + 0.185, a, 0.06, 0.158)
        }
      }
    } else if (type === 'bunk') {
      for (const s of [-1, 1])
        for (const q of [-1, 1]) post(iron, 0.673 * s, 1, 0.985 * q, 0.091, 2.14, 0.091)
      for (const y of [0.45, 1.74]) {
        box(cream, 0, y, 0, 1.29, 0.18, 2.11)
        box(accent, 0, y + 0.11, 0.286, 1.308, 0.105, 1.54)
        ball(cream, 0, y + 0.177, -0.739, 0.91, 0.21, 0.44)
      }
    } else if (type === 'council') {
      box(wood, 0, 0.214, 0, 1.28, 0.34, 2.51)
      box(accent, Math.sign(x) * 0.6, 0.781, 0, 0.343, 1.18, 2.52)
      for (let i = -1; i <= 1; i++) {
        ball(0x508896, 0, 0.462, i * 0.779, 1.57, 0.312, 1.16)
        ball(0x508896, Math.sign(x) * 0.448, 0.92, i * 0.779, 0.56, 0.991, 1.25)
        ball(gold, Math.sign(x) * 0.178, 0.921, i * 0.779, 0.068, 0.068, 0.068)
      }
      for (const s of [-1, 1]) box(accent, 0, 0.59, s * 1.217, 1.42, 0.728, 0.226)
    } else if (type === 'signal') {
      for (let i = 0; i < 3; i++)
        beam(
          wood,
          [0, 1.42, 0],
          [0.755 * Math.cos(i * 2.094), 0.01, 0.755 * Math.sin(i * 2.094)],
          0.113,
        )
      post(gold, 0, 1.52, 0, 0.343, 0.238, 0.343)
      for (let i = 0; i < 4; i++)
        post(
          i % 2 ? iron : gold,
          0,
          1.7 + i * 0.061,
          i * 0.34 - 0.51,
          0.22 + i * 0.05,
          0.377,
          0.22 + i * 0.05,
          0,
          1.744,
        )
    } else {
      for (let i = 0; i < 2 + (id % 2); i++) {
        const y = 0.36 + i * 0.72
        box(wood, 0, y, 0, a - 0.17, 0.69, b - 0.15)
        for (const q of [-1, 1]) box(iron, q * a * 0.313, y, 0, 0.091, 0.721, b - 0.1)
        box(gold, 0, y, b * 0.5 - 0.04, 0.28, 0.165, 0.104)
      }
    }
  }
  origin()
  k.finish()
  scene.userData.host = attendant(scene, plan)
  scene.userData.illuminate = () => {}
  return scene
}
