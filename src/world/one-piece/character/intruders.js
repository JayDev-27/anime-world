import templates from '../../../shared/cast/morphora.json' with { type: 'json' }
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, gold, ink, steel } from '../../../shared/cast/tailor.js'
import { cape } from '../../../shared/cast/layers.js'
import { brush } from '../../../shared/cast/tufts.js'
import { barefoot } from '../../../shared/cast/barefoot.js'

const coal = 0x1f1f23, brass = 0xe7ab25, lining = 0x5e7475, cream = 0xe8d4a7
const { sin, cos, PI } = Math

function hook(limb) {
  const { fore, hand } = limb
  fore.loft(0xb5761b, [[678, 39], [691, 85], [735, 117], [775, 124], [819, 112],
    [854, 83], [886, 68]], 32)
  for (let i = 0; i < 5; i++) {
    const y = 688 + i * 41
    const r = [90, 118, 127, 119, 99][i]
    fore.loop(i % 2 ? 0xfed24a : gold, [0, y, 0], r, r, 12, 'xz')
    for (let j = 0; j < 10; j++) fore.ball(0x9e6b21, [r * sin(tau * j / 10), y, r * cos(tau * j / 10)],
      [5, 7, 5], null, 6)
  }
  const path = [[0, -107, 0, 36, 36], [0, -179, 1, 27, 27]]
  for (let j = 0; j <= 18; j++) {
    const a = j * 3.83 / 18
    const r = 31 - j * 1.26
    path.push([61 * (1 - cos(a)), -178 - 98 * sin(a), 73 * (1 - cos(a)), r, r])
  }
  path.push([33, -96, 80, 1, 1])
  hand.tube(0xffc835, path, 1, 15)
  hand.tube(0xffe37b, path.slice(2, 17).map(([x, y, z, r]) => [x - 0.77 * r, y, z + 0.6 * r]), 3.8, 6)
}

function pelt(p) {
  for (const s of sides) {
    p.tube(cream, [[0, 1431, -91, 73, 65], [s * 134, 1438, -83, 68, 61],
      [s * 183, 1419, 29, 64, 75], [s * 163, 1378, 121, 55, 64],
      [s * 123, 1168, 149, 43, 22]], 1, 14)
    for (let i = 0; i < 42; i++) {
      const a = PI * 1.23 * (i / 41), front = i > 28, k = i - 29
      const x = s * (front ? 168 - k * 3 : 189 * sin(a * 0.77))
      const z = front ? 121 + k * 3 : -106 * cos(a) + 13
      const y = (front ? 1369 - k * 17 : 1441 + cos(i * 8.47) * 13)
      const r = sin(2.31 * i), q = cos(i * 11.71)
      p.lock(tone(cream, 0.91 + 0.15 * r), [[x, y, z, 23, 32],
        [x + s * 32, y + 21, z + 46 * r, 36, 28], [x + s * (43 + 18 * q), y - (front ? 34 : 1),
          z + 48 * r, 27, 22], [x + s * (79 + 38 * q), y + (front ? -82 : r * 66 - 11), z + 68 * r]], undefined, 7)
    }
    // Empty coat sleeves fall behind the arms.
    p.tube(coal, [[s * 178, 1383, -21, 79, 88], [s * 257, 1256, -81, 97, 91],
      [s * 356, 1024, -171, 79, 83], [s * 414, 874, -192, 96, 76]], 1, 15)
    for (let j = 0; j < 3; j++) p.ball(gold, [s * (404 - 13 * j), 906 + 25 * j, -126], [8, 8, 8], null, 7)
  }
}

function sandLord({ t, h, cloak, limbs }) {
  const edges = cape(cloak, coal, { hem: 124, width: 487, opening: 0.91, lining, trim: 0x302a2a, fullness: 1.13 })
  for (const edge of edges) for (const [x, y, z] of edge.slice(3, 8))
    cloak.ball(brass, [x, y, z], [13, 13, 12])
  pelt(cloak)
  collar(t, 0x343031, 58, 0x665755, 101, 92)
  t.tube(0x709236, [[0, 1432, 86, 61, 28], [0, 1392, 119, 37, 34],
    [0, 1341, 124, 46, 28], [0, 1268, 124, 77, 21], [0, 1176, 114, 23, 14]], 1, 22)
  for (let j = -3; j <= 3; j++) {
    const x = j * 13
    t.tube(j % 2 ? 0x94b445 : 0x4d7029,
      [[x * 0.5, 1388, 150], [x * 1.55, 1283, 142 - Math.abs(j)], [x * 0.37, 1189 + j * 6, 124]], 5, 7)
  }
  belt(t, ink, steel, 985, 43, 155, 101)
  for (const s of sides) {
    for (let j = 0; j < 3; j++) t.ball(gold, [s * 27, 1046 + j * 51, 95], [6, 6, 6])
    t.tube(0x61514b, [[s * 119, 1389, 93], [s * 79, 1282, 107], [s * 14, 1162, 103]], 4.7)
  }
  h.loop(gold, [108, -36, 4], 9.5, 18, 4.23)
  h.tube(0x73371e, [[26, -66, 79], [91, -46, 227]], 13, 14)
  h.tube(0x968c85, [[91, -46, 227], [98, -43, 242]], 13.5, 13)
  h.ball(0xdd6328, [99, -43, 244], [10, 11, 3])
  h.tube(brass, [[76, -51, 191], [79, -49, 200]], 14, 14)
  limbs[0].hand.hand(templates.m.hand, 0xc68b67, -1, 0.37)
  hook(limbs[1])
  for (const { foot } of limbs) foot.box(brass, [0, 76, 89], [69, 16, 36], 4, [0.48, 0, 0])
}

export const crocodile = {
  id: 'crocodile', name: 'Crocodile', cm: 253, build: 1.28, depth: 1.12, leg: 1.03, reach: 1.06,
  jaw: 1.18, chin: 1.14, nose: 1.4, headSize: 0.94, skin: 0xc68b67, top: 0x433538,
  hair: 0x25212d, hairline: 82, bangs: brush({ height: 84, peak: 19, rough: 0.21, rise: 18, back: 113 }),
  length: 192, fringe: 'none', volume: 1.018, noHands: true, armOut: 0.129, bend: 0.18,
  baggy: 0.41, pants: 0x6d6456, shoe: 0x241f24, detail: sandLord,
  face: { angular: true, width: 26, height: 8.4, size: 5.1, tilt: 0.087, fierce: 0.49, iris: 0x2f2525,
    mouth: 36, smile: 4.5, brow: 2.63, shout: 11, matte: true, tired: true },
  paint({ line }, layer) {
    if (layer !== 'over') return
    line('M-110 24 Q-14 8 0 22 Q48 31 114 22', 0x6b443a, 1.92)
    for (let j = -9; j <= 9; j++) {
      const y = j < 0 ? 22 + j * 1.32 + j ** 2 * 0.16 : 22 + j * 1.42 - j ** 2 * 0.134
      line('M' + j * 10 + ' ' + (y - 4.57 + cos(j * 14)) + ' l2 9.3', 0x503123, 1.38)
    }
    line('M-9 -16 L-16 -50 M-4 -19 L-3 -36 M8 -17 L14 -49 M-19 38 L-49 65 M25 37 L45 54', 0x673d39, 1.69)
  },
}

const chalk = 0xf0ede5, purple = 0x462b7f, azure = 0x42879b, skin = 0xf7ceb2

function drums(p) {
  const arc = []
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36 - 0.5) * 1.44 * PI
    arc.push([367 * sin(a), 1571 + 362 * cos(a), -211])
  }
  p.tube(0x867241, arc, 17, 10)
  for (const end of [arc[0], arc.at(-1)]) p.tube(gold, [end, [end[0] * 0.59, 1327, -63]], 18, 9)
  for (const s of sides) for (const i of [0, 1]) {
    const a = s * (0.51 + 1.01 * i), x = 362 * sin(a), y = 1571 + 362 * cos(a)
    p.tube(0xa27936, [[x, y, -284], [x, y, -151]], 131, 36)
    for (const dir of sides) {
      const z = -217 + dir * 66
      p.tube(0xf9e5b4, [[x, y, z - 3], [x, y, z + 3]], 124, 36)
      p.loop(gold, [x, y, z], 126, 126, 9, 'xy', 34)
      for (let j = 0; j < 3; j++) {
        const angle = j * tau / 3
        const q = (t, r, w) => [x + r * cos(angle + t), y + r * sin(angle + t), z + dir * 5, w, 4]
        p.tube(ink, [q(0, 59, 24), q(0.2, 65, 32), q(0.6, 79, 21),
          q(1.14, 96, 11), q(1.87, 99, 1)], 1, 10, { axis: [cos(angle), sin(angle), 0] })
        p.ball(ink, [x + 56 * cos(angle), y + 56 * sin(angle), z + dir * 6], [36, 36, 5])
      }
    }
    for (let j = 0; j < 14; j++) {
      const a = j * tau / 14
      p.ball(gold, [x + 131 * sin(a), y + 131 * cos(a), -175], [9, 9, 9], null, 7)
    }
  }
}

function enelDetail({ h, t, skirt, limbs }, d) {
  drums(t)
  h.loft(chalk, [[51, 107, 117], [81, 112, 121], [121, 96, 105],
    [149, 71, 78], [158, 31, 48]], 30, { folds: 12, seam: 0.022 })
  for (let j = 0; j < 3; j++) h.loft(j === 1 ? 0xddd8cf : chalk,
    [[39 + j * 11, 112, 117], [51 + j * 11, 117, 124], [54 + j * 11, 113, 120]], 28)
  h.ball(chalk, [0, 36, -134], [61, 41, 33])
  for (const s of sides) {
    h.tube(0xe5c778, [[s * 114, 37, 4], [s * 105, -11, 42]], 12)
    h.tube(skin, [[s * 99, -17, 23, 17, 17], [s * 126, -85, 81, 11, 9],
      [s * 141, -172, 144, 9, 9], [s * 175, -247, 154, 13, 11],
      [s * 183, -284, 132, 23, 16]], 1, 11)
    for (let i = 0; i < 3; i++) h.loop(gold, [s * (187 - 8 * i), -281 - i * 6, 141], 15, 19, 4.6)
    for (let j = 0; j < 5; j++) {
      const x = s * (24 + j * 26)
      t.tube(tone(skin, 0.69), [[x, 1373, 103 - 5 * j], [x + s * 18, 1371, 100 - 8 * j]], 1.79)
    }
  }
  for (const a of limbs) {
    const { s, thigh, fore, shin, arm } = a
    barefoot(a, d.skin)
    for (const [p, y, r] of [[fore, 834, 42], [arm, 1263, 65], [shin, 154, 54]]) {
      for (let j = 0; j < 4; j++) p.loop(j % 2 ? gold : brass, [0, y + 24 * j, 0],
        r + j * 2, r + j * 2 + 6, 13.7, 'xz', 18)
    }
    const navy = 0x25213f
    thigh.loft(navy, [[333, 83, 106, s * 42], [389, 121, 161, s * 51],
      [487, 146, 192, s * 61], [572, 158, 194, s * 61], [683, 148, 172, s * 55],
      [795, 137, 153, s * 42], [892, 111, 119, s * 21], [959, 86, 104]], 24, { folds: 12, seam: 0.043 })
    for (let i = 0; i < 3; i++) {
      const y = 415 + i * 146, r = [145, 167, 158][i], z = [174, 199, 178][i]
      for (let j = 0; j < 18; j++) {
        const a = j * tau / 18
        if (sin(a) * s < -0.87) continue
        thigh.ball(i === 1 ? 0xffba4f : 0xf1882e,
          [r * sin(a) + s * 55, y, z * cos(a)], i === 1 ? [13, 11, 13] : [22, 53, 13],
          [0, a, s * 0.29], 7)
      }
    }
    shin.loft(0xb46325, [[246, 63, 68], [310, 74, 79], [396, 88, 103]], 18)
  }
  t.loft(purple, [[915, 172, 126], [944, 181, 139], [988, 169, 121], [1034, 166, 117]], 33, { folds: 9, seam: 0.054 })
  for (const s of sides) {
    for (let i = 0; i < 3; i++) skirt.tube(tone(azure, 0.85 + i * 0.11),
      [[s * (29 + 33 * i), 964, 163, 27, 24], [s * (97 + i * 32), 895, 174, 41, 25],
        [s * (236 + i * 32), 726, 188, 38, 21], [s * (326 + i * 31), 492, 128, 31, 21],
        [s * (383 + i * 31), 289, 31, 26, 16]], 1, 9, { axis: [1, 0, 0] })
  }
  t.ball(purple, [-172, 973, 31], [76, 64, 78])
  const staff = limbs[0].held
  staff.tube(gold, [[0, -698, 0], [0, 1008, 0]], 18, 17)
  for (const y of [-701, 1008]) {
    staff.ball(0x996019, [0, y, 0], [24, 29, 24])
    staff.loop(gold, [0, y, 0], 23, 23, 5, 'xz', 16)
  }
}

export const enel = {
  id: 'enel', name: 'Enel', cm: 266, build: 1.12, leg: 0.94, stance: 1.36,
  bulk: 1.14, headSize: 0.92, skin, top: skin, bald: true, bare: true, sleeve: 'none',
  pants: 0x25213f, noShoes: true, nose: 1.31, chin: 1.18, jaw: 1.16, armOut: 0.25,
  curlHand: [0.93, 0.27], athletic: 1.49, detail: enelDetail,
  pose({ limbs }) {
    limbs[0].held.rotation.set(0.29, 0, 0.32)
  },
  face: { iris: 0x625552, width: 26, height: 7.74, size: 5.3, brow: 5.2, browY: 25,
    tilt: 0.047, heavy: true, lash: 1.58, smile: 6.9, mouth: 35, shout: 14 },
  paint({ line }, layer) {
    if (layer !== 'over') return
    line('M-7 -8 L-6 34 L6 34 L7 -8 M-8 -6 L0 -13 L8 -6 M-6 2 H6 M-6 11 H6 M-6 21 H6 M-6 29 H6', 0x865c55, 1.51)
    line('M-23 17 L-57 8 M23 17 L57 8 M-12 33 L0 40 L12 33', 0x6b4844, 1.6)
  },
}
