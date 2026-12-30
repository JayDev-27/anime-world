import { blade as broadsword, bladeGrip } from '../../../shared/cast/arms.js'
import { sides, tone } from '../../../shared/cast/sculpt.js'
import { belt, collar, ink, pearl, steel, pouch } from '../../../shared/cast/tailor.js'
import { jacket, spectacles } from '../../../shared/cast/accessories.js'
import { binding, bandolier, cape, scarf } from '../../../shared/cast/layers.js'
import { zipper } from '../../../shared/cast/street.js'
import { sunburst, flame } from './saiyan.js'

const black = 0x11111b, azure = 0x173268, orange = 0xf17f14, red = 0xb52b31, purple = 0x3e3067
const woven = 0x996933, cream = 0xeeeefa, purpleSkin = 0x803d96, dark = 0x31202a

// Muscle shapes cover the side of the upper arm and taper into a separate
// forearm so the elbow still closes. The edge marks follow the same bone.
function muscle({ s, arm, fore }, c) {
  arm.ball(c, [s * 11, 1311, 0], [66, 81, 73], [0, 0, -s * 0.27], 19)
  arm.ball(c, [s * 4, 1195, 29], [52, 97, 49], [0.16, 0, -s * 0.14], 18)
  arm.ball(c, [s * 8, 1213, -31], [53, 83, 46], [-0.13, 0, s * 0.16], 18)
  fore.ball(c, [s * 17, 983, -7], [44, 92, 55], [0, 0, -s * 0.16], 16)
  arm.lock(tone(c, 0.56), [[s * 43, 1251, 48, 1], [s * 33, 1200, 71, 2], [s * 38, 1153, 57]])
  fore.lock(tone(c, 0.61), [[s * 47, 1009, 35, 2], [s * 36, 948, 41, 2], [s * 19, 887, 36]])
}

function turtle(t, glyph) {
  t.ball(black, [105, 1264, 118], [50, 51, 14], [0, 0.4, 0])
  t.ball(pearl, [108, 1264, 125], [45, 46, 13], [0, 0.4, 0])
  // Each stroke sits on the curved badge as a strip of dark thread.
  const at = (x, y) => [110 + x, 1264 + y, 139 - x * 0.38 - 0.0028 * (y * y + x * x)]
  const strokes = glyph === 'go' ? [
    [[-17, -26], [-17, 28]], [[-27, 8], [-29, -4]], [[-17, 15], [-10, 6]],
    [[-8, 23], [24, 23]], [[4, 24], [0, 2]], [[-6, 15], [19, 15], [17, 2]], [[-9, 2], [26, 2]],
    [[-4, -22], [-4, -6], [18, -6], [18, -22], [-4, -22]],
  ] : [
    [[-18, 13], [-8, 23], [16, 23], [4, 11]], [[-20, -9], [-20, 10], [21, 10], [21, -9], [-20, -9]],
    [[-20, 1], [21, 1]], [[1, 13], [1, -21], [21, -21], [26, -14]],
  ]
  for (const path of strokes) t.tube(black, path.map(([x, y]) => at(x, y)), 2.4, 6)
}

function gi({ h, t, pelvis, limbs }, d) {
  if (d.id !== 'krillin') sunburst(h, d.hair, d.glasses)
  if (d.glasses) spectacles(h, black, { width: 38, height: 20, radius: 3, square: 0.34 })
  const c = d.pants, sash = d.sash || azure
  t.loft(c, [[950, 163, 116], [975, 159, 109], [1075, 148, 103],
    [1178, 161, 119], [1244, 181, 123]], 26, { folds: 11, seam: 0.046 })
  // Back panel follows the shoulder blades while leaving the inset
  // neckline visible from the front. The crossover overlaps its sides.
  t.loft(c, [[1182, 165, 68, 0, -61], [1262, 181, 79, 0, -54],
    [1354, 178, 73, 0, -52], [1402, 135, 62, 0, -49]], 28, { folds: 11, seam: 0.03 })
  for (const limb of limbs) {
    const { s, arm, fore, shin, foot } = limb
    muscle(limb, d.skin)
    t.tube(c, [[s * 122, 1396, -48, 58, 48], [s * 126, 1382, 23, 59, 53], [s * 126, 1357, 68, 68, 53],
      [s * 87, 1271, 90, 78, 53], [s * 14, 1173, 94, 78, 34], [-s * 89, 1066, 62, 49, 36]],
    1, 16, { axis: [1, 0, 0] })
    t.tube(tone(c, 0.8), [[s * 77, 1400, 75], [s * 49, 1335, 121],
      [-s * 5, 1266, 136], [-s * 86, 1162, 119], [-s * 133, 1087, 53]], 7)
    if (!d.glasses) {
      arm.loft(azure, [[1296, 84, 91], [1322, 83, 88], [1405, 53, 54, -s * 18]], 16)
      arm.loft(c, [[1333, 86, 93], [1376, 84, 87, -s * 7], [1411, 47, 56, -s * 25]], 16)
    }
    binding(fore, d.glasses ? dark : azure, 786, 888, 44, 4, { taper: 7 })
    const cuff = d.glasses ? 215 : 317
    shin.loft(c, [[cuff, 76, 88], [cuff + 22, 96, 107], [cuff + 81, 85, 111, -s * 11, -10],
      [472, 82, 98], [510, 79, 94]], 22, { folds: 8, seam: 0.075 })
    for (let i = 0; i < 2; i++)
      shin.tube(tone(c, 0.82), [[s * 69, 453 - i * 72, 49],
        [s * 27, 425 - i * 70, 85], [-s * 26, 371 - i * 38, 86], [-s * 63, 374 - i * 48, 69]], 6)
    if (!d.glasses) {
      foot.tube(red, [[0, 21, 182], [0, 59, 151], [0, 85, 79], [0, 136, 60]], 6)
      shin.tube(red, [[0, 114, 57], [0, 249, 52], [0, 306, 62]], 6)
    }
    shin.loop(woven, [0, 171, -6], 51, 57, 7, 'xz')
  }
  for (let j = 0; j < 4; j++)
    t.loft(tone(sash, 1 - (j % 2) * 0.18), [[984 + j * 24, 161, 126], [1011 + j * 24, 157, 119]], 24)
  // Wide wraps have a flattened section around the waist.
  pelvis.loft(sash, [[969, 168, 116], [1003, 172, 122], [1041, 162, 111]], 22)
  if (!d.glasses) {
    turtle(t, d.id === 'son-goku' ? 'go' : 'turtle')
    pelvis.ball(azure, [44, 1013, 151], [41, 38, 37])
    for (const s of sides)
      pelvis.tube(azure, [[49, 992, 157, 22, 14], [41 + s * 39, 872, 159, 31, 12],
        [27 + s * 53, 769 + s * 39, 182, 35, 7]], 1, 10, { axis: [1, 0, 0], square: 0.36 })
  }
}

function armor({ t, h, limbs }, d) {
  flame(h, d.hair)
  collar(t, d.top, 54)
  t.loft(cream, [[948, 151, 103], [1012, 158, 115], [1152, 157, 118],
    [1273, 191, 144], [1348, 192, 126]], 20, { square: 0.67 })
  for (let j = 0; j < 5; j++) {
    const w = 159 + Math.abs(2 - j) * 12
    t.box(j % 2 ? 0xbe963e : 0xd4af5d, [0, 1004 + j * 38, 117 + j * 4], [w, 37, 29], 6)
  }
  for (const { s, fore, foot, shin, arm } of limbs) {
    t.tube(cream, [[s * 112, 1310, 98, 31, 19], [s * 114, 1417, 52, 31, 19],
      [s * 114, 1417, -49, 31, 20], [s * 124, 1300, -98, 31, 20]])
    for (let j = 0; j < 3; j++) t.box(0xd8ac50, [s * 112, 1352 + j * 25, 109 - j * 14],
      [52, 23, 18], 3, [-0.46, 0, 0])
    t.ball(cream, [s * 88, 1263, 91], [97, 74, 59], [0, s * 0.21, -s * 0.14], 16)
    arm.ball(d.top, [s * 7, 1221, 19], [60, 113, 63], [0.14, 0, 0])
    fore.loft(cream, [[766, 42, 51], [820, 48, 55], [948, 72, 74], [968, 72, 78]], 16)
    fore.loop(0xc2c0ca, [0, 956, 0], 72, 78, 5, 'xz')
    shin.loft(cream, [[112, 51, 57], [329, 83, 99, 0, -7], [377, 76, 89, 0, -12]], 20)
    for (let j = 0; j < 3; j++) foot.tube(0x946b33,
      [[-43, 35, 120 + 20 * j], [0, 65 - j * 5, 127 + j * 20], [43, 37, 120 + j * 20]], 2)
  }
}

function namekian({ h, t, cloak, limbs }) {
  h.ball(purpleSkin, [0, 99, -11], [104, 63, 106], null, 24)
  for (let j = 0; j < 4; j++) {
    const pts = []
    for (let i = 0; i <= 36; i++) {
      const a = Math.PI * i / 18, r = 112 + 6 * Math.sin(j)
      pts.push([r * Math.sin(a), 69 + j * 19 + Math.sin(a + j * 1.9) * 13, -7 + r * Math.cos(a)])
    }
    h.tube(j % 2 ? pearl : 0xd8d8e6, pts, 17, 10)
  }
  scarf(t, pearl, { size: 1.21, y: 1343, n: 5 })
  cape(cloak, pearl, { hem: 109, width: 396, opening: 1.65, lining: 0xb9c3d2, wind: 134, fullness: 1.1 })
  belt(t, 0xa63246, null, 1034, 127, 156, 112)
  for (const { s, arm, fore, shin } of limbs) {
    t.tube(pearl, [[s * 92, 1315, 15, 84, 82], [s * 196, 1363, -14, 116, 94],
      [s * 298, 1432, -38, 76, 52], [s * 371, 1474, -55, 8, 7]], 1, 14, { axis: [0, 0, 1] })
    for (const [p, y, r, length] of [[arm, 1204, 58, 95], [fore, 971, 47, 91]]) {
      p.ball(red, [s * r * 0.62, y, 28], [32, length, 34], [0, s * 0.41, 0], 16)
      for (let j = -4; j <= 4; j++) {
        const w = Math.sqrt(1 - (j / 5) ** 2)
        p.ball(0xe6b370, [s * (r * 0.74 + 4), y + j * 17, 42], [26 * w, 8, 24 * w],
          [0, s * 0.67, s * 0.09], 12)
      }
    }
    binding(fore, red, 795, 864, 42, 3)
    shin.loop(0x724520, [0, 217, -8], 61, 68, 14, 'xz')
  }
}

function swordsman({ h, t, pelvis, limbs }, d) {
  jacket(t, d.sleeves, { open: 1.83, hem: 1081, button: null, lapel: 0x554479 })
  bandolier(t, 0x4e8399, -1, { width: 23, extra: 33, metal: steel })
  belt(pelvis, 0xc98529, steel, 988, 65, 161, 117)
  pelvis.box(0xcd4823, [0, 987, 138], [41, 30, 5], 2)
  const blade = (a, ...r) => [-a * 0.61, 1126 + a * 0.794, -201, ...r]
  t.tube(0x912f2b, [blade(-743, 39, 27), blade(407, 47, 31)], 1, 12, { square: 0.42 })
  t.tube(steel, [blade(358, 47, 31), blade(402, 52, 35)], 1, 12, { square: 0.42 })
  if (d.battle) {
    broadsword(limbs.find(({ s }) => s < 0).held, { length: 1070, width: 53, at: 191,
      trim: steel, grip: 0x513737, guard: 142, dir: 1, angle: 0.77 })
  } else {
    t.tube(0x382832, [blade(411), blade(812)], 22, 12)
    t.tube(steel, [[-341, 1379, -201], blade(411), [-164, 1513, -201]], 22)
    for (let i = 0; i < 10; i++) t.tube(0x684835, [blade(464 + i * 32), blade(474 + i * 32)], 24, 12)
    t.ball(steel, blade(820), [42, 41, 37])
  }
  for (const s of sides) {
    for (let k = 0; k < 5; k++) {
      const x = 16 * k
      h.tress(d.hair, [[s * (9 + x * 0.5), 145, 58, 22, 17],
        [s * (46 + x * 0.77), 117, 95 - 0.64 * x, 28, 23],
        [s * (57 + x * 0.81), 53, 95 - 0.55 * x, 19, 14],
        [s * (10 + x * 1.25), 19 - k * 3 + 6 * Math.sin(k * 2 + s), 105 - 0.55 * x]])
    }
    t.tube(d.sleeves, [[s * 99, 1356, 43, 42, 39], [s * 124, 1473, 3, 37, 64]], 1, 9, { square: 0.41 })
    pouch(t, 0x524070, [s * 128, 1209, 97], [88, 112, 26], s * 0.48, 0xceaa6c)
  }
  const arm = limbs[1].arm
  arm.ball(cream, [71, 1323, 1], [8, 44, 43], null, 14)
  arm.loop(black, [81, 1323, 1], 33, 34, 5, 'yz')
  arm.tube(black, [[82, 1344, 12], [82, 1334, -9], [82, 1310, -9], [82, 1303, 12]], 5)
}

function engineer({ t, h, pelvis, limbs }, d) {
  collar(t, d.top, 45, 0xb8822b)
  zipper(t, 0x75502a, 958, 1363, 24)
  belt(pelvis, 0x5b5343, steel, 986, 64, 159, 114)
  pouch(pelvis, 0x795239, [146, 949, 37], [117, 102, 53], 1.2)
  t.box(0x433c46, [111, 1248, 83], [67, 24, 11], 2, [0, 0.47, 0])
  for (let j = 0; j < 5; j++) h.tress(tone(d.hair, 1.1 - j * 0.08),
    [[46, 118, 59, 31, 15], [5, 90 + j * 9, 106 - j * 5, 31, 18],
      [-49, 44 + j * 12, 98, 21, 12], [-107, -21 + j * 11, 51]])
  for (const { arm, fore, shin, s } of limbs) {
    t.tube(d.top, [[s * 48, 1401, 61, 35, 26], [s * 77, 1350, 106, 32, 9], [s * 35, 1322, 119, 3, 2]])
    arm.loft(0x54505a, [[1065, 54, 59], [1166, 64, 73], [1241, 67, 78]], 18)
    arm.loft(d.top, [[1201, 76, 81], [1261, 78, 86]], 16)
    fore.loft(0x54505a, [[780, 43, 52], [921, 55, 56], [1014, 64, 70], [1085, 54, 65]], 18)
    shin.loft(d.top, [[206, 76, 77], [248, 78, 81], [292, 74, 79]], 18)
  }
  const { fore } = limbs[0]
  fore.loft(0x302d33, [[811, 53, 57], [869, 54, 58]], 16)
  fore.ball(steel, [-52, 845, 9], [17, 39, 42])
  fore.ball(0x6ecdeb, [-62, 845, 9], [14, 30, 32])
}

function emperor({ h, t, pelvis, limbs, extensions }, d) {
  h.ball(d.skin, [0, 60, -22], [117, 116, 127], null, 30)
  h.ball(purpleSkin, [0, 101, -3], [102, 83, 119], [-0.19, 0, 0], 32)
  h.ball(0xb46bcc, [-37, 135, 93], [25, 31, 9], [-0.27, -0.39, -0.44], 14)
  t.ball(purpleSkin, [0, 1199, 95], [98, 104, 47], null, 22)
  pelvis.ball(d.skin, [0, 899, -72], [117, 95, 89])
  const p = extensions[0]
  p.lock(d.skin, [[0, 0, 0, 84, 77], [208, -89, -205, 87, 81], [470, -136, -277, 77, 74],
    [632, -28, -228, 64, 63], [609, 146, -173, 51, 50], [498, 345, -194, 39, 38],
    [518, 509, -261, 27, 27], [638, 619, -336, 10, 11], [736, 609, -374, 4, 4]], undefined, 18)
  for (const { s, arm, fore, shin, foot } of limbs) {
    h.ball(d.skin, [s * 111, -1, 1], [20, 33, 21])
    h.ball(0x2b2035, [s * 119, -1, 14], [9, 19, 11])
    arm.ball(d.skin, [s * 4, 1347, 7], [79, 77, 81])
    arm.ball(purpleSkin, [s * 22, 1371, 9], [65, 58, 72], [0, 0, -s * 0.37], 18)
    fore.loft(d.skin, [[795, 49, 57], [909, 55, 65], [1001, 69, 80], [1057, 56, 61]], 18)
    shin.ball(d.skin, [0, 282, 4], [77, 208, 93], [0, 0, s * 0.035], 20)
    shin.ball(purpleSkin, [0, 279, 53], [52, 182, 53], [0, 0, s * 0.035], 20)
    foot.loft(d.skin, [[10, 48, 71, 0, 3], [46, 58, 84, 0, 3], [98, 51, 64], [133, 44, 49]], 16)
    for (const k of [-1, 0, 1]) {
      const x = k * 78, z = 177 - Math.abs(k) * 54
      foot.lock(d.skin, [[k * 21, 51, 17, 31, 29], [x * 0.81, 28, z * 0.76, 26, 26],
        [x, 18, z, 18, 19]])
      foot.lock(black, [[x, 18, z, 14, 15], [x * 1.1, 14, z + 14, 13, 12], [x * 1.17, 4, z + 31]])
    }
  }
}

const fighter = {
  skin: 0xefad79, hair: black, top: azure, pants: orange, shoe: azure, sole: red, bootY: 327,
  bald: true, sleeve: 'none', tucked: 354, build: 1.146, bulk: 1.243, leg: 1.044, stance: 1.131,
  baggy: 1.1, armOut: 0.142, bend: 0.149, curlHand: 0.89, spread: 0.119, detail: gi,
}
const sharp = { iris: black, matte: true, angular: true, height: 13, width: 31, size: 5.1,
  brow: 7, browY: 10, tilt: 0.18, fierce: 0.08, mouth: 19, smile: -2, roundness: 0.89 }
function lines({ line }, layer) {
  if (layer !== 'over') return
  line('M-58 18 L-32 20 M-57 23 L-42 24 M58 18 L32 20 M57 23 L42 24 M-7 -9 L-9 -21 M6 -10 L8 -22', '#925239', 1.5)
}
export const cast = [
  {
    ...fighter, id: 'son-goku', surge: 0xffd53d, name: 'Son Goku', role: 'Martial artist · Mount Paozu', cm: 175,
    jaw: 1.067, chin: 1.03, headSize: 1.048, nose: 0.72,
    face: { shout: 27, iris: black, matte: true, width: 29, height: 20, size: 6.2, pupil: 0.83, tilt: 0.1,
      browY: 24, brow: 6.7, smile: 10, mouth: 33, teeth: 13 }, paint: lines,
  },
  {
    id: 'vegeta', surge: 0xffd53d, name: 'Vegeta', role: 'Prince of the Saiyans', cm: 164, skin: 0xecac7a, hair: black,
    bald: true, chin: 1.061, jaw: 1.06, headWidth: 0.986, headSize: 1.061, face: { smirk: 3.2, shout: 19, ...sharp, smile: 4 },
    build: 1.144, depth: 1.104, bulk: 1.263, leg: 1.093, stance: 1.115, top: 0x194496, shoe: cream,
    shoes: { toe: 0xe9bb53 }, bootY: 346, sole: 0xaa8c50, glove: cream, spread: 0.114, armOut: 0.144,
    curlHand: 0.941, paint: lines, detail: armor,
  },
  {
    ...fighter, id: 'gohan', surge: 0xffd53d, name: 'Gohan', role: 'Scholar · Earth', cm: 176, skin: 0xf4b687,
    top: 0xf4b687, pants: purple, sash: 0x933645, shoe: woven, bootY: 237, sole: 0x513524,
    face: { shout: 21, ...sharp, smile: 1, browY: 13, height: 16, tilt: 0.056 }, jaw: 1.018, chin: 1.072,
    glasses: true, headSize: 1.018, build: 1.089, bulk: 1.212, armOut: 0.11, paint: lines,
  },
  {
    id: 'piccolo', name: 'Piccolo', role: 'Namekian · The Lookout', cm: 226, skin: 0x76ac38,
    hair: purpleSkin, bald: true, elf: 69, nose: 0.94, headWidth: 1.028, chin: 1.113, jaw: 1.164,
    face: { ...sharp, width: 27, height: 10.5, size: 4.5, brow: 3, brows: 0x29391d, smile: -3 },
    top: 0x67306f, shoe: woven, sole: 0x54391f, bootY: 247, build: 1.149, bulk: 1.28, leg: 1.12,
    stance: 1.09, spread: 0.078, baggy: 0.899, tucked: 260, sleeve: 'none', armOut: 0.155, curlHand: 0.91,
    detail: namekian,
  },
  {
    id: 'future-trunks', surge: 0xffd53d, name: 'Future Trunks', role: 'Time traveler · West City', cm: 170,
    equip: { ...bladeGrip, tip: [0, 1.26, 0] },
    hair: 0xb6a3c2, skin: 0xefb88e, length: 53, fringe: 'parted', part: -3,
    face: { shout: 20, ...sharp, iris: 0x2778aa, size: 6, width: 25.4, height: 14, brows: 0x433346 },
    top: black, sleeves: 0x554374, pants: 0x26212a, sole: 0x5c3822, shoe: 0xb17532, bootY: 216,
    shoes: { cuff: 0xcd9347, toe: 0xdfa955 }, build: 1.028, bulk: 1.122, baggy: 0.924, drape: 0.64,
    spread: 0.088, jaw: 1.021, curlHand: 0.65, paint: lines, detail: swordsman,
  },
  {
    ...fighter, id: 'krillin', name: 'Krillin', role: 'Turtle School · Kame Island', cm: 153,
    skin: 0xf1b07a, chin: 0.906, jaw: 1.12, nose: 0, headSize: 1.174, headWidth: 1.042,
    face: { iris: black, matte: true, width: 29, height: 19, size: 5, tilt: 0.242, browY: 23,
      brow: 8, fierce: 0.055, mouthY: 61, mouth: 24, smile: 6 },
    paint({ oval, line }, layer) {
      if (layer !== 'over') return
      for (const s of sides) for (const y of [-47, -68, -89]) oval(14 * s, y, 5, 5, 0xbb6645, 0xd7835e, 1)
      line('M-76 30 L-70 25 M-72 34 L-65 28 M76 30 L70 25 M72 34 L65 28', '#a35745', 1.4)
    },
    build: 1.03, bulk: 1.12, spread: 0.092,
  },
  {
    id: 'bulma', name: 'Bulma', role: 'Engineer · Capsule Corporation', cm: 165, body: 'f',
    hair: 0x5d92cd, skin: 0xffd1ab, length: 64, fringe: 'none', volume: 1.042,
    face: { smirk: -1.8, lipTint: 0.18, iris: 0x2572b2, width: 27.3, height: 17.7, size: 15.6, tilt: 0.143, browY: 26,
      brow: 3.3, lashes: true, smile: 6, mouth: 18 },
    headSize: 1.08, nose: 0.73, jaw: 0.954, chin: 0.952, top: 0xeac332, sole: ink,
    shoe: 0xe78235, shoes: { laces: 0x5a3127, toe: 0x38303b }, baggy: 0.61, armOut: 0.041, detail: engineer,
  },
  {
    id: 'frieza', name: 'Frieza', role: 'Emperor · Final form', cm: 158, bald: true, skin: 0xdce1ea, hair: purpleSkin,
    headWidth: 1.02, headSize: 1.092, chin: 0.921, nose: 0.45, jaw: 0.888, depth: 0.921,
    face: { smirk: -2.7, ...sharp, iris: 0xc91730, pupil: 0.16, size: 5.1, brow: 0, tilt: 0.24, smile: 7, mouth: 27, mouthY: 67 },
    paint({ line, shape }, layer) {
      if (layer !== 'over') return
      line('M-71 -16 L-63 9 L-38 19 M71 -16 L63 9 L38 19', '#504467', 3.2)
      shape('M-24 63 Q-3 73 24 63 Q6 80 -24 63', '#39203b')
    },
    top: 0xdce1ea, pants: 0xdce1ea, noShoes: true, athletic: 1.11, build: 1.049, bulk: 1.06, leg: 1.047,
    spread: 0.113, armOut: 0.26, bend: 0.194, curlHand: 0, anchors: [[0, 876, -91]], detail: emperor,
    pose({ attachments: [tail], limbs }, { time, stride }) {
      tail.rotation.set(0.06 * Math.cos(time * 1.4), 0.21 * Math.sin(time * 1.83), 0.086 * Math.cos(time * 2.1))
      for (const { s, hand } of limbs) hand.rotation.z = s * 0.21 * (1 - stride)
    },
  },
]
