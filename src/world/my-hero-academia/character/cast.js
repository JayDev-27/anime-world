import * as cuts from './hair.js'
import { spectacles, gem } from '../../../shared/cast/accessories.js'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl, steel, gold, belt, collar, pouch } from '../../../shared/cast/tailor.js'

const red = 0xba2337, ocean = 0x10646a, night = 0x18213a, orange = 0xe95324
const armor = 0x353843, sole = 0xe5ebdf
const paper = 0xfff9ec, carbon = 0x181921, lemon = 0xffcf30

function freckles({ oval }, layer) {
  if (layer === 'over') for (const s of sides) {
    for (const [x, y] of [[52, 25], [62, 29], [74, 22], [67, 19]])
      oval(s * x, y, 1.6, 1.7, '#623c34')
  }
}

function airForce({ t, pelvis, limbs }) {
  collar(t, 0x193941, 45)
  belt(pelvis, red, armor, 992, 61, 164, 113)
  t.tube(0x143440, [[0, 1019, 102], [0, 1090, 91], [0, 1230, 104], [0, 1290, 113], [0, 1396, 98]], 4)
  // Floppy double-tipped hood hanging against the back.
  t.loft(0x115559, [[1190, 33, 21, 0, -113], [1254, 103, 39, 0, -108],
    [1371, 115, 53, 0, -104], [1454, 104, 45, 0, -79]], 22, { folds: 7, seam: 0.052 })
  for (const { s, arm, fore, thigh, shin } of limbs) {
    t.lock(ocean, [[s * 45, 1404, -149, 66, 28], [s * 59, 1290, -137, 48, 25],
      [s * 90, 1170, -161, 34, 18], [s * 125, 1093, -165]])
    t.ball(0x142735, [s * 51, 1345, -169], [25, 41, 8], [0, 0, s * 0.41])
    t.tube(pearl, [[s * 124, 1323, 79, 48, 8], [s * 127, 1381, 76, 49, 17],
      [s * 127, 1421, 19, 46, 16], [s * 126, 1413, -58, 46, 14],
      [s * 122, 1334, -100, 41, 8]], 1, 12, { axis: [1, 0, 0], square: 0.45 })
    for (const side of sides) {
      t.tube(0x102e37, [[s * 146, 1127, 0], [s * 128, 1133, 58 * side],
        [s * 67, 1147, 87 * side], [s * 70, 1230, 99 * side],
        [s * 141, 1245, 62 * side], [s * 164, 1246, 0]], 15)
      t.tube(0x123641, [[s * 45, 1036, 90 * side], [s * 117, 1050, 56 * side], [s * 144, 1042, 0]], 8)
    }
    arm.tube(0x103539, [[s * 39, 1384, 9, 28, 11], [s * 59, 1324, 6, 23, 10],
      [s * 55, 1230, 7, 21, 11], [s * 49, 1145, 3, 19, 10]], 1, 8, { axis: [0, 0, 1] })
    arm.loft(carbon, [[1058, 51, 61], [1082, 58, 63], [1138, 57, 63], [1154, 53, 60]], 18)
    fore.loft(armor, [[1012, 58, 68], [1034, 64, 69], [1101, 59, 64]], 18)
    for (let j = 0; j < 5; j++)
      fore.loft(j % 2 ? 0x922634 : 0xb33842,
        [[847 + 28 * j, 51 + j * 2, 55 + j * 2], [871 + 28 * j, 51 + j * 2, 55 + j * 2]], 18)
    fore.loft(pearl, [[768, 46, 54], [780, 57, 62], [830, 62, 68], [854, 59, 63], [862, 55, 60]], 18)
    fore.loft(0x3b4684, [[809, 62, 67], [828, 64, 70]], 18)
    fore.ball(gold, [s * 62, 818, 0], [7, 11, 13])
    pouch(pelvis, red, [s * 147, 969, 68], [87, 122, 62], 0.97 * s, 0x721325)
    pouch(pelvis, 0xb52133, [s * 118, 981, -92], [89, 76, 46], 2.42 * s, 0x6e1d2c)
    thigh.loft(carbon, [[467, 63, 71], [501, 73, 78], [659, 80, 88], [702, 77, 95], [733, 78, 98]], 20)
    thigh.box(0x262830, [0, 633, 71], [131, 125, 46], 16, [-0.05, 0, 0])
    shin.loft(carbon, [[174, 48, 56], [232, 56, 63], [320, 62, 82, 0, -10], [352, 67, 91, 0, -7],
      [400, 78, 99, 0, -10], [500, 72, 85], [548, 64, 79]], 18)
    shin.box(0x2a2a33, [0, 456, 72], [139, 127, 51], 18)
    shin.loft(0xc12332, [[96, 56, 66], [158, 56, 64], [201, 61, 66], [213, 57, 64]], 18)
    // Vented jaw pieces hinge on the rim of the hood.
    t.tube(steel, [[0, 1366, 129, 5, 7], [s * 51, 1397, 114, 43, 13], [s * 90, 1439, 81, 47, 13],
      [s * 106, 1459, 21, 47, 14]], 1, 12, { axis: [0, 1, 0], square: 0.35 })
    for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
      const u = j * 25 + k * 3
      t.ball(0x263341, [s * (41 + u), 1386 + k * 28 + j * 18, 133 - u * 0.59], [7, 10, 5], [0, s * 0.4, 0], 10)
    }
    t.ball(0x89919e, [s * 108, 1451, 42], [13, 16, 14])
  }
  t.box(0x8c94aa, [0, 1388, 129], [32, 69, 22], 7)
}

function mask({ shape }, layer) {
  if (layer !== 'under') return
  shape('M-7 -5 L-67 -33 L-126 -16 L-75 3 L-95 12 L-57 11 L-71 27 L-16 14 L0 23 L16 14 L71 27 L57 11 L95 12 L75 3 L126 -16 L67 -33 L7 -5Z', '#18151f')
}

function grenade({ h, t, pelvis, limbs }, d) {
  belt(pelvis, 0x314335, 0xb9532d, 985, 61, 166, 113)
  t.tube(d.skin, [[0, 1431, 27, 108, 57], [0, 1397, 84, 94, 27], [0, 1333, 110, 58, 17], [0, 1269, 114, 3, 6]], 1, 14)
  for (const { s, arm, thigh, shin, fore, hand } of limbs) {
    for (const z of sides)
      t.tube(orange, [[s * 126, 989, 51 * z, 26, 11], [s * 78, 1080, 76 * z, 27, 10],
        [0, 1220, 111 * z + s * 2, 28, 10], [-s * 92, 1360, 101 * z, 30, 11],
        [-s * 113, 1416, 42 * z, 26, 8]], 1, 10, { square: 0.34 })
    t.tube(steel, [[s * 113, 1330, 107, 32, 14], [s * 124, 1447, 77, 36, 23],
      [s * 116, 1472, 0, 36, 22], [s * 114, 1457, -75, 34, 21],
      [s * 106, 1323, -112, 31, 12]], 1, 12, { square: 0.38, axis: [1, 0, 0] })
    for (let j = 0; j < 3; j++)
      t.ball(carbon, [s * (117 + 3 * j), 1350 + 36 * j, 117 - 9 * j], [10, 11, 8])
    arm.loft(0x8e331e, [[1115, 56, 65], [1151, 58, 67]], 20)
    arm.loft(carbon, [[1028, 52, 56], [1118, 56, 64]], 20)
    fore.loft(0x12231e, [[764, 78, 94], [811, 107, 119], [938, 116, 127], [1022, 98, 106], [1077, 75, 82]], 24)
    for (let j = 0; j < 3; j++) {
      const r = [109, 117, 109][j], y = 828 + j * 80
      for (let k = 0; k < 9; k++) {
        const a = tau * k / 9
        fore.box(j === 1 ? 0x255039 : 0x244832, [Math.sin(a) * r, y, Math.cos(a) * (r + 10)],
          [r * 0.65, 70, 31], 6, [0, a, 0])
      }
    }
    for (const y of [768, 1050])
      fore.loft(steel, [[y - 17, 91, 98], [y - 9, 103, 110], [y + 15, 100, 107]], 20)
    fore.tube(steel, [[s * 72, 774, 0], [s * 152, 798, 0], [s * 196, 965, -13],
      [s * 173, 1127, -18], [s * 125, 1230, -15]], 17, 8, { square: 0.31 })
    fore.ball(carbon, [s * 153, 803, 16], [12, 12, 6])
    fore.loop(steel, [s * 120, 1134, -13], 37, 36, 6)
    hand.box(orange, [s * 20, -47, 3], [33, 68, 75], 9)
    pouch(pelvis, 0x36473a, [s * 153, 984, -42], [77, 85, 49], 1.85 * s)
    thigh.tube(0x334d40, [[s * 49, 968, 74], [s * 46, 821, 105],
      [s * 42, 708, 85], [s * 79, 660, 50]], 16, 8, { square: 0.25 })
    thigh.loft(0x314636, [[642, 93, 111], [691, 97, 114]], 20)
    shin.loft(carbon, [[112, 53, 64], [248, 62, 72], [384, 85, 99], [445, 89, 98]], 20)
    for (let j = 0; j < 4; j++) shin.ball(orange, [s * 23, 175 + j * 58, 67 + j * 9], [7, 7, 6], null, 8)
    shin.loft(steel, [[452, 49, 22, 0, 73], [487, 73, 37, 0, 72], [548, 66, 36, 0, 64], [588, 32, 25, 0, 63]], 7)
    for (const k of sides) shin.ball(0x793226, [k * 32, 532, 102], [9, 12, 6], null, 8)
    // Two independent black and vermilion sawtooth fans behind the mask.
    for (let j = 0; j < 5; j++) {
      const x = [165, 253, 215, 247, 191][j], y = [210, 201, 109, 61, -8][j]
      for (const border of [true, false]) {
        const f = border ? 1 : 0.83
        const z = -49 - j * 3 + (border ? 0 : 10)
        h.lock(border ? orange : carbon, [[s * 75, 6, z, 44 * f, 10],
          [s * 128, y * 0.28, z, 36 * f, 9], [s * (100 + (x - 100) * f), y * f, z - 15]])
      }
    }
  }
}

function burn({ shape }, layer) {
  if (layer === 'under') shape('M21 -65 Q44 -85 88 -55 Q125 -35 97 13 L87 9 L80 22 L72 21 L61 32 L53 29 L39 32 L32 24 L20 20 L21 12 L11 5 L16 -11 L10 -18Z', '#a04a3a')
}
function dual({ t, pelvis, limbs }) {
  collar(t, night, 89, 0x292b46, 101, 94, 1377)
  belt(pelvis, 0xd0b484, 0xefd5a7, 996, 74, 161, 109)
  t.box(0x4c5370, [0, 1297, -105], [220, 201, 57], 13)
  t.box(0x777f92, [0, 1298, -134], [171, 148, 18], 6)
  for (let j = 0; j < 5; j++) {
    t.loop(steel, [0, 1383 + j * 19, 0], 109, 98, 5, 'xz')
    t.box(night, [0, 1381 + j * 19, 103], [65, 21, 10])
  }
  for (const { s, arm, fore, shin } of limbs) {
    t.tube(0x8b8896, [[s * 128, 1211, 74], [s * 124, 1320, 97],
      [s * 108, 1419, 48], [s * 109, 1427, -60], [s * 110, 1257, -109]], 22, 10, { square: 0.26 })
    t.box(0xb5b9c4, [s * 122, 1330, 98], [53, 91, 29], 6)
    for (let j = 0; j < 3; j++)
      t.box(0x56596c, [s * 122, 1303 + 20 * j, 114], [39, 6, 4])
    arm.loft(0x384675, [[1152, 60, 66], [1192, 63, 72]], 18)
    fore.loft(0xe6e0d3, [[829, 46, 53], [927, 51, 55], [975, 54, 63]], 18)
    fore.box(steel, [s * 46, 863, 5], [31, 122, 71], 6)
    for (let j = 0; j < 3; j++) fore.loft(0x818190, [[839 + j * 39, 55, 61], [848 + j * 39, 56, 62]], 14)
    shin.loft(0xc1bcb2, [[360, 78, 91, 0, -12], [382, 81, 94, 0, -12], [405, 80, 89, 0, -7]], 20)
    shin.tube(0xaaa69c, [[0, 127, 57], [0, 214, 51], [0, 332, 73], [0, 378, 82]], 4)
    pouch(pelvis, 0xc7ab7d, [s * 85, 997, 100], [70, 77, 28], s * 0.36, gold)
    pouch(pelvis, 0x7f8294, [s * 171, 913, 27], [114, 117, 69], s * 1.27, night)
  }
}

const rose = 0xee94ae, shell = 0xffedef, coral = 0xd45e88
function gravity({ h, t, pelvis, limbs }, d) {
  collar(t, rose, 45, coral, 98, 88)
  t.loft(shell, [[1034, 78, 19, 0, 97], [1120, 58, 18, 0, 89], [1188, 92, 21, 0, 86],
    [1240, 151, 54, 0, 66], [1307, 146, 49, 0, 72], [1376, 94, 39, 0, 76],
    [1405, 96, 27, 0, 77]], 24)
  t.tube(rose, [[0, 1380, 123], [0, 1310, 125], [0, 1209, 117], [0, 1133, 111], [0, 1015, 116]], 8)
  for (let i = 0; i < 2; i++) t.ball(coral, [0, 1364 - 57 * i, 127], [16, 16, 12])
  belt(pelvis, shell, null, 998, 90, 179, 134)
  gem(pelvis, rose, [0, 996, 139], 46, coral, 12)
  for (const { s, arm, fore, shin, foot } of limbs) {
    // Open arc over the ears leaves the face and cheek marks unobstructed.
    h.tube(shell, [[s * 112, -20, 20], [s * 129, 34, -8], [s * 112, 120, -12],
      [s * 66, 171, 3], [0, 189, 10]], 12, 10)
    h.tube(rose, [[s * 123, 2, 22], [s * 142, 64, -4], [s * 132, 131, -8],
      [s * 99, 172, -9], [s * 60, 179, -4]], 9, 10)
    h.tube(shell, [[s * 123, -19, 43, 21, 13], [s * 129, 5, 6, 35, 19],
      [s * 134, 19, -65, 32, 17], [s * 118, 37, -107, 9, 11]], 1, 12, { axis: [0, 1, 0], square: 0.48 })
    h.ball(rose, [s * 141, 3, -14], [13, 27, 23])
    h.tress(d.hair, [[s * 75, 103, 58, 24, 18], [s * 95, 3, 62, 19, 17],
      [s * 88, -88, 64, 20, 14], [s * 61, -132, 67, 13, 9], [s * 35, -125, 71]])
    h.tress(d.hair, [[s * 100, 53, 39, 22, 17], [s * 108, -36, 49, 19, 14],
      [s * 96, -92, 53, 13, 10], [s * 62, -104, 63]])
    t.tube(shell, [[s * 56, 1376, 85], [s * 114, 1414, 32], [s * 141, 1413, -25],
      [s * 122, 1335, -87]], 34, 12)
    arm.loft(shell, [[1213, 61, 74], [1324, 79, 83], [1370, 76, 79], [1405, 53, 61], [1415, 20, 30]], 20)
    for (let i = 0; i < 3; i++) arm.loft(rose, [[1173 + i * 19, 65, 73], [1188 + i * 19, 66, 74]], 20)
    fore.loft(rose, [[790, 67, 78], [820, 99, 106], [854, 101, 112], [891, 73, 85], [901, 52, 64]], 28)
    fore.loop(shell, [0, 847, 0], 107, 119, 14, 'xz')
    fore.loop(coral, [0, 807, 0], 86, 89, 9, 'xz')
    fore.tube(rose, [[s * 89, 845, 32], [s * 120, 815, 52],
      [s * 125, 774, 61], [s * 81, 754, 49], [s * 53, 801, 24]], 12)
    shin.loft(shell, [[66, 73, 118, 0, 27], [109, 84, 116, 0, 15],
      [170, 83, 102], [318, 98, 115, s * 12, -19],
      [384, 96, 118, s * 11, -21], [458, 74, 94], [511, 60, 77]], 26)
    shin.ball(rose, [0, 482, 57], [74, 91, 66], [-0.25, 0, 0], 18)
    shin.ball(shell, [0, 499, 80], [57, 83, 49], [-0.29, 0, 0], 16)
    foot.loft(shell, [[20, 70, 142, 0, 59], [60, 76, 146, 0, 57],
      [94, 73, 127, 0, 33], [138, 72, 98, 0, 16]], 24)
    foot.loft(coral, [[0, 65, 134, 0, 63], [15, 76, 147, 0, 60], [39, 75, 145, 0, 60]], 24)
    pelvis.ball(shell, [s * 150, 973, 22], [62, 69, 93])
    pelvis.ball(coral, [s * 147, 971, 94], [13, 14, 11])
  }
}

function engine({ h, t, limbs, pelvis }) {
  spectacles(h, 0x5f6775, { width: 36, height: 18 })
  h.loft(pearl, [[-126, 37, 28, 0, 53], [-107, 72, 62, 0, 42], [-73, 94, 79, 0, 39],
    [-51, 97, 85, 0, 35]], 20, { square: 0.58, cap: false })
  for (let row = 0; row < 3; row++) {
    const x = 68 - row * 10, y = -63 - row * 19
    for (const s of sides) h.ball(night, [s * x, y, 110 - row * 3], [6, 5, 6], null, 9)
  }
  collar(t, night, 78, 0x415073, 117, 98)
  t.loft(pearl, [[1214, 135, 111], [1245, 181, 122], [1328, 216, 136],
    [1398, 195, 113], [1429, 113, 97]], 18, { square: 0.74 })
  t.tube(steel, [[0, 1231, 121], [0, 1320, 138], [0, 1400, 116]], 5)
  for (let i = 0; i < 3; i++)
    t.loft(i === 0 ? 0x818898 : steel, [[1069 + i * 46, 153, 111], [1109 + i * 46, 166, 125]], 18)
  t.box(night, [0, 1143, 121], [56, 162, 28], 8)
  belt(pelvis, night, steel)
  for (const { s, arm, fore, thigh, shin } of limbs) {
    t.tube(0x6a7485, [[s * 61, 1198, 116], [s * 135, 1258, 96], [s * 209, 1360, 37]], 7)
    t.tube(pearl, [[s * 120, 1377, 46, 30, 22], [s * 191, 1420, 43, 33, 26],
      [s * 272, 1433, 21, 25, 24], [s * 339, 1484, -69, 17, 16],
      [s * 364, 1535, -136, 2, 2]], 1, 12, { square: 0.55 })
    for (let j = 0; j < 3; j++) {
      const y = 1370 - 62 * j
      t.tube(0x7d899b, [[s * 92, 1130, -94], [s * 163, y - 87, -113],
        [s * 204, y, -189], [s * 211, y + 11, -286]], 33, 12)
      t.ball(night, [s * 211, y + 14, -287], [27, 26, 4])
    }
    arm.ball(steel, [s * 40, 1334, 13], [51, 73, 79])
    arm.ball(night, [s * 85, 1329, 12], [15, 36, 35])
    arm.ball(gold, [s * 97, 1329, 14], [9, 24, 24])
    arm.loft(pearl, [[1136, 56, 68], [1252, 77, 88]], 16)
    fore.loft(pearl, [[838, 44, 51], [940, 61, 69], [1020, 72, 81], [1081, 67, 78]], 14)
    fore.tube(0x8b94a5, [[0, 843, 52], [0, 957, 74], [0, 1074, 79]], 5)
    thigh.loft(pearl, [[521, 73, 81], [640, 85, 90], [718, 80, 99]], 14)
    for (let j = -1; j < 2; j++)
      thigh.box(night, [j * 38, 635, 91 - Math.abs(j) * 11], [16, 101, 9], 2, [0, j * 0.41, 0])
    shin.loft(pearl, [[135, 57, 66], [237, 69, 81], [337, 89, 98, 0, -13], [430, 77, 86], [509, 67, 81]], 16)
    shin.ball(steel, [0, 504, 73], [58, 67, 38])
    shin.ball(gold, [0, 346, 80], [48, 63, 21])
    for (let j = 0; j < 4; j++) {
      const y = 274 + j * 48
      shin.tube(gold, [[s * 55, y, -24], [s * 101, y, -44], [s * 113, y, -118]], 22, 11)
      shin.ball(ink, [s * 113, y, -120], [16, 16, 5])
    }
  }
}

function victoryFace({ shape, line, dark, hollow, lip }, layer) {
  if (layer === 'under') {
    shape('M-116 -36 L-79 -20 L-24 -19 L0 -7 L24 -19 L79 -20 L116 -36 L69 16 L50 23 L25 20 L8 4 L0 27 L-8 4 L-25 20 L-50 23 L-69 16Z', dark)
    shape('M-78 18 L-51 29 L-60 47 L-39 64 L-50 84 L-81 43Z M78 18 L51 29 L60 47 L39 64 L50 84 L81 43Z', hollow)
  } else {
    line('M-12 5 L-6 21 L-9 39 L0 44 L8 39 L5 23 L12 7 M-72 30 L-56 44 L-46 58 L-43 84 M72 30 L56 44 L46 58 L43 84 M-11 93 L0 106 L12 93', lip, 1.6)
    for (let i = -4; i < 5; i++) line('M' + i * 10 + ' ' + (66 - i * i * 0.51) + ' l1 ' + (18 - Math.abs(i) * 2.6), hollow, 0.83)
  }
}

function symbol({ h, t, pelvis, limbs }, d) {
  belt(pelvis, lemon, null, 994, 70, 165, 119)
  for (const { s, arm, fore, thigh, shin } of limbs) {
    // The temple points follow the sweep of the two central forelocks.
    for (let j = 0; j < 7; j++) {
      const b = j * 12
      h.tress(tone(lemon, 1 - j * 0.049), [
        [s * 35, 96 - b, 54 - b, 23, 15], [s * 94, 102 - b, 28, 26, 23],
        [s * 122, 106 - b, -36, 22, 14], [s * 138, 146 - b * 1.6, -62 - b],
      ], [0, 1, 0])
    }
    // The two long forelocks fork upwards above the head.
    for (let j = 0; j < 3; j++) {
      const dh = j * 19
      h.tress(j === 0 ? lemon : 0xffdb4c,
        [[s * (8 + j * 14), 65, 89, 21, 21], [s * (39 + j * 17), 122, 99, 22, 20],
        [s * (91 + j * 16), 204 - dh, 89, 19, 16], [s * (141 + j * 12), 309 - dh, 73, 12, 9],
        [s * (162 + j * 14), 428 - dh * 2, 39]])
      h.tress(0xdf971b, [[s * 65, 89 - dh, -19, 51, 47], [s * 121, 80 - dh, -107, 33, 35],
        [s * 117, 81 - dh, -154, 20, 20], [s * 105, 66 - dh, -188]])
    }
    for (const z of sides) {
      for (const [c, y, offset, width] of [[red, 0, 0, 58], [paper, 10, 12, 39]]) {
        t.tube(c, [[0, 1202 + y, z * (129 + offset), width, 12],
          [s * 90, 1293 + y, z * (144 + offset), width, 12],
          [s * 170, 1341 + y, z * (95 + offset), width - 9, 10],
          [s * 205, 1384 + y, z * (32 + offset), width - 13, 12]], 1, 10, { square: 0.46 })
      }
      t.tube(red, [[0, 1233, z * 126], [s * 32, 1352, z * 121], [s * 71, 1425, z * 67]], 10)
    }
    arm.loft(red, [[1217, 70, 83], [1282, 77, 88], [1369, 69, 78]], 18)
    arm.loft(paper, [[1252, 77, 86], [1290, 79, 89]], 18)
    fore.loft(lemon, [[787, 43, 52], [900, 56, 64], [1018, 78, 88], [1072, 77, 86]], 18)
    fore.lock(lemon, [[s * 50, 901, 0, 45, 24], [s * 72, 1055, -20, 26, 42], [s * 104, 1167, -68]])
    for (const z of sides) {
      thigh.tube(red, [[s * 16, 931, z * 98, 59, 18], [s * 61, 806, z * 96, 47, 15], [s * 81, 725, 0, 28, 10]], 1, 10)
      thigh.tube(paper, [[s * 13, 955, z * 104, 50, 16], [s * 53, 844, z * 109, 38, 14], [s * 85, 743, z * 16, 16, 10]], 1, 10)
    }
    shin.loft(lemon, [[255, 59, 66, 0, -15], [318, 69, 87, 0, -17], [353, 69, 87, 0, -11]], 20)
    for (const [j, c] of [paper, red, d.pants].entries())
      shin.loft(c, [[344 + j * 27, 73, 87, 0, -8], [373 + j * 27, 73, 87, 0, -7]], 20)
    t.tube(red, [[s * 51, 1187, 104], [s * 82, 1122, 84], [s * 108, 1095, 60], [s * 110, 1024, 54]], 20)
    pelvis.tube(0xf5a022, [[s * 99, 1001, 104, 21, 16], [0, 936, 130, 23, 12]], 1, 8, { square: 0.46 })
  }
  t.loft(red, [[1399, 90, 81], [1432, 70, 71]], 18)
}

function erasure({ t, pelvis, limbs }) {
  belt(pelvis, 0x30313a, 0x97959d, 970, 58, 173, 114)
  t.loft(0x27282f, [[951, 142, 115], [989, 166, 126, 0, -7],
    [1044, 191, 140], [1132, 162, 121], [1294, 192, 124], [1391, 203, 119]], 32,
    { folds: 9, seam: 0.053 })
  for (let j = 0; j < 7; j++) {
    const r = 231 - j * 17
    const band = []
    for (let k = 0; k <= 39; k++) {
      const a = Math.PI + k * tau / 39
      band.push([r * Math.sin(a), 1323 + 24 * j + 31 * Math.sin(a + j * 2.9)
        - 28 * Math.cos(a) + Math.sin(5 * a + j * 1.43) * 6,
        Math.cos(a) * (r * 0.41 + 86), 39, 20])
    }
    t.tube(tone(0xbdb6b0, 0.64 + j * 0.055), band, 1, 10, { axis: [0, 1, 0], square: 0.62, cap: false })
  }
  for (const { s, fore } of limbs) {
    for (let j = 0; j < 2; j++)
      pouch(pelvis, 0x757582, [s * (63 + j * 69), 945, 109 - j * 20], [48, 88, 28], s * (0.25 + j * 0.5), ink)
    fore.loft(0x171923, [[796, 42, 51], [843, 46, 57]], 18)
    t.tube(0xa89f9a, [[s * 85, 1354, -132, 31, 12], [s * 124, 1261, -149, 29, 9],
      [s * 66, 1177, -164, 28, 9], [s * 43, 1052, -171, 30, 10], [s * 104, 937, -211, 27, 4]], 1, 10, { square: 0.36 })
  }
}

const leaf = 0x29884a, flax = 0xe9d495
function frog({ h, t, limbs, pelvis }, d) {
  belt(pelvis, flax, null, 996, 66, 166, 117)
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.42
    pelvis.ball(ink, [168 * Math.sin(a), 999, 120 * Math.cos(a) + 3], [12, 12, 12])
  }
  collar(t, flax, 25, 0x705129)
  h.loop(flax, [0, 96, -5], 133, 144, 15, 'xz')
  // Low gathered bow and loose tail.
  h.tube(d.hair, [[0, 72, -79, 97, 69], [0, -157, -149, 85, 58],
    [0, -421, -175, 72, 45], [0, -566, -196, 53, 39], [0, -692, -225, 91, 29]], 1, 15)
  h.tress(d.hair, [[0, 131, 69, 48, 25], [0, 81, 115, 46, 21], [4, 32, 123, 25, 12], [6, -21, 105]])
  for (const { s, fore, shin, foot, thigh } of limbs) {
    h.tube(d.hair, [[s * 46, -521, -218, 29], [s * 138, -431, -194, 30],
      [s * 219, -405, -170, 27], [s * 187, -498, -185, 26], [s * 42, -542, -222, 23]], 16, 9)
    h.tress(d.hair, [[s * 66, 92, 55, 46, 27], [s * 96, 23, 63, 32, 19],
      [s * 91, -98, 64, 23, 17], [s * 95, -196, 49]])
    h.ball(0xb48644, [s * 64, 126, 89], [59, 59, 63], null, 18)
    gem(h, 0x176334, [s * 64, 124, 143], 40, flax, 14)
    h.loop(pearl, [s * 64, 124, 155], 44, 44, 4)
    t.tube(ink, [[s * 61, 1030, 91, 29, 18], [s * 47, 1175, 96, 23, 14],
      [s * 60, 1290, 111, 29, 15], [s * 103, 1408, 84, 27, 14]])
    t.tube(lemon, [[s * 39, 1034, 105], [s * 24, 1165, 107],
      [s * 33, 1297, 122], [s * 75, 1390, 94]], 4)
    fore.loft(flax, [[799, 56, 65], [840, 71, 76], [909, 74, 83]], 18)
    fore.box(leaf, [s * 47, 863, 51], [66, 81, 58], 8, [0, s * 0.52, 0])
    thigh.loft(leaf, [[756, 86, 103], [889, 89, 104], [936, 83, 99]], 22)
    thigh.tube(flax, [[0, 755, 106], [0, 632, 78], [0, 512, 73]], 3)
    shin.tube(flax, [[0, 511, 71], [0, 393, 64], [0, 313, 64], [0, 179, 50]], 3)
    shin.ball(leaf, [0, 153, -49], [54, 64, 41])
    foot.loft(leaf, [[1, 62, 131, 0, 61], [28, 75, 135, 0, 61], [52, 63, 127, 0, 53],
      [104, 55, 75, 0, 19], [143, 46, 58]], 20)
    for (let k = -1; k <= 1; k++) {
      foot.tube(0x1f693b, [[k * 19, 81, 68, 15], [k * 41, 53, 152, 21], [k * 56, 27, 221, 21]], 1, 10)
      foot.ball(leaf, [k * 58, 24, 224], [31, 24, 42], null, 12)
    }
  }
}

export const cast = [
  {
    id: 'izuku-midoriya', bangs: cuts.deku, name: 'Izuku Midoriya', role: 'Deku · Class 1-A', cm: 166, build: 0.96, skin: 0xffd5af,
    hair: 0x0d3429, volume: 1.095, spikes: 70, coils: true, sweep: -0.42, length: 54, headSize: 1.086, chin: 0.96, nose: 0.7,
    face: { shout: 21, iris: 0x1b7c53, height: 19, width: 31, size: 10.5, space: 42, tilt: 0.1, browY: 29, fierce: 0.15, smile: 6, mouth: 31, teeth: 11, mouthY: 64 },
    top: ocean, pants: 0x115f64, glove: 0xf6f4e4, shoe: 0xc42336, sole,
    shoes: { laces: carbon, cuff: 0x9f202e }, curlHand: 0.73, armOut: 0.074, bend: 0.22, spread: 0.066, tucked: 483, stance: 1.045,
    paint: freckles, detail: airForce,
  },
  {
    id: 'katsuki-bakugo', bangs: cuts.dynamight, name: 'Katsuki Bakugo', role: 'Dynamight · Class 1-A', cm: 172, skin: 0xf7bf9f, hair: 0xffe0a4,
    tufts: {
      edge: [
        [-175, 5], [-153, 35, 57], [-195, 49, -77], [-167, 72], [-183, 101, 44],
        [-153, 132], [-131, 172, -41], [-99, 169, 69], [-86, 217], [-47, 196, 63], [-27, 234],
        [12, 201, 51], [47, 213], [55, 198, -88], [116, 198], [108, 158, 86], [167, 155],
        [155, 111], [193, 99, -39], [168, 75, 41], [197, 54], [154, 41, 61], [158, 7],
      ],
      back: [[199, -115], [166, -171, -15, 11], [103, -218, 23], [24, -218, 14, 11], [-57, -188], [-102, -125, -4, 7]], width: 23, lean: 0.15, scatter: 1.35,
    },
    spikes: 76, volume: 1.06, length: 66, sweep: 0.11, chin: 1.04, jaw: 0.97, bangY: -7, headSize: 1.016,
    face: { shout: 23, iris: 0xe42a16, width: 27, height: 9, size: 6.8, tilt: 0.24, fierce: 0.18, browY: 17,
      brows: 0xb19062, smile: -2, mouth: 18, lash: 2.5 },
    top: carbon, pants: 0x292931, baggy: 0.7, tucked: 435, stance: 1.13, glove: 0x272633, shoe: carbon, sole: orange,
    shoes: { toe: orange }, sleeve: 'none', armOut: 0.163, bend: 0.28, spread: 0.103, curlHand: 0.94,
    paint: mask, detail: grenade,
  },
  {
    id: 'shoto-todoroki', bangs: cuts.halves, name: 'Shoto Todoroki', role: 'Shoto · Class 1-A', cm: 176, build: 0.98, hair: 0xf3f4f6,
    split: 0x872734, skin: 0xffcfac, volume: 1.01, length: 86, bangY: -9, jaw: 0.95, chin: 1.025, headWidth: 0.967,
    face: { iris: 0x606879, right: 0x14bebe, height: 9.5, width: 25.5, size: 9, tilt: 0.06, browY: 16,
      brows: 0x572c30, smile: -1, mouth: 14, lash: 2.2, matte: true },
    top: 0x273462, pants: 0x232951, baggy: 0.51, sleeve: 'rolled', shoe: 0xeae9e3, sole: 0xa39e94,
    bootY: 392, curlHand: 0.35, paint: burn, detail: dual,
  },
  {
    id: 'ochaco-uraraka', bangs: cuts.bob, crownFit: 0.89, name: 'Ochaco Uraraka', role: 'Uravity · Class 1-A', cm: 156, body: 'f', skin: 0xffd7bc, spread: 0.025,
    hair: 0x763d2a, volume: 1.125, headSize: 1.11, fringe: 'parted', part: -38, curl: -18,
    length: 113, jaw: 1.022, chin: 0.91, nose: 0.58,
    face: { smirk: 1.4, lipTint: 0.06, iris: 0x69382d, width: 29, height: 20, size: 12, tilt: 0.03, browY: 33,
      brow: 5, lashes: true, blush: 0.85, mouthY: 61, mouth: 26, smile: 8, teeth: 8 },
    top: 0x163542, pants: 0x163542, shoe: shell, sole: coral, armOut: 0.121,
    stance: 1.18, bend: 0.17, detail: gravity,
  },
  {
    id: 'tenya-ida', bangs: cuts.engine, name: 'Tenya Ida', role: 'Ingenium · Class 1-A', cm: 179, build: 1.07, stance: 1.205, armOut: 0.082, hair: 0x202440,
    fringe: 'parted', part: 34, length: 67, volume: 0.992, jaw: 1.04, chin: 1.036, bangY: 14,
    face: { iris: 0x384068, width: 24, height: 11, size: 7.4, tilt: 0.096,
      brow: 6, browY: 22, fierce: 0.31, smile: -4, mouth: 21 },
    top: night, pants: night, shoe: pearl, sole: 0x767b8a, glove: night,
    shoes: { cuff: steel }, detail: engine,
  },
  {
    id: 'all-might', name: 'All Might', role: 'Pro hero · U.A. faculty', cm: 220, build: 1.43, bulk: 1.66, leg: 1.29, depth: 1.25,
    athletic: 1.44, waist: 0.935, armOut: 0.232, bend: 0.52, stance: 1.12, spread: 0.127, handSize: 1.24, curlHand: 1,
    skin: 0xebb380, hair: lemon, fringe: 'none', headSize: 0.945, jaw: 1.14, chin: 1.2, nose: 1.3,
    length: 68, spikes: 0, hairline: 81, crownFit: 0.94, face: { smirk: 2.5, iris: 0x2be6ff, size: 5.6, pupil: 0.32, width: 31, height: 10,
      sclera: '#363349', brows: lemon, tilt: 0.23, browY: 16, brow: 7, heavy: true, smile: 12, mouth: 58, mouthY: 63, teeth: 22 },
    top: 0x203782, pants: 0x17245a, shoe: lemon, sole, glove: lemon, bootY: 347,
    paint: victoryFace, detail: symbol,
  },
  {
    id: 'shota-aizawa', bangs: cuts.eraser, name: 'Shota Aizawa', role: 'Eraser Head · Homeroom teacher', cm: 183, build: 0.96, chin: 1.037,
    hair: 0x201d27, length: 236, part: -8, fringe: 'parted', sideStart: 0.86, wave: 1.18, curl: 15,
    face: { smirk: -1.6, iris: 0x2d252e, size: 6.7, width: 26, height: 7, tilt: 0.11,
      browY: 17, fierce: 0.1, lash: 2.2, matte: true, tired: true, stubble: true, mouth: 24, smile: -1 },
    top: 0x22252a, pants: 0x282930, drape: 0.82, baggy: 0.84, tucked: 278, stance: 1.086,
    shoe: 0x161925, bootY: 247, shoes: { cuff: 0x272636 }, detail: erasure,
  },
  {
    id: 'tsuyu-asui', name: 'Tsuyu Asui', crownFit: 0.9, role: 'Froppy · Class 1-A', cm: 150, body: 'f', hair: 0x17352a, chin: 0.9,
    headSize: 1.108, volume: 1.067, nose: 0.35, length: 182, fringe: 'none',
    face: { iris: 0x1c1a1c, width: 28, height: 24, size: 12.5, roundness: 0.68, pupil: 0.86,
      space: 37, tilt: 0.04, lash: 1.95, browY: 31, brow: 1.6, matte: true, smile: 6, mouth: 44, mouthY: 58 },
    top: leaf, pants: ink, hips: leaf, glove: flax, handSize: 1.3, armOut: 0.084, stance: 1.12,
    shoe: leaf, sole: 0x224c32, detail: frog,
  },
]
