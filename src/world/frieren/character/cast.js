import { sides, tone, tau } from '../../../shared/cast/sculpt.js'
import { collar, belt, gold, steel, ink, pearl } from '../../../shared/cast/tailor.js'
import { binding, braid, cape, clasp, drape, bandolier, robe, scarf } from '../../../shared/cast/layers.js'
import { spectacles, gem, studs } from '../../../shared/cast/accessories.js'
import { ponytail } from '../../../shared/cast/hair.js'
import * as cuts from './hair.js'
import { axe, blade, carry, earring, staff, sword } from '../../../shared/cast/arms.js'

const linen = 0xfff9ed, flax = 0xd9b473, leather = 0x7f5239, berry = 0xbe3047
const buckskin = 0x795238, blue = 0x404f84, chalk = 0xfbf8ef, plum = 0x603b74
const shade = 0x35323e, brass = 0xcb9c4d, pewter = 0xb4aea0
const stockings = 0x363748

function elf({ h, t, skirt, cloak, limbs }, d) {
  collar(t, ink, 46, 0x75664b)
  t.loft(linen, [[1378, 96, 83], [1447, 98, 87], [1454, 96, 86]], 20)
  t.loop(flax, [0, 1450, 0], 97, 88, 6, 'xz')
  gem(t, berry, [0, 1413, 91], 13, brass)
  cape(cloak, linen, { hem: 1062, width: 293, opening: 0.23, trim: flax, depth: 0.055, lining: 0xd2c8b7 })
  belt(t, 0x604337, brass, 1082, 53, 151, 111)
  robe(skirt, linen, { hem: 700, y: 1068, radius: 221, waist: 155, stripe: flax, band: 25, fold: 8 })
  clasp(t, flax, 1325, 3, 71, 47)
  for (const { s, fore, shin, arm, held: hand } of limbs) {
    earring(h, s, berry, { drop: 33, x: 116, y: -25 })
    ponytail(h, d.hair, [s * 89, 99, -61], 660, 52, s * 27, 0xc5c6da, 0x493c56, 117)
    h.loop(0x5a495d, [s * 100, 82, -88], 32, 36, 6, 'xz')
    h.tress(d.hair, [[s * 52, 120, 55, 35, 22], [s * 85, 45, 57, 22, 14],
      [s * 92, -54, 62, 18, 12], [s * 105, -242, 109, 15, 10],
      [s * 111, -383, 120, 13, 9], [s * 97, -450, 121]])
    t.tube(flax, [[s * 24, 1072, 125], [s * 25, 1211, 124],
      [s * 28, 1345, 129], [s * 28, 1414, 94]], 7)
    t.tube(linen, [[s * 62, 1082, 106, 42, 16], [s * 86, 1275, 106, 60, 21],
      [s * 96, 1388, 86, 57, 23], [s * 81, 1431, 13, 51, 18]], 1, 12, { square: 0.48 })
    arm.loft(linen, [[1067, 79, 86], [1186, 77, 84], [1322, 86, 88], [1380, 79, 84], [1409, 45, 48]], 18)
    arm.loft(flax, [[1063, 83, 91], [1091, 83, 90]], 18)
    fore.loft(flax, [[803, 63, 69], [859, 65, 73]], 18)
    fore.loop(0xb18b56, [0, 849, 0], 66, 74, 4, 'xz')
    shin.loft(buckskin, [[314, 72, 84, 0, -14], [345, 81, 92, 0, -15],
      [366, 74, 82, 0, -13], [381, 81, 89, 0, -10], [397, 78, 86, 0, -11]], 20, { folds: 8, seam: 0.024 })
    shin.loop(0x583a32, [0, 356, -14], 78, 89, 5, 'xz')
    if (s === 1) continue
    staff(hand, 0xa63234, { cap: brass, length: 796, rod: 15 })
    hand.loop(brass, [0, 934, 0], 142, 142, 17, 'xy', 48, 10)
    hand.loop(0xa93032, [0, 934, 0], 119, 119, 14, 'xy', 44, 10)
    hand.ball(0xc02332, [0, 937, 0], [74, 76, 75], null, 24)
    hand.ball(0xffccab, [-28, 973, 58], [13, 9, 6])
    hand.loft(brass, [[737, 20], [775, 26], [810, 58], [862, 29]], 10)
    hand.loft(brass, [[1004, 8], [1043, 42], [1086, 23], [1147, 1]], 9)
    for (const k of sides) {
      hand.lock(brass, [[k * 61, 802, 0, 27, 18], [k * 127, 829, 0, 32, 17],
        [k * 162, 873, 0, 19, 12], [k * 173, 978, 0]])
      hand.ball(flax, [k * 143, 931, 0], [22, 22, 22])
    }
  }
}

function apprentice({ t, h, skirt, limbs }, d) {
  collar(t, linen, 71, 0xd7d2ca)
  robe(skirt, linen, { radius: 247, hem: 132, depth: 0.072, fold: 15 })
  robe(skirt, d.sleeves, { radius: 299, waist: 195, y: 1105, hem: 117, gap: 0.41,
    opening: 0.54, depth: 0.065, lining: 0x26232a, stripe: 0x28252a, seam: 4 })
  drape(t, d.sleeves, [[1069, 198, 144], [1180, 181, 128], [1321, 203, 137],
    [1403, 184, 117], [1440, 112, 87]], { gap: 0.51, lining: 0x24222a })
  belt(t, 0xb6aaa2, steel, 1100, 32, 152, 114)
  studs(t, 0x968783, [0, 1387, 104], [0, 1139, 105], 7, 5)
  h.ball(plum, [0, 65, -103], [70, 65, 57], null, 16)
  ponytail(h, plum, [0, 61, -128], 597, 72, 6, 0x493451, 0x473951)
  h.ball(0xa69cb7, [0, 58, -170], [23, 22, 14])
  for (const { s, arm, fore, held: hand } of limbs) {
    h.tress(d.hair, [[s * 64, 101, 62, 29, 20], [s * 93, -10, 63, 32, 17],
      [s * 115, -196, 103, 31, 16], [s * 116, -337, 131, 29, 16], [s * 104, -472, 124, 17, 5]])
    t.tube(0xc8beb6, [[s * 42, 1137, 95], [s * 49, 1254, 112], [s * 46, 1375, 103]], 4)
    t.tube(0x51474a, [[s * 79, 1080, 135, 17, 8], [s * 114, 1283, 118, 33, 17],
      [s * 146, 1344, 102, 46, 13], [s * 94, 1420, 86, 30, 14]], 1, 8, { square: 0.32 })
    arm.loft(d.sleeves, [[1064, 77, 89], [1240, 77, 81], [1351, 85, 87], [1409, 48, 52]], 20)
    fore.loft(d.sleeves, [[815, 85, 86], [855, 83, 88], [989, 78, 81], [1092, 78, 89]], 22, { folds: 8, seam: 0.031 })
    if (s === 1) continue
    staff(hand, 0x48342b, { length: 839, cap: leather, rod: 16 })
    hand.lock(leather, [[0, 779, 0, 24, 26], [-21, 881, 0, 29, 27],
      [-24, 977, 16, 21, 17], [3, 1036, 8, 14, 12], [37, 1102, -5]])
    hand.lock(0x65442d, [[1, 814, 0, 20, 18], [42, 886, 9, 17, 13],
      [42, 961, 4, 16, 15], [19, 996, 2]])
    hand.ball(0x6679a3, [6, 946, 0], [30, 50, 29])
    for (let i = 0; i < 6; i++) {
      const a = tau * i / 6
      hand.tube(0x87674e, [[Math.cos(a) * 15, 702, 15 * Math.sin(a)],
        [Math.cos(a + 1.8) * 22, 776, 22 * Math.sin(a + 1.8)],
        [Math.cos(a + 3.6) * 23, 824, 21 * Math.sin(a + 3.6)]], 5)
    }
  }
}

function vanguard({ t, h, limbs, skirt }, d) {
  collar(t, ink, 69, pearl)
  t.tube(pearl, [[0, 1437, 82], [0, 1376, 103], [0, 1308, 117],
    [0, 1253, 111], [0, 1084, 96]], 6)
  clasp(t, linen, 1368, 5, 62, 37)
  drape(t, 0xb13b2b, [[855, 197, 143], [971, 189, 132], [1127, 177, 119],
    [1290, 196, 140], [1396, 177, 106], [1431, 96, 87]], { gap: 0.43, trim: 0x682b23, seam: 4, lining: 0x6f2c20 })
  for (const s of sides) {
    t.tube(linen, [[s * 93, 1313, 126, 18, 9], [s * 127, 1384, 88, 29, 13],
      [s * 75, 1437, 63, 37, 16]], 1, 9, { square: 0.38 })
    h.tress(0x341f23, [[s * 6, 137, 26, 27, 14], [s * 35, 160, 63, 17, 12], [s * 80, 173, 75]])
  }
  bandolier(t, 0x312933, 1, { metal: steel, width: 24, extra: 39 })
  if (d.battle) {
    const p = limbs.find((l) => l.s < 0).held
    staff(p, 0x563027, { length: 803, base: -375, rod: 20, cap: steel })
    for (const k of sides) {
      p.tube(0x303240, [[0, 694, 0, 73, 29], [k * 133, 706, 0, 161, 28],
        [k * 218, 694, 0, 225, 14]], 1, 10, { axis: [0, 1, 0], square: 0.47 })
      p.tube(0xa6aab5, [[k * 208, 469, 0, 8, 5], [k * 238, 565, 0, 21, 13],
        [k * 247, 702, 0, 34, 12], [k * 222, 891, 0, 12, 8], [k * 205, 923, 0, 3, 2]], 1, 10)
    }
    p.ball(0x852f23, [0, 700, 27], [32, 41, 8])
  } else axe(t, { head: 0x303240, edge: 0x979da6, flip: 1, big: 0.88 })
  for (let j = 0; j < 4; j++)
    belt(t, j % 2 ? 0xe8dece : linen, null, 989 + j * 24, 28, 157, 114)
  skirt.tube(linen, [[164, 1036, -16, 73, 18], [175, 922, 9, 96, 20],
    [199, 741, 12, 82, 17], [212, 561, -33, 75, 13]], 1, 10, { axis: [0, 0, 1], square: 0.47 })
  for (const { s, fore, shin } of limbs) {
    binding(fore, pearl, 802, 1109, 46, 11, { taper: 14, thread: 0xbab5ad })
    for (let j = 0; j < 7; j++) {
      const y = 130 + j * 38
      const z = j < 3 ? 57 : 66
      shin.tube(0x997563, [[s * 29, y, z - 9], [0, y + 15, z + 5], [-s * 29, y + 37, z - 7]], 4)
    }
  }
}

function hero({ t, cloak, skirt, pelvis, limbs }, d) {
  collar(t, blue, 61, linen)
  robe(skirt, blue, { hem: 555, radius: 207, gap: 0.02, opening: 0.1,
    stripe: linen, seam: 6, lining: 0x28375d })
  cape(cloak, linen, { width: 404, hem: 135, opening: 1.19, wind: 150, lining: 0xded5c5 })
  scarf(t, linen, { n: 3, size: 1.43, y: 1368 })
  t.tube(linen, [[0, 982, 112], [0, 1123, 98], [0, 1282, 117], [0, 1428, 98]], 7)
  clasp(t, pearl, 1325, 5, 68)
  belt(pelvis, 0x4b413e, brass, 980, 39, 167, 121)
  pelvis.tube(linen, [[-139, 970, 88], [0, 901, 139], [156, 838, 97]], 13)
  if (d.battle) blade(limbs.find((l) => l.s < 0).held,
    { edge: 0xb1c7dc, inlay: 0xd9fbff, trim: gold, grip: blue, length: 810, width: 43, guard: 122, dir: 1 })
  else sword(t, { c: 0x26364f, metal: gold, grip: blue, h: 822, lean: 0.45, x: 204 })
  for (const { s, fore, shin } of limbs) {
    t.tube(linen, [[s * 15, 1349, 185, 37, 15], [s * 123, 1324, 155, 51, 25],
      [s * 210, 1283, 82, 58, 24], [s * 265, 1282, 0, 55, 24],
      [s * 213, 1293, -117, 62, 33]], 1, 12, { axis: [0, 1, 0] })
    fore.loft(pearl, [[852, 45, 52], [871, 46, 51]], 16)
    shin.loft(0x454652, [[320, 71, 86, 0, -12], [345, 78, 96, 0, -14]], 20)
  }
  gem(t, blue, [0, 1357, 196], 36, steel, 12)
}

function priest({ h, t, skirt, cloak, limbs }) {
  spectacles(h, 0x9c774d, { width: 33, height: 14, square: 0.61, radius: 1.6, y: -3 })
  h.tress(0x556142, [[9, 109, 71, 18, 12], [-2, 89, 96, 15, 9],
    [-11, 60, 106, 7, 5], [0, 40, 103, 6, 4], [-9, 18, 101]])
  collar(t, ink, 62, brass)
  robe(skirt, shade, { radius: 278, hem: 201, waist: 177, stripe: brass, seam: 4, gap: 0.046, opening: 0.12 })
  t.loft(shade, [[938, 179, 131], [1101, 168, 121], [1275, 184, 127],
    [1401, 177, 105], [1435, 84, 75]], 24)
  cape(cloak, 0x2b2a30, { hem: 1222, width: 272, opening: 0.23, trim: brass, lining: 0x28262d, wave: 2 })
  t.tube(linen, [[0, 1428, 92, 80, 15], [0, 1377, 135, 58, 21], [0, 1278, 171, 7, 14]], 1, 10)
  for (const { s, fore } of limbs) {
    t.tube(flax, [[s * 221, 1340, 44], [s * 152, 1327, 147], [s * 77, 1269, 162],
      [0, 1243, 177]], 7)
    t.tube(brass, [[s * 13, 965, 133], [s * 13, 1151, 126], [s * 14, 1239, 142]], 3)
    fore.loft(shade, [[791, 71, 74], [875, 77, 78], [976, 62, 66], [1086, 64, 68]], 20)
    for (let j = 0; j < 3; j++) fore.loft(brass, [[793 + j * 30, 74, 79], [804 + j * 30, 82, 84]], 20)
  }
  gem(t, brass, [0, 1241, 174], 14, flax)
  t.tube(brass, [[0, 1236, 179], [0, 1165, 157]], 5)
  t.tube(brass, [[-26, 1208, 172], [26, 1208, 172]], 5)
}

function dwarf({ h, t, cloak, skirt, limbs }, d) {
  cape(cloak, 0xa83522, { hem: 66, width: 389, opening: 1.12, trim: 0x75261e,
    lining: 0x642019, wind: 92, wave: 15 })
  robe(skirt, 0x51301e, { hem: 602, radius: 205, stripe: brass })
  belt(t, 0x30221c, brass, 974, 72, 164, 116)
  for (const s of sides) {
    t.tube(0x71301f, [[s * 52, 1411, 84], [s * 159, 1304, 62], [s * 191, 1138, 27]], 19)
    h.tress(d.hair, [[s * 75, 35, -35, 43, 38], [s * 109, -73, -18, 41, 36],
      [s * 103, -239, 5, 46, 27], [s * 116, -358, 12, 39, 14]])
  }
  h.loft(d.hair, [[-378, 102, 19, 0, -142], [-271, 111, 43, 0, -145],
    [-116, 107, 45, 0, -131], [5, 96, 55, 0, -86]], 26, { folds: 12, seam: 0.05 })
  collar(t, 0x622519, 77)
  h.loft(pewter, [[9, 116, 126], [29, 117, 125], [88, 99, 116],
    [133, 62, 76], [150, 21, 39], [153, 7, 9]], 28)
  h.loft(0xc7c2ae, [[7, 119, 131], [28, 122, 133], [34, 119, 128]], 28)
  h.tube(0x8a836f, [[0, 33, 129], [0, 92, 116], [0, 146, 60], [0, 158, 0],
    [0, 144, -57], [0, 91, -119], [0, 28, -127]], 5)
  h.loft(0xb5ae9b, [[-66, 3, 6, 0, 121], [-37, 18, 16, 0, 116], [10, 13, 11, 0, 118]], 7)
  h.loft(d.hair, [[-390, 105, 46, 0, 107], [-348, 132, 63, 0, 98],
    [-126, 115, 94, 0, 57], [-66, 109, 80, 0, 46], [-24, 99, 59, 0, 46]], 26,
    { folds: 12, seam: 0.065 })
  for (let j = -7; j <= 7; j++) {
    const f = j / 7, x = 96 * f
    h.tress(tone(d.hair, 0.87 + 0.16 * Math.sin(j * 5.5)),
      [[x * 0.78, -23, 108 - 37 * f * f, 18, 17], [x, -89, 142 - 30 * f * f, 21, 18],
        [x * 1.28, -286, 166 - 39 * f * f, 14, 12], [x * 1.22, -401 + Math.sin(j * 2.2) * 17, 133 - 23 * f * f, 6, 3]])
  }
  for (const { s, arm, shin, fore, held } of limbs) {
    if (s === -1) {
      held.tube(0x5c4231, [[0, -578, 0], [0, 563, 0]], 21)
      held.tube(pewter, [[0, 498, 0], [0, 572, 0]], 34)
      held.ball(steel, [0, 579, 0], [30, 30, 29])
      held.tube(steel, [[0, -678, 0], [0, -414, 0]], 34)
      for (const k of sides) {
        held.tube(0x3b3c43, [[k * 13, -538, 0, 79, 41], [k * 144, -526, 0, 155, 43],
          [k * 210, -520, 0, 192, 24]], 1, 12, { axis: [0, 1, 0], square: 0.5 })
        held.tube(steel, [[k * 185, -710, 0, 17, 13], [k * 235, -615, 0, 41, 30],
          [k * 245, -501, 0, 38, 29], [k * 186, -324, 0, 6, 14]], 1, 10)
      }
    }
    binding(shin, leather, 183, 416, 63, 8, { taper: 18, thread: 0x553421 })
    binding(fore, leather, 817, 988, 47, 4, { taper: 13, thread: 0xc39966 })
    arm.loft(pewter, [[1225, 102, 118], [1243, 105, 121], [1340, 94, 111],
      [1398, 75, 89], [1438, 30, 41], [1446, 8, 8]], 20)
    arm.loop(0x847765, [0, 1247, 0], 104, 122, 8, 'xz')
    h.lock(0xa29c8a, [[s * 88, 77, 0, 36, 38], [s * 137, 89, 0, 23, 28],
      [s * 165, 118, 0, 15, 16], [s * 177, 163, 0]], undefined, 12)
    h.ball(0xe0d8c1, [s * 98, 18, 75], [6, 6, 6])
  }
}

function healer({ h, t, skirt, limbs }) {
  ponytail(h, 0x714831, [0, -80, -107], 147, 41, -18)
  collar(t, brass, 65, flax, 88, 78)
  scarf(t, pearl, { size: 0.69, n: 3, y: 1415 })
  robe(skirt, linen, { hem: 253, radius: 215, waist: 163, gap: 0.017, opening: 0.075,
    stripe: shade, seam: 3, fold: 11 })
  robe(skirt, 0x353654, { hem: 783, radius: 241, y: 1092, waist: 179, gap: 0.34, opening: 0.38,
    stripe: brass, seam: 5, band: 9 })
  belt(t, flax, brass, 1092, 49, 174, 139)
  for (const { s, fore } of limbs) {
    h.tress(0x694630, [[s * 51, 116, 67, 30, 21], [s * 77, 55, 80, 25, 15],
      [s * 95, -13, 63, 17, 15], [s * 76, -64, 59, 9, 7], [s * 81, -82, 48]])
    t.tube(brass, [[s * 59, 1076, 125], [s * 58, 1224, 109], [s * 69, 1356, 102], [s * 82, 1411, 67]], 5)
    for (let j = 0; j < 3; j++)
      t.tube(flax, [[s * 46, 1341 - 64 * j, 113], [0, 1301 - 64 * j, 122]], 10)
    fore.loft(brass, [[798, 51, 58], [851, 56, 62]], 20)
    fore.loop(flax, [0, 818, 0], 55, 64, 4, 'xz')
    if (s < 0) fore.box(0x54362c, [-56, 817, 0], [43, 231, 144], 7)
  }
  studs(t, 0x8d6a36, [-96, 1091, 122], [96, 1091, 122], 8, 10)
  gem(t, 0x597669, [0, 1098, 151], 17)
}

function mentor({ h, t, skirt, limbs }, d) {
  const plait = Array.from({ length: 16 }, (_, j) =>
    [Math.sin(j * 0.34) * 63, -43 - 75 * j, -134 - Math.sin(j * 0.18) * 85 - j * 4])
  braid(h, d.hair, plait, 89, brass)
  t.loft(chalk, [[1016, 141, 106], [1143, 149, 107], [1316, 174, 122], [1405, 149, 93]], 24, { folds: 9, seam: 0.02 })
  robe(skirt, chalk, { hem: 195, radius: 247, waist: 158, y: 1089, wave: 17, fold: 11, depth: 0.098 })
  for (let j = 0; j < 3; j++) {
    const path = []
    for (let k = -6; k <= 6; k++) {
      const a = k * 0.27
      path.push([Math.sin(a) * 169, 1082 - 27 * j - 47 * Math.cos(a), 137 * Math.cos(a), 28, 16])
    }
    t.tube(j === 1 ? 0xd7cbc2 : pearl, path, 1, 9, { axis: [0, 1, 0] })
  }
  for (const { s, arm, fore, shin, foot } of limbs) {
    h.tress(d.hair, [[s * 90, 48, 23, 36, 24], [s * 87, -76, 57, 42, 22],
      [s * 132, -208, 93, 36, 16], [s * 123, -308, 97]])
    arm.loft(linen, [[1290, 74, 85], [1351, 81, 86], [1410, 46, 63]], 16)
    arm.loft(brass, [[1260, 63, 73], [1291, 67, 74]], 16)
    fore.loft(brass, [[807, 42, 49], [868, 46, 53]], 16)
    for (let j = 0; j < 3; j++) shin.loop(leather, [0, 123 + j * 39, -3], 49, 57, 8, 'xz')
    foot.tube(leather, [[-54, 45, 100], [-32, 71, 103], [0, 87, 100], [45, 68, 98], [57, 25, 95]], 11)
    foot.tube(leather, [[-51, 70, 20], [-31, 99, 54], [0, 105, 64], [56, 69, 29]], 9)
  }
}

export const cast = [
  {
    id: 'frieren', name: 'Frieren', cm: 150, role: 'Elven mage · Hero party', body: 'f', skin: 0xffdfc7,
    grip: [0.5, 2.04], tip: [0, 0.937, 0], bangs: cuts.silver, hair: 0xe3e1ec, volume: 1.034, length: 93, fringe: 'parted', part: 4, elf: 59,
    headSize: 1.067, nose: 0.66, chin: 0.953, jaw: 0.957,
    face: { iris: 0x328577, width: 23, height: 9.5, space: 41, size: 10, tilt: 0.015, brows: 0x918994,
      browY: 20, lash: 2.35, lashes: true, smile: 3, mouth: 14, blush: 0.2 },
    top: chalk, pants: stockings, shoe: buckskin, sole: 0x452f28, bootY: 373,
    drape: 0.65, curlHand: [0.88, 0.17], armOut: 0.071, pose: carry(-1, 0.02), detail: elf,
  },
  {
    id: 'fern', name: 'Fern', cm: 162, role: 'First-class mage · Frieren’s party', body: 'f',
    grip: [0.5, 2.05], tip: [0, 0.887, 0], hair: plum, length: 621, hairBack: 181, fringe: 'straight', volume: 1.07, bangY: 4, wave: 0.17, skin: 0xffdbc5,
    headSize: 1.035, jaw: 0.99, nose: 0.64,
    face: { iris: 0x744d9c, tilt: -0.078, width: 24, height: 12, size: 12, lashes: true, smile: 0, mouth: 14, brow: 3 },
    top: linen, sleeves: 0x393539, pants: shade, armOut: 0.087, curlHand: [0.89, 0.14],
    shoe: shade, shoes: { laces: leather }, pose: carry(), detail: apprentice,
  },
  {
    id: 'stark', name: 'Stark', cm: 174, role: 'Vanguard · Frieren’s party',
    tufts: {
      edge: [
        [-117, -58], [-129, -12], [-156, -32, -55], [-139, 23], [-147, 62, 49], [-131, 79],
        [-161, 122], [-126, 144, -55], [-104, 164], [-68, 163, 37], [-69, 186], [-17, 174],
        [14, 164], [48, 174, 48], [94, 165], [88, 131, 52], [155, 133], [142, 87], [154, 62],
        [139, 29, -69], [157, 1], [138, -17, 13], [114, -58],
      ],
      back: [[164, -108, 13], [105, -167, 21], [56, -171, -8], [-23, -162], [-78, -134]], lean: -0.15, width: 18, bend: 0.17,
    },
    bangs: cuts.storm, hair: 0xb63723, spikes: 39, volume: 1.034, length: 81, part: -18, sweep: 0.3, bangY: -8,
    face: { shout: 19, iris: 0x9c4f33, width: 24, height: 12, size: 8.5, browY: 20, fierce: 0.06, mouth: 19, smile: 3 },
    top: 0x292935, sleeves: 0xb23a27, sleeve: 'rolled', pants: shade, baggy: 0.7, tucked: 397, drape: 0.56,
    shoe: 0x402b2a, shoes: { laces: 0x967153 }, bootY: 408, glove: ink, armOut: 0.08, spread: 0.07,
    detail: vanguard, equip: { grip: [1.04, 2.53], pose: carry(-1, 0.64), curlHand: [0.97, 0.17] },
  },
  {
    id: 'himmel', name: 'Himmel', cm: 172, role: 'Swordsman · Hero party', skin: 0xffd8b5,
    bangs: cuts.blue, hair: 0xa6c6e8, volume: 1.026, length: 85, bangY: -6, jaw: 0.937, build: 0.95,
    face: { smirk: 1.7, iris: 0x4075a3, width: 24, height: 11, size: 9.2, tilt: 0.09, smile: 5, mouth: 20, brow: 3 },
    paint({ oval }, layer) { if (layer === 'over') oval(61, 19, 1.56, 1.56, '#432f31') },
    top: blue, pants: 0xded9ce, glove: linen, shoe: 0x292a37, bootY: 343, armOut: 0.119, detail: hero,
    equip: { grip: [1.28, 2.54], pose: carry(-1, 0.88), curlHand: [0.97, 0.17] },
    pose({ limbs }, { stride }) { limbs[1].elbow.rotation.x -= 0.47 * (1 - stride) },
  },
  {
    id: 'heiter', name: 'Heiter', cm: 185, role: 'Priest · Hero party',
    hair: 0x62714c, length: 76, volume: 0.998, fringe: 'none', hairline: 75, chin: 1.053, headSize: 0.973,
    face: { iris: 0x506849, width: 21, height: 7.8, size: 7.3, smile: 4, mouth: 20, brow: 3 },
    top: shade, pants: shade, sleeve: 'full', drape: 0.75, armOut: 0.069,
    shoe: 0x443831, bootY: 267, detail: priest,
  },
  {
    id: 'eisen', name: 'Eisen', cm: 137, role: 'Dwarf warrior · Hero party',
    hair: 0xb18547, bald: true, headSize: 1.34, headWidth: 1.09,
    build: 1.285, bulk: 1.29, depth: 1.26, leg: 1.23, stance: 1.1, reach: 0.92,
    face: { iris: 0x64482b, tilt: 0.19, height: 7, size: 6, matte: true, brow: 0 },
    top: 0x553732, armOut: 0.1, curlHand: [0.95, 0.26], pose: carry(-1, -0.075), pants: 0x383339, sleeve: 'rolled', shoe: leather, glove: leather, bootY: 316, detail: dwarf,
  },
  {
    id: 'sein', name: 'Sein', cm: 180, role: 'Priest · Northern Lands',
    hair: 0x855736, fringe: 'parted', part: 1, length: 110, skin: 0xf5caa5, wave: 0.47, chin: 1.045,
    face: { iris: 0x527d61, tilt: 0.088, width: 24, height: 9, size: 8, smile: 4, mouth: 22 },
    paint({ line, lip }, layer) {
      if (layer === 'over') for (let j = -6; j <= 6; j++) line('M' + j * 4 + ' 103 l' + j * 0.2 + ' -5', lip, 1.2)
    },
    top: 0x353654, pants: shade, shoe: 0x292329, bootY: 304, drape: 0.66, armOut: 0.087, detail: healer,
  },
  {
    id: 'flamme', name: 'Flamme', cm: 171, role: 'Mage · Frieren’s mentor', body: 'f',
    bangs: cuts.copper, hair: 0xd07036, length: 127, fringe: 'parted', part: 44, curl: 13, chin: 1.025, headWidth: 0.967,
    face: { smirk: 2.1, lipTint: 0.12, iris: 0x79442f, tilt: 0.14, width: 23, height: 8.9, size: 8.7, lashes: true, smile: 6 },
    top: linen, sleeve: 'none', pants: 0xffd0ab, shoe: 0xffd0ab, sole: 0x523928,
    detail: mentor,
  },
]
