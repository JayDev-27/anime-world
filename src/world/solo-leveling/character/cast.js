import { fringe } from '../../../shared/cast/fringe.js'
import { sides, tone } from '../../../shared/cast/sculpt.js'
import { belt, gold, ink, pearl, steel, collar } from '../../../shared/cast/tailor.js'
import { jacket, spectacles, gem, studs } from '../../../shared/cast/accessories.js'
import { robe, drape, cape, binding } from '../../../shared/cast/layers.js'
import { suit, hood, shorts } from '../../../shared/cast/street.js'
import { carry, sword, blade, bladeGrip } from '../../../shared/cast/arms.js'
import { pauldron, lames, greave, knuckles } from '../../../shared/cast/plate.js'
import { igris, beru } from './shadows.js'

const night = 0x121420, indigo = 0x272944, ivory = 0xedecef, brass = 0xd79a39, rust = 0x783d31
const crimson = 0xad243e, wine = 0x781731, fawn = 0xd4a058, iron = 0x424353
const sneakers = { laces: steel, toe: 0xeeeef2, cuff: 0x413b4c }

const rightHand = carry(-1, 0.78), leftHand = carry(1, 0.78)
function monarch({ t, pelvis, h, cloak, limbs }, d) {
  hood(t, indigo, 0x171826, null)
  jacket(t, indigo, { lapel: 0x1f2030, open: 1.14, hem: 927, button: null })
  cape(cloak, indigo, { hem: 226, width: 307, opening: 1.84, wind: 169, lining: 0x1d2035, wave: 41 })
  belt(pelvis, 0x222234, 0x525565, 969, 36, 152, 109)
  for (const { s, arm, fore, held } of limbs) {
    h.tress(d.hair, [[s * 19, 134, 49, 17, 13], [s * 22, 104, 95, 19, 13],
      [s * 26, 66, 121, 18, 12], [s * 18, 35, 119, 11, 7], [s * 9, -11 + s * 5, 108]])
    arm.loft(indigo, [[1079, 67, 74], [1102, 79, 86], [1169, 71, 79]], 16, { folds: 8, seam: 0.067 })
    fore.loop(0x534945, [0, 844, -4], 39, 46, 5, 'xz')
    if (s === -1 || d.battle) blade(held, { length: 417, swept: 172 * s, width: 57, dir: d.battle ? 1 : -1,
      edge: s < 0 ? 0x6e192b : 0x332460, inlay: s < 0 ? 0xe45b34 : 0x856ce1,
      trim: brass, guard: 82, angle: 0.85 })
  }
}
function beginner({ t, pelvis, limbs }) {
  hood(t, 0x7295c4)
  jacket(t, 0x7295c4, { trim: pearl, open: 1.38, button: null })
  belt(pelvis, steel, 0xb2bfcc, 987, 37)
  for (const { fore } of limbs)
    binding(fore, 0x5878a6, 799, 865, 45, 3)
}

function swordswoman({ h, t, limbs, pelvis, skirt }, d) {
  collar(t, night, 75, brass, 76, 71)
  belt(pelvis, wine, gold, 997, 55, 162, 113)
  for (const y of [1115, 1218, 1299])
    t.loft(0x482436, [[y, (y - 995) * 0.156 + 135, y > 1200 ? 114 : 97],
      [y + 23, (y - 995) * 0.156 + 137, y > 1200 ? 117 : 104]], 24)
  t.tube(steel, [[0, 1014, 114], [0, 1139, 108], [0, 1275, 121], [0, 1393, 111]], 7)
  gem(t, 0x547893, [0, 1369, 118], 18)
  drape(skirt, ivory, [[343, 259, 198, 1.34], [474, 254, 193, 1.24],
    [771, 229, 173, 0.89], [910, 202, 161, 0.58], [980, 174, 139, 0.12]], { lining: 0xbbacbf, seam: 6, trim: gold, wave: 14 })
  skirt.loft(ivory, [[362, 2, 4, 0, 178, brass], [413, 42, 11, 0, 168], [849, 46, 11, 0, 153],
    [938, 91, 12, 0, 126]], 10, { square: 0.59 })
  for (const { s, arm, fore, shin, hand, held } of limbs) {
    h.tress(d.hair, [[s * 67, 96, 63, 23, 16], [s * 92, 21, 69, 23, 15],
      [s * 111, -73, 32, 17, 13], [s * 136, -114, 21]])
    t.tube(0x302432, [[s * 66, 1416, 77, 23], [s * 39, 1358, 114, 14], [0, 1240, 121, 7]])
    studs(t, steel, [s * 79, 1126, 94], [s * 79, 1312, 107], 3, 11)
    pauldron(arm, ivory, s, { trim: brass, width: 0.94 })
    for (let i = 0; i < 3; i++) arm.lock(brass, [[s * 32, 1315, i * 36 - 36, 32, 29],
      [s * 88, 1361 + i * 6, i * 40 - 43, 18, 17], [s * (106 - 11 * i), 1461, i * 45 - 62]])
    lames(fore, ivory, 794, 3, 92, 43, 10, { trim: brass, depth: 1.19 })
    fore.ball(steel, [s * 39, 1068, 0], [46, 59, 63])
    knuckles(hand, s, iron, brass)
    greave(shin, ivory, brass)
    if (s === -1) blade(held, { dir: 1, length: 782, width: 27, angle: 0.75, trim: gold, grip: 0x53283a })
  }
}

function raid({ t, h, limbs, pelvis, skirt }, d) {
  for (let i = -5; i <= 5; i++) {
    const x = i * 17
    h.tress(tone(d.hair, i % 2 ? 0.83 : 1.2),
      [[x, 64 - Math.abs(i) * 3.4, 76 - i * i * 1.4, 19, 15],
        [x + 7 + 6 * Math.cos(i * 3.8), 93 + Math.sin(i * 7.1) * 7 - i * i * 1.7, 104 - i * i * 1.9, 15, 13],
        [x - 14, 146 - i * i * 1.5, 78, 8, 6], [x - 35, 161 - i * i, 31]])
    h.tress(d.hair, [[x, 74, 61, 21, 15], [x * 1.03, 126 - i * i * 1.7, 85 - i * i * 2, 24, 14],
      [x * 0.79 - 28, 162 + 8 * Math.sin(i) - i * i * 0.85, 25, 18, 11], [x * 0.91 - 31, 156 - i * i, -39]])
  }
  collar(t, rust, 42, gold, 82, 76)
  t.loft(ivory, [[1132, 147, 109], [1222, 167, 143], [1327, 181, 142], [1416, 97, 102]], 12)
  belt(pelvis, rust, gold, 1005, 76, 161, 121)
  gem(t, 0xb23d29, [0, 1242, 145], 29, gold)
  sword(pelvis, { empty: d.battle, grip: ink, c: 0x773737, metal: brass, lean: 0.78, x: 212, z: 64 })
  robe(skirt, ivory, { waist: 167, hem: 710, radius: 232, gap: 0.55, opening: 1.1,
    stripe: brass, seam: 9, fold: 6, lining: 0x8c634b })
  for (const { s, arm, fore, shin, thigh, hand } of limbs) {
    t.tube(brass, [[s * 136, 1364, 104], [s * 80, 1334, 136], [0, 1243, 153]], 12)
    pauldron(arm, ivory, s, { trim: gold })
    for (const x of [-41, 16]) arm.tube(brass, [[x, 1279, 100], [x, 1370, 89],
      [x, 1427, 23], [x, 1382, -71]], 11)
    lames(fore, ivory, 780, 4, 68, 49, 6, { trim: gold, depth: 1.14 })
    if (d.battle && s < 0) blade(limbs[0].held, { dir: 1, length: 776, width: 44, edge: steel,
      grip: ink, trim: gold, guard: 116, inlay: brass })
    if (d.battle && s > 0) {
      // A boss, rolled edge, two straps and an inset plating on the forearm.
      for (const y of [841, 978]) fore.loop(rust, [0, y, 0], 59, 71, 12, 'xz')
      fore.ball(iron, [87, 913, 0], [36, 241, 206], null, 24)
      fore.loop(gold, [95, 913, 0], 229, 196, 13, 'yz', 36)
      fore.ball(ivory, [113, 913, 0], [22, 214, 182], null, 24)
      fore.ball(brass, [139, 913, 0], [34, 73, 73])
      fore.ball(0xab1941, [164, 913, 0], [14, 49, 49])
      for (let j = 0; j < 8; j++) {
        const a = Math.PI * j / 4, c = Math.cos(a), n = Math.sin(a)
        fore.tube(gold, [[140, 913 + c * 53, n * 53, 16], [134, 913 + c * 114, n * 102, 8],
          [128, 913 + c * 194, n * 168, 1]], 1, 8)
      }
    }
    knuckles(hand, s, ivory, brass)
    thigh.loop(brass, [0, 608, 4], 71, 79, 9, 'xz')
    greave(shin, pearl, brass)
  }
}

function silver(parts, d) {
  const { t, h } = parts
  suit(parts, d.pants, night, { open: 0.592 })
  t.box(gold, [0, 1192, 121], [41, 8, 6], 1)
  gem(t, 0x924330, [113, 1328, 109], 9, brass)
  for (let i = -6; i <= 6; i++) {
    const x = i * 13
    h.tress(tone(d.hair, 0.89 + 0.1 * Math.cos(i * 3.4)), [
      [x, 82 - Math.abs(x) * 0.33, 82 - x * x * 0.004, 19, 14],
      [x + 12, 129 - i * i * 1.39, 91 - x * x * 0.004, 19, 14],
      [x - 19, 164 - i * i * 1.16, 34, 16, 11],
      [x - 35, 144 - i * i, -46],
    ])
  }
  for (const s of sides) {
    h.tress(0xbfc0bd, [[s * 66, 98, 29, 37, 35], [s * 94, 78, 56, 17, 12],
      [s * 94, 6, 33]])
    h.tress(0xc9c6c3, [[0, -51, 96, 9, 8], [s * 31, -52, 84, 9, 8], [s * 49, -63, 74]])
  }
  for (let i = -4; i <= 4; i++) h.tress(tone(d.hair, 0.79 + 0.13 * Math.sin(i * 6.91)),
    [[i * 8, -90, 77 - i * i, 12, 9], [i * 9, -111, 68 - i * i, 11, 8], [i * 11, -137 + Math.abs(i) * 4, 58 - i * i]])
}

function mage(parts, d) {
  const { h, t, cloak, limbs } = parts
  suit(parts, d.pants, ink, { open: 0.46, kerchief: ivory, lining: d.top })
  spectacles(h, ink, { height: 15, radius: 3.4, square: 0.36, y: -2 })
  h.tress(d.hair, [[27, 121, 66, 23, 16], [7, 73, 116, 24, 13], [18, -27, 109]])
  for (const s of sides) studs(t, ink, [s * 54, 1019, 118], [s * 54, 1178, 113], 3, 6)
  if (d.cape) {
    cape(cloak, crimson, { hem: 117, width: 388, opening: 1.78, lining: wine, wind: 169 })
    pauldron(limbs[1].arm, brass, 1, { trim: gold, spikes: 2 })
    gem(t, 0xd34820, [139, 1352, 106], 24)
  }
}

function powerhouse({ t, limbs, pelvis, h }, d) {
  const motif = 0x422922
  jacket(t, d.sleeves, { open: 2.7, lapel: 0x477d9a, button: null, hem: 912 })
  belt(pelvis, 0x332521, steel)
  spectacles(h, 0x604534, { height: 18, square: 0.73, width: 35, radius: 2.4, y: -4, lens: 0x493535 })
  for (let i = -4; i <= 4; i++) {
    const x = i * 16
    h.tress(tone(fawn, 0.83 + Math.cos(i * 2.4) * 0.16),
      [[x - 5, 78 - i * i, 92 - i * i * 1.4, 22, 17], [x + 16, 107, 119 - i * i * 2.1, 17, 16],
        [x + 26, 158 - i * i, 101 - i * i * 2.1, 18, 15], [x + 14, 187 - i * i + 14 * Math.cos(i * 7.3), 67, 13, 9],
        [x - 21, 217 - i * i * 2, 88]])
  }
  for (const s of sides) for (let i = 0; i < 6; i++) {
    const y = 91 + 14 * i
    h.tress(tone(d.hair, 0.83 + i * 0.07), [
      [s * (51 - 8 * i), y - 43, 88 - i * 8, 22, 19], [s * 84, y - 24, 87 - i * 8, 22, 15],
      [s * 117, y - 9, 51 - i * 7, 19, 14], [s * 145, y - 13, -18, 13, 9], [s * (182 - 5 * i), y + 9, -54],
    ])
  }
  for (let i = -5; i <= 5; i++) h.tress(tone(d.hair, 0.79 + 0.12 * Math.cos(3 * i)),
    [[i * 7, -80, 79 - i * i, 16, 12], [i * 9, -127, 64 - i * i, 14, 16], [i * 12, -185 + 11 * Math.abs(i), 54]])
  for (const { s, arm, fore, shin, thigh } of limbs) {
    shorts(thigh, 0x465670, { hem: 542, width: 94 })
    arm.loft(d.sleeves, [[1211, 77, 87], [1293, 76, 85]], 18)
    for (const y of [1241, 1334]) arm.tube(0x99b6c5, [[s * 36, y + 43, 54],
      [s * 64, y, 31], [s * 38, y - 30, 66]], 10)
    for (let j = 0; j < 4; j++) t.lock(motif, [[s * 23, 1325 - 51 * j, 124 - j * 6, 2, 1],
      [s * 72, 1309 - 54 * j, 118 - 6 * j, 13, 6], [s * 54, 1255 - 58 * j, 119 - 6 * j]])
    fore.loop(motif, [0, 921, 1], 45, 51, 7, 'xz')
    for (const k of sides) {
      fore.lock(motif, [[s * 44, 912, 8, 7, 6], [s * 44, 961, k * 31, 12, 8],
        [s * 18, 1004, k * 56, 7, 6], [-s * 14, 1056, k * 55]])
      shin.lock(motif, [[s * 43, 153, k * 9, 7, 5], [s * 41, 214, k * 35, 9, 7], [s * 29, 269, k * 47]])
    }
  }
}

const early = {
  id: 'jinwoo-early', form: 'First gate', cm: 177, skin: 0xffd4bb, hair: 0x232536, part: 18, sweep: -0.373,
  bangs: fringe(22, [
    [-92, -43, 4, 18], [-72, -3, 6, 16], [-56, 11, 6, 18], [-31, 3, 12, 14],
    [-9, -11, 7, 15], [5, 8, 5, 17], [17, 1, 4, 17], [36, 8, 1, 18],
    [61, 1, 3, 14], [74, -17, 9, 21], [94, -51, -3, 19],
  ]),
  tufts: {
    edge: [
      [-111, -76], [-131, -34, -42], [-140, 21], [-122, 51], [-134, 75, 43],
      [-121, 107], [-82, 147], [-48, 165, -70], [25, 177], [78, 148], [121, 132, -56],
      [145, 67], [121, 51], [138, 17, -54], [123, -7], [112, -88],
    ],
    back: [[149, -93, -13], [77, -163], [11, -149], [-65, -128], [-84, -96, 3, 6]], width: 19, lean: -0.16, scatter: 0.66,
  },
  spikes: 23, length: 88, sideStart: 1.53, bangY: -7, chin: 1.051, jaw: 0.938, build: 0.912, bulk: 0.873,
  face: { iris: 0x627fbd, width: 24.6, size: 10, height: 10.5, tilt: 0.082, brow: 3.1, mouth: 20, smile: -1 },
  top: 0x232439, sleeves: 0x7295c4, pants: 0x444866, shoe: 0x3d7064, sole: pearl, shoes: sneakers, detail: beginner,
}
const choi = {
  id: 'choi-jong-in', name: 'Choi Jong-In', role: 'Guild master · Hunters Guild', cm: 186, skin: 0xfbd0b3,
  bangs: fringe(28, [
    [-93, -47, 4, 18], [-76, 4, 12, 19], [-52, 14, 17, 17], [-31, 9, 11, 18],
    [-12, 18, 17, 22], [3, -9, 12, 16], [29, 14, 13, 12], [44, 19, 13, 16],
    [62, 14, 13, 19], [85, -16, 4, 22],
  ]),
  hair: 0x922138, sweep: -0.486, part: 34, length: 108, chin: 1.107, jaw: 0.917, build: 0.978, leg: 0.978,
  face: { iris: 0x893a29, height: 7.2, size: 7.2, width: 24, brow: 3.1, smile: 5, mouth: 22 },
  top: 0x30262c, sleeves: 0xa33249, pants: 0xa33249, shoe: 0x64342a, detail: mage, form: 'Guild',
}
export const cast = [
  {
    id: 'sung-jinwoo', name: 'Sung Jinwoo', role: 'Shadow Monarch · Ahjin Guild', cm: 183, skin: 0xf5c6ab,
    bangs: fringe(12, [
      [-92, -51, 3, 19], [-72, -16, 11, 15], [-61, 13, 15, 14], [-29, 7, 8, 14],
      [-16, 11, 8, 11], [3, -9, 16, 15], [18, 12, 13, 11], [42, 16, 11, 16],
      [56, 17, 10, 19], [68, -9, 6, 17], [88, -29, -4, 16],
    ]),
    tufts: {
      edge: [
        [-88, -95, -99], [-113, -26, -66], [-133, -36, -29], [-126, -11, 56], [-135, 12, 9],
        [-119, 53, -41], [-131, 47, 37], [-117, 78, -24], [-87, 143], [-61, 162, -44], [-22, 169],
        [29, 158], [52, 175, -43], [92, 141], [115, 99, 57], [134, 73, -28], [136, 27, 2],
        [129, 36, -52], [115, -7, 54], [116, -24, -38], [99, -55, -86],
      ],
      back: [[158, -95, -34], [97, -157, -27], [27, -166, -14], [-41, -144], [-68, -112, -9, 8]], width: 14, lean: -0.22, bend: 0.52, scatter: 0.39,
    },
    hair: 0x131521, part: 16, sweep: -0.33, spikes: 27, length: 85, sideStart: 1.61, bangY: -5, headWidth: 0.951,
    chin: 1.124, jaw: 0.934, build: 1.01, leg: 0.949, top: pearl, pants: 0x272331, sleeves: indigo, sleeve: 'rolled',
    face: { smirk: 1.15, iris: 0x457ccd, height: 7.2, size: 7.1, width: 24, tilt: 0.181, fierce: 0.065, brow: 4,
      browY: 18, mouth: 19, smile: -1 },
    shoe: 0x29253a, sole: pearl, shoes: sneakers, armOut: 0.054, spread: 0.079,
    equip: { ...bladeGrip, summons: ['igris', 'beru'], dualGrip: true, tip: [-0.114, 0.551, -0.129], curlHand: [0.92, 0.92],
      pose(rig, state) { rightHand(rig, state); leftHand(rig, state) } },
    curlHand: [0.921, 0.183], pose: carry(-1, -0.235), detail: monarch, form: 'Monarch', alternate: early,
  },
  {
    id: 'cha-hae-in', name: 'Cha Hae-In', role: 'Vice guild master · Hunters Guild', cm: 170,
    bangs: fringe(19, [
      [-88, -31, 2, 14], [-74, 4, -4, 13], [-59, 11, -6, 15], [-43, 6, -4, 15],
      [-32, 9, 0, 13], [-14, 10, 3, 16], [8, 7, 5, 15], [22, 17, 4, 10],
      [44, 13, 1, 16], [57, 6, 4, 14], [74, -3, 6, 18], [92, -45, -3, 21],
    ]),
    body: 'f', skin: 0xffd8b9, hair: 0xf2cc7d, length: 154, sideStart: 1.088, fringe: 'straight',
    part: 17, volume: 1.05, curl: 17, face: { lipTint: 0.1, iris: 0x856451, width: 25, size: 10.8, height: 10.4,
      tilt: 0.125, lashes: true, blush: 0.121, smile: 0, mouth: 16 },
    jaw: 0.93, chin: 0.995, build: 0.882, leg: 0.899, top: crimson, pants: crimson, glove: iron,
    equip: { ...bladeGrip, tip: [0, 0.916, 0] },
    shoe: pearl, sole: ink, bootY: 429, armOut: 0.087, curlHand: [0.89, 0.19], pose: carry(-1, 0.31), detail: swordswoman,
  },
  {
    id: 'yoo-jinho', name: 'Yoo Jinho', role: 'Vice chairman · Ahjin Guild', cm: 176, skin: 0xf0bd96,
    hair: 0x986147, fringe: 'none', hairline: 76, length: 48, jaw: 1.014, chin: 1.032,
    face: { iris: 0x64422e, width: 24, height: 10.7, size: 9.4, tilt: 0.028, smile: 6, mouth: 22, brow: 4 },
    top: 0x744125, sleeves: iron, glove: pearl, pants: 0x342939, shoe: ivory, sole: brass, bootY: 420,
    equip: { ...bladeGrip, tip: [0, 0.91, 0] },
    shoes: { toe: brass }, spread: 0.083, armOut: 0.153, detail: raid,
  },
  igris, beru,
  {
    id: 'go-gunhee', name: 'Go Gunhee', role: 'Chairman · Korean Hunters Association', cm: 190,
    skin: 0xe1ad82, hair: 0xebe5dc, length: 56, fringe: 'none', hairline: 95, volume: 1.01,
    nose: 1.28, headWidth: 1.046, jaw: 1.164, chin: 1.113, build: 1.166, bulk: 1.128, stance: 1.114,
    face: { iris: 0x85724d, height: 6.8, width: 22.4, size: 5.2, brow: 7.3, brows: 0xe0dbcd, browY: 16,
      tired: true, stubble: true, smile: 2, mouth: 33, tilt: 0.093 },
    paint({ line }, layer) {
      if (layer !== 'over') return
      line('M-41 -52 Q0 -59 41 -52 M-31 -43 Q1 -48 32 -43 M-11 -34 L-6 -19 M12 -31 L5 -19', '#b47550', 1.55)
      line('M-23 32 Q-38 43 -47 68 M24 31 Q40 44 48 67 M-65 4 L-81 2 M65 4 L81 2', '#9c684c', 1.72)
    },
    top: ivory, pants: 0x272b34, sleeves: 0x272b34, shoe: 0x482621, armOut: 0.06, detail: silver,
  },
  { ...choi, alternate: { ...choi, id: 'choi-battle', form: 'Flame mantle', top: ivory,
    pants: ivory, sleeves: ivory, shoe: ink, cape: true } },
  {
    id: 'thomas-andre', name: 'Thomas Andre', role: 'National level hunter · Scavenger Guild', cm: 207,
    tufts: {
      edge: [
        [-155, -78], [-164, -22], [-186, 50], [-169, 91, -83], [-193, 157], [-129, 169],
        [-56, 204], [24, 195, 48], [86, 201], [130, 154, 13], [179, 164], [182, 109, -69],
        [182, 81, 41], [191, 18], [152, -45, 5],
      ],
      back: [[168, -151, 44], [103, -204, 55], [51, -204, 26], [-42, -238, 31], [-126, -211, 15, 8]], width: 29, bend: 0.61, lean: 0.47, scatter: 0.92,
    },
    skin: 0xd5945d, hair: fawn, length: 691, hairBack: 212, wave: 1.01, volume: 1.141, spikes: 62, fringe: 'none', hairline: 84,
    face: { smirk: -3.4, iris: 0x5e492a, width: 26, height: 8, size: 7.1, tilt: 0.16, smile: 8, teeth: 11,
      mouth: 39, brow: 7.2, brows: 0x9c6632 },
    build: 1.354, bulk: 1.384, depth: 1.183, leg: 1.151, stance: 1.125, spread: 0.111,
    jaw: 1.111, headWidth: 1.099, chin: 1.16, armOut: 0.165, top: 0xd5945d, athletic: 1.33,
    pants: 0xd5945d, hips: 0x465670, sleeve: 'short', sleeves: 0x396384, shoe: 0x382730,
    sole: 0x241f29, detail: powerhouse,
  },
]
