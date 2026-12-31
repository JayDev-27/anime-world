import { fringe } from '../../../shared/cast/fringe.js'
import { blade, bladeGrip } from '../../../shared/cast/arms.js'
import { sides, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, ink, pearl, steel } from '../../../shared/cast/tailor.js'
import { jacket, tie } from '../../../shared/cast/accessories.js'
import { suit, shirt, hood } from '../../../shared/cast/street.js'
import { braid, robe, bandolier } from '../../../shared/cast/layers.js'
import { horn } from '../../../shared/cast/eastern.js'
import { reze } from './reze.js'
import { pochita, transformed } from './chains.js'

const tar = 0x1d2029, blazer = 0x252a33, ivory = 0xebe7d9, leather = 0x4f3128, denim = 0x2e456d
const scarlet = 0xa82a29, plum = 0x382b36, salmon = 0xed9e75, burnt = 0x8d3630
const trainers = { toe: pearl, laces: 0xc8947b, cuff: burnt }
const office = { top: ivory, sleeves: blazer, pants: blazer, shoe: leather, sole: 0x261b1b }

function collared({ t, limbs, pelvis }, d) {
  shirt(t, ivory)
  tie(t, tar, d.id === 'makima' ? 314 : 357, 21)
  t.box(0x9e9887, [112, 1261, 87], [79, 7, 14], 2, [0, 0.37, 0])
  belt(pelvis, d.id === 'makima' ? blazer : leather, d.id === 'makima' ? null : steel, 982, 47, 158, 114)
  for (const { s, arm, fore } of limbs) {
    t.tube(0xd8d0be, [[s * 129, 1116, 44], [s * 74, 1078, 86], [s * 47, 1045, 94]], 4)
    if (d.sleeve === 'rolled') {
      arm.loft(ivory, [[1062, 62, 68], [1095, 77, 81], [1112, 69, 74], [1138, 81, 85],
        [1165, 74, 79]], 19, { folds: 7, seam: 0.054 })
      arm.loop(0xccc5b2, [0, 1107, 0], 72, 77, 4, 'xz')
    } else {
      fore.loft(pearl, [[785, 45, 51], [843, 48, 54]], 16)
      fore.ball(0xd3bfaa, [s * 48, 813, 0], [5, 8, 8])
    }
  }
}
function hunter(parts, d) {
  collared(parts, d)
  const { t, pelvis } = parts
  pelvis.box(0xb1aea3, [0, 982, 127], [64, 39, 6], 2)
  // A sunken patch pocket, placket and creases running out to the armholes.
  t.tube(0xc8c6b8, [[72, 1259, 104], [71, 1186, 91], [103, 1172, 73],
    [138, 1183, 49], [146, 1254, 58]], 2, 6)
  for (const s of sides) {
    t.tress(0xcfcdbf, [[s * 128, 1353, 82, 2], [s * 102, 1322, 95, 6, 2], [s * 66, 1309, 106]])
    t.tube(0xc3c2b6, [[s * 117, 1359, -81], [s * 64, 1355, -104], [0, 1350, -111]], 2, 5)
    t.tube(0xcccabe, [[s * 128, 1191, -50, 1], [s * 99, 1139, -74, 5], [s * 29, 1105, -92, 1]], 2)
    pelvis.box(leather, [s * 96, 983, 98], [14, 60, 14], 2, [0, s * 0.37, 0])
  }
  for (const { foot, shin, s } of parts.limbs) {
    foot.tube(0x943c32, [[s * 53, 32, -34], [s * 61, 35, 49], [s * 53, 36, 122]], 4)
    foot.tube(burnt, [[-51, 40, 138], [-39, 54, 123], [0, 67, 122], [39, 54, 123], [51, 40, 138]], 4)
    foot.tube(burnt, [[s * 53, 32, -35], [s * 55, 73, -45], [s * 47, 126, -30]], 4)
    foot.loop(0x943c32, [s * 51, 91, -7], 21, 21, 4, 'yz')
    shin.loft(tar, [[118, 62, 68], [156, 65, 71], [190, 58, 68]], 14, { folds: 7, seam: 0.075 })
  }
  if (d.helmet) transformed(parts)
  else for (let j = -3; j <= 3; j++) {
    const x = j * 22
    parts.h.tress(tone(d.hair, 0.82 + 0.056 * j),
      [[x * 0.5, 121, 82, 15], [x, 87, 110 - j * j * 1.8, 13, 11],
        [x + j * 3, 65, 129 - j * j * 2.6, 7, 6],
        [x + 19 * Math.sin(j), 31 + Math.cos(j * 1.57) * 18, 124 - j * j * 2.3]])
  }
}
function control({ h, ...rest }, d) {
  collared(rest, d)
  braid(h, d.hair, Array.from({ length: 12 }, (_, i) => [i * 5, -29 - 46 * i, -129 - i * 7]), 34, scarlet)
  for (const s of sides) {
    h.tress(d.hair, [[s * 66, 88, 66, 29, 14], [s * 92, 11, 65, 18, 13],
      [s * 84, -85, 74, 12, 8], [s * 73, -189, 129]])
  }
}
function blood({ t, h, pelvis, limbs }, d) {
  const shirtColor = 0xf0e8d9
  shirt(t, shirtColor)
  tie(t, tar, 264, 17)
  jacket(t, denim, { open: 2.05, lapel: 0x213553, hem: 823, button: null, trim: 0x354e7b })
  hood(t, denim, 0x252d43, null)
  t.loft(shirtColor, [[858, 171, 117], [927, 164, 114], [1091, 136, 96]], 22, { folds: 7, seam: 0.04 })
  pelvis.loft(blazer, [[811, 149, 98], [881, 155, 108]], 20)
  for (const { s, fore, shin } of limbs) {
    horn(h, scarlet, s, { x: 43, y: 116, z: 41, size: 1.18, curl: 0.14 })
    fore.loft(0x223351, [[766, 53, 54], [856, 61, 62]], 18)
    shin.loft(blazer, [[383, 71, 80, 0, -9], [435, 85, 89, 0, -6], [482, 92, 95], [552, 82, 90]], 20,
      { folds: 8, seam: 0.077 })
    shin.loft(tar, [[366, 79, 83, 0, -12], [424, 81, 94, 0, -7]], 18)
    h.tress(salmon, [[s * 90, 83, 64, 25, 11], [s * 99, -62, 40, 19, 14],
      [s * 156, -274, 70, 16, 11], [s * 213, -459, 4]])
  }
  h.tress(d.hair, [[41, 118, 79, 30, 21], [11, 63, 119, 24, 11], [-22, -17, 111, 14, 9], [-84, -122, 63]])
}
function fox(parts, d) {
  const { t, h } = parts
  suit(parts, blazer, tar, { open: 0.721 })
  bandolier(t, 0x262128, -1, { width: 14, extra: 27, metal: 0x66584c })
  const at = (height, x = 0, z = 0) => [-height * 0.364 + x, 1141 + height * 0.932, -185 + z]
  t.tube(0x192333, [at(-861), at(442)], 27, 12, { square: 0.58 })
  if (d.battle) blade(parts.limbs[0].held, {
    trim: 0x63554b, grip: tar, edge: steel, length: 998, width: 28, swept: 13, dir: 1, guard: 68,
  })
  else {
    t.tube(tar, [at(441), at(742)], 21)
    t.tube(0x69584d, [at(441, 0, -74), at(441, 0, 77)], 15)
    for (let j = 0; j < 9; j++) t.tube(0x5c5151, [at(453 + j * 31), at(465 + j * 31)], 23)
  }
  for (let j = -3; j <= 3; j++)
    h.tress(tone(d.hair, 1 + 0.082 * j), [[0, 95, -86, 13, 14], [j * 3, 159, -109, 11, 11], [j * 7, 235 + (j % 2) * 12, -152]])
  h.loop(ink, [0, 145, -101], 19, 21, 6, 'xz')
  h.tress(d.hair, [[23, 84, 92, 27, 18], [64, 35, 95, 18, 12], [82, -27, 78]])
  for (const s of sides) h.ball(steel, [s * 104, -35, 8], [6, 7, 6])
}

function rookie(parts, d) {
  suit(parts, blazer, tar, { open: 0.55 })
  const { h } = parts
  if (d.battle) blade(parts.limbs[0].held, { trim: 0x2c3441, grip: 0x4e372b,
    length: 227, width: 31, swept: 9, dir: 1, at: 83, guard: 43 })
  h.ball(d.hair, [2, -73, -142], [52, 56, 63])
  for (const s of sides) h.tress(d.hair, [[0, -58, -141, 23, 18], [s * 23, -91, -166, 23, 18],
    [s * 38, -147, -146]])
  for (let j = 0; j < 2; j++)
    h.tube(0xd45149, [[-91, 54 - j * 14, 79], [-72, 63 - j * 14, 102], [-53, 72 - j * 14, 111]], 4)
  for (const s of sides)
    h.tress(d.hair, [[s * 61, 93, 71, 26, 12], [s * 87, 18, 66, 16, 12], [s * 76, -63, 61, 13, 9],
      [s * 88, -187, 98]])
}
function partner(parts, d) {
  suit(parts, blazer, tar, { open: 1.33, lapel: 0x32323a, button: null, hem: 843 })
  const { h } = parts
  h.ball(0x14141c, [-44, 1, 94], [46, 33, 12], [0, -0.37, 0.08], 22)
  h.tube(tar, [[-111, 19, -27], [-99, 18, 49], [-72, 11, 83], [-42, 15, 106], [39, 69, 96], [96, 35, 24]], 4)
  h.tress(d.hair, [[14, 109, 93, 51, 23], [-28, 74, 106, 45, 21], [-56, 8, 108, 33, 17], [-91, -71, 85]])
}
function veteran(parts, d) {
  const { h, skirt, t } = parts
  suit(parts, tar, tar, { lapel: 0x303038, button: null, open: 1.51, hem: 971 })
  robe(skirt, tar, { waist: 182, radius: 249, gap: 0.269, opening: 0.467, hem: 393, lining: 0x2b2730 })
  collar(t, ivory, 28, null, 74, 69)
  if (d.battle) blade(parts.limbs[0].held, { trim: 0x777066, grip: 0x2c2824,
    length: 307, width: 36, swept: 11, dir: 1, at: 87, guard: 51 })
  h.loft(0x543c32, [[-57, 57, 51, 0, -56], [2, 103, 91, 0, -36], [68, 106, 89, 0, -18]], 24)
  h.ball(d.hair, [0, 98, -26], [96, 53, 91], [0.12, 0, 0.13], 22)
  for (const s of sides) for (let j = 0; j < 7; j++) {
    const a = j * 0.32 + 0.9
    const x = s * 103 * Math.sin(a), z = 95 * Math.cos(a) - 19
    h.tress(0x674a3b, [[x * 0.8, 87, z * 0.72, 8, 5], [x * 0.97, 53, z, 11, 6],
      [x, 13, z + 13], [x * 0.92, 7 - j * 8, z + 4]])
  }
  for (let j = -5; j <= 5; j++) {
    const x = j * 16
    h.tress(tone(d.hair, 0.93 + j * 0.035), [[x, 79, -60, 26, 19], [x * 0.76, 135 - j * j * 1.4, 19, 26, 16],
      [x * 0.65 - 12, 108, 77, 22, 14], [x * 1.11 - 17, 56 - j * j * 1.12 + j * 2.3 + Math.sin(j * 7.1) * 5, 96 - j * j * 1.63]])
  }
}

const denji = {
  id: 'denji', name: 'Denji', role: 'Devil hunter · Special Division 4', cm: 173, hair: 0xdca856,
  bangs: fringe(-22, [
    [-93, -34, 7, 15], [-79, 2, 9, 12], [-65, -6, 16, 14], [-52, 18, 9, 13],
    [-42, 17, 11, 14], [-18, 3, -9, 17], [2, 24, -19, 15], [15, -12, -22, 15],
    [25, 10, -13, 13], [42, 19, -7, 13], [57, 8, -8, 20], [66, -17, -15, 18],
    [82, 14, -19, 17], [94, -24, -7, 13],
  ]),
  tufts: {
    edge: [
      [-116, -69, -73], [-137, -43], [-133, -8, 48], [-152, 29], [-142, 57, -69], [-161, 77],
      [-141, 107], [-127, 142], [-141, 164, -39], [-97, 151], [-94, 197, 12], [-46, 161, 37],
      [-36, 184], [1, 172, -57], [38, 193, 25], [51, 169, 48], [95, 183], [111, 133], [162, 152, -63],
      [132, 105], [151, 92], [137, 38, 18], [149, 5, -77], [123, -46, 15], [133, -89, -61],
    ],
    back: [[177, -95, -34], [113, -158, 25], [86, -166, -26], [19, -192, 9], [-39, -155, 17], [-116, -134, -4, 7]], width: 17, lean: -0.23, scatter: 1.37,
  },
  skin: 0xf5c7a4, length: 81, spikes: 34, sweep: 0.24, part: -19, volume: 1.028, bangY: -6,
  face: { iris: 0x8b5434, width: 24, size: 7.8, height: 9.3, tilt: 0.07, brow: 2.7, browY: 20,
    mouth: 29, smirk: 1.3, smile: 4.8, teeth: 9, tired: true },
  paint({ line }, layer) {
    if (layer === 'over') line('M-24 69 L-20 73 L-16 69 L-11 77 L-6 71 L0 78 L6 71 L11 76 L16 69 L20 72 L24 67', '#663f33', 1.3)
  },
  pose({ head, limbs }, { stride, breath }) {
    const idle = 1 - stride
    head.rotation.z -= 0.122 * idle
    head.rotation.x -= (0.087 + breath * 0.012) * idle
    limbs[1].arm.rotation.x += 0.23 * idle
    limbs[1].elbow.rotation.x -= 0.49 * idle
  },
  equip: { curlHand: 0.88, spread: 0.105, bend: 0.18 },
  top: ivory, sleeve: 'rolled', drape: 0.43, pants: tar, build: 0.974, bulk: 0.938,
  shoe: pearl, sole: burnt, shoes: trainers, curlHand: 0.31, detail: hunter, form: 'Human',
}
const transformedDenji = { ...denji, id: 'denji-hybrid', form: 'Chainsaw', helmet: true, tip: [0, 0.14, 0.696],
  equip: null, glove: ink, curlHand: 0.84, armOut: 0.216, spread: 0.13, bend: 0.33, portraitDistance: 2.34, focusZ: 132,
  pose({ limbs }, { phase, stride }) {
    // Keep the forward blade low and on the outside of the torso.
    for (const { s, arm, elbow } of limbs) {
      const swing = Math.sin(phase * Math.PI * 2) * s
      arm.rotation.x = 0.09 + stride * (0.28 + 0.58 * swing)
      arm.rotation.z = s * (0.31 + 0.08 * stride)
      elbow.rotation.x = -0.49 - stride * (0.36 - 0.23 * swing)
    }
  },
}

export const cast = [
  { ...denji, alternate: transformedDenji },
  {
    ...office, id: 'makima', name: 'Makima', role: 'Public Safety · Special Division 4', cm: 168, body: 'f',
    bangs: fringe(-13, [
      [-92, -43, 4, 13], [-77, 6, 1, 13], [-61, 10, -1, 17], [-43, 12, -2, 19],
      [-31, 9, -2, 14], [-14, 18, -4, 16], [-6, 8, 3, 12], [8, 7, 3, 16],
      [28, 12, 3, 14], [43, 15, 0, 17], [56, 8, 3, 13], [72, 7, 6, 18],
      [89, -43, -1, 14],
    ]),
    hair: 0xbf493f, skin: 0xffd7c3, length: 73, fringe: 'straight', part: -17, sideStart: 1.345, bangY: -6,
    face: { smirk: 1.2, lipTint: 0.18, iris: 0xf1b23a, width: 25.5, height: 11, size: 11.9, tilt: 0.073, lash: 3.7, lashes: true,
      matte: true, pupil: 0.18, pupilInk: '#672715', brows: 0x92322b, brow: 2.4, smile: 4, mouth: 22 },
    paintEye({ oval, x, y }) {
      oval(x, y, 7.8, 9.3, null, '#9b2a18', 1.35)
      oval(x, y, 4.9, 5.9, null, '#9b2a18', 1.32)
    },
    chin: 1.031, jaw: 0.933, headWidth: 0.973, waist: 0.97, sleeves: ivory, shoe: leather,
    leg: 0.947, spread: 0.019, detail: control,
  },
  {
    id: 'power', name: 'Power', role: 'Blood Fiend · Special Division 4', cm: 170, body: 'f',
    bangs: fringe(28, [
      [-93, -45, 13, 21], [-76, 5, 17, 13], [-63, -17, 14, 13], [-41, 12, 17, 15],
      [-28, 6, 22, 17], [-9, 13, 19, 14], [20, 13, 16, 17], [51, 17, 14, 14],
      [64, 31, 9, 17], [82, 0, 10, 19], [94, -34, 8, 14],
    ]),
    hair: salmon, tips: 0xdb734b, skin: 0xffcfb4, length: 721, hairBack: 197, wave: 0.432, part: 28, sweep: -0.48,
    face: { iris: 0xf3ca4b, width: 25.7, height: 12.8, size: 11.7, tilt: 0.236,
      lashes: true, matte: true, pupil: 0, smile: 10, teeth: 13, mouth: 33, brow: 3, fierce: 0.05 },
    paintEye({ line }) { line('M-3 -12 L-3 12 M-13 0 L8 0', '#c03520', 3.2) },
    paint({ line }, layer) {
      if (layer === 'over') line('M-24 63 L-17 74 L-12 69 M13 68 L18 75 L24 63', '#753c2c', 1.9)
    },
    jaw: 0.939, top: ivory, sleeves: denim, pants: blazer, leggings: 0xffcfb4, drape: 0.81,
    baggy: 0.83, armOut: 0.098, spread: 0.083, shoe: pearl, sole: scarlet, shoes: trainers, detail: blood,
  },
  {
    ...office, id: 'aki-hayakawa', name: 'Aki Hayakawa', role: 'Devil hunter · Special Division 4', cm: 182,
    bangs: fringe(-24, [
      [-91, -48, -1, 17], [-73, -23, 1, 18], [-64, 11, 6, 16], [-43, 16, 4, 20],
      [-18, 6, -7, 17], [3, 24, -18, 17], [17, 21, -18, 13], [46, 14, -19, 17],
      [68, -8, -20, 17], [81, -17, -20, 14], [96, -28, -8, 16],
    ]),
    hair: 0x202939, skin: 0xf3c9a8, length: 73, sweep: 0.73, part: -27, chin: 1.074, jaw: 0.94,
    headWidth: 0.947, build: 0.975, leg: 0.967, shoe: 0x475367, sole: pearl, shoes: { laces: pearl, toe: pearl },
    face: { iris: 0x4b7191, width: 24.2, height: 9.7, size: 8.6, browY: 17, brow: 4.1,
      tilt: 0.145, fierce: 0.059, mouth: 19, smile: -3 },
    detail: fox, equip: { ...bladeGrip, tip: [0, 1.13, 0] },
  },
  pochita,
  {
    ...office, id: 'kobeni-higashiyama', name: 'Kobeni Higashiyama', role: 'New recruit · Special Division 4',
    bangs: fringe(22, [
      [-91, -43, 2, 18], [-71, 6, 4, 17], [-58, 19, 5, 14], [-48, 8, 12, 14],
      [-24, 19, 12, 16], [-12, -14, 12, 21], [8, 12, 14, 20], [30, 15, 11, 14],
      [46, 19, 13, 17], [66, 9, 5, 15], [81, -19, 5, 18], [93, -52, 2, 16],
    ]),
    cm: 155, body: 'f', skin: 0xf5ceac, hair: 0x50332d, part: 21, sweep: -0.42, length: 85,
    chin: 0.972, jaw: 0.956, headSize: 1.042, nose: 0.8, shoe: 0x685653, sole: pearl, shoes: { laces: pearl, toe: pearl },
    face: { iris: 0x754532, height: 12, width: 24, size: 9.7, tilt: -0.092, browY: 28,
      fierce: -0.19, brow: 2.9, mouth: 14, smile: -4, blush: 0.23 },
    paint({ oval }, layer) {
      if (layer === 'over') {
        oval(-57, 19, 1.8, 1.8, plum)
        oval(-48, 22, 1.6, 1.6, plum)
        oval(26, 67, 1.5, 1.5, plum)
      }
    },
    equip: { ...bladeGrip, tip: [0, 0.31, 0] },
    drape: 0.42, bend: 0.19, curlHand: 0.58, detail: rookie,
  },
  {
    ...office, id: 'himeno', name: 'Himeno', role: 'Senior hunter · Special Division 4', cm: 175,
    bangs: fringe(41, [
      [-94, -72, 13, 19], [-81, -40, 12, 14], [-60, -19, 18, 18], [-37, 14, 23, 17],
      [-13, 7, 19, 17], [2, 16, 17, 18], [13, -5, 22, 12], [31, 26, 13, 20],
      [61, 18, 1, 22], [76, -29, 3, 21], [93, -60, 4, 17],
    ]),
    body: 'f', hair: 0x17282c, skin: 0xf6c9ac, part: 44, sweep: -0.71, wave: 0.33, length: 139,
    headWidth: 0.974, chin: 1.046, jaw: 0.973, build: 0.921,
    face: { smirk: -2.2, lipTint: 0.16, iris: 0x547871, width: 25.3, height: 9.35, size: 10.1, tilt: 0.081, brow: 2.9,
      heavy: true, lashes: true, blush: 0.14, smile: 4, mouth: 25 }, detail: partner,
  },
  {
    ...office, id: 'kishibe', name: 'Kishibe', role: 'Captain · Special Division 4', cm: 194,
    bald: true, hair: 0xc89361, skin: 0xe7b990, sleeves: tar, chin: 1.122, nose: 1.16, jaw: 1.121,
    face: { smirk: 2.5, iris: 0x59392e, width: 24.3, height: 7, size: 6.3, tilt: 0.02, browY: 18, brow: 3.9,
      brows: 0x57342a, mouth: 25, mouthY: 72, smile: -2, tired: true, stubble: true },
    paint({ line }, layer) {
      if (layer !== 'over') return
      line('M32 90 L22 64 L39 54 L67 20', '#945337', 3)
      line('M35 88 L26 65 L40 56 L65 24', '#f1c49f', 1)
      line('M-52 -30 L-21 -33 M-17 -16 L-10 -30 M17 -16 L12 -31 M-53 6 L-71 11 M-27 38 L-41 62', '#ad7252', 1.6)
    },
    equip: { ...bladeGrip, tip: [0, 0.39, 0] },
    armOut: 0.048, spread: 0.08, build: 1.096, bulk: 1.121, detail: veteran,
  },
  reze,
]
