import { clinkerHull } from './hull.js'
import { cream, gold, iron, pi } from './kit.js'

// Furniture occupies the same local floor rectangles as the navigation plan.
export function furnish(k, plan, stock, height, scene) {
  const { box, post, ball, beam, part, origin, sign, rand } = k
  const { item, signature } = stock
  const { wood, trim, layout, width, depth, up, keeper } = plan
  const dark = 0x382634,
    rope = 0xc28c50
  function settle(x, z, span, fabric) {
    box(wood, x, 0.208, z, span, 0.297, 0.753)
    box(fabric, x, 0.665, z - 0.336, span, 0.83, 0.225)
    for (const s of [-1, 1]) {
      box(fabric, x + s * span * 0.462, 0.464, z, 0.187, 0.671, 0.807)
      ball(fabric, x + s * span * 0.462, 0.796, z, 0.212, 0.146, 0.802)
    }
    for (let j = -1; j <= 1; j++) {
      const u = x + j * span * 0.282
      box(fabric, u, 0.413, z + 0.059, span * 0.277, 0.163, 0.643)
      box(fabric, u, 0.789, z - 0.193, span * 0.275, 0.622, 0.188, 0, -0.096)
      for (let a = -1; a <= 1; a++) ball(gold, u + a * 0.134, 0.846, z - 0.093, 0.026, 0.029, 0.019)
    }
  }
  function launch(w, d) {
    // A full-size clinker hull under repair. Planks follow the rising stem.
    for (let j = -16; j <= 16; j++) {
      const u = j / 16,
        r = (1 - 0.931 * u * u) * w * 0.404,
        v = u * d * 0.47
      const y = 0.421 + 0.48 * u * u
      box(wood, 0, y, v, 0.168, 0.196, d * 0.071)
      if (j % 4 === 0) {
        box(dark, 0, 0.19, v, w * 0.87, 0.368, 0.143)
        box(wood, 0, 0.255, v, 0.219, 0.49, 0.197)
        box(cream, 0, y + 0.856, v, r * 1.82, 0.077, 0.156)
      }
      for (const s of [-1, 1]) {
        if (j % 4 === 0) beam(wood, [0, y, v], [s * r, y + 1.14, v], 0.129)
        for (let l = 0; l < 9; l++) {
          if (s === 1 && l >= 3 && l < 7 && j < 4 && j > -7) continue
          const a = (l + 1) / 9,
            b = Math.sin(a * 1.413)
          const x = s * r * b,
            Y = y + a * 1.058
          if (j % 3 === 0) ball(gold, x + s * 0.053, Y, v, 0.034, 0.044, 0.047)
        }
      }
    }
    for (const s of [-1, 1]) {
      post(iron, 0, 1.648, s * d * 0.466, 0.156, 0.86, 0.157)
      post(gold, 0, 2.058, s * d * 0.466, 0.19, 0.081, 0.19)
      const z = s * d * 0.282
      for (const a of [-1, 1]) beam(rope, [a * w * 0.392, 0.98, z], [0, 3.29, z], 0.039)
      post(iron, 0, (height + 3.29) / 2, z, 0.048, height - 3.29, 0.047)
      for (let i = 0; i < 2; i++) part('arch', gold, 0, 3.294, z, 0.397, 0.397, 0.452, 0, 0, i * pi)
    }
  }
  function furniture(b) {
    const { type, x, z, w, h, d } = b
    if (type === 'island') {
      box(wood, x, 0.46, z, w, 0.917, d)
      box(cream, x, 0.97, z, w + 0.036, 0.14, d + 0.04)
      for (let i = -2; i <= 2; i++) {
        for (const side of [-1, 1]) {
          box(trim, x + i * w * 0.194, 0.49, z + side * d * 0.502, w * 0.176, 0.694, 0.041)
          item(x + i * w * 0.194, h, z + side * 0.28)
        }
      }
      for (const a of [-1, 1]) post(iron, x + a * w * 0.456, 1.97, z, 0.061, 2.08, 0.07)
      for (let i = -5; i <= 5; i++) {
        box(i % 2 ? cream : trim, x + i * w * 0.101, 2.93, z, w * 0.103, 0.085, 1.54, 0, 0.143)
        ball(i % 2 ? cream : trim, x + i * w * 0.101, 2.78, z + 0.732, w * 0.105, 0.28, 0.089)
      }
    } else if (type === 'settle') {
      settle(x, z, w, trim)
      box(wood, x, 1.18, z - 0.41, w, 0.69, 0.192)
      for (let i = -2; i <= 2; i++) box(cream, x + i * 0.39, 1.19, z - 0.298, 0.29, 0.41, 0.025)
      for (const s of [-1, 1]) {
        post(wood, x + s * 0.996, 1.42, z - 0.37, 0.109, 2.84, 0.126)
        ball(gold, x + s * 0.996, 2.86, z - 0.37, 0.16, 0.19, 0.16)
      }
      part('arch', wood, x, 2.81, z - 0.371, 2, 1.16, 1.72)
    } else if (type === 'partition') {
      box(wood, x, 0.51, z, w * 0.79, 1.02, d)
      for (let i = -4; i <= 4; i++)
        post(i % 2 ? wood : trim, x, 1.68, z + i * 0.18, 0.068, 2.1, 0.069)
      for (let i = 0; i < 6; i++) box(i % 2 ? trim : wood, x, 1.06 + i * 0.344, z, 0.142, 0.071, d)
      for (let j = -1; j <= 1; j++) {
        box(cream, x + 0.1, 1.576, z + j * 0.396, 0.018, 0.521, 0.323)
        for (let i = -2; i <= 2; i++)
          box(
            iron,
            x + 0.114,
            1.58 + i * 0.062,
            z + j * 0.396,
            0.019,
            0.019,
            0.134 + rand() * 0.139,
          )
      }
    } else if (type === 'colonnade') {
      for (let i = -1; i <= 1; i++) {
        post(wood, x + i * w * 0.46, 1.46, z, 0.219, 2.94, 0.216)
        for (const y of [0.29, 2.32, 2.65]) post(gold, x + i * w * 0.46, y, z, 0.273, 0.089, 0.275)
      }
      for (const s of [-1, 1]) part('arch', trim, x + s * w * 0.23, 2.51, z, w * 0.46, 1.26, 2)
      box(wood, x, 3.22, z, w, 0.187, 0.398)
      box(wood, x, 0.514, z, w, 1.028, 0.38)
      for (let i = -3; i <= 3; i++) if (i) item(x + i * w * 0.117, 1.03, z)
    } else if (type === 'counter' && keeper.yaw) {
      origin(x, 0, z, keeper.yaw)
      box(wood, 0, h / 2, 0, d, h, 0.765)
      for (let j = 0; j < 15; j++)
        box(trim, ((j - 7) * d) / 15, h * 0.5, 0.391, d / 15 - 0.021, h * 0.784, 0.07)
      for (const y of [0.149, h - 0.107]) box(gold, 0, y, 0.444, d, 0.046, 0.037)
      box(0xc88048, 0, h, 0, d + 0.125, 0.139, w + 0.112)
      for (const s of [-1, 1]) {
        item(s * (d / 2 - 0.248), h + 0.075, 0, s === 1 ? 'lamp' : undefined)
        item(s * (d / 2 - 0.724), h + 0.075, 0.062)
      }
      origin()
    } else if (type === 'counter' && ['slipway', 'rigging', 'office'].includes(layout)) {
      for (const s of [-1, 1]) {
        for (const a of [-1, 1])
          box(wood, x + s * w * 0.389, h * 0.5, z + a * 0.264, 0.155, h, 0.175, 0, a * 0.245)
        box(wood, x + s * w * 0.389, 0.239, z, 0.171, 0.13, 0.846)
      }
      box(dark, x, 0.291, z, w * 0.89, 0.146, 0.149)
      for (let i = -2; i <= 2; i++) box(wood, x, h - 0.047, z + i * 0.173, w, 0.108, 0.168)
      if (layout === 'rigging') {
        for (let j = 0; j < 3; j++)
          box(
            j % 2 ? 0xba7950 : 0xffce81,
            x,
            h + 0.049 + j * 0.079,
            z - 0.192,
            w * (0.69 + rand() * 0.21),
            0.078,
            0.211,
          )
        item(x + w * 0.405, h + 0.009, z + 0.14, 'rope')
      }
    } else if (type === 'drydock') {
      origin(x, 0, z)
      launch(w, d)
      const hull = clinkerHull(w, d, trim)
      hull.position.set(x, 0, z)
      scene.add(hull)
      origin()
    } else if (type === 'stool') {
      post(iron, x, 0.071, z, 0.521, 0.139, 0.52)
      post(wood, x, h / 2, z, 0.134, h, 0.136)
      post(gold, x, h - 0.126, z, 0.379, 0.062, 0.376)
      post(trim, x, h - 0.041, z, 0.539, 0.114, 0.539)
    } else if (type === 'booth' || type === 'lounge') {
      if (type === 'booth') {
        settle(x, z - 0.258, w, trim)
        post(wood, x, 0.297, z + 0.467, 0.138, 0.594, 0.142)
        box(wood, x, 0.648, z + 0.467, w * 0.764, 0.094, 0.59)
      } else {
        for (const s of [-1, 1]) {
          origin(x - s * 1.186, 0, z, (s * pi) / 2)
          settle(0, 0, 2.55, 0x477ca0)
          origin()
        }
        box(wood, x, 0.244, z, 1.024, 0.458, 1.759)
        box(0xbd783e, x, 0.521, z, 1.168, 0.136, 1.954)
        for (let j = -1; j <= 1; j++)
          item(
            x + 0.237 * j,
            0.591,
            z + 0.537 * j,
            plan.address.trade.stock === 'coin' ? 'coin' : 'coffee',
          )
      }
    } else if (type === 'loom') {
      for (const a of [-1, 1]) {
        post(wood, x, 1.61, z + a * 2.44, 0.217, 3.22, 0.217)
        beam(iron, [x, 0.629, z + a * 2.43], [x + a * 0.816, 0.063, z + a * 2.43], 0.099)
      }
      for (const y of [0.66, 2.916]) box(wood, x, y, z, 0.167, 0.173, 5.16)
      for (let j = -32; j <= 32; j++) {
        const v = z + 0.071 * j
        beam(j % 5 ? cream : trim, [x - 0.05, 0.694, v], [x + 0.063, 2.89, v], 0.024)
        if (j % 2) box(Math.abs(j) % 6 === 1 ? trim : rope, x, 1.344, v, 0.09, 1.316, 0.159)
      }
    } else if (type === 'plinth' || type === 'kiln') {
      post(wood, x, h * 0.5, z, w * 0.569, h, d * 0.74)
      post(gold, x, h, z, w * 0.72, 0.063, d * 0.85)
      if (type === 'kiln') post(iron, x, (height + h) / 2, z, 0.453, height - h, 0.452)
      else if (layout === 'gallery' && plan.address.trade.stock === 'mask')
        signature({ ...b, y: h })
      else item(x, h + 0.036, z)
    } else if (type === 'filing') {
      box(wood, x, h / 2, z, w, h, d)
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 4; j++) {
          box(trim, x + i * w * 0.318, (h * (j + 0.5)) / 4, z + d / 2, w * 0.296, h * 0.202, 0.08)
          box(gold, x + i * w * 0.318, (h * (j + 0.5)) / 4, z + d / 2 + 0.061, 0.126, 0.043, 0.046)
        }
    } else if (type === 'chartdesk' || type === 'catch') {
      box(wood, x, h * 0.5, z, w, h, d)
      box(cream, x, h + 0.011, z, w * 0.948, 0.037, d * 0.885)
      if (type === 'catch') {
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) item(x + i * 0.38, h + 0.031, z + j * 0.328, 'fish')
      } else {
        box(0x28728e, x, h + 0.036, z, w * 0.72, 0.015, d * 0.761)
        for (let i = -4; i <= 4; i++)
          box(cream, x + 0.117 * i, h + 0.048, z, 0.007, 0.009, 0.642 - 0.026 * i * i)
        item(x - w * 0.412, h, z, 'chart')
      }
    } else return false
    return true
  }
  if (layout === 'bar') {
    const x = -width + 0.593
    for (let i = 0; i < 3; i++) {
      const y = 1.342 + i * 0.493
      box(wood, x, y, 0, 0.48, 0.098, 5.122)
      for (let j = -7; j <= 7; j++) item(x + 0.129, y + 0.05, j * 0.321, j % 3 ? 'glass' : 'coffee')
    }
    for (let j = -3; j <= 3; j++) {
      const z = j * 0.674
      const y = 2.432 + 0.105 * Math.cos(j * 1.8)
      beam(iron, [-1.94, height, z], [-1.94, y + 0.43, z], 0.021)
      item(-1.94, y, z, 'lamp')
    }
  }
  if (layout === 'slipway' || layout === 'rigging') {
    for (let i = -1; i <= 1; i++) {
      const z = i * 4
      for (const s of [-1, 1]) {
        beam(wood, [s * (width - 0.665), 4.17, z], [s * (width - 2.83), 4.92, z], 0.183)
        box(iron, s * (width - 0.665), 2.462, z, 0.223, 4.924, 0.261)
      }
      box(wood, 0, 4.92, z, width * 2, 0.25, 0.251)
    }
    for (let j = -2; j <= 2; j++) {
      const x = -width * 0.56 + j * 0.702
      box(0x8bcade, x, 3.56, -depth + 0.278, 0.664, 2.407, 0.093)
      for (let a = -1; a <= 1; a++)
        box(cream, x, 3.56 + a * 0.75, -depth + 0.352, 0.69, 0.049, 0.038)
    }
  }
  if (up) {
    if (layout === 'bunkhouse') {
      for (let j = -1; j <= 1; j++) {
        const z = j * 2.776
        for (let i = -7; i <= 7; i++) {
          const a = (i * pi) / 17
          box(
            wood,
            width * Math.sin(a),
            height - 1.46 + 1.091 * Math.cos(a),
            z,
            1.072,
            0.176,
            0.188,
            0,
            0,
            -a * 0.49,
          )
        }
      }
    }
    if (layout === 'loft' || layout === 'atelier') {
      const x = -width + 1.55
      const z = plan.blocks.find((b) => b.type === 'bed' || b.type === 'daybed').z
      for (const s of [-1, 1]) {
        post(wood, x + s * 1.15, 1.513, z - 1.06, 0.084, 3.026, 0.086)
        for (let j = 0; j < 4; j++)
          post(trim, x + s * (1.11 - 0.097 * j), 1.932, z - 0.997, 0.142, 2.14, 0.138)
      }
      box(wood, x, 3.023, z - 1.06, 2.552, 0.126, 0.102)
      for (let i = -5; i <= 5; i++)
        ball(i % 2 ? trim : cream, x + i * 0.211, 2.844, z - 1.046, 0.223, 0.335, 0.12)
    }
  }
  if (layout === 'office' || layout === 'parlour')
    sign('WATER  •  SEVEN', -0.681, 3.631, -depth + 0.338, 3.57, 0.492, 0, '#3d2932')
  return furniture
}

// Items are attached to existing furniture or mounted clear of the walkways.
export function livedIn(k, plan, stock) {
  const { box, post, beam, ball, part, origin } = k
  const { depth, width, layout, wood, trim, up, blocks } = plan
  const { item } = stock
  if (!up) {
    const u = 2.48,
      z = -depth + 0.225
    box(wood, u, 3.334, z, 1.419, 2.287, 0.118)
    for (let i = -3; i <= 3; i++) box(trim, u + i * 0.179, 3.332, z + 0.071, 0.172, 2.17, 0.059)
    for (let i = 0; i < 2; i++)
      part('arch', gold, u, 3.608, z + 0.152, 0.596, 0.596, 0.74, 0, 0, i * pi)
    post(iron, u, 3.608, z + 0.116, 0.587, 0.061, 0.588, 0, pi / 2)
    ball(gold, u + 0.473, 3.127, z + 0.177, 0.129, 0.127, 0.111)
    return
  }
  const bunk = layout === 'bunkhouse'
  const left = -width + 0.56
  if (bunk) {
    // Rope rug, paired sea chests and drying clothes on a knotted line.
    for (let i = 0; i < 14; i++)
      post(
        i % 2 ? 0x975d33 : 0xbf925c,
        -1.55,
        0.013 + i * 0.001,
        0,
        2.416 - i * 0.136,
        0.009,
        2.416 - i * 0.136,
      )
    for (let i = 0; i < 11; i++) {
      const x = left + 0.736 * i,
        y = 3.347 - 0.56 * Math.sin((i * pi) / 11)
      beam(
        0xac7641,
        [x, y, 0.45],
        [x + 0.736, 3.347 - 0.56 * Math.sin(((i + 1) * pi) / 11), 0.45],
        0.026,
      )
      if (i < 6 && i % 2 === 1) {
        const c = i === 1 ? cream : i === 3 ? trim : iron
        box(c, x, y - 0.33, 0.451, 0.546, 0.674, 0.035)
        for (const s of [-1, 1]) {
          box(c, x + s * 0.321, y - 0.142, 0.45, 0.233, 0.266, 0.041, 0, 0, s * 0.358)
          box(wood, x + s * 0.206, y - 0.016, 0.491, 0.038, 0.118, 0.052)
        }
        for (let j = 0; j < 4; j++)
          box(i === 1 ? iron : cream, x, y - 0.571 + j * 0.105, 0.479, 0.55, 0.034, 0.021)
      }
    }
  }
  for (const b of blocks) {
    const { x, z, w, d, h, type } = b
    if (type === 'trunk') {
      box(wood, x, h + 0.038, z, w + 0.057, 0.088, d + 0.047)
      for (const s of [-1, 1]) {
        const u = x + w * 0.353 * s
        box(iron, u, h + 0.092, z, 0.114, 0.034, d + 0.062)
        for (const a of [-1, 1]) {
          box(iron, u, h / 2, z + a * d * 0.511, 0.115, h + 0.125, 0.051)
          for (let i = 0; i < 3; i++)
            ball(gold, u, 0.116 + i * 0.201, z + a * (d * 0.5 + 0.039), 0.047, 0.047, 0.043)
        }
      }
      box(gold, x, h * 0.671, z + d * 0.526, 0.182, 0.172, 0.042)
      item(x - 0.212, h + 0.095, z, 'rope')
      item(x + 0.207, h + 0.094, z, 'cloth')
    }
    if (type === 'desk') {
      // A side window writing station, with a shaded wall lamp.
      const y = h + 1.492
      if (bunk) origin(x, 0, -depth + 0.435, 0)
      else origin(left, 0, z, pi / 2)
      box(wood, 0, y, 0, 1.596, 0.108, 0.39)
      for (let j = -1; j <= 1; j++)
        item(j * 0.442, y + 0.058, 0, j === 0 ? 'lamp' : j < 0 ? 'book' : 'glass')
      for (const s of [-1, 1])
        beam(iron, [s * 0.608, y - 0.452, -0.18], [s * 0.608, y, 0.144], 0.041)
      origin()
    }
    if (type === 'bed' || type === 'daybed') {
      box(wood, x, 0.274, z + d * 0.498, w, 0.386, 0.075)
      for (let i = -1; i <= 1; i++) {
        box(trim, x + w * 0.312 * i, 0.274, z + d * 0.518, w * 0.292, 0.287, 0.047)
        ball(gold, x + w * 0.312 * i, 0.294, z + d * 0.543, 0.066, 0.066, 0.059)
      }
      if (!bunk) {
        for (let i = -6; i <= 6; i++) {
          const a = x + w * 0.069 * i
          box(i % 2 ? cream : trim, a, 0.853, z + 0.16, 0.035, 0.017, 0.686)
        }
      }
    }
  }
}

export function stairway(k, plan, b, height) {
  const { box, post, beam, sign, part, ball } = k
  const { wood, depth, trim, style, layout } = plan
  const x = b.x,
    run = b.d,
    start = b.z + run * 0.5
  const yard = style === 'yard'
  const arch = ['bar', 'parlour', 'library', 'kiln'].includes(layout)
  const marble = style === 'hall' || layout === 'gallery'
  const color = marble ? 0xe3c59b : wood
  const n = 12
  for (let i = 0; i < n; i++) {
    const y = 0.193 * (i + 1),
      z = start - (run * (i + 0.5)) / n
    const h = yard ? 0.09 : marble ? y : 0.195
    box(color, x, y - h / 2, z, b.w, h, run / n + 0.012)
    box(yard ? iron : trim, x, y - 0.031, z + run / (2 * n), b.w, 0.047, 0.036)
  }
  if (arch) {
    for (const side of [-1, 1]) {
      const u = x + side * 0.63
      box(trim, u, height * 0.5, b.z, 0.105, height, run)
      for (let j = 0; j < 8; j++)
        box(marble ? cream : wood, u, j * 0.279 + 0.14, start, 0.182, 0.268, 0.215)
      box(gold, u, 2.23, start, 0.22, 0.059, 0.243)
    }
    for (let j = -6; j <= 6; j++) {
      const a = (j * pi) / 13
      box(
        marble ? cream : wood,
        x + 0.633 * Math.sin(a),
        2.233 + 0.633 * Math.cos(a),
        start,
        0.156,
        0.202,
        0.215,
        0,
        0,
        -a,
      )
    }
    box(trim, x, (height + 2.93) / 2, start - 0.06, b.w + 0.094, height - 2.93, 0.125)
    for (const y of [2.99, 3.63]) box(wood, x, y, start + 0.041, b.w + 0.141, 0.097, 0.177)
    sign('UPSTAIRS', x, 3.303, start + 0.056, 1.229, 0.368, 0, marble ? '#3e2139' : '#173b40')
    return
  }
  for (const side of [-1, 1]) {
    const u = x + side * 0.617
    beam(yard ? iron : color, [u, 0.107, start], [u, 2.36, -depth], 0.132)
    beam(yard ? 0xc28c50 : wood, [u, 1.085, start], [u, 3.36, -depth], 0.08)
    for (let i = 0; i < 12; i += marble ? 1 : 2) {
      const y = 0.606 + i * 0.19,
        z = start - ((i + 0.31) * run) / n
      post(marble ? cream : iron, u, y, z, marble ? 0.113 : 0.062, 0.965, marble ? 0.113 : 0.062)
      if (marble) ball(color, u, y + 0.061, z, 0.166, 0.404, 0.166)
      if (!i) ball(gold, u, y + 0.521, z, 0.197, 0.223, 0.197)
    }
  }
  if (yard) {
    for (let i = 0; i < 5; i++)
      box(i % 2 ? gold : iron, x + 0.246 * (i - 2), 2.473, -depth + 0.351, 0.235, 0.094, 0.171)
    for (const side of [-1, 1])
      part('glass', 0xffbf59, x + side * 0.619, 1.334, start - 0.08, 0.131, 0.235, 0.131)
  }
  sign('UPSTAIRS', x, 2.917, -depth + 0.364, 1.249, 0.337)
}
