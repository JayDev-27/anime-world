import { brush } from '../../../shared/cast/tufts.js'
import { fringe } from '../../../shared/cast/fringe.js'
import { sides, tone } from '../../../shared/cast/sculpt.js'
import { collar, belt, pouch, pearl, gold, steel } from '../../../shared/cast/tailor.js'
import { bandolier, binding, cape, robe, scarf } from '../../../shared/cast/layers.js'
import { spectacles } from '../../../shared/cast/accessories.js'
import { staff, carry, earring, blade, bladeGrip } from '../../../shared/cast/arms.js'
import { crossover, sandals, obi, sleeves } from '../../../shared/cast/eastern.js'
import { hood, suit, zipper } from '../../../shared/cast/street.js'
import { panda } from './panda.js'

const jet = 0x181621, blue = 0x222539, navy = 0x222132, button = 0xbf8e42, suede = 0x604532
const red = 0x922831, black = 0x13131f, ivory = 0xeeeef2, rose = 0xdd8b84, sienna = 0xac6037
const tailor = { top: blue, pants: blue, shoe: suede, sole: 0x231c1b, drape: 0.31 }

function buttoned({ t, skirt, limbs }, d) {
  const piping = tone(d.top, d.top === ivory ? 0.63 : 1.61)
  if (!d.outerCollar) collar(t, d.top, 61, piping, 94, 89)
  skirt.loft(d.top, [[872, 188, 135], [893, 188, 133], [941, 180, 125], [985, 162, 113],
    [1013, 146, 100]], 28, { folds: 8, seam: 0.018, square: 0.58 })
  t.loft(d.top, [[986, 150, 105], [1079, 137, 96], [1201, 152, 104]], 28, { folds: 8, seam: 0.028 })
  skirt.tube(piping, [[68, 879, 134], [67, 942, 126], [66, 988, 113]], 3)
  t.tube(piping, [[66, 987, 111], [60, 1081, 90], [61, 1211, 103],
    [74, 1288, 106], [72, 1379, 94], [0, 1418, 104], [-12, 1464, 92]], 3)
  t.ball(button, [98, 1345, 101], [14, 14, 8])
  t.loop(0xa26936, [98, 1345, 108], 8, 8, 1.6, 'xy', 12)
  for (const { fore } of limbs)
    fore.loft(d.top, [[777, 46, 54], [841, 49, 56]], 18)
}

function vessel({ t, limbs, h }, d) {
  h.loft(0x6f4038, [[-43, 81, 54, 0, -47], [3, 103, 96, 0, -31], [69, 105, 107, 0, -16]], 19)
  for (let i = -5; i <= 5; i++) {
    const x = 15 * i
    h.tress(tone(d.hair, 0.83 + 0.14 * Math.cos(i * 3.1)),
      [[x, 72 - i * i * 1.31, 83 - 1.42 * i * i, 16, 12], [x - 9, 93 - i * i, 111 - i * i * 2, 19, 13],
        [x * 1.19 + 8 * Math.cos(i * 3.9), 121 - i * i, 101 - i * i, 13, 9],
        [x * 1.33 + 24 * Math.sin(i * 4.1), 143 - i * i * 2.6 + Math.sin(i * 1.7) * 16, 129 - i * i * 3]])
  }
  zipper(t, 0x676475, 935, 1434, 27)
  t.loft(jet, [[896, 177, 123], [931, 181, 126], [978, 149, 106]], 24)
  hood(t, 0x922335, 0x4c1929, null)
  collar(t, 0x751a29, 55, red, 98, 97)
  t.ball(button, [26, 1395, 122], [11, 11, 8])
  for (const { arm, fore, shin, foot } of limbs) {
    arm.loft(d.top, [[1033, 68, 81], [1093, 79, 86], [1153, 69, 78]], 20, { folds: 7, seam: 0.072 })
    fore.loft(d.top, [[999, 68, 75], [1033, 75, 83], [1080, 61, 74]], 18)
    shin.loft(jet, [[244, 69, 76], [281, 73, 84], [319, 71, 89]], 18)
    foot.loop(0x6b2029, [0, 128, -1], 54, 63, 8, 'xz')
  }
}

function shadows(parts, d) {
  const { limbs } = parts
  buttoned(parts, d)
  for (const { shin } of limbs) shin.loft(blue, [[194, 58, 65], [231, 62, 74]], 18)
}
function hammer({ t, pelvis, limbs, skirt }, d) {
  collar(t, blue, 46)
  for (let j = 0; j < 3; j++) {
    const y = 1148 + j * 98
    t.ball(button, [48, y, 108 + 10 * Math.sin(j)], [17, 17, 8])
    t.loop(gold, [48, y, 117 + 10 * Math.sin(j)], 10, 10, 1.5, 'xy', 12)
  }
  t.loft(blue, [[1090, 159, 117], [1139, 158, 109], [1221, 164, 111],
    [1296, 184, 119], [1358, 189, 115], [1391, 176, 103], [1404, 154, 99], [1431, 78, 71]], 24)
  belt(pelvis, 0x392929, button, 989, 79, 162, 117)
  pouch(pelvis, 0x4d382d, [159, 943, 42], [129, 123, 55], 1.26, gold)
  robe(skirt, blue, { hem: 534, radius: 232, y: 963, fold: 14, stripe: jet, band: 8, wave: 7 })
  for (const { fore } of limbs) fore.loft(d.sleeves, [[776, 44, 51], [851, 47, 55]], 18)
  const { held } = limbs[0]
  held.loft(0x423036, [[-144, 22], [-123, 26], [218, 16], [243, 18]], 12)
  held.tube(steel, [[0, 209, -107, 34], [0, 209, -81, 32], [0, 209, -56, 21],
    [0, 209, 13, 37], [0, 209, 111, 21]], 1, 12, { square: 0.38 })
  held.box(0x5f5252, [0, 239, 0], [31, 13, 34], 2)
}

function limitless(parts, d) {
  buttoned(parts, d)
  const { h, t } = parts
  collar(t, d.top, 47, 0x40384e, 122, 111)
  t.tube(0x413951, [[-146, 1300, 67], [0, 1202, 117], [67, 1163, 94]], 5)
  if (!d.cover) return
  // The blindfold follows the brow, including the upper edge of the nose.
  const start = h.start()
  h.loft(0x14121d, [[-32, 101, 113], [-14, 111, 117], [9, 113, 117],
    [38, 111, 123], [53, 109, 119]], 32, { folds: 4, seam: 0.016, cap: false })
  for (const s of sides) h.tube(0x2b2435, [[s * 85, 21, 81], [s * 39, 29, 111], [0, 30, 118]], 3)
  if (d.battle) h.fold(start, (x, y, z) => [x * 1.077, 67 + y * 0.43, z + 1.7])
}

function shrine({ h, t, pelvis, limbs, skirt }, d) {
  vesselHair(h, d.hair)
  crossover(t, ivory, 0xb7c5d5)
  obi(t, 0x122135, 0x273148, { h: 147 })
  robe(skirt, ivory, { hem: 217, radius: 258, gap: 0.062, opening: 0.26, fold: 8, stripe: 0xd1d7db })
  belt(pelvis, black, null, 972, 39, 162, 111)
  scarf(t, 0x375462, { y: 1371, size: 1.182, n: 4 })
  for (const limb of limbs) {
    sleeves(limb, ivory, 0x768799, { volume: 1.12 })
    sandals(limb.foot, suede, 0x372b32)
    for (const y of [-37, -51])
      limb.hand.loop(black, [0, y, 0], 31, 46, 3.5, 'xz')
  }
}
function vesselHair(h, c) {
  h.loft(0x673536, [[-45, 75, 59, 0, -46], [15, 101, 92, 0, -28], [67, 101, 91, 0, -23]], 23)
  for (let j = -5; j <= 5; j++)
    h.tress(c, [[14 * j, 67, 99 - j * j * 1.4, 14, 16], [j * 18, 142 - j * j, 82 - j * j * 2, 22, 14],
      [20 * j, 181 - j * j * 2.1, 32 - j * j, 17, 14], [j * 27, 219 - j * j * 3 + Math.cos(23 * j) * 11, -124]])
}
function tattoos({ ctx, shape, line, oval, dark }, layer) {
  if (layer !== 'over') return
  shape('M-15 -53 L0 -36 L15 -53 L12 -36 L4 -28 L0 -14 L-5 -28 L-12 -36 Z', dark)
  line('M-16 95 L0 88 L16 95 M0 90 L0 108', dark, 5)
  for (const s of sides) {
    ctx.save()
    ctx.scale(s, 1)
    shape('M19 20 Q41 31 70 13 Q57 32 24 27 Z', '#f0d3c2', dark, 2)
    oval(44, 23, 4, 4.2, 0xa92722, dark, 1)
    shape('M92 -59 L72 -17 L80 -21 L93 -33 L81 -4 L73 -9 L67 -27 Z M88 17 L72 39 L43 51 L76 48 L87 36 Z M81 51 L57 60 L74 61 Z', dark)
    ctx.restore()
  }
}

function queen(parts, d) {
  const { h, t, limbs } = parts
  buttoned(parts, d)
  bandolier(t, 0x262a38, -1, { width: 30, extra: 21 })
  const at = (u, ...r) => [-u * 0.38, 1207 + u * 0.925, -204, ...r]
  t.tube(0x242435, [at(-717, 39, 49), at(476, 51, 64)], 1, 14, { square: 0.47 })
  t.tube(0x4d515e, [at(443, 54, 67), at(491, 54, 68)], 1, 12, { square: 0.47 })
  for (const s of sides) h.tress(d.hair, [[s * 53, 119, 54, 28, 19],
    [s * 62, 36, 98, 18, 11], [s * 78, -32, 76]])
  if (d.battle) blade(limbs[0].held, { edge: steel, grip: jet, length: 868, width: 27, guard: 59,
    swept: 38, trim: 0x4b4859, angle: 0.94, dir: 1 })
  limbs[1].hand.loop(steel, [-15, -94, -16], 9, 11, 3, 'xz', 15)
}

function weapons({ t, h, pelvis, cloak, limbs }) {
  cape(cloak, 0x212327, { hem: 1006, width: 319, opening: 1.36, lining: 0x101218, wind: 51 })
  collar(t, 0x1a2627, 88)
  belt(pelvis, 0x413825, 0xaa8738, 1007, 74, 159, 111)
  for (const { s, arm, fore } of limbs) {
    t.ball(button, [s * 126, 1367, 115], [12, 12, 8])
    earring(h, s, 0x6b4330, { drop: 9 })
    for (let j = 0; j < 4; j++) {
      const p = j < 2 ? arm : fore, y = j < 2 ? 1162 + j * 106 : 870 + (j - 2) * 94
      const r = [62, 65, 41, 54][j]
      p.tube(0xb27865, [[s * r, y - 42, -21, 16, 7], [s * r, y - 17, 26, 12, 8],
        [s * 17, y + 14, r + 5, 21, 6], [-s * 23, y + 32, r - 1, 11, 5]], 1, 9)
    }
  }
  const p = limbs[0].held
  staff(p, 0x642926, { cap: 0xb28b54, length: 805, base: -678 })
  p.tube(steel, [[0, 791, 0, 14, 34], [0, 939, 7, 16, 57], [0, 1074, 38, 12, 36],
    [0, 1173, 87, 1, 2]], 1, 9, { axis: [1, 0, 0] })
}

function salaryman(parts, d) {
  const { t, h, limbs } = parts
  suit(parts, d.top, 0xc3a33f, { lapel: 0xd8cab3, lining: 0x315577, button: 0x655648 })
  spectacles(h, 0x8f794b, { height: 21, width: 29, radius: 2.6, square: 0.92, lens: 0x243532 })
  for (let j = 0; j < 10; j++) {
    const y = 1119 + 26 * j
    t.ball(0x402c19, [j % 2 ? 7 : -6, y, 115 + 7 * Math.sin(j * 0.31)], [5, 7, 4], null, 7)
  }
  for (let j = 0; j < 4; j++) h.tress(d.hair, [[-44, 96, 68, 26, 13], [-2, 124 + j * 8, 78, 24, 14],
    [89, 68 + 11 * j, 41, 22, 10], [125, 32 + 9 * j, -11]])
  for (let j = -4; j < 7; j++) {
    const x = j * 12 + 6
    h.tress(tone(d.hair, 0.91 + Math.sin(4.1 * j) * 0.12),
      [[x, 81 - j * j * 0.8, 76 - j * j, 23, 15],
        [x - 14, 106 - j * j * 0.67, 103 - j * j * 1.23, 16, 13],
        [x + 9, 146 - j * j, 81 - j * j * 1.2, 21, 15],
        [x + 39, 162 - j * j, 9 - j * 7, 17, 13],
        [x + 66, 117 - j * j * 1.29, -89 + j]])
  }
  const p = limbs[0].held
  p.box(0x342727, [0, 0, 0], [45, 218, 49], 8)
  p.box(0xdbd6c7, [0, 345, 0], [43, 486, 105], 11)
  for (let k = 0; k < 21; k++) {
    p.box(0xb1ac9f, [0, 115 + k * 22, 0], [45, 3, 107], 1, [0.192, 0, 0])
    for (const s of sides) p.ball(0x3f3a36, [s * 21, 114 + k * 22, 36 * Math.sin(4.41 * k)], [4, 8, 10], null, 8)
  }
}

function speech(parts, d) {
  buttoned(parts, d)
  const { h, t, limbs } = parts
  if (d.cover) {
    const start = h.start()
    h.loft(navy, [[-144, 119, 116], [-103, 128, 131], [-58, 121, 120], [-29, 122, 123]], 24,
      { folds: 8, seam: 0.019, cap: false })
    h.loop(0x443a60, [0, -29, 0], 122, 123, 5, 'xz')
    h.tube(0x9995aa, [[0, -138, 119], [0, -109, 135], [0, -28, 124]], 4)
    if (d.battle) h.fold(start, (x, y, z) => [x * 1.085, -119 + (y + 84) * 0.31, z * 1.085])
  }
  scarf(t, navy, { size: 0.864, y: 1397, n: 3 })
  for (const { shin } of limbs) binding(shin, 0xe5e1df, 143, 238, 56, 4)
}

// Vertex runs in the supplied Morphora male hand. Keep the knuckle
// bases fixed while the index and middle fingers cross and the others curl.
const fingers = (two) => (i, open, grip, s) => {
  const finger = i >= 232 && i < (two ? 380 : 306)
  const index = i < 306
  const bend = finger ? 0.023 : 0.98
  const v = (k) => (open[3 * i + k] * (1 - bend) + grip[3 * i + k] * bend) / 10
  const t = finger ? Math.max(0, Math.min(1, (-v(1) - 84) / 55)) : 0
  const cross = two ? (index ? 1 : -1) * t : 0
  const x = s * (v(0) + 17 * t), z = v(2)
  const angle = two ? -1.21 * Math.min(1, Math.max(0, (7 - v(1)) / 53)) : 0
  // The fingers pass each other in depth at the first knuckle.
  return [x * Math.cos(angle) + z * Math.sin(angle) + 19 * cross, v(1),
    z * Math.cos(angle) - x * Math.sin(angle) + cross * (19 - 15 * t)]
}

const gojo = {
  ...tailor, id: 'satoru-gojo', name: 'Satoru Gojo', role: 'Teacher · Tokyo High', cm: 190, hair: 0xf2f1fd,
  equip: { sign: { crossed: fingers(true), pointing: fingers(false) } },
  tufts: {
    edge: [
      [-112, 27], [-123, 76, 41], [-149, 123], [-137, 141], [-154, 181, -58], [-93, 160, 54],
      [-128, 214], [-74, 208, -65], [-63, 245, 27], [-38, 207], [-28, 262, -55], [13, 229, 42],
      [62, 261, -31], [68, 225], [119, 231, 27], [117, 181], [142, 213, -79], [156, 171],
      [141, 134, 28], [154, 98], [121, 67, 47], [117, 36],
    ],
    back: [[219, -141, 26], [175, -174, -24], [113, -177, 17], [44, -161], [-8, -128]], width: 23, lean: 0.16, bend: 0.15,
  },
  bangs: brush({ height: 58, peak: 5, tilt: 21, rise: 111, back: 95, rough: 1.77 }),
  skin: 0xffd4b2, fringe: 'none', spikes: 68, sweep: 0.38, length: 76, top: 0x221c32, pants: 0x221c32,
  shoe: black, volume: 1.08, headWidth: 0.947, jaw: 0.94, chin: 1.048, build: 1.011, leg: 0.946,
  face: { smirk: 3.9, iris: 0x36b4ee, size: 9.6, height: 10.2, width: 25, tilt: 0.18, brow: 3.3,
    brows: 0x988690, smile: 6, mouth: 26, lashes: true }, cover: true, outerCollar: true, detail: limitless, form: 'Blindfold',
}
const toge = {
  ...tailor, id: 'toge-inumaki', name: 'Toge Inumaki', role: 'Cursed speech · Tokyo High', cm: 164,
  bangs: fringe(-4, [
    [-92, -24, 5, 17], [-74, 9, 1, 16], [-53, 4, 6, 15], [-42, 17, -8, 16],
    [-28, 7, -13, 17], [-12, 18, 2, 14], [3, 4, 7, 15], [13, 11, 8, 16],
    [27, 15, 5, 15], [44, 3, 1, 16], [55, 9, 1, 14], [69, 17, 2, 18],
    [87, -24, -3, 17],
  ]),
  hair: 0xdcd3c1, skin: 0xf6d3b5, fringe: 'straight', length: 77, bangY: -5, part: -6,
  headSize: 1.026, chin: 0.96, jaw: 0.947, face: { iris: 0x766991, height: 9.5,
    width: 25, size: 9.7, brow: 3, tilt: 0.109, mouth: 17, smile: 1 },
  paint({ line, oval, dark }, layer) {
    if (layer !== 'over') return
    for (const s of sides) {
      oval(s * 68, 44, 8, 8, null, dark, 3)
      line('M' + s * 68 + ' 52 l' + -s * 21 + ' 10', dark, 3)
    }
  },
  top: navy, pants: 0x252132, shoe: pearl, sole: steel, baggy: 0.68, bootY: 203, tucked: 223,
  shoes: { cuff: pearl }, cover: true, form: 'Collar up', detail: speech,
}
export const cast = [
  {
    ...tailor, id: 'yuji-itadori', name: 'Yuji Itadori', role: 'First year · Tokyo High', cm: 173,
    tufts: {
      edge: [
        [-119, 33], [-132, 59], [-126, 92, 31], [-143, 121], [-116, 148, -53], [-106, 143],
        [-94, 172], [-63, 161, 29], [-65, 188], [-33, 177], [-14, 193], [4, 168, 49], [40, 186],
        [54, 170], [92, 186, -59], [87, 147, 52], [124, 141], [141, 118], [124, 93], [131, 63, 42], [118, 44],
      ],
      back: [[174, -81, 27], [133, -139, 8], [93, -174, -12], [53, -165, 9], [15, -134]], width: 17, lean: 0.091, scatter: 0.83,
    },
    hair: rose, skin: 0xf3b78f, undercut: 0x714038, length: 0, sideStart: 1.56, fringe: 'none', hairline: 66, spikes: 36, volume: 1,
    face: { shout: 21, iris: 0x864e2a, width: 24, size: 8, height: 11, tilt: 0.176, browY: 19,
      brow: 4.8, smile: 3, mouth: 24, brows: 0x422729 },
    paint({ line, dark }, layer) {
      if (layer === 'over') line('M-67 16 L-49 23 L-35 22 M67 16 L49 23 L35 22', dark, 2.1)
    },
    top: jet, pants: jet, sleeve: 'rolled', shoe: red, sole: 0x521823, bootY: 239, tucked: 262,
    shoes: { laces: 0x62262b, toe: 0xb23b36 }, build: 1.034, bulk: 1.097, stance: 1.069, baggy: 0.68,
    armOut: 0.048, curlHand: 0.49, detail: vessel,
  },
  {
    ...tailor, id: 'megumi-fushiguro', name: 'Megumi Fushiguro', role: 'Ten Shadows · Tokyo High', cm: 175,
    bangs: fringe(8, [
      [-91, -33, 4, 21], [-71, 1, 1, 17], [-54, 20, -7, 16], [-40, 10, -13, 14],
      [-13, 15, -19, 21], [5, -1, -17, 16], [21, 15, -15, 22], [44, 11, -9, 19],
      [65, -6, -3, 12], [80, 17, -6, 19], [97, -42, -9, 14],
    ]),
    tufts: {
      edge: [
        [-134, -57, -71], [-174, -34], [-143, 6, 21], [-204, 3, -66], [-214, 71, 35],
        [-172, 89], [-218, 134, -71], [-167, 127, 39], [-156, 183], [-97, 170, 61], [-132, 225],
        [-69, 206, -68], [-43, 236, 27], [-16, 182], [17, 220, -52], [50, 238, 21],
        [86, 197], [126, 202, -63], [159, 176, 39], [209, 152], [173, 108, 47], [198, 81, -74],
        [216, 74, 32], [165, 38], [198, 12, -61], [173, -29], [122, -61, -88],
      ],
      back: [[204, -122, 39], [142, -217, -29], [83, -244, 26, 11], [6, -219, -22], [-68, -173], [-114, -143, 6, 7]], width: 23, lean: -0.084, scatter: 1.23,
    },
    hair: 0x101321, skin: 0xf2c6a8, length: 86, spikes: 77, volume: 1.055, bangY: 14,
    chin: 1.05, jaw: 0.956, build: 0.955, leg: 0.955, shoe: 0x875926, bootY: 204,
    face: { iris: 0x38615a, width: 23.7, size: 8.3, height: 9.4, browY: 18, tilt: 0.163, smile: -3, mouth: 21 },
    detail: shadows,
  },
  {
    ...tailor, id: 'nobara-kugisaki', name: 'Nobara Kugisaki', role: 'Straw Doll Technique · Tokyo High',
    bangs: fringe(42, [
      [-99, -94, 8, 19], [-84, -21, 9, 18], [-67, -8, 13, 19], [-49, 10, 27, 17],
      [-37, 4, 26, 11], [-24, 7, 30, 16], [-7, 13, 24, 12], [31, 49, 13, 17],
      [53, 30, 7, 18], [74, 1, 6, 17], [91, -85, -4, 19],
    ]),
    cm: 160, body: 'f', hair: sienna, length: 147, skin: 0xffd5b9, part: 39, sweep: -0.827,
    chin: 0.995, jaw: 0.935, sideStart: 1.03, headSize: 1.049,
    face: { shout: 14, lipTint: 0.11, iris: 0x8f5637, width: 26, height: 11.5, size: 11.3, tilt: 0.212, brow: 3, lashes: true,
      browY: 19, smile: 4, mouth: 22 }, top: 0xb5c3db, sleeves: blue, pants: jet, shoe: suede, shoes: { laces: 0x312421 },
    equip: { ...bladeGrip, tip: [0, 0.209, 0.106] },
    armOut: 0.072, curlHand: [0.892, 0.364], pose: carry(-1, 0.32), detail: hammer,
  },
  {
    ...gojo, alternate: { ...gojo, id: 'gojo-uncovered', form: 'Uncovered', cover: false, spikes: 43,
      tufts: {
        edge: [
          [-129, -41], [-155, -14], [-139, 37], [-155, 86], [-122, 154], [-92, 139, 19],
          [-51, 184], [1, 181], [27, 192, -59], [72, 148], [132, 151, 37], [147, 129],
          [154, 82, -56], [142, 56], [148, 1], [121, -36],
        ],
        back: [[172, -119, 41], [102, -193, 26], [49, -161, 24], [-28, -173], [-85, -129]], width: 19, lean: -0.16,
      },
      bangs: fringe(12, [[-97, -27, 1], [-73, -6, 7], [-49, 15, 8], [-28, 6, 13],
        [-10, -14, 14], [9, 7, 15], [34, 15, 12], [62, 2, 11], [87, -33, 2]]),
      fringe: 'layered', bangY: -4, length: 102, sweep: -0.27, part: 11, volume: 1.045 },
  },
  {
    id: 'ryomen-sukuna', name: 'Ryomen Sukuna', role: 'King of Curses · Shrine', cm: 173, hair: 0xcb6961,
    tufts: {
      edge: [
        [-119, 45], [-135, 76], [-155, 116, -58], [-147, 141], [-126, 129, 48], [-114, 171],
        [-84, 159], [-99, 203], [-43, 179], [-4, 201], [26, 182, 41], [72, 205], [78, 175],
        [128, 192, -72], [115, 148], [147, 151], [137, 116, 53], [164, 89, -64], [128, 67], [129, 37],
      ],
      back: [[192, -134, 57], [157, -186, 27], [99, -197, 16], [56, -173, 22], [14, -153]], width: 19, lean: 0.46, bend: 0.31, scatter: 0.71,
    },
    skin: 0xeab08b, undercut: 0x673536, length: 0, sideStart: 1.74, spikes: 43, hairline: 78, fringe: 'none', sweep: -0.24,
    nose: 1.166, chin: 1.058, jaw: 1.054, build: 1.132, bulk: 1.128, stance: 1.086, spread: 0.086,
    face: { smirk: -4.1, iris: 0xc1252c, width: 24.3, height: 7.3, size: 6.8, tilt: 0.243, brow: 5,
      brows: 0x341d22, fierce: 0.09, smile: 9, teeth: 6, mouth: 32 }, top: ivory, pants: navy, shoe: 0x513331,
    armOut: 0.218, curlHand: 0.46, paint: tattoos, detail: shrine,
  },
  {
    ...tailor, id: 'yuta-okkotsu', name: 'Yuta Okkotsu', role: 'Special grade · Tokyo High', cm: 178,
    bangs: fringe(-15, [
      [-94, -58, 0, 21], [-71, -7, 4, 16], [-44, 19, -17, 16], [-37, 8, -25, 12],
      [-24, 24, -21, 16], [7, 11, -13, 12], [17, 26, -12, 14], [40, 27, -22, 18],
      [55, 12, -28, 17], [73, -11, -15, 18], [90, -54, -2, 18],
    ]),
    skin: 0xf3ccae, hair: 0x1c1d26, part: -14, sweep: 0.38, fringe: 'parted', length: 102,
    chin: 1.04, headWidth: 0.958, jaw: 0.941, build: 0.955,
    face: { iris: 0x373744, height: 10.6, size: 8.4, width: 24.5, brow: 3, tired: true, tilt: 0.041, smile: 1 },
    equip: { ...bladeGrip, tip: [0.022, 1.002, 0.031] },
    top: ivory, pants: 0x272634, shoe: pearl, sole: steel, shoes: { laces: steel }, detail: queen,
  },
  {
    id: 'maki-zenin', name: 'Maki Zenin', role: 'Cursed tool specialist · Tokyo High', cm: 170,
    bangs: fringe(-32, [
      [-89, -32, 2, 22], [-68, 6, -3, 19], [-47, 16, -6, 19], [-21, 1, -12, 19],
      [6, 11, -25, 18], [19, -11, -23, 14], [42, 13, -28, 16], [57, 1, -15, 18],
      [77, 9, -9, 18], [93, -52, -8, 13],
    ]),
    body: 'f', hair: 0x203732, skin: 0xf2c2a4, length: 99, sweep: 0.36, part: -31, bangY: -8,
    face: { iris: 0x666f31, height: 9.7, width: 24.6, tilt: 0.21, size: 9.6, brow: 4.4,
      browY: 17, lashes: true, mouth: 19, smile: -1 },
    paint({ shape, line }, layer) {
      if (layer !== 'under') return
      shape('M-99 -44 Q-70 -43 -59 -31 L-53 -20 Q-28 -21 -21 -13 L-19 1 L-43 10 Q-41 16 -33 21 L-21 31 Q-29 38 -43 30 L-55 25 Q-56 40 -46 49 L-53 47 L-57 54 Q-64 60 -69 56 L-73 66 L-105 62 Z', '#c48270')
      line('M-69 -20 L-30 18 L-44 30 L-34 64 M-15 63 L12 63 L20 71', '#915645', 2.3)
    },
    top: 0x222d2c, pants: 0x21262b, shoe: black, bootY: 252, sleeve: 'none', build: 0.926,
    equip: { ...bladeGrip, tip: [0, 1.173, 0.087] },
    bulk: 0.954, curlHand: [0.951, 0.36], pose: carry(-1, 0.107), detail: weapons,
  },
  {
    id: 'kento-nanami', name: 'Kento Nanami', role: 'Grade 1 sorcerer · Tokyo', cm: 184,
    skin: 0xf0bd98, hair: 0xd4bd7f, part: -39, sweep: 0.61, hairline: 79, fringe: 'none', length: 51,
    chin: 1.118, jaw: 1.101, nose: 1.26, build: 1.11, bulk: 1.107, top: 0xcfc2ab,
    shirt: 0x315577, pants: 0xcfc2ab, shoe: 0x66332a, sole: 0x3d2622,
    face: { iris: 0x60392b, width: 23, height: 8, size: 7, browY: 22, brows: 0x6a4922, mouth: 26, smile: -2 },
    equip: { ...bladeGrip, tip: [0, 0.588, 0] },
    curlHand: [0.87, 0.23], pose: carry(-1, 0.55), detail: salaryman,
  },
  { ...toge, alternate: { ...toge, id: 'toge-speaking', form: 'Collar down', cover: false } },
  panda,
]
