import { sides, tau, tone } from '../../../../shared/cast/sculpt.js'
import { ink, steel, gold } from '../../../../shared/cast/tailor.js'
import { binding, robe } from '../../../../shared/cast/layers.js'
import { sandals, wrap } from '../field-gear.js'
import { cloud, coat, shortSpikes, uniform } from './coat.js'

const { sin, cos, PI } = Math
const lacquer = 0x882a28, dark = 0x42323b, wood = 0xcf9363, cable = 0x39333f

function spike(p, x, y, z, tip, w) {
  p.tube(steel, [[x, y, z, w, w * 0.41], [...tip, 1, 1]], 1, 6)
}

function scorpion(p) {
  // The armour overlaps the darker bellows. Transport the cross section
  // around a single curve, including the hook at the end of the stinger.
  const point = t => {
    const a = (0.83 - 1.39 * t) * PI
    return [454 * sin(t * 3.07) + 36 * cos(9 * t), 746 * (cos(a) + 0.86) + t * 45,
      -734 * sin(a) + 377 + 882 * t ** 3]
  }
  for (let i = 0; i < 27; i++) {
    const t = i / 27, r = 101 - t * 51, u = (i + 1) / 27
    const a = point(t), b = point(t + 0.006), c = point(u - 0.006)
    p.tube(dark, [[...a, r, r], [...point(u), r, r]], 1, 9)
    p.tube(i % 2 ? 0xe8d4b1 : 0xebddca, [[...b, r + 9, r + 9], [...c, r + 5, r + 5]],
      1, 9, { square: 0.74 })
    if (i % 2 === 1) spike(p, b[0], b[1], b[2], [b[0] + 2.31 * r, b[1] + 0.71 * r, b[2]], r * 0.63)
  }
  const [x, y, z] = point(1)
  p.lock(steel, [[x, y, z, 58, 68], [x - 33, y - 83, z + 112, 38, 51], [x - 29, y - 254, z + 137]])
}

function hull({ t, h, extensions }) {
  t.loft(ink, [[4, 639, 702], [32, 688, 739], [327, 651, 697], [701, 517, 608],
    [873, 359, 438], [932, 241, 325]], 44, { folds: 13, seam: 0.035 })
  cloud(t, -0.35, 298, 685, 731, 1.71)
  cloud(t, 1.3, 384, 676, 724, 1.88)
  cloud(t, 3.1, 277, 694, 746, 1.73)
  t.loft(lacquer, [[624, 343, 242, 0, 478], [728, 314, 267, 0, 486],
    [877, 279, 209, 0, 459]], 26)
  for (const s of sides) {
    t.tube(0xb88964, [[s * 121, 653, 703], [s * 184, 725, 687], [s * 217, 826, 585]], 16)
    h.tube(0x642d20, [[s * 21, -584, 724], [s * 46, -616, 729], [s * 14, -642, 731]], 3.23)
    h.tube(0x632b1e, [[s * 74, -567, 694], [s * 115, -616, 661]], 3.7)
    for (let j = 0; j < 6; j++) h.lock(0x4d3730, [[s * 99, -814, 679, 31, 21],
      [s * (103 - j * 13), -856, 697, 19, 17], [s * (112 - j * 12), -934 + j * 9, 681]])
  }
  t.loft(ink, [[619, 286, 229, 0, 543], [739, 233, 232, 0, 551],
    [942, 189, 123, 0, 553]], 25)
  // Socket, eyes and the three short crests above the puppet's mask.
  h.ball(wood, [0, -661, 578], [148, 167, 152], null, 22)
  h.ball(0x35303a, [0, -754, 656], [146, 122, 92], null, 16)
  for (const s of sides) {
    h.ball(0xece3c6, [s * 63, -647, 719], [42, 13, 9], [0, 0, s * 0.36])
    h.ball(ink, [s * 61, -647, 727], [6, 9, 4])
    h.tube(0x55322a, [[s * 11, -654, 734], [s * 68, -623, 733], [s * 123, -588, 682]], 7)
    for (let i = 0; i < 4; i++) h.lock(0x533b35,
      [[s * 96, -532, 594, 31, 27], [s * 108, -491 + 28 * i, 558 - i * 41, 28, 23],
        [s * (122 + i * 18), -372 + i * 11, 582 - 132 * i]])
  }
  h.lock(0x4b3931, [[0, -501, 629, 36, 53], [0, -408, 572, 48, 43], [3, -318, 249]])
  // Red demon plate in relief on the hump. Each arm is driven separately.
  t.ball(lacquer, [0, 818, -167], [503, 287, 479], null, 20)
  t.ball(0xc8593b, [0, 949, -212], [447, 253, 414], null, 19)
  t.ball(ink, [0, 944, -634], [227, 158, 47])
  t.loop(wood, [0, 949, -657], 201, 148, 28)
  for (const [i, s] of sides.entries()) {
    t.ball(0xf6d8a3, [s * 190, 1097, -493], [106, 58, 62], [0, -s * 0.46, 0.4 * s])
    t.ball(ink, [s * 207, 1091, -546], [42, 37, 28])
    t.lock(wood, [[s * 327, 1014, -243, 103, 91], [s * 396, 1207, -218, 82, 63],
      [s * 364, 1379, -166]])
    const p = extensions[i]
    p.tube(ink, [[0, 0, 0, 203, 177], [s * 82, -108, 66, 181, 139],
      [s * 191, -259, 166, 132, 134]], 1, 15)
    p.ball(dark, [s * 195, -259, 161], [91, 91, 91])
    p.tube(wood, [[s * 177, -245, 159, 97, 97], [s * 252, -444, 221, 91, 102],
      [s * 256, -515, 251, 68, 62]], 1, 14)
    for (let j = 0; j < 5; j++) {
      const x = s * (175 + 36 * j)
      p.tube(wood, [[s * 251, -511, 251], [x, -621, 311], [x, -658, 391]], 23, 9)
      p.ball(dark, [x, -621, 311], [23, 22, 23])
      spike(p, x, -659, 391, [x, -672, 459], 23)
    }
  }
  scorpion(extensions[2])
}

export const hiruko = {
  id: 'hiruko', name: 'Hiruko', cm: 144, helmet: true, customBody: true, noHands: true,
  anchors: [[-381, 677, 229], [381, 677, 229], [0, 951, -648]],
  eye: 920, focusZ: 621, contact: [1.72, 1.58], detail: hull,
  pose({ hip, body, head, attachments: [a, b, tail] }, { time, stride }) {
    hip.position.set(0, 0.958 + stride * sin(time * 7.4) * 0.019, 0)
    hip.rotation.set(0, 0, 0)
    body.rotation.set(0, 0, 0)
    head.rotation.set(0.012 * cos(time * 2), sin(time) * 0.038, 0)
    a.rotation.x = -0.051 - stride * 0.32 * (1 + sin(time * 7.4))
    b.rotation.x = -0.051 - stride * 0.32 * (1 - sin(time * 7.4))
    tail.rotation.set(-0.08 + 0.08 * sin(time * 2.64), 0.14 * cos(time * 1.6), -0.04 + sin(time * 2.16) * 0.14)
  },
}

function blades(p, s) {
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.443
    const point = (r, v) => [s * r * cos(a), r * sin(a) + v, -r * 0.18]
    p.tube(0x717382, [[...point(0, 0), 14, 23], [...point(284, 0), 23, 31],
      [...point(429, -12), 18, 19]], 1, 9)
    p.ball(dark, point(322, -7), [33, 33, 26])
    p.tube(steel, [[...point(322, -11), 21, 7], [...point(519, -2), 25, 8], [...point(723, -92), 1, 1]],
      1, 6, { axis: [-sin(a) * s, cos(a), 0] })
  }
}

function mechanism({ t, pelvis, limbs, extensions }, d) {
  const porcelain = d.skin
  // Recessed reel in the gap between abdomen and hip.
  t.loft(porcelain, [[1116, 137, 91], [1161, 149, 97], [1246, 163, 109], [1336, 183, 103],
    [1385, 164, 98], [1410, 123, 86], [1437, 58, 62], [1532, 57, 57]], 28)
  t.tube(dark, [[-91, 1073, 3], [94, 1073, 3]], 113, 26)
  for (let i = -6; i <= 6; i++) t.loop(cable, [i * 12.7, 1073, 3], 116, 123, 7.11, 'yz', 20, 6)
  const cord = [[0, 1073, 113], [22, 1068, 163], [65, 1034, 233]]
  for (let j = 0; j <= 27; j++) {
    const a = j * 4.07 / 27 - 0.932
    cord.push([-195 + 321 * cos(a), 810 - 359 * sin(a), 276 + 89 * sin(a * 0.76)])
  }
  t.tube(cable, cord, 14, 9)
  spike(t, -516, 804, 338, [-446, 1061, 317], 29)
  for (const s of sides) {
    t.tube(0xa4755f, [[s * 11, 1136, 98], [s * 8, 1262, 113], [s * 7, 1392, 98]], 1.61)
    t.loop(dark, [s * 172, 1342, 4], 76, 84, 6, 'yz')
    pelvis.ball(dark, [s * 89, 946, 0], [94, 89, 83])
  }
  for (const [j, a] of limbs.entries()) {
    const { s, thigh, shin, arm, fore } = a
    for (const [part, y, r] of [[arm, 1360, 73], [fore, 1080, 48], [thigh, 510, 63]]) {
      part.ball(0x775755, [0, y, 0], [r, r, r])
      part.tube(gold, [[-s * r, y, 0], [s * r, y, 0]], r * 0.43, 9)
    }
    arm.loft(porcelain, [[1105, 47, 47], [1305, 65, 68], [1376, 53, 47]], 14)
    fore.loft(porcelain, [[783, 37, 36], [956, 48, 53], [1056, 46, 47]], 15)
    for (const y of [837, 1041]) fore.loft(0xaa7f65, [[y, 46, 51], [y + 9, 48, 53]], 16)
    thigh.loft(ink, [[495, 86, 94], [529, 99, 116], [751, 101, 108], [913, 104, 111],
      [969, 93, 101]], 24, { folds: 9, seam: 0.051 })
    shin.loft(ink, [[112, 44, 56], [482, 71, 79], [531, 75, 84]], 20)
    binding(shin, wrap, 134, 371, 56, 9, { taper: 11 })
    sandals(a, d.skin, ink)
    blades(extensions[j], s)
  }
  pelvis.loft(ink, [[834, 145, 91], [978, 171, 113]], 22)
  binding(pelvis, wrap, 936, 1013, 163, 4)
  const x = 82
  t.tube(0x662d30, [[x, 1308, 56], [x, 1308, 126]], 64, 22)
  t.tube(lacquer, [[x, 1308, 118], [x, 1308, 151]], 57, 24)
  t.loop(gold, [x, 1308, 151], 54, 54, 3.5)
  t.tube(0xffecce, [[x, 1308, 151], [x, 1308, 154]], 51, 24)
  for (const [u, v, w, h] of [[-28, 9, 28, 4], [-13, 6, 4, -34], [6, -23, 4, 46],
    [4, -23, 23, 4], [6, -7, 22, 4], [6, 9, 23, 4], [19, -21, 4, 43]])
    t.box(lacquer, [x + u + w / 2, 1308 + v + h / 2, 156], [w, Math.abs(h), 4])
}

const red = {
  hair: 0xb83242, skin: 0xf3ceb0, headSize: 1.04, jaw: 0.92, cm: 164, name: 'Sasori',
  ...shortSpikes(27, 0.85, -11, 0.93), fringe: 'layered', bangs: null, length: 103, hairline: 59,
  face: { iris: 0x7c4629, brow: 2.8, smile: -0.3, tired: true, tilt: 0.03 },
}
export const sasori = {
  ...uniform, ...red, id: 'sasori', detail: coat,
}
export const core = {
  ...red, id: 'sasori-core', customBody: true, anchors: [[-172, 1109, -111], [172, 1109, -111]],
  armOut: 0.24, detail: mechanism,
  pose({ attachments }, { time, stride }) {
    for (const [i, s] of sides.entries()) {
      attachments[i].rotation.z = s * (sin(time * 3.1) * 0.101 + 0.063)
      attachments[i].rotation.y = s * (0.24 + 0.29 * stride)
    }
  },
}

export const third = {
  top: 0x52464a, pants: ink, hair: 0x28263a, skin: 0xcb997e, armOut: 0.54, bend: 0.16, jaw: 1.11,
  id: 'third', name: 'Third Kazekage', cm: 186,
  ...shortSpikes(95, 1.51, 0, 1.27), hairline: 77, length: 178,
  face: { angular: true, iris: 0x322a39, width: 23, height: 9.1, tilt: 0.143, tired: true, brow: 2.2, smile: -2, shout: 0 },
  paint({ line }, layer) {
    if (layer !== 'over') return
    line('M-28 64 L-28 107 M28 64 L28 107 M-52 31 L-66 69 M52 31 L66 69', 0x764336, 1.62)
  },
  detail({ t, skirt, limbs }, d) {
    robe(skirt, d.top, { hem: 268, y: 1161, radius: 262, gap: 0.12, stripe: 0x474047 })
    t.loft(0x43393a, [[1074, 217, 141], [1346, 267, 164], [1423, 196, 153]], 21)
    for (let j = 0; j < 42; j++) {
      const a = tau * j / 42, s = sin(a), c = cos(a), r = 1 + cos(j * 9.73) * 0.121
      t.lock(tone(0x6e5e56, 0.8 + 0.36 * sin(j * 3.57)),
        [[s * 136, 1391, c * 93, 24, 29], [s * 206, 1447, c * 158, 37, 33],
          [s * 266, 1449, c * 201, 31, 22], [s * 311 * r, 1436 + r * 201 - 223, c * 261 * r]])
    }
    for (const s of sides) {
      t.tube(dark, [[s * 14, 1086, 141], [s * 18, 1271, 159], [s * 47, 1391, 154]], 5.1)
      for (let i = 0; i < 3; i++) t.ball(wood, [s * 29, 1134 + 73 * i, 152 + i * 6], [9, 9, 7])
      t.tube(gold, [[s * 48, 1114, 139], [s * 96, 1082, 132], [s * 162, 1119, 103],
        [s * 186, 1152, 80], [s * 152, 1160, 105]], 4)
    }
    for (const a of limbs) {
      a.hand.ball(dark, [0, 0, 0], [42, 41, 41])
      a.fore.loft(dark, [[763, 97, 108], [1016, 91, 112], [1101, 74, 87]], 15)
      a.arm.loft(d.top, [[1041, 89, 112], [1326, 131, 138], [1401, 88, 98]], 19)
      for (let i = -2; i <= 2; i++) spike(a.fore, i * 34, 789, 13, [i * 91, 657, 362 - i * i * 29], 16)
    }
  },
}
