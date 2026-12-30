import { sides } from '../../../shared/cast/sculpt.js'
import { cape, robe } from '../../../shared/cast/layers.js'
import { belt, collar } from '../../../shared/cast/tailor.js'
import { lames, pauldron, knuckles, greave } from '../../../shared/cast/plate.js'
import { blade, bladeGrip, carry } from '../../../shared/cast/arms.js'

const voidBlack = 0x0b0819, armor = 0x191731, rim = 0x383456
const blue = 0x51daf8, violet = 0xb38cee, flame = 0xc12d40, white = 0xbef7ff

function plates({ t, limbs, pelvis }, ant) {
  const glow = ant ? violet : blue
  collar(t, voidBlack, 73)
  for (let k = 0; k < 5; k++) {
    const y = 927 + 75 * k, w = 151 + 4 * k
    t.loft(k % 2 ? 0x111026 : armor, [[y, w - 16, 111], [y + 33, w, 132], [y + 93, w - 11, 119]], 12)
    for (const s of sides) t.tube(glow, [[0, y + 14, 125, 3],
      [s * 34, y + 39, 134, 5], [s * (w - 57), y + 46, 103, 3], [s * (w - 10), y + 90, 54, 1]])
  }
  belt(pelvis, voidBlack, rim, 968, 53, 171, 128)
  t.loft(armor, [[1193, 16, 19, 0, 126], [1258, 182, 151], [1344, 199, 149], [1412, 149, 125]], 12)
  t.loft(glow, [[1228, 4, 9, 0, 156], [1317, 36, 16, 0, 153], [1396, 9, 14, 0, 144]], 8)
  for (const { s, arm, fore, thigh, shin, foot } of limbs) {
    t.tube(glow, [[0, 1311, 163, 13], [s * 57, 1341, 154, 12],
      [s * 128, 1364, 104, 6], [s * 159, 1411, 61, 1]])
    pauldron(arm, armor, s, { trim: rim, width: 1.075 })
    for (let i = 0; i < 3; i++) {
      const z = i * 64 - 68, reach = 172 - 29 * i
      arm.lock(armor, [[s * 30, 1316, z, 54, 40], [s * 86, 1410, z - 18, 41, 31],
        [s * reach, 1439 + i * 46, z - 61]])
      arm.tube(i === 0 ? glow : rim, [[s * 84, 1355, z + 31, 5], [s * 107, 1419, z, 4],
        [s * reach, 1439 + i * 46, z - 61, 0.6]])
    }
    lames(arm, voidBlack, 1124, 3, 55, 57, 5, { trim: rim })
    lames(fore, armor, 796, 4, 62, 45, 9, { trim: rim })
    fore.lock(armor, [[s * 55, 872, -23, 36, 38], [s * 84, 992, -49, 39, 37],
      [s * 128, 1195, -131]])
    fore.tube(glow, [[s * 45, 804, 20], [s * 71, 908, 26], [s * 73, 995, 39],
      [s * 108, 1004, -9]], 4)
    lames(thigh, voidBlack, 542, 3, 99, 76, 7, { trim: rim })
    greave(shin, armor, rim)
    shin.tube(glow, [[0, 163, 67], [0, 298, 83], [s * 43, 355, 74], [s * 54, 477, 96]], 4)
    foot.tube(rim, [[s * 41, 39, 158], [0, 116, 67], [-s * 47, 42, 149]], 6)
  }
}

function knight(parts) {
  const { h, t, limbs, cloak, skirt } = parts
  plates(parts, false)
  cape(cloak, 0x121224, { hem: 125, width: 472, opening: 1.82, wind: 224, lining: 0x28213a, wave: 54 })
  robe(skirt, armor, { hem: 442, gap: 0.52, radius: 283, opening: 1.06, stripe: rim, seam: 6, wave: 24, lining: voidBlack })
  h.loft(voidBlack, [[-139, 16, 42, 0, 60], [-67, 92, 109], [13, 111, 127],
    [101, 99, 103], [149, 44, 68]], 12)
  h.loft(armor, [[38, 113, 133], [94, 114, 118], [131, 89, 94], [177, 17, 61]], 12)
  h.lock(rim, [[0, 6, 131, 12, 11], [0, 96, 132, 14, 15], [0, 229, 104]])
  for (let j = -4; j <= 4; j++) {
    const x = j * 12
    const y = Math.sin(j * 1.7) * 16
    h.tress(j % 2 ? 0x98142e : 0xe23948,
      [[0, 145, 16, 12], [x * 0.86, 237, 16, 19, 12], [x - 23, 283 + y, -121, 16, 13],
        [x - 120, 172 + y, -351, 13, 9], [x * 0.62 - 284, -3 + y, -473, 12, 6],
        [-357 + x * 1.17, -70 + y, -429 + x * 0.77]])
  }
  h.tube(flame, [[0, 133, 23, 19, 27], [0, 217, 19, 58, 26], [-24, 269, -137, 66, 19],
    [-126, 164, -342, 48, 16], [-292, -11, -464, 35, 15], [-376, -68, -396, 5, 7]], 1, 14)
  t.tube(0x8a213a, [[90, 1374, -69, 27, 9], [244, 1367, -199, 33, 13],
    [397, 1266, -392, 44, 9], [331, 1141, -484, 19, 7], [274, 1166, -481, 1, 1]])
  for (const { s, held, hand } of limbs) {
    h.lock(armor, [[s * 81, 21, 11, 39, 32], [s * 101, 124, 14, 24, 25],
      [s * 94, 251, 38]])
    h.loft(armor, [[-136, 9, 32, s * 14, 66], [-51, 51, 57, s * 58, 67], [-6, 44, 57, s * 66, 60]], 10)
    h.tube(blue, [[s * 9, 3, 132, 4], [s * 43, 12, 125, 11], [s * 96, 37, 83, 1]])
    h.tube(white, [[s * 17, 6, 134], [s * 50, 13, 130], [s * 77, 24, 108]], 3)
    knuckles(hand, s, armor, blue)
    if (s === -1) blade(held, { edge: blue, inlay: rim, trim: armor, length: 914, width: 83,
      guard: 169, angle: 1.04, dir: 1, at: 185 })
  }
}

function antKing(parts) {
  const { h, limbs, extensions, t } = parts
  plates(parts, true)
  h.loft(armor, [[-154, 19, 26, 0, 96], [-81, 79, 85, 0, 51], [16, 97, 113, 0, 18],
    [82, 117, 131, 0, -11], [158, 103, 109, 0, -38], [211, 41, 81, 0, -63]], 12)
  h.loft(voidBlack, [[-124, 32, 32, 0, 122], [8, 66, 52, 0, 107], [79, 36, 41, 0, 92]], 10)
  for (const { s, hand } of limbs) {
    for (let i = 0; i < 5; i++) {
      const x = s * (42 + i * 14)
      h.tube(i === 2 ? violet : rim, [[x * 0.43, 184 - i * 14, 5, 3],
        [x * 0.81, 141 - i * 11, 69 - i * 9, 5], [x, 88 - i * 8, 114 - i * 12, 2]], 1, 7)
    }
    h.lock(armor, [[s * 51, 124, -59, 38, 35], [s * 117, 227, -95, 24, 28], [s * 183, 316, -44]])
    h.lock(rim, [[s * 66, -112, 98, 13, 27], [s * 104, -53, 116, 31, 23],
      [s * 83, 12, 159, 17, 13], [s * 49, -44, 190]])
    for (let j = 0; j < 4; j++) h.tube(violet, [[s * 9, 34 - j * 19, 158, 5],
      [s * 34, 57 - j * 18, 152, 7], [s * 52, 66 - j * 19, 126, 1]])
    t.lock(voidBlack, [[s * 81, 936, -85, 59, 52], [s * 137, 1021, -175, 46, 56],
      [s * 192, 1154, -269]])
    hand.ball(armor, [0, -54, 0], [51, 74, 59])
    for (let i = -1; i <= 1; i++) {
      const z = i * 41, x = i === 0 ? -s : s
      hand.lock(armor, [[x * 17, -41, z, 26, 23], [x * 64, -119, z * 1.32, 29, 24],
        [x * 69, -194, z * 1.31, 16, 17], [x * 18, -263 + (i + 1) * 16, z]])
      hand.tube(violet, [[x * 94, -119, z * 1.39, 4], [x * 79, -198, z * 1.33, 3],
        [x * 18, -263 + (i + 1) * 16, z, 1]])
    }
  }
  for (const [k, wing] of extensions.entries()) {
    const s = k % 2 ? 1 : -1
    const path = k < 2 ? [[0, 0, 0], [268, 91, -198], [561, 188, -258], [912, 244, -308]] :
      [[0, 0, 0], [161, -166, -151], [419, -333, -251], [745, -666, -287]]
    const pts = path.map(([x, y, z], j) => [s * x, y, z, [17, 73, 51, 1][j], [13, 25, 16, 1][j]])
    wing.tube(0x697dc3, pts, 1, 14, { axis: [0, 1, 0] })
    for (const w of [-0.71, 0.71]) wing.tube(blue, pts.map(([x, y, z, r]) => [x, y + r * w, z, Math.min(13, r)]), 1, 8)
    wing.tube(white, pts.map(([x, y, z, r, d]) => [x, y, z + d, Math.min(11, r)]), 1, 7)
  }
}

const shadow = {
  helmet: true, skin: voidBlack, hair: voidBlack, top: voidBlack, pants: voidBlack,
  shoe: armor, sole: voidBlack, glove: armor, armOut: 0.132, spread: 0.093, stance: 1.115,
  emissive: { [violet]: 1.09, [blue]: 1.12, [white]: 0.68 },
}
export const igris = {
  ...shadow, id: 'igris', name: 'Igris', role: 'Blood-Red Commander · Shadow Knight', cm: 207,
  bulk: 1.14, build: 1.146, leg: 1.06, curlHand: [0.94, 0.69],
  pose: carry(-1, 0.27), detail: knight, equip: { ...bladeGrip, tip: [0, 1.1, 0] },
}
export const beru = {
  ...shadow, id: 'beru', name: 'Beru', role: 'Ant King · Jeju Island', cm: 213,
  build: 1.066, waist: 0.86, bulk: 1.13, leg: 0.94, reach: 1.08, noHands: true, bend: 0.21,
  detail: antKing, anchors: [[-74, 1364, -73], [74, 1364, -73], [-86, 1231, -76], [86, 1231, -76]],
  pose({ attachments }, { time, stride, phase }) {
    for (const [j, wing] of attachments.entries()) {
      const s = j % 2 ? 1 : -1
      const beat = Math.sin(time * 3.1 + 6.28 * phase + (j < 2 ? 0 : 0.81))
      wing.rotation.y = s * (0.113 * beat + stride * 0.54)
      wing.rotation.z = s * (0.042 + 0.029 * beat)
    }
  },
}
