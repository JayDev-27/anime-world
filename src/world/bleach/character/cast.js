import { captainBlade, cleaver, grips, hiddenBlade, segmented, snowfall } from './zanpakuto.js'
import { fringe } from '../../../shared/cast/fringe.js'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { pearl, steel, gold, belt, collar } from '../../../shared/cast/tailor.js'
import { cape, scarf, bandolier, robe } from '../../../shared/cast/layers.js'
import { spectacles } from '../../../shared/cast/accessories.js'
import { brush } from '../../../shared/cast/tufts.js'
import { ponytail } from '../../../shared/cast/hair.js'
import { sword, blade, carry } from '../../../shared/cast/arms.js'
import { crossover, sandals } from '../../../shared/cast/eastern.js'
import { blossom, flowerCoat, hat, shopCoat } from './outerwear.js'
import { reaper, uniform, haori, patch, black, white, teal } from './haori.js'

const crimson = 0x8f242e, dusk = 0x172034, copper = 0xad5536, ice = 0x94ecfd
const whiteCoat = 0xe9eef2, evergreen = 0x425d4a, charcoal = 0x292e37

function substitute(parts, d) {
  reaper(parts, d)
  const { t } = parts
  bandolier(t, 0x842a33, -1, { metal: null, width: 14, extra: 21 })
  if (d.battle) return cleaver(parts.limbs[0].held)
  // The wide bundled blade runs behind the right shoulder. Its ribbon
  // doubles back along the hilt where the wrapping ends.
  const mark = (u, r, depth, extra = 0) => [-0.342 * u + extra, 1110 + u * 0.94, -215, r, depth]
  const opts = { axis: [0.94, 0.342, 0], square: 0.67 }
  t.tube(white, [mark(-906, 1, 1), mark(-777, 57, 27), mark(-525, 75, 34), mark(246, 72, 31),
    mark(364, 24, 21)], 1, 16, opts)
  for (let i = 0; i < 24; i++) {
    const u = -784 + i * 46
    const w = 3 + Math.min(75, 58 + (u + 784) * 0.138, 27 + (364 - u) * 0.398)
    t.tube(i % 2 ? 0xc7c3be : 0xdedcd5, [mark(u, w, 36), mark(u + 4, w, 36)], 1, 16, opts)
  }
  t.tube(black, [mark(357, 18, 19), mark(697, 19, 18)], 1, 12, opts)
  for (let i = 0; i < 16; i++)
    t.tube(0x433039, [mark(379 + 20 * i, 21, 21), mark(384 + i * 20, 21, 21)], 1, 10, opts)
  t.tube(0xe0d8c9, [mark(691, 17, 13), [-277, 1763, -219, 17, 13],
    [-293, 1746, -203, 13, 9], [-299, 1645, -226, 12, 6]], 1, 8)
}

function lieutenant({ h, limbs, t }, d) {
  const renji = d.id === 'renji-abarai'
  const c = renji ? 0x903526 : 0x514740
  if (d.battle) (renji ? segmented : snowfall)(limbs[0].held)
  sword(t, { c, empty: d.battle, lean: 0.56, x: 202, z: 127, y: 1017, grip: renji ? 0xc6b478 : 0x853e23,
    metal: renji ? 0xd2bd8d : 0xd1ae57, guard: 104 })
  if (!renji) {
    h.tress(d.hair, [[-37, 118, 66, 24, 13], [-21, 76, 114, 14, 10], [-13, 21, 118, 5, 5],
      [2, -37, 110]])
    const p = limbs[1].arm
    p.loft(0x473432, [[1100, 99, 127, 0, -22], [1202, 97, 125, 0, -22]], 20)
    p.box(0xcbae78, [67, 1153, 75], [101, 85, 15], 4, [0, 0.81, 0])
    p.tube(black, [[43, 1156, 112], [68, 1176, 85], [92, 1156, 59], [68, 1136, 85],
      [43, 1156, 112]], 4, 7)
    return
  }
  h.loft(0x171420, [[23, 111, 124], [35, 116, 126], [79, 116, 127], [91, 109, 124]], 32,
    { folds: 6, seam: 0.025 })
  h.ball(black, [0, 145, -97], [48, 57, 41])
  for (let i = 0; i < 22; i++) {
    const a = tau * i / 22, s = Math.sin(a), r = Math.cos(a)
    const reach = 1 + 0.21 * Math.sin(i * 2.77)
    const c = tone(d.hair, 0.87 + r * 0.16 + 0.087 * Math.cos(i * 5))
    const p = [159 * s * reach, 147 + 157 * r * reach, -249 - 61 * Math.cos(i * 4)]
    h.tress(c, [[0, 149, -101, 21, 21], [49 * s, 163 + 54 * r, -155, 32, 29],
      [98 * s, 183 + 106 * r, -182, 22, 17], p])
    h.tress(tone(c, 1.18), [[33 * s, 154 + 36 * r, -114, 12, 8], [79 * s, 161 + 81 * r, -148, 13, 9],
      [p[0] * 0.96 + r * 17, p[1] + s * 14, p[2] + 44]])
  }
  for (const s of sides) {
    h.tress(d.hair, [[s * 94, 64, 21, 16, 14], [s * 106, -62, 24, 14, 11], [s * 139, -181, 64]])
    t.tube(black, [[s * 7, 1350, 122], [s * 27, 1372, 113], [s * 32, 1397, 98], [s * 57, 1423, 69]], 6)
    t.tube(black, [[s * 29, 1411, 89], [s * 18, 1436, 72], [s * 21, 1456, 60]], 6)
  }
}

function spiritBow(p, drawn) {
  for (const s of sides) {
    const arc = [[0, 0, 0, 18], [0, s * 152, 27, 28], [0, s * 284, 4, 17],
      [0, s * 435, -99, 18], [0, s * 547, -139, 4]]
    p.tube(ice, arc, 1, 9)
    p.tube(0x4abbde, [[0, s * 92, -13, 6], [0, s * 127, -108, 14],
      [0, s * 306, -17, 5]], 1, 8)
  }
  if (!drawn) p.tube(0xc6ffff, [[0, -542, -139], [0, 542, -139]], 2, 5)
}

function quincy({ h, t, skirt, limbs }, d) {
  collar(t, whiteCoat, 51, 0xb4b6bd)
  spectacles(h, 0x5d606c, { width: 32, height: 17, square: 0.55, radius: 1.8 })
  h.tress(d.hair, [[44, 99, 68, 26, 14], [-25, 65, 107, 24, 11], [-77, 5, 78, 21, 9],
    [-118, -101, 51]])
  robe(skirt, whiteCoat, { hem: 584, radius: 209, wave: 2, fold: 6, stripe: 0xd0d7de, band: 7 })
  belt(t, 0xdfd8ca, 0xb79b60, 1030, 49, 167, 123)
  t.tube(0xb9c3c9, [[69, 1038, 102], [70, 1201, 99], [81, 1328, 110], [-93, 1403, 87]], 4)
  for (const { s, fore } of limbs) {
    for (let j = 0; j < 3; j++) t.ball(0xb6a794, [s * 74, 1109 + j * 104, 89 + j * 10], [10, 11, 6])
    fore.loft(0xdacbad, [[817, 53, 58], [878, 59, 62]], 20)
  }
  t.box(0xac9756, [0, 1426, 89], [6, 39, 5])
  t.box(0xac9756, [0, 1426, 89], [32, 6, 5])
  if (d.bow) spiritBow(limbs[1].held, d.battle)
}

function healer({ h, t, skirt, limbs }) {
  collar(t, white, 42, 0xc5c4ad, 77, 73)
  robe(skirt, white, { hem: 808, y: 1071, radius: 217, gap: 0.02, opening: 0.24, stripe: black, band: 14 })
  t.tube(black, [[0, 1058, 117], [0, 1175, 102], [0, 1281, 117], [0, 1401, 97]], 4)
  for (const { s, fore } of limbs) {
    const x = s * 113, y = 34
    for (let i = 0; i < 6; i++) {
      const a = tau * i / 6, u = Math.sin(a), v = Math.cos(a)
      h.tube(0x61b7d1, [[x, y, 67, 2, 3], [x + u * 19, y + 19 * v, 72, 6, 5],
        [x + u * 31, y + 31 * v, 67, 1, 1]], 1, 7)
    }
    h.ball(ice, [x, y, 74], [6, 6, 7])
    fore.loft(black, [[843, 55, 59], [864, 57, 61]], 18)
    t.tube(black, [[s * 75, 1414, 73], [s * 42, 1397, 95], [0, 1384, 108]], 7)
  }
  belt(t, black, null, 1042, 61, 162, 124)
}

function protector({ t, limbs }, d) {
  collar(t, 0x2d8776, 35, null, 83, 80)
  // Painted leaf shapes lie on front, back and sleeves of the same skin.
  for (const s of sides) {
    for (let i = 0; i < 11; i++) {
      const x = (i % 3 - 1) * 91 + 11 * Math.sin(i * 8), y = 1020 + i * 35
      const z = s * (102 + 15 * Math.sin(i * 0.44) - 0.00194 * x * x)
      t.ball(i % 4 ? 0xadbe55 : 0x75cf9d, [x, y, z], [19, 46, 9],
        [0, s * x * 0.0049, 0.4 + 1.7 * Math.sin(i * 3.67)], 11)
    }
  }
  for (const { s, arm, fore } of limbs) {
    for (let j = 0; j < 3; j++)
      if (!d.guard || s > 0) arm.ball(0xa5be54, [s * 53, 1152 + j * 87, j % 2 ? -41 : 42], [13, 26, 52], [0.7, 0, -s * 0.22])
    fore.loft(0x297d6c, [[783, 43, 53], [821, 45, 54]], 16)
  }
  if (!d.guard) return
  const { fore, hand, arm } = limbs[0], red = 0xab1650
  arm.loft(black, [[1029, 72, 93], [1238, 85, 103], [1371, 71, 93]], 20)
  fore.loft(0x161426, [[772, 83, 106], [943, 122, 167], [1047, 116, 158], [1129, 79, 102]], 16, { square: 0.57 })
  for (const y of [818, 921, 1045]) fore.loop(red, [0, y, 0], y === 818 ? 108 : 132, y === 818 ? 136 : 171, 11, 'xz')
  for (const s of sides) fore.tube(red, [[s * 81, 785, 2], [s * 123, 859, 0],
    [s * 125, 992, 0], [s * 85, 1114, 0]], 16)
  hand.box(black, [0, -46, 0], [133, 177, 187], 30)
  for (let j = -1.5; j <= 1.5; j++)
    hand.box(red, [0, -95, j * 44], [142, 85, 36], 12)
}

function shop(parts, d) {
  const { t, h, skirt, limbs } = parts
  hat(h)
  for (const s of sides) for (let i = 0; i < 6; i++) {
    const x = 55 + 8 * i
    h.tress(tone(d.hair, 0.8 + 0.21 * Math.sin(3.9 * i)),
      [[s * x, 58, 73 - 15 * i, 20, 16], [s * (x + 12), -26, 69 - 16 * i, 16, 13],
        [s * (x + 29), -78, 71 - 18 * i, 11, 8], [s * (x + 47), -47 - 11 * i, 94 - 17 * i]])
  }
  shopCoat(parts)
  crossover(t, evergreen, 0x2a4739)
  belt(t, 0x354835, null, 1063, 84, 168, 125)
  robe(skirt, evergreen, { hem: 821, radius: 204, gap: 0.017, opening: 0.113 })
  for (const { s, shin, thigh, fore, foot } of limbs) {
    h.tress(d.hair, [[s * 78, 16, 57, 16, 17], [s * 105, -64, 45, 25, 13], [s * 164, -48, 12]])
    thigh.loft(evergreen, [[471, 84, 101], [749, 102, 116], [926, 102, 119]], 19)
    shin.loft(evergreen, [[258, 77, 95], [316, 86, 94], [481, 87, 106], [531, 79, 98]], 21)
    fore.loft(charcoal, [[841, 79, 102, 0, -31], [1042, 76, 97, 0, -17], [1108, 61, 79]], 20)
    fore.loft(evergreen, [[798, 57, 72], [847, 74, 81]], 18)
    sandals(foot, 0xbba477, 0x452922)
    for (const z of [83, -24]) foot.box(0x9b754e, [0, 9, z], [112, 15, 31], 4)
  }
  if (d.battle) return hiddenBlade(limbs[0].held)
  const cane = limbs[0].held
  cane.loft(0x4d302e, [[-723, 13], [-687, 13], [21, 17]], 12)
  cane.loft(gold, [[-743, 12], [-719, 14]], 12)
  cane.tube(0xc8a55a, [[0, 8, 0], [0, 41, 0], [0, 72, -22], [0, 72, -54], [0, 54, -76], [0, 23, -79]], 17)
}

function flash({ h, t, cloak, skirt, limbs }, d) {
  ponytail(h, d.hair, [0, 129, -117], 704, 58, 148, 0x35243d, 0xcdb884, d.wrap ? 109 : 13)
  for (let i = 0; i < 3; i++)
    h.loop(i === 1 ? 0x823439 : pearl, [0, 117 + i * 10, -113], 61, 60, 8, 'xy')
  for (const { s, fore } of limbs) {
    h.tress(d.hair, [[s * 45, 123, 72, 24, 13], [s * 91, 52, 73, 31, 13],
      [s * 118, 16, 55, 29, 15], [s * 169, 29, 23]])
    h.tress(d.hair, [[s * 78, 58, 76, 19, 14], [s * 87, -35, 66, 12, 11], [s * 109, -142, 74]])
    fore.loft(black, [[778, 41, 49], [841, 43, 52], [991, 57, 67], [1038, 55, 66]], 18)
    t.ball(steel, [s * 44, 1438, 62], [8, 13, 9])
  }
  collar(t, black, 57, null, 71, 67)
  robe(skirt, d.top, { hem: 832, y: 1038, radius: 197, stripe: 0xb94e19, band: 11 })
  if (d.wrap) {
    cape(cloak, white, { hem: 428, width: 365, fullness: 1.068, wind: 66, opening: 1.46, lining: 0xd1cdc4 })
    scarf(t, white, { size: 1, n: 3, y: 1398 })
    for (const { arm, s } of limbs) {
      const length = s < 0 ? 1173 : 1281
      arm.loft(white, [[length, 91, 99], [length + 16, 97, 104],
        [1366, 97, 105], [1402, 89, 89], [1435, 46, 47], [1440, 22, 24]], 22)
    }
    t.tube(white, [[81, 1423, 64, 48, 31], [3, 1352, 131, 86, 43],
      [-123, 1311, 116, 105, 42], [-201, 1243, 53, 93, 59], [-254, 1174, -51, 84, 43]],
    1, 15, { axis: [0, 1, 0] })
  }
}

function captain(parts, d) {
  const { t, h, limbs } = parts
  reaper(parts, d)
  haori(parts, d)
  if (d.battle) captainBlade(limbs, d.division)
  switch (d.division) {
    case 6:
      sword(t, { empty: d.battle, x: 169, y: 1041, z: 153, h: 604, lean: 0.29, grip: 0x8b9da7, guard: 121 })
      collar(t, white, 69, 0xe0c47f, 111, 91)
      for (const s of sides) {
        h.tress(d.hair, [[s * 74, 91, 45, 27, 24], [s * 86, -43, 62, 16, 15],
          [s * 111, -142, 85, 18, 14], [s * 145, -201, 96]])
        t.ball(gold, [s * 77, 1441, 73], [10, 12, 8])
        t.tube(white, [[s * 87, 1432, 65, 53, 31], [s * 108, 1321, 114, 42, 21],
          [s * 139, 1146, 112, 35, 15], [s * 155, 990, 136, 38, 16]], 1, 9)
      }
      break
    case 10:
      sword(t, { empty: d.battle, x: 182, y: 1384, z: -221, lean: 0.09, gripLength: 183, grip: 0x344b4b, c: 0x2c524e,
        metal: 0xb8aa71, h: 1013, guard: 135 })
      bandolier(t, 0x57492f, 1, { width: 17, extra: 36, metal: 0xbb9c58 })
      scarf(t, 0x56867c, { size: 1.09, n: 3, y: 1386 })
      h.tress(d.hair, [[-64, 118, 86, 29, 16], [-27, 74, 118, 27, 14],
        [12, 39, 108, 13, 9], [24, -15, 109]])
      break
    case 11:
      patch(h)
      for (const s of sides) for (let i = 0; i < 7; i++) {
        const z = 33 - i * 19
        h.tress(tone(d.hair, 0.71 + 0.24 * Math.cos(i * 3)),
          [[s * 77, 74, z, 29, 16], [s * 106, 31, z - 50, 28, 18],
            [s * 123, -78, z - 140, 17, 12], [s * (113 + i * 9), -139 - 15 * i, z - 197]])
      }
      for (let j = 0; j < 3; j++)
        h.tube(steel, [[-88, 26 + 10 * j, 58], [-107, 39 + 12 * j, 27], [-107, 54 + 15 * j, -13]], 4)
      blade(limbs[0].held, { edge: 0x748494, inlay: white, grip: 0xc4b08d,
        trim: 0xb59763, length: 1318, swept: 108, angle: 0.9, dir: 1, width: 29, guard: 78 })
      break
    case 1:
      patch(h)
      hat(h, true)
      for (const s of sides) for (let j = 0; j < 3; j++) {
        h.tress(tone(d.hair, 0.77 + 0.11 * j),
          [[s * 66, 56, 63 - 22 * j, 21, 14], [s * 97, -12, 49 - 18 * j, 23, 15],
            [s * 82, -41, 58 - 12 * j, 14, 9], [s * (91 + 7 * j), -85 - j * 17, 44 - j * 16]])
      }
      flowerCoat(parts)
      for (const s of sides) {
        sword(t, { empty: d.battle, x: 169 + s * 24, y: 994 + s * 45, z: 176, h: 582 + 55 * s,
          c: 0x352329, grip: 0x612337, guard: 101, lean: 0.42 - s * 0.08 })
        h.tress(d.hair, [[s * 84, 93, 47, 14, 12], [s * 71, 31, 92, 11, 8],
          [s * 86, -20, 71, 9, 9], [s * 71, -59, 87, 8, 7], [s * 88, -99, 43]])
      }
      ponytail(h, d.hair, [0, -31, -108], 257, 48, 81, null, undefined, 143)
      blossom(h, [0, -34, -164], 1.44)
      break
  }
}

const uryu = {
  id: 'uryu-ishida', name: 'Uryu Ishida', role: 'Quincy · Karakura Town', cm: 177,
  bangs: fringe(34, [
    [-107, -71, 24, 14], [-87, -38, 41, 17], [-67, 4, 56, 24], [-35, 20, 44, 21],
    [-15, 36, 38, 21], [8, 47, 22, 17], [61, 25, -21, 19], [79, 9, -27, 21],
    [89, -42, -16, 15],
  ]),
  hair: 0x202b42, skin: 0xfad2b6, part: 39, fringe: 'parted', length: 103, sweep: -0.56, sideStart: 1.16,
  chin: 1.076, headWidth: 0.919, build: 0.952, leg: 0.926, face: { iris: 0x394766, width: 23, size: 8.4,
    tilt: 0.163, height: 8, brows: dusk, browY: 17, smile: -1 }, top: whiteCoat, shoe: whiteCoat,
  sole: 0x60718a, armOut: 0.108, baggy: 0.34, detail: quincy, form: 'Sternritter',
}
const chad = {
  id: 'yasutora-sado', name: 'Yasutora Sado (Chad)', role: 'Fullbringer · Karakura Town', cm: 197,
  bangs: fringe(8, [
    [-117, -83, 22, 19], [-97, -17, 25, 24], [-79, 2, 11, 12], [-75, -55, 1, 17],
    [-58, -17, 18, 19], [-43, 8, -7, 16], [-28, -24, 13, 25], [-13, -5, 11, 18],
    [6, -42, 5, 22], [23, -17, 0, 18], [38, 6, 13, 15], [49, -14, -17, 19],
    [66, -25, -13, 21], [82, -1, -17, 19], [104, -73, -13, 17],
  ]),
  tufts: {
    edge: [
      [-146, -117, -109], [-165, -75], [-193, -53, -64], [-146, -36], [-176, -11, 31],
      [-161, 32], [-188, 91, -68], [-161, 98], [-169, 136], [-127, 157, 36], [-101, 194],
      [-48, 191], [-44, 219, -27], [-12, 183], [42, 217, 18], [75, 184], [137, 180],
      [145, 131, -86], [171, 116, 52], [151, 84], [191, 86, -51], [174, 31], [193, -24],
      [168, -43, 46], [137, -75], [145, -121, -86],
    ],
    back: [[181, -126, 55], [142, -209, 44], [68, -216, 29], [-31, -191, 46], [-78, -184, 27], [-151, -142, 27, 8]], width: 26, lean: 0.22, bend: 0.68, scatter: 1.22,
  },
  hair: 0x32242a, skin: 0xb87651, length: 151, wave: 0.86, spikes: 50, volume: 1.134,
  bangY: -32, fringe: 'layered', part: 7, sweep: -0.21, jaw: 1.176, chin: 1.11, nose: 1.38,
  headSize: 0.971, build: 1.242, bulk: 1.261, depth: 1.22, stance: 1.16, spread: 0.094, armOut: 0.109,
  face: { iris: 0x422822, width: 23, height: 8, size: 8.6, brow: 6, mouth: 30, smile: -1, stubble: true },
  top: 0x389783, pants: 0x38383f, shoe: 0xb17f47, curlHand: 0.73, form: 'Karakura', detail: protector,
}
const yoruichi = {
  id: 'yoruichi-shihoin', name: 'Yoruichi Shihoin', role: 'Flash Goddess · Former Second Division',
  bangs: fringe(1, [
    [-95, -66, 19, 16], [-85, -18, 31, 21], [-72, 18, 36, 21], [-56, 28, 43, 20],
    [-35, 37, 33, 14], [36, 39, -27, 15], [66, 24, -38, 22], [89, 5, -37, 23],
    [93, -63, -16, 14],
  ]),
  cm: 156, body: 'f', hair: 0x30253e, skin: 0xa45937, fringe: 'parted', part: 1, length: 64,
  sideStart: 1.63, headWidth: 0.976, chin: 1.026, build: 0.882, bulk: 0.94, stance: 1.074,
  face: { smirk: 2.8, lipTint: 0.16, iris: 0xdba23a, size: 9.3, width: 27, tilt: 0.215, lashes: true, height: 9.6,
    browY: 20, brow: 3.7, smile: 5, mouth: 22, pupil: 0.4 },
  top: 0xde711c, sleeve: 'none', pants: black, shoe: black, bootY: 259,
  wrap: true, detail: flash, form: 'White mantle',
}

export const cast = [
  {
    ...uniform, id: 'ichigo-kurosaki', equip: grips.ichigo, name: 'Ichigo Kurosaki', role: 'Substitute Soul Reaper · Karakura Town',
    bangs: fringe(7, [
      [-104, -21, 19, 13], [-88, 9, 24, 17], [-72, -2, 28, 15], [-52, 24, 19, 14],
      [-35, 18, 5, 12], [-24, 1, 23, 16], [-3, 21, 9, 15], [16, 5, -14, 12],
      [31, 20, -1, 11], [53, 11, -13, 16], [72, 6, -13, 12], [86, 24, -14, 13],
      [98, -23, -9, 15],
    ]),
    tufts: {
      edge: [
        [-125, -14], [-128, 20, 13], [-156, 15, -61], [-130, 53], [-147, 79, 13],
        [-134, 98], [-160, 127, -57], [-114, 125, 24], [-139, 151, -22], [-93, 145], [-89, 178],
        [-54, 167, -41], [-38, 194, 24], [-17, 172], [12, 202, -48], [24, 169], [63, 192, 13],
        [81, 149], [126, 164, -53], [103, 125, 36], [154, 138], [140, 109], [157, 89, -12],
        [124, 68], [147, 30], [121, 24, 36], [121, -11],
      ],
      back: [[169, -111, 24], [130, -156, -12, 11], [74, -182, 12, 11], [9, -171, -15], [-46, -158], [-78, -127, 4, 7]], width: 16, lean: 0.26, scatter: 0.86,
    },
    cm: 181, skin: 0xf3b68d, hair: 0xef8a2a, spikes: 33, length: 47, volume: 1.009, sweep: 0.47, bangY: 8,
    headWidth: 0.96, chin: 1.057, build: 1.065, bulk: 1.05,
    face: { shout: 23, iris: 0x7c482d, height: 9.7, size: 8.6, width: 23, tilt: 0.215,
      brow: 4.4, browY: 17, brows: 0x773f17, fierce: 0.125, mouth: 22, smile: -2 }, detail: substitute,
  },
  {
    ...uniform, id: 'rukia-kuchiki', equip: grips.rukia, name: 'Rukia Kuchiki', role: 'Lieutenant · Thirteenth Division', cm: 144,
    bangs: fringe(-33, [
      [-101, -86, 14, 19], [-81, -6, 12, 21], [-69, 17, 11, 17], [-54, 28, 8, 14],
      [-39, 57, 12, 13], [-6, 13, -17, 10], [23, 44, -34, 21], [46, 33, -39, 22],
      [65, 23, -43, 19], [88, -17, -42, 18], [93, -69, -22, 13],
    ]),
    body: 'f', skin: 0xffd9c5, hair: 0x1a1d2d, fringe: 'parted', part: -33, length: 122,
    sideStart: 1.116, curl: 9, sweep: 0.45, headSize: 1.102, jaw: 0.911,
    face: { iris: 0x4e4775, height: 13, width: 26, tilt: 0.163, size: 12.9, lashes: true,
      brow: 3.1, mouth: 17, smile: 0.2 }, cuffs: white, open: true,
    detail(p, d) { reaper(p, d); lieutenant(p, d) },
  },
  {
    ...uniform, id: 'renji-abarai', equip: grips.renji, name: 'Renji Abarai', role: 'Lieutenant · Sixth Division', cm: 188,
    skin: 0xe1a074, hair: crimson, fringe: 'none', hairline: 82, length: 78, chin: 1.12, jaw: 1.093,
    build: 1.134, bulk: 1.156, armOut: 0.176, open: true, cuffs: 0x28212a,
    face: { shout: 21, iris: 0x773c2a, height: 8.8, width: 24.4, size: 7.2, tilt: 0.2, brow: 5.4, browY: 17,
      brows: 0x291b1d, fierce: 0.147, smile: 2, mouth: 26, angular: true },
    paint({ shape, dark }, layer) {
      if (layer !== 'under') return
      shape('M-91 -51 L-67 -1 L-64 -18 L-35 -24 L-23 -14 L-22 -31 L-57 -43 Z M91 -51 L67 -1 L64 -18 L35 -24 L23 -14 L22 -31 L57 -43 Z', dark)
    },
    detail(p, d) { reaper(p, d); lieutenant(p, d) },
  },
  { ...uryu, alternate: { ...uryu, id: 'uryu-bow', form: 'Spirit bow', bow: true, equip: { bowGrip: true, grip: [0.47, 0] },
    emissive: { [ice]: 1.21 }, pose: carry(1, 0.07), curlHand: [0.26, 0.897] } },
  {
    id: 'orihime-inoue', name: 'Orihime Inoue', role: 'Shun Shun Rikka · Karakura Town', cm: 157,
    bangs: fringe(-24, [
      [-98, -49, 16, 16], [-90, -11, 34, 21], [-78, 11, 31, 18], [-59, 19, 29, 14],
      [-48, 28, 23, 14], [-31, 39, 12, 12], [20, 38, -39, 23], [45, 33, -44, 22],
      [67, 24, -29, 20], [86, -19, -28, 17], [94, -58, -10, 16],
    ]),
    body: 'f', skin: 0xffd1b2, hair: copper, length: 677, sweep: 0.5, fringe: 'parted', part: -28,
    sideStart: 1.24, volume: 1.106, wave: 0.46, curl: 32, headSize: 1.04, jaw: 0.935,
    face: { iris: 0x796960, height: 13.4, size: 13, width: 26, lashes: true,
      brow: 2.9, tilt: 0.048, blush: 0.32, mouth: 19, smile: 4.5 }, top: white, pants: black, shoe: white,
    sole: 0x30292f, armOut: 0.024, detail: healer,
  },
  { ...chad, alternate: { ...chad, id: 'chad-guard', form: 'Right arm', guard: true, armOut: 0.21 } },
  {
    id: 'kisuke-urahara', equip: grips.kisuke, name: 'Kisuke Urahara', role: 'Shopkeeper · Karakura Town', cm: 183, skin: 0xf5c399,
    hair: 0xd4c197, length: 114, wave: 0.75, curl: 61, fringe: 'none', hairline: 17, part: 20,
    chin: 1.121, jaw: 1.034, nose: 1.28, build: 1.026, stance: 1.069, spread: 0.074,
    face: { iris: 0x514b43, height: 7.9, width: 25, size: 7.5, brows: 0x594d3c, stubble: true, browY: 19,
      tired: true, smile: 5.7, mouth: 25 }, top: evergreen, sleeves: charcoal, pants: evergreen, leggings: 0xf5c399,
    armOut: 0.121, shoe: 0xf5c399, sole: 0x907052, drape: 0.61, curlHand: [0.912, 0.25],
    pose: carry(-1, -0.052), bootY: 120, detail: shop,
  },
  { ...yoruichi, alternate: { ...yoruichi, id: 'yoruichi-flash', form: 'Shunpo', wrap: false, top: black } },
  {
    ...uniform, id: 'byakuya-kuchiki', equip: grips[6], name: 'Byakuya Kuchiki', role: 'Captain · Sixth Division', cm: 180,
    bangs: fringe(-17, [
      [-103, -108, 18, 17], [-80, 7, 25, 16], [-60, 22, 21, 24], [-34, 43, 9, 19],
      [-13, 39, -8, 12], [13, 6, -31, 12], [31, 26, -40, 18], [61, 28, -35, 22],
      [87, 1, -38, 20], [92, -72, -19, 17],
    ]),
    skin: 0xffdcc7, hair: dusk, length: 253, sideStart: 1.26, sweep: 0.51, fringe: 'parted', part: -26,
    headWidth: 0.898, chin: 1.082, nose: 1.111, build: 0.981,
    face: { iris: 0x4b5267, width: 23.7, height: 8.6, size: 7.8, browY: 20, smile: -2.5, mouth: 21 },
    division: 6, lining: 0x526f7e, cuffs: white, detail: captain,
  },
  {
    ...uniform, id: 'toshiro-hitsugaya', equip: grips[10], name: 'Toshiro Hitsugaya', role: 'Captain · Tenth Division', cm: 133,
    tufts: {
      edge: [
        [-132, 28], [-165, 78], [-158, 128, 36], [-147, 122, -64], [-143, 183],
        [-83, 166], [-87, 223, -61], [-31, 189], [-14, 221, 34], [42, 237], [47, 185],
        [121, 204], [99, 167, 22], [169, 156], [139, 96], [195, 96, 2], [151, 79], [147, 18],
      ],
      back: [[194, -134, 69], [150, -182, 54], [109, -209, 38], [33, -216, 53], [-23, -172, 17], [-79, -156]], lean: 0.42, width: 22, bend: 0.15,
    },
    bangs: brush({ height: 61, peak: 7, tilt: 54, rise: 75, back: 42, rough: 1.46 }),
    skin: 0xedbb9a, hair: 0xe3eef1, fringe: 'none', sideStart: 1.45, length: 61, spikes: 54, sweep: 0.77,
    headSize: 1.135, headWidth: 0.969, jaw: 0.948, chin: 0.953, build: 0.956, bulk: 0.918,
    face: { iris: 0x358782, height: 10.2, width: 23.4, size: 9.3, browY: 19, brows: 0x777d86,
      fierce: 0.112, brow: 4.1, tilt: 0.184, mouth: 19, smile: -1 }, division: 10, detail: captain,
  },
  {
    ...uniform, id: 'kenpachi-zaraki', equip: grips[11], name: 'Kenpachi Zaraki', role: 'Captain · Eleventh Division', cm: 202,
    tufts: {
      edge: [
        [-184, -86, -61], [-181, 7], [-223, 55, -74], [-172, 77, 34], [-218, 120], [-161, 142],
        [-189, 199], [-96, 183], [-132, 244, -87], [-36, 202, 35], [-47, 269], [13, 199, -87],
        [58, 241], [88, 192, 32], [122, 258, -85], [142, 164], [186, 191], [182, 134, 46],
        [218, 136], [182, 69], [228, 55, -96], [171, 14], [195, -18], [181, -94],
      ],
      back: [[223, -159, 34], [171, -233, -17], [84, -267, 24, 10], [13, -268, -11], [-87, -252, 42], [-124, -229, 24]], lean: 0.1, width: 25, scatter: 1.61,
    },
    bangs: brush({ height: 83, peak: 18, tilt: 5, rise: 76, back: 117, rough: 1.34 }),
    skin: 0xe5ad8d, hair: 0x1d1c2a, hairline: 83, fringe: 'none', length: 293, hairBack: 251, spikes: 71,
    sideStart: 1.66, curl: 82, volume: 1.09, headSize: 0.987, chin: 1.183, jaw: 1.23, nose: 1.45,
    build: 1.29, bulk: 1.36, depth: 1.22, leg: 1.129, armOut: 0.18, stance: 1.135,
    face: { smirk: 4.2, iris: 0x625137, height: 7.8, size: 6, width: 24, brow: 3, browY: 16, tilt: 0.25,
      fierce: 0.16, teeth: 9, smile: 10, mouth: 35, angular: true, tired: true },
    paint({ line }, layer) {
      if (layer === 'over') line('M44 -89 L47 -36 L41 -14 M43 9 L42 27 L54 56 L52 101 M10 -44 L7 -34 L11 -22 M12 31 L16 55', '#955943', 2.6)
    },
    division: 11, open: true, ragged: true, pose: carry(-1, 0.62), curlHand: [0.92, 0.63], detail: captain,
  },
  {
    ...uniform, id: 'shunsui-kyoraku', equip: grips[1], name: 'Shunsui Kyoraku', role: 'Head Captain · First Division', cm: 192,
    skin: 0xd8a180, hair: 0x312227, hairline: 78, length: 123, fringe: 'none', wave: 0.88, volume: 1.059,
    chin: 1.15, jaw: 1.149, nose: 1.334, build: 1.19, depth: 1.18, bulk: 1.12, armOut: 0.16,
    face: { smirk: -2.45, iris: 0x645349, height: 8.6, size: 7.4, width: 26, brow: 4.7, browY: 19, tilt: 0.06,
      stubble: true, tired: true, smile: 5, mouth: 29 }, coatSleeve: white, leg: 1.074,
    boot: 0xd8a180, shoe: 0xd8a180, division: 1, open: true, sash: teal, longSash: true, detail: captain,
  },
]
