import { cream, gold, iron, brick, green, pi } from './kit.js'

export function workshop(k, plan) {
  const { box, ball, post, beam, rand, pick, part, sign } = k
  const { trim, wood, address } = plan
  const stock = address.trade.stock
  const colors = [cream, brick, green, 0x5284ae, gold, 0x99567a]
  const dark = 0x362333
  function ring(x, y, z, r, c = gold) {
    for (let i = 0; i < 2; i++) part('arch', c, x, y, z, r, r, r, 0, 0, i * pi)
  }
  function book(x, y, z, c) {
    const h = 0.22 + rand() * 0.2
    box(c, x, y + h / 2, z, 0.107, h, 0.24)
    for (const a of [0.16, 0.79, 0.84]) box(gold, x, y + h * a, z + 0.121, 0.11, 0.013, 0.012)
  }
  function item(x, y, z, type = stock) {
    const c = pick(colors)
    if (type === 'mask') {
      ball(c, x, y + 0.24, z, 0.335, 0.43, 0.145)
      for (const s of [-1, 1]) {
        ball(dark, x + 0.079 * s, y + 0.292, z + 0.065, 0.109, 0.049, 0.032, 0, 0, 0.31 * s)
        ball(gold, x + 0.078 * s, y + 0.358, z + 0.048, 0.127, 0.042, 0.035, 0, 0, 0.32 * s)
        ball(cream, x + 0.164 * s, y + 0.39, z, 0.07, 0.245, 0.046, 0, 0, -s * 0.44)
      }
      part('cone', gold, x, y + 0.21, z + 0.127, 0.085, 0.209, 0.083, 0, 1.9)
    } else if (type === 'bread') {
      ball(0xc36626, x, y + 0.147, z, 0.384, 0.264, 0.331)
      for (let i = -1; i <= 1; i++)
        box(0xffc66a, x + 0.081 * i, y + 0.272, z, 0.024, 0.02, 0.153, 0.22)
    } else if (type === 'cloth' || type === 'inn') {
      for (let j = 0; j < 4; j++) {
        box(pick(colors), x, y + 0.05 + j * 0.095, z, 0.366, 0.092, 0.29)
        box(cream, x + 0.11, y + 0.05 + j * 0.095, z + 0.15, 0.024, 0.082, 0.012)
      }
    } else if (type === 'oar' || type === 'keel') {
      box(wood, x, y + 0.23, z, 0.048, 0.46, 0.06, 0, 0, -0.15)
      box(iron, x + 0.03, y + 0.418, z, 0.298, 0.128, 0.126, 0, 0, -0.15)
      box(gold, x + 0.03, y + 0.42, z, 0.051, 0.144, 0.139)
    } else if (type === 'coin') {
      for (let i = 0; i < 3; i++) {
        const n = 3 + Math.floor(rand() * 6)
        for (let a = 0; a < n; a++)
          post(
            i % 2 ? 0xc7d7d9 : gold,
            x - 0.11 + i * 0.11,
            y + 0.023 + a * 0.042,
            z + 0.045 * (i % 2),
            0.115,
            0.04,
            0.115,
          )
      }
    } else if (type === 'fish') {
      ball(0x6099a8, x, y + 0.13, z, 0.31, 0.137, 0.161)
      part('cone', 0x275a77, x - 0.164, y + 0.13, z, 0.132, 0.142, 0.13, 0, 0, -pi / 2)
      ball(dark, x + 0.099, y + 0.151, z + 0.059, 0.037, 0.037, 0.035)
    } else if (type === 'lamp') {
      part('glass', 0xffc963, x, y + 0.187, z, 0.21, 0.27, 0.21)
      for (let j = 0; j < 5; j++)
        post(
          iron,
          x + 0.105 * Math.sin(j * 1.257),
          y + 0.185,
          z + 0.105 * Math.cos(j * 1.257),
          0.019,
          0.29,
          0.019,
        )
      post(iron, x, y + 0.051, z, 0.27, 0.075, 0.27)
      part('cone', iron, x, y + 0.39, z, 0.298, 0.142, 0.298)
      ring(x, y + 0.48, z, 0.103)
    } else if (type === 'book' || type === 'customs') {
      for (let j = -1; j <= 1; j++) book(x + j * 0.115, y, z, pick(colors))
    } else if (type === 'mail') {
      for (let i = 0; i < 4; i++)
        box(i % 2 ? cream : 0xcda77e, x, y + 0.036 + 0.07 * i, z, 0.34, 0.064, 0.24)
      box(brick, x, y + 0.141, z, 0.033, 0.286, 0.255)
    } else if (type === 'rope') {
      for (let i = 0; i < 7; i++)
        post(i % 2 ? 0xc79b63 : 0xad763e, x, y + 0.027 + i * 0.048, z, 0.322, 0.046, 0.322)
      post(wood, x, y + 0.19, z, 0.107, 0.378, 0.107)
    } else if (type === 'chart') {
      for (let j = -1; j <= 1; j++) {
        post(cream, x + 0.119 * j, y + 0.236, z, 0.11, 0.472, 0.11)
        post(brick, x + 0.119 * j, y + 0.211, z, 0.118, 0.048, 0.118)
      }
    } else if (type === 'coffee') {
      post(c, x, y + 0.113, z, 0.182, 0.196, 0.182)
      post(cream, x, y + 0.017, z, 0.29, 0.03, 0.29)
      post(dark, x, y + 0.213, z, 0.155, 0.009, 0.155)
      ring(x + 0.108, y + 0.13, z, 0.109, cream)
    } else {
      const h = 0.16 + rand() * 0.119
      ball(c, x, y + h * 0.59, z, 0.224, h * 1.21, 0.224)
      post(c, x, y + h * 1.18, z, 0.092, h * 0.69, 0.092)
      post(gold, x, y + h * 1.54, z, 0.132, 0.043, 0.132)
      post(cream, x, y + h * 0.52, z, 0.23, 0.064, 0.23)
    }
  }
  function wheel(x, y, z, r) {
    ring(x, y, z, r * 2)
    ring(x, y, z, r * 1.79, wood)
    post(gold, x, y, z, 0.28, 0.21, 0.28, 0, pi / 2)
    for (let i = 0; i < 10; i++) {
      const a = (pi * i) / 5
      beam(wood, [x, y, z], [x + r * 1.2 * Math.sin(a), y + r * 1.2 * Math.cos(a), z], 0.058)
      ball(gold, x + r * 1.2 * Math.sin(a), y + r * 1.2 * Math.cos(a), z, 0.09, 0.09, 0.09)
    }
  }
  function signature({ x, y = 1, z }) {
    if (stock === 'keel' || stock === 'oar' || stock === 'rope') {
      for (let j = -9; j <= 9; j++) {
        const v = j / 9,
          w = 0.56 * (1 - v * v * 0.93)
        box(wood, x + v * 0.074, y + 0.06 + 0.23 * v * v, z, 0.084, 0.103, w)
        for (const s of [-1, 1])
          box(trim, x + v * 0.074, y + 0.18 + 0.23 * v * v, z + w * 0.47 * s, 0.084, 0.21, 0.055)
      }
      post(wood, x, y + 1, z, 0.052, 1.93, 0.052)
      for (let j = 0; j < 3; j++)
        box(j % 2 ? trim : cream, x + 0.09, y + 0.58 + j * 0.413, z, 0.973 - j * 0.17, 0.354, 0.056)
      box(brick, x + 0.167, y + 1.914, z, 0.334, 0.212, 0.033)
    } else if (stock === 'glass' || stock === 'bread') {
      box(brick, x, y + 0.53, z, 1.34, 1.08, 0.828)
      part('arch', cream, x, y + 0.404, z + 0.449, 1.14, 1.16, 1.57)
      post(dark, x, y + 0.368, z + 0.439, 1.034, 0.04, 0.971, 0, pi / 2)
      for (let i = -3; i <= 3; i++)
        part(
          'cone',
          i % 2 ? 0xffc241 : 0xf25a22,
          x + 0.099 * i,
          y + 0.292,
          z + 0.481,
          0.156,
          0.46 + rand() * 0.361,
          0.084,
        )
      post(iron, x, y + 1.86, z, 0.36, 1.65, 0.36)
    } else if (stock === 'coin' || stock === 'customs') {
      post(gold, x, y + 0.59, z, 0.069, 1.18, 0.069)
      box(gold, x, y + 1.04, z, 1.22, 0.063, 0.066)
      for (const s of [-1, 1]) {
        const u = x + s * 0.48
        for (const j of [-1, 1]) beam(iron, [u, y + 1.04, z], [u + 0.22 * j, y + 0.53, z], 0.016)
        ball(gold, u, y + 0.49, z, 0.471, 0.109, 0.451)
      }
    } else if (stock === 'cloth' || stock === 'mask') {
      post(wood, x, y + 0.77, z, 0.109, 1.55, 0.109)
      ball(trim, x, y + 1, z, 0.606, 0.838, 0.348)
      ball(cream, x, y + 1.61, z, 0.376, 0.46, 0.376)
      if (stock === 'mask') item(x, y + 1.38, z + 0.164)
      else part('cone', trim, x, y + 0.513, z, 0.93, 0.992, 0.782)
    } else if (stock === 'chart') {
      ball(0x328794, x, y + 0.668, z, 1.04, 1.04, 1.04)
      ring(x, y + 0.668, z, 1.24)
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4
        ball(
          0xb3bd6b,
          x + 0.43 * Math.cos(a),
          y + 0.668 + 0.37 * Math.sin(i * 3.1),
          z + 0.43 * Math.sin(a),
          0.227,
          0.166,
          0.2,
        )
      }
    } else if (stock === 'coffee') {
      post(0xc17136, x, y + 0.55, z, 0.68, 1.03, 0.68)
      for (const h of [0.1, 0.88, 1.06]) post(gold, x, y + h, z, 0.755, 0.082, 0.755)
      ball(gold, x, y + 1.105, z, 0.68, 0.322, 0.68)
      post(iron, x, y + 0.473, z + 0.421, 0.095, 0.325, 0.095, 0, pi / 2)
      item(x, y, z + 0.48)
    } else {
      box(wood, x, y + 0.66, z - 0.223, 1.26, 1.321, 0.119)
      for (let i = 0; i < 2; i++) {
        box(trim, x, y + 0.05 + i * 0.627, z, 1.34, 0.099, 0.57)
        for (let j = -1; j <= 1; j++) item(x + j * 0.402, y + 0.11 + i * 0.627, z)
      }
    }
  }
  function fittings(b) {
    const { type, x, z, w, h } = b
    const front = z + 0.358
    if (type === 'hull') {
      for (const s of [-1, 1]) {
        box(dark, x + 0.83 * s, 0.33, z, 0.165, 0.66, 1.08)
        box(wood, x + 0.83 * s, 0.096, z, 0.288, 0.182, 1.1)
      }
      for (let j = -14; j <= 14; j++) {
        const v = j / 14
        const width = 0.94 - 0.86 * v * v
        for (let i = 0; i < 5; i++) {
          const y = 0.52 + 0.124 * i + v * v * 0.29
          const u = x + v * 1.244
          for (const s of [-1, 1]) {
            const a = z + s * width * (0.19 + i * 0.077)
            box(i === 4 ? trim : i % 2 ? 0xb0693d : wood, u, y, a, 0.106, 0.117, 0.087, 0, s * 0.48)
            if (j % 3 === 0) ball(gold, u, y, a + s * 0.041, 0.034, 0.034, 0.034)
          }
          if (i === 3 && j % 4 === 0) box(cream, u, y, z, 0.094, 0.067, width)
        }
      }
      return
    }
    box(dark, x, h * 0.5, z, w, h, 0.65)
    for (const s of [-1, 1]) box(wood, x + s * (w / 2 - 0.074), h * 0.5, front, 0.151, h, 0.156)
    if (type === 'timber') {
      for (let i = 0; i < 4; i++) {
        box(wood, x, 0.18 + i * 0.64, front, w, 0.117, 0.52)
        for (let j = 0; j < 4; j++)
          box(
            pick([0xc58a51, wood, 0xac6840]),
            x,
            0.3 + i * 0.64 + j * 0.112,
            front + 0.064,
            w * (0.7 + rand() * 0.17),
            0.103,
            0.343,
          )
      }
    } else if (type === 'tools') {
      for (let j = 0; j < 10; j++) box(wood, x, 0.18 + j * 0.253, front, w - 0.21, 0.232, 0.042)
      for (let j = -1; j <= 1; j++) {
        const u = x + j * w * 0.246
        beam(cream, [u - 0.134, 0.33, front + 0.16], [u + 0.097, 2.358, front + 0.16], 0.049)
        box(iron, u - 0.097, 0.668, front + 0.16, 0.233, 0.636, 0.068, 0, 0, -0.123)
        item(u, 1.58, front + 0.26, 'keel')
      }
    } else if (type === 'menu') {
      const menu = {
        bread: ['SALT ROLLS', 'FIG BREAD', 'LEMON TART'],
        coffee: ['DOCK ROAST', 'CITRUS TEA', 'SEA SALT PIE'],
        fish: ['TUNA', 'RED MULLET', 'SEA BREAM'],
        inn: ['SINGLE', 'TWIN', 'SUPPER'],
      }[stock]
      box(0x193235, x, 1.46, front, w - 0.26, 1.65, 0.09)
      for (let i = 0; i < 3; i++)
        sign(menu[i], x, 1.91 - i * 0.466, front + 0.058, w - 0.4, 0.294, 0, '#13272d')
      box(wood, x, 0.57, front, w, 0.11, 0.5)
      for (let i = -1; i <= 1; i++) item(x + i * 0.355, 0.63, front + 0.105, 'glass')
    } else if (type === 'safe') {
      box(iron, x, h * 0.51, front, w - 0.27, h * 0.82, 0.153)
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++)
          ball(gold, x + (w * 0.5 - 0.23) * s, 0.42 + i * 0.331, front + 0.082, 0.067, 0.067, 0.067)
      wheel(x, 1.33, front + 0.21, Math.min(0.55, w * 0.29))
    } else {
      const r = Math.min(0.79, w * 0.37)
      post(0x81cee1, x, 1.54, front + 0.054, r * 2, 0.13, r * 2, 0, pi / 2)
      ring(x, 1.54, front + 0.132, r * 2)
      for (let i = -1; i <= 1; i++)
        box(cream, x + i * r * 0.5, 1.54, front + 0.147, 0.049, r * (i ? 1.69 : 2), 0.048)
      box(cream, x, 1.54, front + 0.147, r * 2, 0.041, 0.062)
      box(wood, x, 0.528, front, w, 0.092, 0.48)
      for (let i = -1; i <= 1; i++) item(x + i * 0.348, 0.581, front + 0.072, 'rope')
    }
  }
  return { item, signature, wheel, fittings }
}
