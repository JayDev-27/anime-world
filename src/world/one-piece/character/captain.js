import fit from './captain-fit.json' with { type: 'json' }
import { tone, sides, tau } from '../../../shared/cast/sculpt.js'
import { barefoot } from '../../../shared/cast/barefoot.js'

const skin = 0xf4b178,
  vermilion = 0xd92432,
  denim = 0x29589c
const tobacco = 0x7f4024,
  straw = 0xf5bf56,
  gold = 0xffbf3a
// Original indexed Morphora surfaces, refitted in the local bone frame used
// by the combat rig. No duplicate loader, separate mesh or second skeleton.
function patch(part, { vertices, index }, transform, mirror = false) {
  // The source uses double-sided materials. Give the lining its own normal
  // so the ink pass cannot turn the underside of the brim or sash black.
  for (const lining of [false, true]) {
    const flip = mirror !== lining
    const base = part.start()
    for (let i = 0; i < vertices.length; i += 4) {
      const [x, y, z, c] = transform(
        vertices[i] / 10,
        vertices[i + 1] / 10,
        vertices[i + 2] / 10,
        vertices[i + 3],
      )
      part.vertex(mirror ? -x : x, y, z, lining ? tone(c, 0.87) : c, 0.56)
    }
    for (let i = 0; i < index.length; i += 3)
      part.triangle(
        base + index[i],
        base + index[i + (flip ? 2 : 1)],
        base + index[i + (flip ? 1 : 2)],
      )
  }
}

function headwear(h) {
  h.loft(
    0x1d1a24,
    [
      [58, 94, 87, 0, -6],
      [72, 119, 120, 0, -8],
      [116, 119, 121, 0, -8],
      [147, 97, 96, 0, -9],
    ],
    30,
  )
  h.ball(0x1a1721, [0, 27, -56], [113, 99, 90], null, 20)
  patch(h, fit.hair, (x, y, z, c) => [x * 0.94, (y - 1443) * 0.86, z * 0.94 - 3, tone(c, 1.45)])
  patch(h, fit.hat, (x, y, z, c) => [x, y - 1447, z, tone(c, 1.18)])
  // Fine radiating lines follow the lifted front and dropped rear brim.
  for (let j = 0; j < 76; j++) {
    const a = (tau * j) / 76
    const c = Math.cos(a)
    // The supplied brim curls back at each ear. The high front lip and
    // dropped nape differ by 73 mm, with a shallower slope at the sides.
    const weave = (r, dy) => [
      241 * r * Math.sin(a),
      90 + (8 * c + 29 * c ** 3) * r + dy,
      -17 + 269 * r * c,
    ]
    h.tube(j % 3 ? 0xc27a35 : straw, [weave(0.87, 1), weave(0.985, 0)], 1.28, 4)
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 17
    h.tress(
      0x1e1a25,
      [
        [x, 95, 74, 6, 4],
        [x + 9, 69, 95, 14, 10],
        [x + 7, 50, 108, 9, 6],
        [x - 5, 28 + 9 * Math.sin(j * 3.8), 110, 1, 1],
      ],
      [1, 0, 0],
      7,
    )
  }
  // Short irregular temple locks sit clear of the eyes below the hat.
  for (const s of sides)
    for (let i = 0; i < 4; i++) {
      const x = s * (56 + 13 * i),
        z = 95 - 11 * i
      h.tress(
        0x191723,
        [
          [x, 85, z - 14, 6, 5],
          [x, 55, z, 14, 11],
          [x + s * 5, 31 - i * 6, z + 7, 10, 6],
          [x + s * 11, 14 - i * 9, z + 11, 0.6, 0.5],
        ],
        [1, 0, 0],
        7,
      )
    }
}

function captainDetails({ h, t, skirt, limbs }) {
  headwear(h)
  for (const mirror of [false, true])
    patch(
      t,
      fit.jacket,
      (x, y, z, c) => {
        const v = (y - 822) / 490
        const gap =
          z > 0
            ? Math.sin(Math.min(Math.PI / 2, z * 0.016)) *
              Math.min(1, Math.max(0, 1 - Math.abs(x) / 133))
            : 0
        const shift = (x < 0 ? -1 : 1) * gap * (67 + v * 20)
        return [x * 1.3 + shift, 970 + 473 * v, z * 1.13 - 15 * gap, tone(c, 1.32)]
      },
      mirror,
    )
  // Deep rear yoke covers the opened front's original armholes during twists.
  const rows = [
    [963, 198, 127],
    [1003, 185, 124],
    [1090, 154, 111],
    [1225, 177, 125],
    [1348, 200, 124],
    [1405, 166, 109],
    [1432, 74, 82],
  ]
  const first = t.start()
  for (const [y, w, d] of rows)
    for (let j = 0; j <= 36; j++) {
      const a = 1.13 + (j * (tau - 2.26)) / 36
      const ripple = 1 + 0.026 * Math.sin(a * 11 + y * 0.0029)
      t.vertex(
        w * Math.sin(a) * ripple * 0.94,
        y,
        d * Math.cos(a) * ripple * 0.87,
        tone(vermilion, 0.89 + 0.11 * Math.cos(a * 11)),
        0.6,
      )
    }
  t.link(first, 37, rows.length, false, false)
  for (const s of sides) {
    t.tube(
      0xaa1927,
      [
        [s * 17, 1425, -80],
        [s * 113, 1391, -88],
        [s * 168, 1352, -87],
      ],
      2.6,
    )
    t.tube(
      0xa8192d,
      [
        [s * 68, 1012, 117],
        [s * 75, 1100, 108],
        [s * 84, 1211, 112],
        [s * 94, 1282, 111],
      ],
      4,
    )
  }
  patch(skirt, fit.sash, (x, y, z, c) => [x, 1020 + (y - 871) * 1.17, z * 1.19, tone(c, 1.23)])
  // Raised X with alternating healed and darker stitch lines crossing the sternum.
  for (const s of sides) {
    const track = []
    for (let i = -10; i <= 10; i++) {
      const a = i / 10,
        x = 94 * a,
        y = 1245 + s * 103 * a
      const z = 111 + 9 * s * a - 16 * a * a
      track.push([x, y, z, Math.max(0.8, (1 - a * a) * (13 + 3 * Math.cos(i * 4))), 4])
      if (Math.abs(i) < 8 && i % 2 && Math.abs(i) > 1)
        t.tube(
          0xa54237,
          [
            [x - 6, y + s * 9, z + 3],
            [x + 6, y - s * 9, z + 3],
          ],
          2.1,
          5,
        )
    }
    t.tube(0xbd5142, track, 1, 10, { axis: [0.7, -s * 0.7, 0] })
  }
  for (const { s, arm, thigh, foot } of limbs) {
    t.tube(
      vermilion,
      [
        [s * 61, 1435, 44, 35, 17],
        [s * 109, 1392, 95, 39, 17],
        [s * 108, 1348, 110, 30, 12],
        [s * 124, 1320, 111, 36, 14],
        [s * 97, 1250, 118, 16, 9],
        [s * 89, 1187, 117, 3, 3],
      ],
      1,
      12,
      { square: 0.54 },
    )
    // Folded sleeves and denim cuffs articulate with the elbow and knee.
    arm.loft(
      vermilion,
      [
        [1081, 68, 74],
        [1109, 76, 81],
        [1146, 68, 75],
        [1190, 71, 80],
        [1225, 63, 73],
        [1260, 62, 73],
      ],
      23,
      { folds: 8, seam: 0.046 },
    )
    for (let j = 0; j < 2; j++)
      arm.loft(
        j ? 0xba1f2c : 0xeb3a3e,
        [
          [1082 + j * 27, 69, 77],
          [1094 + j * 27, 76, 82],
          [1111 + j * 27, 72, 79],
        ],
        22,
        { folds: 6, seam: 0.036 },
      )
    thigh.loft(
      0xf6e4c2,
      [
        [477, 74, 84],
        [497, 86, 91],
        [533, 90, 98],
        [552, 80, 93],
      ],
      27,
      { folds: 9, seam: 0.05 },
    )
    for (let i = 0; i < 13; i++) {
      const a = (i * tau) / 13
      thigh.ball(
        i % 3 ? 0xffefd1 : 0xefd9b7,
        [76 * Math.sin(a), 497 + 4 * Math.sin(i * 2), 81 * Math.cos(a)],
        [14, 14, 15],
        null,
        7,
      )
    }
    barefoot({ foot, s }, skin)
    foot.loft(
      tobacco,
      [
        [0, 59, 125, 0, 49],
        [6, 62, 131, 0, 49],
        [15, 61, 131, 0, 49],
      ],
      22,
      { square: 0.72 },
    )
    for (const side of sides)
      foot.tube(
        0x532a1e,
        [
          [side * 55, 13, 22],
          [side * 51, 44, 58],
          [side * 17, 54, 103],
          [-s * 28, 35, 132],
          [-s * 28, 12, 135],
        ],
        8,
        8,
      )
  }
  for (let j = 0; j < 4; j++) {
    const y = 1055 + j * 76
    t.ball(gold, [-97, y, 115], [10, 10, 5], null, 10)
  }
}

export const captain = {
  id: 'monkey-d-luffy',
  name: 'Monkey D. Luffy',
  role: 'Captain · Straw Hat Pirates',
  cm: 174,
  skin,
  hair: 0x16151e,
  bald: true,
  top: vermilion,
  pants: denim,
  leggings: skin,
  bare: true,
  build: 0.92,
  leg: 0.91,
  bulk: 0.88,
  fit: 0.97,
  waist: 0.96,
  baggy: 0.59,
  noShoes: true,
  bootY: 0,
  sleeve: 'short',
  sleeves: vermilion,
  armOut: 0.145,
  spread: 0.069,
  bend: 0.11,
  stance: 1.07,
  curlHand: 0.28,
  equip: { curlHand: 1.04 },
  portraitDistance: 1.91,
  focusZ: 18,
  face: {
    iris: 0x18141a,
    roundness: 1,
    width: 23.2,
    height: 20.1,
    size: 6.7,
    browY: 30,
    brow: 4.1,
    tilt: 0.047,
    mouth: 43,
    mouthY: 64,
    smile: 13,
    teeth: 16,
    shout: 21,
    lash: 2.3,
  },
  paint({ line }, layer) {
    if (layer !== 'over') return
    line('M31 26 Q53 36 75 19 M43 25 L42 34 M57 24 L60 32', '#733628', 2.1)
  },
  detail: captainDetails,
}
