import { shadeTree, lamp } from './quay.js'
import { axis, rings, jetties } from './route.js'
import { cream, iron, gold, brick, pi } from './kit.js'
import { cascades } from './water.js'

export function terraces(scene, clock, tools, house, directory) {
  const { origin, part, box, post, ball, sign, rand, pick, beam } = tools
  const stone = 0xe9dfcc,
    edge = 0xcab89d,
    slate = 0x667284
  const flow = cascades(scene, clock)
  function polar(a, r, y = 0) {
    origin(Math.sin(a) * r, y, axis + Math.cos(a) * r, a)
  }
  function disk(r, y, h, c) {
    part('disk', c, 0, y - h / 2, 0, 2 * r, h, 2 * r)
  }
  // The lower arcade links every outfall to the railway district.
  for (let i = 0; i < 240; i++) {
    const a = (i * pi) / 120
    polar(a, 243)
    const z = axis + 243 * Math.cos(a)
    box(edge, 0, 0.33, 0, 6.56, 4.36, 11.1)
    if (z > -43) continue
    box(cream, 0, 2.63, 4.78, 6.58, 0.24, 0.72)
    if (i % 3 === 0) {
      box(slate, 0, 0.28, 4, 1, 6.4, 0.85)
      ball(gold, 0, 3.67, 4, 0.54, 0.54, 0.54)
    }
    if (z < -51 && i % 2 === 0 && Math.min(i % 20, 20 - (i % 20)) > 1) {
      polar(a, 253)
      box(edge, 0, 0.4, 0, 13.52, 4.29, 10)
      origin(Math.sin(a) * 253, 2.54, axis + Math.cos(a) * 253, a + pi)
      house(12.55, 10.5 + Math.floor(rand() * 5) * 3.45, false)
    }
  }
  for (const a of jetties) {
    polar(a, 255, 2.54)
    for (let j = -18; j <= 18; j++) {
      const v = j * 0.38
      box([0x966347, 0xa9744e, 0x88533c, 0xb37b56][(j + 18) % 4], 0, -0.119, v, 5.67, 0.235, 0.371)
      for (const s of [-1, 1]) ball(iron, s * 2.27, 0, v, 0.074, 0.025, 0.074)
    }
    for (const s of [-1, 1]) {
      const x = s * 2.61
      box(0x56342a, x, -0.31, 0, 0.34, 0.32, 14.1)
      for (let j = -2; j <= 2; j++) {
        const v = j * 3.25
        post(0x643d31, x, -1.154, v, 0.384, 4.1, 0.384)
        for (let h = 0; h < 5; h++)
          post(h % 2 ? stone : brick, x, 0.552 + h * 0.085, v, 0.397, 0.082, 0.397)
        post(gold, x, 0.963, v, 0.41, 0.06, 0.41)
        if (j < 2) {
          beam(0xe3b478, [x, 0.64, v], [x, 0.41, v + 1.625], 0.064)
          beam(0xe3b478, [x, 0.41, v + 1.625], [x, 0.64, v + 3.25], 0.064)
        }
      }
      post(iron, x, 1.173, 6.5, 0.089, 0.48, 0.089)
      part('glass', 0xffd484, x, 1.51, 6.5, 0.39, 0.512, 0.39)
      part('cone', iron, x, 1.89, 6.5, 0.55, 0.265, 0.55)
    }
  }
  function stairs(r, y, run, rise, offset, width, n) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n
        box(
          j % 4 ? stone : cream,
          s * offset,
          y + (rise * u) / 2 - 0.5,
          r - run * u,
          width,
          1 + rise * u,
          run / n + 0.04,
        )
      }
      for (const side of [-1, 1]) {
        const x = s * (offset + side * (width / 2 - 0.19))
        for (const [dy, h, color] of [
          [-0.22, 1.62, edge],
          [0.57, 0.2, cream],
        ]) {
          box(
            color,
            x,
            y + rise / 2 + dy,
            r - run / 2,
            0.47,
            h,
            Math.hypot(rise, run),
            0,
            Math.atan2(rise, run),
          )
        }
      }
    }
  }
  for (const [level, { radius: r, y }] of rings.entries()) {
    origin(0, 0, axis)
    disk(r + 5, y - 0.94, level ? 12 : 26, level ? edge : stone)
    disk(r + 5.32, y - 1.02, 0.6, slate)
    disk(r + 5.18, y - 1.68, 0.62, cream)
    const count = 12 * Math.ceil(r * 0.085)
    const step = (2 * pi) / count
    for (let j = 0; j < count; j++) {
      const a = j * step
      polar(a, r, y)
      const w = 2 * (r + 5) * Math.tan(step / 2)
      const side = Math.abs(Math.sin(a - (Math.round((a * 6) / pi) * pi) / 6) * r)
      if (side > 5) {
        box(0xe3cfac, 0, -0.51, 0, w, 1.02, 10)
        if (side > 14) {
          box(stone, 0, 0.25, 4.81, w, 0.58, 0.44)
          box(cream, 0, 0.6, 4.81, w, 0.16, 0.58)
          box(stone, 0, 0.43, 4.81, 0.54, 1.17, 0.56)
        }
      }
    }
    for (let k = 0; k < 12; k++) {
      const a = (k * pi) / 6
      polar(a, 0)
      // Arched stone crossings retain the centre line for the canal.
      box(stone, 0, y - 0.22, r, 14, 0.43, 5.7)
      for (const s of [-1, 1]) {
        box(cream, 0, y + 0.86, r + 2.76 * s, 9.7, 0.16, 0.22)
        for (let j = -6; j <= 6; j++) box(stone, j * 0.78, y + 0.44, r + 2.76 * s, 0.18, 0.88, 0.21)
        // Sit just proud of the ring paving. Equal heights flicker in blocks.
        box(edge, s * 7.9, y - 0.494, r, 6.4, 1.012, 10)
        for (const t of [-1, 1]) {
          box(cream, s * 4.64, y + 0.54, r + t * 2.78, 0.5, 1.13, 0.48)
          ball(gold, s * 4.64, y + 1.21, r + t * 2.78, 0.35, 0.35, 0.35)
        }
      }
      if (!level) {
        // Outlets in the sea wall, with an open stair on each shoulder.
        box(iron, 0, 13, 215.4, 12, 10, 0.95)
        part('arch', stone, 0, 16, 215.98, 13, 10.7, 15)
        post(iron, 0, 16, 215.82, 12.3, 0.48, 10.6, 0, pi / 2)
        stairs(238, 2.54, 23, 19.46, 10, 7.6, 72)
        flow(a, 215, 236.8, 11.8, 17.75, 0.29, 0, 'fall')
        for (const s of [-1, 1]) {
          box(stone, 15 * s, 10.2, 215.1, 2, 23, 2)
          box(edge, 15 * s, 21.5, 215.1, 2.6, 1.1, 2.8)
          box(slate, s * 6.23, 14.8, 216, 1, 9.2, 1.46)
        }
        const b = a + 0.123
        polar(b, 215)
        box(edge, 0, 10.6, 0.2, 13, 22, 2)
        box(stone, 0, 10.4, 1, 11.6, 20, 1)
        sign(String(k + 1), 0, 12, 1.6, 9, 13, 0, '#dfd6c7', '#233755')
        for (const s of [-1, 1]) {
          beam(iron, [s * 2, 21, 0], [s * 2, 34, 11], 0.67)
          beam(gold, [s * 2, 21, 6], [s * 2, 34, 11], 0.35)
          beam(iron, [s * 2, 34, 11], [s * 2, 34, 15], 0.4)
        }
        post(iron, 0, 34, 15, 0.6, 5, 0.6, 0, 0, pi / 2)
        post(iron, 0, 31, 15, 0.11, 6, 0.11)
        ball(gold, 0, 27.8, 15, 0.88, 1, 0.88)
        polar(a, 0)
      }
      if (level === 0) {
        // The blue-roofed customs halls occupy the enclosed space between outfalls.
        polar(a + pi / 12, 224)
        box(stone, 0, 4, 0, 53, 11, 13)
        box(slate, 0, 9.54, 0, 55, 0.66, 14)
        for (const side of [-1, 1]) {
          box(0x3771a6, 0, 10.75, 3.65 * side, 55, 0.43, 7.93, 0, side * 0.31)
          box(cream, 0, 9.37, side * 7.6, 55, 0.34, 0.54)
        }
        for (let j = -6; j <= 6; j++) {
          const x = j * 4
          box(iron, x, 4, 6.56, 3, 4.9, 0.24)
          post(iron, x, 6.34, 6.6, 3, 0.18, 3, 0, pi / 2)
          part('arch', cream, x, 6.34, 6.79, 3.47, 3.5, 4)
          post(stone, x + 1.96, 5, 7, 0.67, 8, 0.67)
          post(edge, x + 1.96, 8.74, 7, 1.02, 0.5, 1.02)
        }
        post(stone, 0, 6, 8, 10, 15, 10)
        ball(0x3975a1, 0, 13.4, 8, 10.45, 8.9, 10.45)
        post(gold, 0, 17.42, 8, 0.23, 3.6, 0.23)
        directory.register(tools.frame(), 15, 1, undefined, 13.7)
        box(edge, 0, 0.21, 15.63, 15, 4.61, 5.4)
        box(iron, 0, 5.13, 13, 4.55, 7, 0.49)
        part('gable', cream, 0, 10.5, 12, 11, 3.68, 4)
        part('gable', slate, 0, 10.81, 14, 8, 2.72, 0.27)
        post(gold, 0, 11.9, 14.33, 1.34, 0.26, 1.34, 0, pi / 2)
        for (const x of [-4, -2.98, 2.98, 4]) {
          post(cream, x, 6, 13.53, 0.69, 9, 0.69)
          post(edge, x, 10.16, 13.53, 0.92, 0.6, 0.92)
        }
        // Recessed niches and pilasters along the sea wall.
        for (let j = 0; j < 9; j++) {
          const b = a + 0.107 + j * 0.038
          if (j === 0 || j === 1) continue
          polar(b, 215.2)
          box(0x9a877c, 0, 6.85, 0.05, 5.45, 9.66, 0.21)
          post(0x9a877c, 0, 11.65, 0.04, 5.42, 0.32, 5.42, 0, pi / 2)
          part('arch', cream, 0, 11.65, 0.34, 6.1, 6.3, 9)
          box(stone, 3.96, 9, 0.29, 1, 19, 1.34)
          box(edge, 3.96, 17, 0.62, 1.69, 1, 1.85)
        }
        polar(a, 0)
      }
      if (level > 0 && level < 6) {
        polar(a, r, y)
        for (const s of [-1, 1]) {
          lamp(tools, s * 11.6, 0, 2.92, false)
          box(level % 2 ? brick : gold, s * 12.74, 2.86, 2.92, 1.84, 1.71, 0.05)
          box(gold, s * 12.74, 3.78, 2.92, 2.56, 0.089, 0.08)
          post(cream, s * 12.74, 2.86, 2.92, 0.93, 0.08, 0.93, 0, pi / 2)
        }
        polar(a, 0)
      }
      flow(a, r - 5, r + 5, 9, y - 0.56, y - 0.56, 0, 'run')
      if (level > 0) {
        polar(a + pi / 12, r + 3.3, y)
        shadeTree(tools, 0, 0, 0, 5.62 + ((k + level) % 4) * 0.64, k * 197 + level * 37)
        polar(a, 0)
      }
      if (level === rings.length - 1) continue
      stairs(r - 5, y, 14, 12, 7.85, 6.32, 42)
      flow(a, r - 19, r - 5, 9, y + 11.44, y - 0.56, 0, 'run')
      const mid = r - 11
      const margin = Math.asin(12.3 / mid)
      const span = pi / 6 - 2 * margin
      const lots = Math.floor((span * mid) / 8.7)
      for (let j = 0; j < lots; j++) {
        const angle = a + margin + (span * (j + 0.5)) / lots
        polar(angle, mid, y)
        const w = (span * (mid - 3.6)) / lots
        const h = 14 + Math.floor(rand() * 4) * 3.45
        box(0xe3cfac, 0, -0.55, 5.1, w + 1.4, 1.1, 3.45)
        box(edge, 0, -0.55, 0, w, 1.1, 7)
        house(w - 0.24, h, false)
        if (j === 0 && k % 3 === level % 3) {
          post(stone, 0, h + 2, 0, 4.8, 7, 4.8)
          post(iron, 0, h + 5, 0, 5.2, 0.48, 5.2)
          ball(pick([brick, 0xde6947, 0x37949d]), 0, h + 5, 0, 5.2, 6, 5.2)
          post(gold, 0, h + 8, 0, 0.16, 3.4, 0.16)
          box(brick, 1.17, h + 9, 0, 2.35, 1.2, 0.08)
        }
      }
    }
  }
  origin(0, 0, axis)
  // Open spans under the three basins. Separate jets leave sky visible through the crown.
  disk(61, 94, 1.5, stone)
  disk(60, 104, 11, slate)
  for (let i = 0; i < 48; i++) {
    const a = (pi * i) / 24
    polar(a, 59.8)
    box(stone, 0, 99, 0, 1.45, 11, 1)
    part('arch', cream, 3.75, 100.5, -0.16, 6.4, 6.2, 8)
  }
  origin(0, 0, axis)
  for (const [r, y, base] of [
    [62, 110, 102],
    [34, 150, 110],
    [17, 190, 150],
  ]) {
    disk(r * 0.23, y - 3, y - base, slate)
    if (y > 110)
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3,
          x = r * 0.31 * Math.sin(a),
          z = r * 0.31 * Math.cos(a)
        post(stone, x, (y + base) / 2 - 3, z, r * 0.075, y - base - 6, r * 0.075)
        post(gold, x, base + 1, z, r * 0.116, 2, r * 0.116)
      }
    part('bowl', stone, 0, y - 4, 0, 2 * r, 7, 2 * r)
    for (const [dr, dy, c] of [
      [0, 0, cream],
      [0.4, -1.2, slate],
      [-1, -2.4, edge],
      [-4, -4, stone],
    ])
      disk(r + dr, y + dy, 1.22, c)
    disk(r - 0.5, y + 0.18, 0.22, 0x5cd8ee)
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6
      const h = y === 110 ? 93.46 : base + 0.16
      flow(
        a,
        r - 0.85,
        y === 110 ? 62.1 : r === 34 ? 53 : 30,
        r * 0.16,
        y + 0.12,
        h,
        r * 0.099,
        'fall',
      )
    }
  }
  for (let j = 0; j < 16; j++)
    flow((j * pi) / 8, 1.2, 15, 4.9, 190.35, 190.24, j % 2 ? 19 : 32, 'jet')
  for (let j = 0; j < 9; j++) flow((j * 2 * pi) / 9, 0.9, 6.1, 4.9, 190.4, 191, 35 - (j % 3), 'jet')
  flow.finish()
}
