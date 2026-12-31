import { beast } from '../../../shared/cast/beast.js'
import { sides, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl, steel } from '../../../shared/cast/tailor.js'

const orange = 0xec6d28, motor = 0xae3924, black = 0x191b25, link = 0x3e454a
// A guide bar with a rounded end. Coordinates along the bar are independent
// of its mounting on the head or either forearm.
export function bar(p, position, length, width, thickness, count) {
  const stripe = (c, w, radius) => {
    const path = [position(0, 0, 0, w, radius), position(0, 0, length, w, radius)]
    for (let i = 1; i <= 9; i++) {
      const a = i / 9 * 1.56
      path.push(position(0, 0, length + radius * Math.sin(a), w, radius * Math.cos(a)))
    }
    p.tube(c, path, 1, 12, { axis: [1, 0, 0], square: 0.21 })
  }
  stripe(black, thickness, width)
  stripe(0x747a7b, thickness * 1.11, width * 0.87)
  const tooth = (u, v, a) => {
    const c = Math.cos(a), s = Math.sin(a)
    const w = width * 0.41
    p.tube(link, [position(0, u - s * w * 0.41, v + c * w * 0.41, thickness, w * 0.58),
      position(0, u + c * w * 0.91, v + s * w * 0.91, thickness * 0.5, w * 0.29),
      position(0, u + (c + s * 0.82) * w, v + (s - c * 0.82) * w, 1, 1)], 1, 7,
    { axis: [1, 0, 0], square: 0.39 })
  }
  // Position the teeth by distance along a stadium-shaped rail. The
  // second semicircle disappears inside the engine on the return run.
  const arc = Math.PI * width, half = length + arc
  const turns = Math.max(5, Math.round(arc * count / length))
  p.cycle((count + turns) * 2, (t) => {
    const s = t < 0.5 ? 1 : -1
    const path = ((t * 2) % 1) * half
    const angle = (s < 0 ? Math.PI : 0) + Math.max(0, path - length) / width
    const center = s < 0 ? length - Math.min(length, path) : Math.min(length, path)
    tooth(width * Math.cos(angle), center + width * Math.sin(angle), angle)
  })
  for (const s of sides) {
    p.ball(link, position(s * thickness, 0, length), [thickness * 0.27, width * 0.21, width * 0.21])
    p.tube(steel, [position(s * thickness * 1.13, width * 0.58, 0),
      position(s * thickness * 1.13, width * 0.58, length)], thickness * 0.1)
  }
}

function puppy({ head, tail, back, legs }) {
  back.ball(orange, [0, 702, -154], [490, 538, 688], null, 36)
  head.ball(orange, [0, -5, 16], [512, 584, 512], null, 40)
  for (const s of sides) {
    head.ball(0xfff9f0, [s * 205, 93, 484], [114, 136, 36], [-0.14, s * 0.35, 0], 24)
    head.ball(black, [s * 205, 98, 513], [91, 116, 32], [-0.14, s * 0.35, 0], 24)
    head.ball(0x667188, [s * 216 - 24, 141, 540], [15, 18, 9])
    head.ball(orange, [s * 82, -74, 507], [104, 89, 45], null, 22)
    head.tube(0x662c21, [[0, -90, 549, 9], [s * 30, -126, 543, 11], [s * 91, -151, 535, 10],
      [s * 149, -137, 518, 8], [s * 176, -103, 513, 5], [s * 182, -56, 511, 2]], 1, 8)
  }
  bar(head, (x, y, z, ...r) => [x, 242 + y * 0.95 + z * 0.31, 303 + z * 0.95 - y * 0.31, ...r], 571, 215, 19, 5)
  back.tube(black, [[-369, 1094, 174], [-419, 1452, 49], [-374, 1520, 29], [370, 1520, 29],
    [422, 1452, 49], [369, 1094, 174]], 56, 12, { square: 0.36 })
  back.box(black, [0, 755, -824], [358, 403, 107], 47)
  back.loft(orange, [[906, 172, 166, 0, -625], [1052, 121, 113, 0, -770],
    [1188, 59, 78, 0, -862], [1270, 24, 41, 0, -905]], 20)
  tail.tube(black, [[0, 0, 0], [0, 172, -47], [0, 308, -39], [0, 414, -18]], 16, 9)
  tail.tube(black, [[0, 412, -18], [0, 488, -121], [0, 488, 79], [0, 412, -18]], 22, 10)
  for (const { s, arm, elbow, hand, thigh, shin, foot } of legs) {
    arm.ball(orange, [s * 22, -53, -16], [166, 258, 171], null, 24)
    elbow.tube(orange, [[s * 18, 82, -25, 142], [0, -38, 11, 122], [0, -219, 86, 92]], 1, 18)
    thigh.ball(tone(orange, 0.92), [s * 16, 3, 0], [193, 281, 274], null, 22)
    shin.tube(orange, [[0, 93, 0, 143], [0, -46, -29, 128], [0, -217, -78, 101]], 1, 19)
    for (const p of [hand, foot]) {
      p.loft(orange, [[1, 103, 124, 0, 24], [29, 114, 137, 0, 29],
        [101, 106, 104], [153, 93, 89]], 20)
      for (let i = -1; i <= 1; i++) p.ball(0xd95723, [i * 55, 41, 124], [39, 39, 53])
    }
  }
}

export const pochita = {
  id: 'pochita', name: 'Pochita', role: 'Chainsaw Devil · Denji’s partner', cm: 43,
  tip: [0, 0.47, 1.06], portraitDistance: 5.94, eye: 948, focusZ: 571, contact: [1.72, 2.42],
  creature: (actor) => beast(actor, {
    front: [281, 609, 361, 304, 268, 94, 374], rear: [308, 579, -481, 296, -338, 97, -441],
    neck: [856, 344], shoulder: [751, 146], tail: [1231, -906], walk: 1.46, wag: 1.36, build: puppy,
  }),
}

export function transformed({ h, limbs }) {
  h.loft(black, [[-113, 57, 71, 0, 28], [-74, 122, 154, 0, 33], [-23, 131, 162, 0, 32], [77, 113, 124]], 14,
    { square: 0.62 })
  h.loft(motor, [[3, 137, 171, 0, 24], [43, 143, 171, 0, 29], [103, 127, 139, 0, 21],
    [151, 68, 87, 0, -22]], 16, { square: 0.4 })
  h.tube(black, [[-116, 87, 22], [-111, 183, 0], [-85, 199, -9],
    [85, 199, -9], [111, 183, 0], [116, 87, 22]], 18, 10, { square: 0.38 })
  bar(h, (x, y, z, ...r) => [x, 63 + y + z * 0.129, 116 + z - y * 0.129, ...r], 538, 51, 9, 15)
  // The motor's back plate and starter remain visible from the chase camera.
  h.box(black, [0, 48, -135], [172, 127, 40], 14)
  h.box(link, [0, 49, -156], [151, 102, 9], 7)
  for (let j = -3; j <= 3; j++) h.box(black, [0, 49 + j * 13, -162], [125, 8, 6], 2)
  for (const { s, fore } of limbs) {
    for (const y of [-2, 98]) h.ball(steel, [s * 78, y, -156], [6, 6, 5], null, 8)
    h.tube(0x383641, [[s * 96, 126, 50, 9], [s * 68, 157, -26, 9],
      [s * 61, 150, -77, 8], [s * 72, 97, -133, 7]], 1, 8)
    for (let j = 0; j < 4; j++) {
      const x = s * (41 + 17 * j)
      h.tube(orange, [[x, 37, 197 - j * 4, 6], [x, 77, 189 - j * 5, 7],
        [x, 112, 151 - j * 10, 6], [x * 0.8, 145 - j * 5, 81, 4]], 1, 7)
    }
    for (const y of [886, 1015]) {
      fore.ball(link, [s * 77, y, 0], [6, 13, 13], null, 10)
      fore.ball(steel, [s * 81, y, 0], [5, 8, 8], null, 6)
    }
    fore.tube(link, [[s * 49, 1046, -38], [s * 51, 982, -71], [s * 41, 914, -57],
      [s * 32, 849, -42]], 9, 8)

    h.box(orange, [s * 111, 41, 122], [42, 94, 131], 9, [0, 0, 0.19 * s])
    h.tube(0xffd45b, [[s * 29, 6, 198, 6], [s * 84, 24, 184, 13], [s * 123, 47, 141, 1]], 1, 8)
    h.box(black, [s * 130, 61, 9], [41, 91, 108], 9)
    for (let i = 0; i < 4; i++) h.box(link, [s * 152, 30 + i * 21, 16], [6, 8, 78], 1)
    for (let i = 0; i < 10; i++) {
      const x = i < 4 ? 12 + i * 23 : 101 + Math.min(23, (i - 4) * 8)
      const z = i < 4 ? 196 - i * 4 : 167 - (i - 4) * 24
      for (const k of sides) {
        const offset = k * (i < 4 ? 5 : 0)
        const edge = i < 4 ? 4 : 9
        h.tube(pearl, [[s * (x + offset), -39 + k * 27, z + edge, 11],
          [s * (x + offset + 2), -38 + k * 13, z + edge + 3, 9],
          [s * (x + offset + 4), -37 - k * (10 + i % 3 * 3), z + edge + 5, 0.6]], 1, 7)
      }
    }
    fore.loft(ink, [[791, 43, 49], [974, 64, 69], [1064, 54, 58]], 16)
    fore.box(motor, [s * 38, 953, 14], [76, 177, 126], 14)
    bar(fore, (x, y, z, ...r) => [s * 61 + x, 966 - z, 45 + y + z * 0.24, ...r], 739, 49, 10, 16)
  }
}
