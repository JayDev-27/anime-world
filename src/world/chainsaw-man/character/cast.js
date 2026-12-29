import { sides, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, ink, pearl, steel } from '../../../shared/cast/tailor.js'
import { jacket, tie } from '../../../shared/cast/accessories.js'
import { suit, shirt, hood } from '../../../shared/cast/street.js'
import { braid, robe, bandolier } from '../../../shared/cast/layers.js'
import { horn } from '../../../shared/cast/eastern.js'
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
  for (const { foot, shin, s } of parts.limbs) {
    foot.tube(0x943c32, [[s * 53, 32, -34], [s * 61, 35, 49], [s * 53, 36, 122]], 4)
    foot.loop(0x943c32, [s * 51, 91, -7], 21, 21, 4, 'yz')
    shin.loft(tar, [[118, 62, 68], [156, 65, 71], [190, 58, 68]], 14, { folds: 7, seam: 0.075 })
  }
  if (d.helmet) transformed(parts)
}
function control({ h, ...rest }, d) {
  collared(rest, d)
  braid(h, d.hair, Array.from({ length: 12 }, (_, i) => [i * 5, -29 - 46 * i, -129 - i * 7]), 34, scarlet)
  for (const s of sides) {
    h.lock(d.hair, [[s * 66, 88, 66, 29, 14], [s * 92, 11, 65, 18, 13],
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
    h.lock(salmon, [[s * 90, 83, 64, 25, 11], [s * 99, -62, 40, 19, 14],
      [s * 156, -274, 70, 16, 11], [s * 213, -459, 4]])
  }
  h.lock(d.hair, [[41, 118, 79, 30, 21], [11, 63, 119, 24, 11], [-22, -17, 111, 14, 9], [-84, -122, 63]])
}
function fox(parts, d) {
  const { t, h } = parts
  suit(parts, blazer, tar, { open: 0.721 })
  bandolier(t, 0x262128, -1, { width: 14, extra: 27, metal: 0x66584c })
  const at = (height, x = 0, z = 0) => [-height * 0.364 + x, 1141 + height * 0.932, -185 + z]
  t.tube(0x192333, [at(-861), at(442)], 27, 12, { square: 0.58 })
  t.tube(tar, [at(441), at(742)], 21)
  t.tube(0x69584d, [at(441, 0, -74), at(441, 0, 77)], 15)
  for (let j = 0; j < 9; j++) t.tube(0x5c5151, [at(453 + j * 31), at(465 + j * 31)], 23)
  for (let j = -3; j <= 3; j++)
    h.lock(tone(d.hair, 1 + 0.082 * j), [[0, 95, -86, 13, 14], [j * 3, 159, -109, 11, 11], [j * 7, 235 + (j % 2) * 12, -152]])
  h.loop(ink, [0, 145, -101], 19, 21, 6, 'xz')
  h.lock(d.hair, [[23, 84, 92, 32, 18], [51, 17, 102, 26, 12], [71, -44, 87]])
  for (const s of sides) h.ball(steel, [s * 104, -35, 8], [6, 7, 6])
}

function rookie(parts, d) {
  suit(parts, blazer, tar, { open: 0.55 })
  const { h } = parts
  h.ball(d.hair, [2, -73, -142], [52, 56, 63])
  for (const s of sides) h.lock(d.hair, [[0, -58, -141, 23, 18], [s * 23, -91, -166, 23, 18],
    [s * 38, -147, -146]])
  for (let j = 0; j < 2; j++)
    h.tube(0xd45149, [[-91, 54 - j * 14, 79], [-72, 63 - j * 14, 102], [-53, 72 - j * 14, 111]], 4)
  for (const s of sides)
    h.lock(d.hair, [[s * 61, 93, 71, 26, 12], [s * 87, 18, 66, 16, 12], [s * 76, -63, 61, 13, 9],
      [s * 88, -187, 98]])
}
function partner(parts, d) {
  suit(parts, blazer, tar, { open: 1.33, lapel: 0x32323a, button: null, hem: 843 })
  const { h } = parts
  h.ball(0x14141c, [-44, 1, 94], [46, 33, 12], [0, -0.37, 0.08], 22)
  h.tube(tar, [[-111, 19, -27], [-99, 18, 49], [-72, 11, 83], [-42, 15, 106], [39, 69, 96], [96, 35, 24]], 4)
  h.lock(d.hair, [[14, 109, 93, 51, 23], [-28, 74, 106, 45, 21], [-56, 8, 108, 33, 17], [-91, -71, 85]])
}
function veteran(parts, d) {
  const { h, skirt, t } = parts
  suit(parts, tar, tar, { lapel: 0x303038, button: null, open: 1.51, hem: 971 })
  robe(skirt, tar, { waist: 182, radius: 249, gap: 0.269, opening: 0.467, hem: 393, lining: 0x2b2730 })
  collar(t, ivory, 28, null, 74, 69)
  h.loft(0x543c32, [[-57, 57, 51, 0, -56], [2, 103, 91, 0, -36], [68, 106, 89, 0, -18]], 24)
  h.ball(d.hair, [0, 98, -26], [96, 53, 91], [0.12, 0, 0.13], 22)
  for (let j = -5; j <= 5; j++) {
    const x = j * 16
    h.lock(tone(d.hair, 0.93 + j * 0.035), [[x, 79, -60, 26, 19], [x * 0.76, 135 - j * j * 1.4, 19, 26, 16],
      [x * 0.65 - 12, 108, 77, 22, 14], [x * 1.11 - 17, 58 - j * j * 1.14, 96 - j * j * 1.63]])
  }
}

const denji = {
  id: 'denji', name: 'Denji', role: 'Devil hunter · Special Division 4', cm: 173, hair: 0xdfa650,
  skin: 0xf0c09b, length: 91, spikes: 42, sweep: 0.24, part: -19, volume: 1.028, bangY: -6,
  face: { iris: 0x85442b, width: 24.3, size: 8.1, height: 9.7, tilt: 0.055, brow: 3.1,
    mouth: 31, smile: 7, teeth: 9, tired: true },
  paint({ line }, layer) {
    if (layer === 'over') line('M-24 65 L-19 72 L-15 69 L-11 76 L-6 70 L0 78 L6 70 L12 76 L16 69 L20 72 L24 65', '#663f33', 1.3)
  },
  top: ivory, sleeve: 'rolled', drape: 0.43, pants: tar, build: 0.974, bulk: 0.938,
  shoe: pearl, sole: burnt, shoes: trainers, curlHand: 0.31, detail: hunter, form: 'Human',
}
const transformedDenji = { ...denji, id: 'denji-hybrid', form: 'Chainsaw', helmet: true,
  glove: ink, curlHand: 0.84, armOut: 0.216, spread: 0.13, bend: 0.33, portraitDistance: 2.34, focusZ: 132,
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
    hair: 0xbf493f, skin: 0xffd7c3, length: 73, fringe: 'straight', part: -17, sideStart: 1.345, bangY: -6,
    face: { iris: 0xf1b23a, width: 25.5, height: 11, size: 11.9, tilt: 0.073, lash: 3.7, lashes: true,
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
    hair: salmon, tips: 0xdb734b, skin: 0xffcfb4, length: 721, wave: 0.432, part: 28, sweep: -0.48,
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
    hair: 0x202939, skin: 0xf3c9a8, length: 73, sweep: 0.73, part: -27, chin: 1.074, jaw: 0.94,
    headWidth: 0.947, build: 0.975, leg: 0.967, shoe: 0x475367, sole: pearl, shoes: { laces: pearl, toe: pearl },
    face: { iris: 0x4b7191, width: 24.2, height: 9.7, size: 8.6, browY: 17, brow: 4.1,
      tilt: 0.145, fierce: 0.059, mouth: 19, smile: -3 },
    detail: fox,
  },
  pochita,
  {
    ...office, id: 'kobeni-higashiyama', name: 'Kobeni Higashiyama', role: 'New recruit · Special Division 4',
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
    drape: 0.42, bend: 0.19, curlHand: 0.58, detail: rookie,
  },
  {
    ...office, id: 'himeno', name: 'Himeno', role: 'Senior hunter · Special Division 4', cm: 175,
    body: 'f', hair: 0x17282c, skin: 0xf6c9ac, part: 44, sweep: -0.71, wave: 0.33, length: 139,
    headWidth: 0.974, chin: 1.046, jaw: 0.973, build: 0.921,
    face: { iris: 0x547871, width: 25.3, height: 9.35, size: 10.1, tilt: 0.081, brow: 2.9,
      heavy: true, lashes: true, blush: 0.14, smile: 4, mouth: 25 }, detail: partner,
  },
  {
    ...office, id: 'kishibe', name: 'Kishibe', role: 'Captain · Special Division 4', cm: 194,
    bald: true, hair: 0xc89361, skin: 0xe7b990, sleeves: tar, chin: 1.122, nose: 1.16, jaw: 1.121,
    face: { iris: 0x59392e, width: 24.3, height: 7, size: 6.3, tilt: 0.02, browY: 18, brow: 3.9,
      brows: 0x57342a, mouth: 25, mouthY: 72, smile: -2, tired: true, stubble: true },
    paint({ line }, layer) {
      if (layer !== 'over') return
      line('M32 90 L22 64 L39 54 L67 20', '#945337', 3)
      line('M35 88 L26 65 L40 56 L65 24', '#f1c49f', 1)
      line('M-52 -30 L-21 -33 M-17 -16 L-10 -30 M17 -16 L12 -31 M-53 6 L-71 11 M-27 38 L-41 62', '#ad7252', 1.6)
    },
    armOut: 0.048, spread: 0.08, build: 1.096, bulk: 1.121, detail: veteran,
  },
]
