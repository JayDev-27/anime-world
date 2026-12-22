import { tideMarks } from './tide-marks.js'
import { streetWindows } from './windows.js'
import { moorings } from './swim.js'
import { bridgeTrim, shadeTree, lamp } from './quay.js'
import { kit, pi, cream, iron, gold, green, brick } from './kit.js'
import { bridgeHeight, crossings, lotCenter, stops } from './route.js'
import { terraces } from './terraces.js'
import { buildKeelhouse } from './keelhouse.js'

export function city(scene, clock, directory) {
  const lower = kit(scene, 713, clock)
  const fronts = []
  const { origin, box, post, part, ball, beam, rand, pick, sign, finish } = lower
  const lime = 0xead6b5,
    wood = 0x764432
  function house(w, h, detail = false, builder) {
    const { box, part, post, ball, pick, rand } = builder ?? lower
    const frame = (builder ?? lower).frame()
    const id = directory.register(frame, undefined)
    const entry = directory.doors.at(-1)
    if (!builder) directory.register(frame, undefined, -1, id)
    const rear = builder ? null : directory.doors.at(-1)
    const tint = pick([
      0xffefd9, 0xfff4e3, 0xffce96, 0xe6dad6, 0xe5ecf5, 0xffe9cb, 0xfff7dd, 0xe4c3b2, 0xeab388,
      0xe9b185, 0xe1ad8e, 0xd1cfb5, 0xffd791, 0x99c6c5,
    ])
    const roof = pick([brick, 0xe46437, 0xcc4924, 0xcd553b, 0xa73b30])
    const trim = pick([green, 0x324758, 0x366868, 0x753735, 0x457c8b])
    entry.face = detail
      ? { size: { style: 'glazed', paint: trim, trim: 0x152e3c } }
      : { out: -0.2, size: { w: 1.4, h: 2.62, paint: trim, trim } }
    if (rear) rear.face = { size: { paint: trim, trim: 0x3c1d20 } }
    box(tint, 0, h / 2, 0, w, h, 7)
    box(lime, 0, 0.4, 0, w + 0.16, 0.8, 7.22)
    box(cream, 0, h, 0, w + 0.5, 0.38, 7.7)
    const barrel = rand() < 0.24
    if (barrel) {
      post(roof, 0, h, 0, 7.6, w + 0.47, 7.6, 0, 0, pi / 2)
      for (const s of [-1, 1]) {
        post(cream, s * (w / 2 + 0.26), h, 0, 7.3, 0.12, 7.3, 0, 0, pi / 2)
        post(roof, s * (w / 2 + 0.36), h, 0, 6.85, 0.15, 6.85, 0, 0, pi / 2)
        post(cream, s * (w / 2 + 0.48), h, 0, 4.25, 0.13, 4.25, 0, 0, pi / 2)
        post(iron, s * (w / 2 + 0.58), h, 0, 3.75, 0.14, 3.75, 0, 0, pi / 2)
      }
    } else {
      part('gable', tint, 0, h, 0, 7.4, 2.12, w + 0.12, pi / 2)
      for (const s of [-1, 1]) {
        box(roof, 0, h + 1.08, s * 2, w + 0.75, 0.34, 4.65, 0, s * 0.45)
        box(cream, s * (w / 2 - 0.21), h / 2, 3.55, 0.36, h, 0.18)
      }
      post(roof, 0, h + 2.14, 0, 0.42, w + 0.88, 0.42, 0, 0, pi / 2)
    }
    for (const s of [-1, 1]) {
      if (!detail || s < 0) part('bay', tint, 0, h / 2, s * 3.53, w, h - 0.44, 1, s === 1 ? 0 : pi)
      part('bay', tint, s * (w / 2 + 0.035), h / 2, 0, 6.95, h - 0.44, 1, (s * pi) / 2)
      for (let f = 1; f < h / 3.45 - 0.4; f += 2)
        box(lime, 0, 3.45 * f, s * 3.6, w + 0.14, 0.185, 0.32)
    }
    if (!detail) {
      const y = 3.45 * (1 + Math.floor(rand() * 2))
      box(cream, 0, y, 3.88, w * 0.68, 0.23, 1.18)
      box(iron, 0, y + 0.9, 4.4, w * 0.66, 0.09, 0.09)
      for (let j = -5; j <= 5; j++) box(iron, j * w * 0.065, y + 0.48, 4.4, 0.07, 0.81, 0.07)
      if (rand() < 0.46) {
        const bottom = rand() < 0.4 ? 3.45 : 6.9
        box(cream, 0, bottom, 3.87, w * 0.91, 0.25, 1.42)
        for (let j = -3; j <= 3; j++) {
          box(wood, j * w * 0.115, bottom + 0.33, 4.3, w * 0.11, 0.52, 0.41)
          box(
            pick([0x35654a, 0x749432, 0x4f7942]),
            j * w * 0.115,
            bottom + 0.63,
            4.32,
            w * 0.112,
            0.33 + rand() * 0.32,
            0.46,
          )
        }
        box(trim, 0, bottom + 2.76, 4.16, w * 0.94, 0.14, 1.75, 0, 0.25)
      }
      box(trim, 0, 1.37, 3.61, 1.53, 2.74, 0.18)
      part('arch', cream, 0, 2.6, 3.72, 1.69, 1.7, 1.85)
      post(trim, 0, 2.6, 3.6, 1.54, 0.21, 1.54, 0, pi / 2)
    }
    if (rand() > 0.35) {
      box(lime, w * 0.26, h + 2, 1, 1, 2.4, 1)
      box(roof, w * 0.26, h + 3.2, 1, 1.35, 0.32, 1.35)
    }
    if (!detail) return id
    const cols = Math.max(2, Math.floor(w / 2.5))
    for (let j = detail ? 1 : 0; j < Math.floor(h / 3.45); j++) {
      const y = j * 3.45 + 1.9
      if (detail) box(cream, 0, y - 1.44, 3.56, w, 0.18, 0.26)
      for (let i = 0; i < cols; i++) {
        const x = w * ((i + 0.5) / cols - 0.5)
        box(cream, x, y, 3.55, 1.45, 2.16, 0.23)
        box(0x245062, x, y, 3.7, 1.15, 1.88, 0.09)
        box(lime, x, y - 0.99, 3.78, 1.68, 0.15, 0.48)
        part('arch', cream, x, y + 0.86, 3.7, 1.38, 1.39, 1.25)
        post(iron, x, y + 0.86, 3.67, 1.12, 0.1, 1.12, 0, pi / 2)
        box(cream, x, y, 3.79, 0.074, 1.9, 0.08)
        box(cream, x, y + 0.26, 3.79, 1.18, 0.07, 0.08)
        for (const s of [-1, 1]) {
          box(trim, x + s * 0.94, y, 3.7, 0.48, 1.9, 0.15)
          for (let k = 0; k < 6; k++)
            box(0x283e41, x + s * 0.94, y - 0.68 + k * 0.26, 3.79, 0.39, 0.046, 0.08)
        }
        if (rand() < 0.47) {
          box(wood, x, y - 0.85, 3.98, 1.3, 0.36, 0.39)
          for (let k = 0; k < 8; k++) {
            ball(0x448734, x - 0.54 + 0.15 * k, y - 0.64, 4, 0.35, 0.35, 0.39)
            ball(
              pick([0xff5053, 0xffda57, 0xe7446f]),
              x - 0.54 + 0.15 * k,
              y - 0.5 + rand() * 0.15,
              4.09,
              0.16,
              0.18,
              0.14,
            )
          }
        }
      }
    }
    if (!barrel)
      for (let i = 0; i < w * 3; i++)
        post(roof, -w * 0.5 + i / 3, h + 1.25, 2, 0.2, 4.6, 0.2, 0, pi / 2 + 0.45)
    box(wood, 0, 1.47, 3.65, 2.2, 2.94, 0.27)
    for (const s of [-1, 1]) {
      box(trim, s * 0.52, 1.44, 3.81, 0.96, 2.72, 0.12)
      box(0x152e3c, s * 0.52, 1.97, 3.89, 0.8, 1.22, 0.1)
      ball(gold, s * 0.19, 1.16, 4, 0.13, 0.13, 0.13)
      box(wood, s * w * 0.32, 1.75, 3.6, w * 0.26, 2.3, 0.3)
      box(0x294b5c, s * w * 0.32, 1.75, 3.81, w * 0.23, 2.04, 0.14)
      box(cream, s * w * 0.32, 1.75, 3.91, 0.09, 2.14, 0.14)
    }
    const awning = pick([brick, green, 0xe49328, 0x2e6c9c])
    if (rand() > 0.25)
      for (let i = 0; i < 15; i++) {
        const x = ((i - 7) * w) / 16,
          c = i % 2 ? cream : awning
        box(c, x, 3.34, 4.56, w / 16 + 0.006, 0.11, 2.25, 0, 0.32)
        box(c, x, 2.83, 5.63, w / 16, 0.32, 0.09)
        ball(c, x, 2.69, 5.63, w / 16, 0.29, 0.1)
      }
    box(lime, 0, 7, 3.96, w, 0.23, 1.46)
    for (let i = 0; i < w * 4; i++) box(iron, i / 4 - w / 2, 7.55, 4.62, 0.045, 1, 0.05)
    box(iron, 0, 8, 4.62, w, 0.1, 0.1)
    return id
  }
  const tools = kit(scene, 507, clock)
  terraces(scene, clock, tools, (w, h) => house(w, h, false, tools), directory)
  const upperDetail = tools.finish(true)
  origin()
  function pave(x, z, w, d) {
    box(0xac8970, x, 0.8, z, w, 3.4, d)
    box(0xe3c9a2, x, 2.48, z, w, 0.12, d)
  }
  for (const [x, w] of [
    [-88, 48],
    [-30, 52],
    [88, 48],
  ])
    pave(x, 85, w, 16)
  for (const z of [79.5, 90.5]) pave(30, z, 52, 5)
  function vault(x, z, w, d) {
    box(0x785a46, x, 2.27, z, w, 0.45, d)
    box(0xe3c9a2, x, 2.48, z, w, 0.12, d)
  }
  vault(30, 85, 52, 6)
  for (let x = 6; x < 56; x += 5) {
    box(wood, x, 1.96, 85, 0.3, 0.22, 6)
    for (const side of [-1, 1]) {
      const v = 85 + side * 2.82
      ball(0xffdb81, x, 1.51, v, 0.21, 0.42, 0.21)
      post(iron, x, 1.8, v, 0.084, 0.25, 0.084)
      for (const y of [1.29, 1.72]) post(gold, x, y, v, 0.23, 0.064, 0.23)
    }
  }
  for (const c of [-60, 0, 60]) {
    vault(c, 85, 8, 16)
    for (const z of [77, 81, 89, 93]) {
      box(lime, c, 1.99, z, 8.06, 0.38, 0.35)
      box(wood, c, 1.806, z, 7.9, 0.06, 0.367)
      for (let i = -6; i <= 6; i++) {
        const u = c + i * 0.588
        box(i % 2 ? 0xc9a278 : 0xdaa977, u, 2.145, z, 0.571, 0.574, 0.391)
        for (const side of [-1, 1]) ball(gold, u, 1.973, z + side * 0.21, 0.076, 0.081, 0.036)
      }
      for (const side of [-1, 1]) {
        const x = c + 3.8 * side
        box(0x806554, x, 0.75, z, 0.38, 2.38, 0.45)
        beam(wood, [x, 0.81, z], [x - side * 1.24, 1.93, z], 0.22)
        ball(0xffcf69, x - side * 0.27, 1.17, z + 0.27, 0.25, 0.51, 0.25)
        for (const y of [0.87, 1.46]) post(iron, x - side * 0.27, y, z + 0.27, 0.31, 0.1, 0.31)
      }
    }
  }
  sign('SEA   ›', 60, 1.39, 92.87, 2.68, 0.66, pi)
  sign('EAST CANAL', 63.91, 1.28, 85, 3.5, 0.62, -pi / 2)
  // The sleepers are just above the water. Grate the blind end facing the rails.
  for (let i = -9; i <= 9; i++) post(iron, 60 + i * 0.41, 0.8, 93, 0.105, 2.46, 0.105)

  for (let i = -55; i <= 55; i++) {
    if (Math.abs(i * 2 - 60 * Math.round(i / 30)) < 5) continue
    for (let j = 0; j < 4; j++)
      box(
        [0xb7977a, 0xc3a584, 0xa58164][Math.abs(i + j) % 3],
        i * 2 + (j % 2) * 0.58,
        0.31 + j * 0.595,
        93,
        1.986,
        0.577,
        0.17,
      )
    // Keep the coach doors clear of the quay bollards at each stop: the
    // door gap stands at stop + 2.1 when the train is in.
    if (i % 3 === 0 && !stops.some((stop) => Math.abs(i * 2 - (stop + 2.1)) < 2.6)) {
      post(wood, i * 2, 1.55, 93.19, 0.42, 3.5, 0.42)
      for (let u = 0; u < 4; u++)
        post(u % 2 ? cream : brick, i * 2, 2.89 + u * 0.195, 93.19, 0.43, 0.194, 0.43)
    }
  }
  pave(0, -6.25, 224, 8.5)
  // Cut stone at the waterline. Stagger the courses and darken the submerged edge.
  for (const x of [-67, -53, -10, 10, 53, 67]) {
    const sign = Math.sign(x) * (Math.abs(x) === 53 ? 1 : -1)
    for (let row = 0; row < 5; row++) {
      for (let j = 0; j < 50; j++) {
        const stone = [0xdecaad, 0xdfc5a7, 0xc6af97, 0xf3d5af][(j * 7 + row * 5) % 4]
        box(
          row === 0 ? 0x74857c : stone,
          x,
          0.28 + 0.476 * row,
          -1 + j * 1.56 + 0.78 * (row % 2),
          0.16 + 0.02 * (j % 3),
          0.454,
          1.542,
        )
      }
    }
    for (let i = 0; i < 8; i++) {
      const z = 2 + 10 * i
      box(0xa49176, x + 0.09 * sign, 1.12, z, 0.29, 2.36, 0.81)
      box(cream, x + 0.12 * sign, 2.25, z, 0.48, 0.34, 1)
      post(iron, x + 0.28 * sign, 1.72, z, 0.335, 0.13, 0.335, 0, 0, pi / 2)
      part('arch', 0x75502e, x + 0.36 * sign, 1.63, z, 0.43, 0.52, 0.78, pi / 2, 0, pi)
    }
  }
  for (const s of [-1, 1]) pave(s * 88, -21, 48, 21)
  for (const s of [-1, 1]) {
    origin()
    pave(s * 31.5, 37.5, 43, 79)
    pave(s * 89.5, 37.5, 45, 79)
    for (let i = 0; i < 8; i++) {
      const z = lotCenter(i)
      origin(22 * s, 2.54, z, (-s * pi) / 2)
      const lot = house(8.34, 10.6 + Math.floor(rand() * 3) * 3.45, true)
      if (i % 2 === 1) sign(directory.houses[lot].trade.name.toUpperCase(), 0, 4, 3.83, 4.6, 0.88)
      if (i % 2 === 0) shadeTree(lower, -3, 0, 6.5, 5.6 + rand() * 2, i * 331 + 420 + s * 73)
    }
    // Second entrances face the market lanes on the reverse side of the canal houses.
    for (const x of [22, 38, 82, 99])
      for (let i = 0; i < 8; i++) {
        if (s === -1 && x === 38 && i === 7) continue
        origin(x * s, 2.54, lotCenter(i), ((s * pi) / 2) * (x === 38 || x === 99 ? -1 : 1))
        const paint = [0x275252, 0x873d33, 0x6b5849, 0x345875][(i + x) % 4]
        fronts.push({ ...lower.frame(), paint })
        box(paint, 0, 1.6, 3.62, 7.77, 3.22, 0.21)
        for (const side of [-1, 1]) {
          box(cream, side * 2.34, 1.06, 3.98, 2.77, 0.14, 0.41)
          box(wood, side * 0.39, 1.37, 3.79, 0.71, 2.73, 0.14)
          box(iron, side * 0.39, 1.91, 3.87, 0.58, 1.25, 0.05)
          ball(gold, side * 0.17, 1.12, 3.94, 0.12, 0.12, 0.12)
          box(lime, side * 3.83, 1.72, 3.79, 0.36, 3.44, 0.54)
        }
        box(cream, 0, 3.45, 3.84, 8.15, 0.23, 0.88)
        if (i % 3 === 0) {
          for (let k = -5; k <= 5; k++)
            box(k % 2 ? paint : cream, k * 0.7, 3.28, 4.31, 0.7, 0.12, 1.73, 0, 0.27)
        } else if (x === 22) {
          const side = (i % 2 ? 1 : -1) * 2.87
          box(iron, side, 4.8, 4.58, 0.1, 0.11, 2.15)
          box(wood, side, 4, 4.93, 0.18, 1.28, 1.66)
          fronts.at(-1).blade = side
        }
      }
    for (const row of [38, 82, 99]) {
      for (let i = 0; i < 8; i++) {
        if (s === -1 && row === 38 && i === 7) continue
        origin(row * s, 2.54, lotCenter(i), ((s * pi) / 2) * (row === 38 ? 1 : -1))
        const lot = house(8.36, 10.45 + Math.floor(rand() * 5) * 3.45)
        const name = directory.houses[lot].trade.name.toUpperCase()
        if (i % 3 !== 0) {
          const tint = pick([0x964033, 0x27616c, 0xc98941, 0x3c6561])
          box(wood, 0, 3.36, 3.8, 7.8, 0.34, 0.64)
          for (let j = -6; j <= 6; j++) {
            box(j % 2 ? tint : cream, j * 0.6, 3.1, 4.46, 0.6, 0.12, 1.84, 0, 0.32)
            ball(j % 2 ? tint : cream, j * 0.6, 2.75, 5.36, 0.61, 0.37, 0.21)
          }
          if (row === 38) sign(name, 0, 4, 3.85, 4.3, 1.03, 0, '#275154')
        }
        if (i % 2 === 1) {
          post(iron, -3.1, 1.73, 3.8, 0.125, 3.46, 0.125)
          beam(iron, [-3.1, 3.21, 3.8], [-3.1, 3.7, 5.18], 0.1)
          ball(0xffc457, -3.1, 3.32, 5.04, 0.49, 0.64, 0.49)
          part('cone', iron, -3.1, 3.75, 5.04, 0.65, 0.42, 0.65)
        }
      }
    }
    origin()
    for (let j = 0; j < 5; j++) {
      const z = 7 + j * 15
      if (j === 2) continue
      for (const x of [45, 75, 107]) {
        shadeTree(lower, s * x, 2.54, z, 6.76 + ((x + j) % 4) * 0.46, x * 97 + j * 75 + s)
      }
      for (const x of [27.25, 92.7]) {
        const c = pick([0xe59c40, 0xc94d35, 0x458141])
        for (const end of [-0.48, 3.06]) {
          post(wood, (x + 0.56) * s, 3.8, z + end, 0.097, 2.56, 0.097)
          beam(wood, [(x + 0.56) * s, 5.05, z + end], [(x - 1.57) * s, 5.82, z + end], 0.071)
        }
        for (let k = 0; k < 9; k++)
          box(
            k % 2 ? green : cream,
            (x - 0.51) * s,
            5.48,
            z - 0.34 + 0.41 * k,
            2.52,
            0.11,
            0.414,
            0,
            0,
            -0.35 * s,
          )
        for (let k = 0; k < 3; k++) {
          const t = z + k * 1.3
          box(wood, x * s, 3, t, 1, 0.92, 1.27)
          for (let u = 0; u < 4; u++) box(0xb2784e, x * s, 2.7 + 0.24 * u, t, 1.08, 0.2, 1.29)
          for (let u = 0; u < 12; u++)
            ball(
              c,
              x * s + 0.24 * ((u % 3) - 1),
              3.55 + rand() * 0.12,
              t + 0.27 * (Math.floor(u / 3) - 1.5),
              0.27,
              0.29,
              0.27,
            )
        }
      }
    }
    for (const bank of [53, 67]) {
      for (let j = 0; j < 52; j++) {
        box(cream, s * bank, 2.53, -1.2 + 1.5 * j, 0.47, 0.21, 1.48)
        if (j % 6 === 0) post(wood, s * bank, 1.68, -1.2 + j * 1.5, 0.28, 3.54, 0.28)
      }
    }
    for (let j = 0; j < 65; j++) {
      const z = -1.3 + j * 1.21
      box(pick([lime, cream, 0xd9bd92]), s * 9.55, 2.4, z, 0.8, 0.44, 1.19)
      if (j % 6 === 0) {
        post(wood, s * 9.2, 0.92, z, 0.41, 3.86, 0.41)
        for (let k = 0; k < 4; k++)
          post(k % 2 ? cream : brick, s * 9.2, 2.74 + k * 0.24, z, 0.43, 0.25, 0.43)
      }
    }
    for (let i = 0; i < 7; i++) {
      const z = 1 + i * 11.8
      // The bridge-corner lamps already stand where this row would land
      // at a crossing; placing both leaves a doubled post there.
      if (crossings.some((c) => Math.abs(z - c) < 4.6)) continue
      lamp(lower, s * 10.4, 2.54, z)
    }
  }
  for (const center of [0, 60, -60])
    for (const z of crossings) {
      origin(center, 0, 0)
      const span = center ? 7 : 10
      bridgeTrim(lower, span, z)
      for (let k = -2 * span; k <= 2 * span; k++) {
        const x = k * 0.5,
          y = bridgeHeight(x + center, z),
          angle = -Math.atan((3.9 * x) / (span * span))
        box(0xcfaa82, x, 2.18 + y, z, 0.57, 0.69, 5.69, 0, 0, angle)
        for (const side of [-1, 1]) {
          box(k % 2 ? lime : cream, x, 1.94 + y, z + side * 2.86, 0.526, 1.04, 0.21, 0, 0, angle)
          post(cream, x, 3.01 + y, z + side * 2.7, 0.135, 0.98, 0.135)
          box(lime, x, 3.53 + y, z + side * 2.7, 0.57, 0.2, 0.37, 0, 0, angle)
          if (k % 10 === 0) {
            box(lime, x, 3 + y, z + side * 2.7, 0.53, 1.25, 0.55)
            ball(gold, x, 3.81 + y, z + side * 2.7, 0.35, 0.35, 0.35)
          }
        }
      }
    }
  origin()
  for (let j = 0; j < 3; j++) {
    const z = 11 + j * 17
    for (let i = 0; i < 22; i++) {
      const x = i * 1.36 - 14.28
      const y = 9 + 2.6 * (x / 15) ** 2
      beam(wood, [x - 0.7, y - 0.025 * x, z], [x + 0.7, y + 0.025 * x, z], 0.046)
      part(
        'cone',
        pick([brick, green, gold, cream, 0x3b89af]),
        x,
        y - 0.56,
        z,
        0.81,
        1.12,
        0.085,
        0,
        pi,
      )
    }
  }
  // Moored launches with raised prows, slatted benches and striped canopies.
  for (const [x, z, a] of moorings) {
    origin(x, 0.12, z, a)
    const hull = pick([brick, green, iron])
    for (let k = -10; k <= 10; k++) {
      const w = 2.13 * (1 - (k / 10.6) ** 2),
        h = 0.35 + 0.37 * (k / 10) ** 4
      box(wood, 0, 0.2, k * 0.32, w, 0.26, 0.34)
      for (const s of [-1, 1]) {
        box(hull, (s * w) / 2, h, k * 0.32, 0.19, 0.63, 0.37)
        box(gold, (s * w) / 2, h + 0.3, k * 0.32, 0.2, 0.07, 0.39)
      }
      if (k % 5 === 0) box(lime, 0, h + 0.08, k * 0.32, w, 0.13, 0.29)
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) post(wood, s * 0.9, 1.21, t * 1.15, 0.076, 1.92, 0.076)
    for (let i = -5; i <= 5; i++)
      ball(i % 2 ? cream : hull, i * 0.198, 2.23 - 0.1 * (i / 5) ** 2, 0, 0.32, 0.29, 3.6)
  }
  origin()
  // Merchant brigantines at the deep water berths. The quays stay clear.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      origin(side * (122 + j * 2), 0, 63 - j * 35, side * 0.07)
      const hull = pick([0x214052, 0x753e2e, 0x295b60])
      for (let i = -17; i <= 17; i++) {
        const taper = 1 - (Math.abs(i) / 18) ** 2.7
        const h = 3.95 + 1.6 * (i / 17) ** 4
        box(hull, 0, h / 2, i * 0.79, 8 * taper, h, 0.84)
        box(wood, 0, h, i * 0.79, 7.8 * taper, 0.15, 0.85)
        for (const s of [-1, 1]) {
          box(gold, s * 4 * taper, h - 0.39, i * 0.79, 0.13, 0.15, 0.88)
          if (i % 3 === 0) post(iron, s * 4 * taper, 2.85, i * 0.79, 0.55, 0.26, 0.55, 0, 0, pi / 2)
        }
      }
      for (const mast of [-6, 5]) {
        const h = mast > 0 ? 23 : 18
        post(wood, 0, h / 2 + 2, mast, 0.29, h, 0.29)
        for (const z of [-12, 12]) beam(iron, [0, h + 1.92, mast], [0, 5.45, z], 0.045)
        for (let k = 0; k < 2; k++) {
          const w = 10 - 2.25 * k,
            top = h - 6 * k
          post(wood, 0, top, mast, 0.21, w + 1, 0.21, 0, 0, pi / 2)
          for (let i = 0; i < 12; i++) {
            const a = (pi * (i + 0.5)) / 12
            box(
              i === 1 || i === 10 ? hull : cream,
              0,
              top - 0.25 - i * 0.456,
              mast + Math.sin(a) * 0.86,
              w,
              0.53,
              0.09,
              0,
              -Math.atan(0.49 * Math.cos(a)),
            )
          }
        }
        box(brick, 0, h + 1.26, mast - 1.39, 0.06, 1.11, 2.8)
      }
    }
  }
  origin()
  directory.register({ x: -44, z: 76.8, dx: 0, dz: 1 }, 1, 1, undefined, 0.04)
  // Register new homes last. Earlier address numbers are part of saved visits.
  buildKeelhouse(lower, directory)
  sign('OPEN SEA', -16, 4.55, 92, 4.6, 0.88, pi)
  for (const side of [-1, 1]) post(iron, -16 + side * 2.24, 3.7, 92, 0.15, 2.5, 0.15)
  // Dock One and the twin gantries.
  for (const x of [-55, -34]) {
    for (const s of [-1, 1]) box(iron, x + s * 2, 10, 74, 0.6, 15, 0.7)
    for (let j = 0; j < 7; j++) beam(gold, [x - 2, 3 + j * 2, 74], [x + 2, 5 + j * 2, 74], 0.28)
    box(iron, x, 18, 75, 1.4, 1.4, 16)
    beam(iron, [x, 18, 82], [x, 24, 74], 0.19)
    post(iron, x, 15, 82, 0.08, 6, 0.08)
    ball(gold, x, 12, 82, 0.64, 0.75, 0.64)
  }
  box(0x285462, -44, 9, 75, 18, 14, 3)
  for (let i = -7; i <= 7; i++) box(wood, -44 + i, 7, 76.6, 0.96, 9, 0.4)
  sign('DOCK   1', -44, 14, 76.8, 13, 3.5)
  streetWindows(lower, directory, fronts)
  const lowerDetail = finish(true)
  const tideDetail = tideMarks(scene)
  return (camera, mirror = false, terrain = true) => {
    upperDetail(camera, mirror, terrain)
    lowerDetail(camera, mirror, terrain)
    tideDetail(camera, mirror)
  }
}
