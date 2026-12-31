import { tau } from '../../../shared/cast/sculpt.js'
import { collar, gold, steel } from '../../../shared/cast/tailor.js'

export function schoolHood({ t, limbs }) {
  for (const { s, shin, foot } of limbs) {
    t.tube(0xbc3b40, [[s * 14, 1401, 115], [s * 75, 1440, 87],
      [s * 134, 1462, 7], [s * 121, 1464, -69], [s * 64, 1460, -108]], 5)
    t.loop(0x3d1c2a, [s * 54, 1413, 110], 9, 10, 3, 'xy', 12)
    t.tube(0x4f1f2a, [[s * 54, 1413, 112], [s * 59, 1392, 117],
      [s * 66, 1377 + s * 4, 118]], 4)
    t.box(0xbf693d, [s * 66, 1377 + s * 4, 118], [11, 15, 10], 2, [0, 0, s * 0.3])
    shin.loft(0xa12d36, [[149, 55, 64], [154, 56, 66], [182, 56, 65], [186, 53, 62]], 22)
    foot.tube(0xb7393d, [[-50, 43, 103, 15, 6], [-39, 62, 108, 16, 6],
      [0, 76, 107, 16, 6], [39, 62, 108, 16, 6], [50, 43, 103, 15, 6]], 1, 9,
    { axis: [0, 0, 1], square: 0.45 })
  }
}

export function guard({ limbs }, { stride, breath, air, gesture }) {
  const weight = (1 - stride) * (1 - air) * (1 - gesture)
  for (const { s, arm, elbow, hand } of limbs) {
    arm.rotation.x += (0.12 - s * 0.06) * weight
    elbow.rotation.x -= (0.32 - s * 0.15 + 0.046 * breath) * weight
    hand.rotation.y = s * (0.23 + 0.08 * breath) * weight
  }
}

export function jacket({ t, skirt, limbs }, { top }) {
  const violet = 0x48405e
  skirt.loft(top, [[866, 181, 132], [875, 184, 134], [921, 187, 132],
    [977, 173, 117], [1026, 159, 110], [1090, 149, 103]], 32, { square: 0.68 })
  t.loft(top, [[1020, 160, 111], [1078, 151, 106], [1120, 154, 107],
    [1224, 174, 113], [1308, 189, 118], [1370, 187, 109], [1412, 137, 95],
    [1436, 95, 83]], 32, { square: 0.76, folds: 8, seam: 0.014 })
  collar(t, top, 57, violet, 115, 108)
  skirt.tube(0x181525, [[21, 870, 134], [20, 923, 133], [19, 975, 118], [18, 1041, 110]], 4)
  t.tube(0x181525, [[18, 1032, 111], [17, 1090, 107], [15, 1221, 115],
    [14, 1318, 119], [12, 1384, 106], [11, 1421, 109], [12, 1462, 109]], 4)
  for (const { s, arm, fore, shin } of limbs) {
    t.tube(violet, [[s * 18, 1341, 117, 1], [s * 102, 1360, 105, 4],
      [s * 159, 1374, 76, 3], [s * 186, 1379, 21, 1]], 1)
    arm.loft(top, [[1040, 48, 61], [1089, 59, 68], [1113, 66, 72, s * 5],
      [1141, 56, 63], [1250, 63, 75]], 20, { folds: 6, seam: 0.042 })
    fore.loft(top, [[782, 42, 48], [812, 43, 50], [855, 53, 58], [899, 49, 57],
      [989, 59, 63], [1034, 62, 71, -s * 4], [1094, 54, 61]], 20, { folds: 6, seam: 0.04 })
    shin.loft(top, [[137, 46, 56], [169, 52, 58, s * 3], [193, 46, 54],
      [226, 54, 62, -s * 5, -6], [291, 55, 67, 0, -12]], 20, { folds: 6, seam: 0.04 })
  }
}

// Gather the blindfold behind the ears and dip the lower edge on the nose.
// All folds use the same moving surface so the uncover morph carries them.
export function wrap(h, battle) {
  const start = h.start(), n = 48
  const rows = [[-30, 1, 0x15131d], [-23, 4, 0x23202d], [-9, 5, 0x15131d],
    [-4, 7, 0x282532], [4, 5, 0x14121d], [20, 8, 0x231f2c], [31, 7, 0x161521],
    [43, 9, 0x302b3a], [48, 7, 0x161521]]
  for (const [y, r, colour] of rows) {
    for (let j = 0; j < n; j++) {
      const a = tau * j / n, c = Math.cos(a), s = Math.sin(a)
      const crease = 5 * Math.sin(a * 2 + y / 19) * (1 - c * 0.4)
      const v = y * (0.81 + c * 0.15) + 24 * (1 - c) + crease
      h.vertex((108 + r) * s, v, (c > 0 ? 115 + r : 143 + r) * c, colour)
    }
  }
  h.link(start, n, rows.length, false)
  if (battle) h.fold(start, (x, y, z) => [x * 1.085, 68 + y * 0.44, z + 2])
}

export function summerUniform({ t, limbs }, { top }) {
  const piping = 0x94a2b1
  collar(t, top, 49, piping, 91, 86)
  t.loft(top, [[948, 156, 106], [966, 164, 115], [995, 185, 125], [1035, 177, 120],
    [1111, 157, 107], [1239, 172, 114], [1325, 187, 116], [1380, 178, 104],
    [1410, 141, 94], [1424, 86, 82]], 28, { square: 0.76, folds: 7, seam: 0.022 })
  t.tube(piping, [[111, 977, 104], [118, 1023, 101], [109, 1114, 90], [123, 1225, 91],
    [141, 1335, 86], [129, 1386, 80], [64, 1412, 90], [58, 1455, 72]], 2.5)
  t.tube(piping, [[-65, 1246, 113, 0.6], [4, 1255, 116, 2],
    [69, 1281, 111, 2], [113, 1324, 100, 1]], 2)
  for (const [x, y, z] of [[104, 1345, 101], [40, 1431, 80]]) {
    t.ball(0x976427, [x, y, z], [12, 12, 7])
    t.loop(gold, [x, y, z + 6], 8, 8, 2, 'xy', 12)
  }
  for (const { s, arm, fore } of limbs) {
    arm.loft(top, [[1032, 66, 75], [1074, 83, 86], [1121, 71, 84], [1222, 69, 81],
      [1329, 76, 82], [1376, 68, 73, -s * 9]], 22, { folds: 7, seam: 0.055 })
    fore.loft(top, [[921, 53, 61, 0, 0, piping], [932, 61, 70], [956, 64, 74],
      [968, 60, 71], [994, 78, 87], [1034, 84, 89, -s * 4], [1102, 66, 76]], 24, { folds: 7, seam: 0.061 })
    t.tube(0xd9e0e7, [[s * 7, 956, 110], [s * 15, 902, 125],
      [s * 13, 866 + 8 * s, 128]], 4)
  }
  const path = [[-174, 1025, 45], [-153, 1110, 59], [-141, 1146, 81], [-134, 1250, 92],
    [-112, 1377, 96], [-110, 1416, 77], [-109, 1426, 42], [-115, 1427, -41], [-130, 1397, -118], [-125, 1374, -177]]
  t.tube(0x424f56, path.map((p) => [...p, 17, 5]), 1, 10, { axis: [1, 0, 0], square: 0.35 })
  t.box(steel, [-136, 1223, 95], [41, 9, 12], 2)
}
