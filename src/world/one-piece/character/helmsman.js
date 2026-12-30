import { coils } from './pirate-gear.js'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { pearl, ink } from '../../../shared/cast/tailor.js'
import { cape } from '../../../shared/cast/layers.js'
import { sandals } from '../../../shared/cast/eastern.js'
import { medallion } from './pirate-gear.js'

const sea = 0x89badf, hair = 0x191421, orange = 0xe69c20, flame = 0xcb4e24

function helm({ t, h, skirt, cloak, limbs }, d) {
  h.loft(hair, [[62, 101, 99, 0, -16], [99, 108, 117, 0, -12],
    [129, 92, 104, 0, -15], [148, 53, 59, 0, -17]], 28)
  for (const s of sides) {
    h.tube(0xbf9a55, [[s * 8, 86, 106], [s * 11, 122, 79], [s * 14, 149, 35], [s * 14, 152, -39]], 3.4)
    h.lock(sea, [[s * 87, 4, -13, 32, 20], [s * 109, 7, -12, 21, 16], [s * 137, 41, -13]])
    h.tube(pearl, [[s * 48, -72, 59, 16], [s * 52, -56, 78, 10], [s * 54, -29, 83, 1]], 1, 11)
    h.tube(0xdec999, [[s * 21, 16, 106], [s * 53, 29, 96], [s * 65, 43, 86],
      [s * 59, 54, 89], [s * 43, 47, 94], [s * 49, 39, 94]], 6, 8)
    h.tube(0x654838, [[s * 69, -17, 64], [s * 89, -21, 49], [s * 108, -5, 23]], 3, 6)
    for (let j = 0; j < 8; j++) {
      const y = 53 - j * 22
      const at = [s * (92 + j * 3), y, -46]
      h.ball(hair, at, [36, 38, 51], null, 13)
      coils(h, 0x2d2337, at, 41, [s, -0.03, 0.71], j, 2)
      coils(h, 0x211c31, at, 39, [s, -0.13, -0.79], j + 11, 2)
    }
    t.ball(d.skin, [s * 73, 1291, 86], [102, 104, 65], null, 18)
    h.tress(hair, [[s * 5, -101, 66, 12, 10], [s * 12, -122, 63, 16, 13], [s * 4, -152, 59]])
  }
  h.ball(hair, [0, -13, -86], [104, 111, 61], null, 21)
  t.loft(sea, [[1321, 103, 94], [1417, 84, 81], [1484, 63, 78]], 23)
  h.ball(sea, [0, -24, 96], [23, 19, 19])
  for (let j = -5; j <= 5; j++) {
    const x = j * 16, z = 93 - x * x * 0.0041
    h.tress(tone(hair, 1.24 + 0.14 * Math.cos(j * 1.81)),
      [[x, 71, z - 9, 9, 7], [x * 0.83, 108, z - 11, 13, 7],
        [x * 0.53, 136, 34, 11, 8], [x * 0.18, 157, -31, 3, 3]], [1, 0, -x * 0.005], 7)
  }
  h.ball(hair, [0, 161, -39], [32, 41, 33])
  h.loop(0xc59a5c, [0, 164, -39], 33, 35, 5, 'xz')
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7
    const at = [23 * Math.sin(a), 198 + 23 * Math.cos(a), -57]
    h.ball(hair, at, [22, 25, 28])
    coils(h, 0x292438, at, 27, [Math.sin(a) * 0.53, Math.cos(a) * 0.57, 1], i, 2)
  }
  const fold = { folds: 12, seam: 0.022 }
  t.loft(sea, [[1063, 161, 138], [1196, 195, 147], [1341, 171, 139], [1440, 97, 81]], 28)
  t.loft(orange, [[917, 252, 210], [1081, 241, 218], [1191, 222, 189], [1286, 191, 153]], 32, fold)
  for (const s of sides) {
    t.tube(orange, [[s * 81, 1411, 56, 47, 42], [s * 131, 1341, 88, 63, 59],
      [s * 93, 1259, 156, 61, 37], [0, 1162, 196 + s * 12, 62, 39],
      [-s * 194, 1021, 117, 53, 49]], 1, 14)
    t.tube(0xf9b636, [[s * 70, 1408, 103], [s * 104, 1337, 129],
      [s * 68, 1265, 190], [0, 1196, 227 + s * 11]], 5)
  }
  t.loft(0x456238, [[929, 268, 229], [976, 269, 239], [997, 261, 234]], 34)
  t.box(0x415632, [0, 969, 237], [46, 44, 42], 11)
  for (const s of sides) {
    t.tube(0x435d39, [[s * 7, 964, 243, 12, 11], [s * 42, 977, 263, 13, 11],
      [s * 66, 969, 273, 11, 14], [s * 18, 952, 261, 11, 14], [s * 44, 886, 266, 14, 13]], 1, 7)
  }
  // A shorter knee line leaves the wide lower edge clear of the sandals.
  skirt.loft(orange, [[476, 249, 196], [584, 258, 211], [746, 277, 226],
    [864, 276, 228], [958, 253, 219]], 38, fold)
  for (let j = 0; j < 9; j++) {
    const a = j * tau / 9
    medallion(t, 232 * Math.sin(a), 1095, 216 * Math.cos(a), a)
    medallion(skirt, 275 * Math.sin(a + 0.22), 719, 226 * Math.cos(a + 0.22), a + 0.22, 1.29)
    skirt.ball(pearl, [254 * Math.sin(a), 521, 209 * Math.cos(a)], [22, 34, 19], [0, a, 0])
  }
  for (const s of sides) {
    t.tube(flame, [[s * 112, 1383, 44, 59, 61], [s * 188, 1347, 34, 81, 92],
      [s * 229, 1311, 35, 77, 109]], 1, 15, { axis: [0, 1, 0] })
    t.tube(0xa0371b, [[s * 102, 1381, 101], [s * 177, 1329, 125], [s * 253, 1273, 123]], 5)
  }
  cape(cloak, flame, { hem: 694, width: 346, opening: 1.16, fullness: 1.09, lining: 0xb3311b })
  for (const { s, arm, fore, foot, shin } of limbs) {
    arm.loft(orange, [[1043, 86, 149, 0, -33], [1196, 94, 132], [1373, 84, 78]], 21, fold)
    arm.loft(flame, [[1211, 111, 141], [1354, 101, 136], [1418, 72, 116]], 22, fold)
    fore.loft(orange, [[864, 106, 132, 0, -46], [1084, 89, 158, 0, -32]], 23, fold)
    fore.loft(sea, [[779, 51, 56], [872, 66, 71]], 19)
    shin.loft(sea, [[74, 61, 71], [545, 72, 83]], 18)
    foot.loft(sea, [[22, 58, 122, 0, 53], [71, 62, 129, 0, 55], [112, 53, 78]], 17)
    sandals(foot, 0xb2732c, 0x453232)
    for (const y of [1339, 1358, 1376])
      t.tube(tone(0xa1313e, 0.84), [[s * 145, y - 14, 118], [s * 122, y + 6, 139]], 5)
  }
}

export const jinbe = {
  id: 'jinbe', name: 'Jinbe', cm: 301, role: 'Helmsman · Straw Hat Pirates',
  skin: sea, hair, bald: true, headSize: 1.47, headWidth: 1.51, jaw: 1.347, chin: 1.13,
  nose: 0, customBody: true, build: 1.891, bulk: 1.741, leg: 1.711, depth: 2.08,
  proportions: { hip: 702, knee: 397, shoulder: 1217, breadth: 249, arm: 312, fore: 301 },
  handSize: 1.371, stance: 1.283, spread: 0.149, armOut: 0.171, bend: 0.07, curlHand: 0.438,
  face: { iris: ink, size: 4, width: 17, height: 8, tilt: 0.37, space: 39, brow: 3, angular: true,
    smile: -8, mouth: 39, mouthY: 53, fierce: 0.24 },
  portraitDistance: 2.85, focusZ: 98, contact: [1.96, 1.48], detail: helm,
}
