import { fringe } from '../../../shared/cast/fringe.js'
import { brush } from '../../../shared/cast/tufts.js'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl, steel, collar, belt, pleats } from '../../../shared/cast/tailor.js'
import { gem, studs, spectacles, ascot } from '../../../shared/cast/accessories.js'
import { sword, blade, bladeGrip, carry, earring } from '../../../shared/cast/arms.js'
import { bandolier, cape, drape, robe, binding } from '../../../shared/cast/layers.js'
import { sandals } from '../../../shared/cast/eastern.js'
import { ponytail } from '../../../shared/cast/hair.js'
import {
  bull, brass, sky, midnight, leather, linen, oxblood, mantle,
  bullPin, sunPin, grimoire, folio, ruff,
} from './vestments.js'

const denim = 0x314961, ash = 0xc9c7b3, red = 0x942327, violet = 0x8f5b91
const straw = 0xe5b962, mint = 0xa6d4c4, dark = 0x171624, blue = 0x296176
function iron(p) {
  p.loft(0x453132, [[-251, 19], [169, 21]], 10)
  for (let j = 0; j < 14; j++)
    p.loop(0x786047, [0, -216 + j * 27, 0], 21, 21, 3, 'xz', 9)
  p.box(0x353138, [0, 161, 0], [378, 64, 77], 13)
  p.ball(0x39363d, [0, -246, 0], [45, 36, 42])
  const edge = [[154, 84, 23], [274, 139, 31], [1114, 124, 26], [1327, 76, 19], [1511, 1, 2]]
  p.loft(0x37373e, edge, 8, { square: 1.45 })
  for (const s of sides) {
    p.tube(0x777175, edge.map(([y, r, z]) => [s * r * 0.927, y, 0, r * 0.095, z * 0.32]), 1, 7)
    for (let i = 0; i < 16; i++) {
      const x = 68 * Math.sin(i * 4), y = 296 + i * 57
      p.tube(0x5b5654, [[x, y, s * (31 - Math.abs(x) * 0.14)],
        [x + 14, y + 32, s * (29 - Math.abs(x) * 0.14)]], 5, 5)
    }
  }
}
function antiMagic(parts, d) {
  const { h, t, limbs, skirt, extensions } = parts
  mantle(parts, d)
  folio(t)
  belt(t, 0x815031, brass, 1003, 74, 162, 119)
  skirt.loft(linen, [[883, 187, 139], [926, 183, 133], [1013, 155, 115]], 24)
  h.loft(bull, [[26, 115, 132], [36, 118, 133], [65, 119, 134], [77, 115, 129]], 32,
    { folds: 5, seam: 0.017 })
  bullPin(h, 51, 52, 120, 0.482)
  h.tube(red, [[-104, 49, 76], [-58, 59, 126], [-32, 36, 139], [-11, 56, 137]], 6)
  h.tube(red, [[-68, 31, 121], [-53, 58, 128], [-68, 89, 118]], 5)
  h.tress(ash, [[-22, 144, 47, 27, 21], [8, 193, 28, 17, 16], [-24, 261, -13]])
  for (const { arm, shin, fore } of limbs) {
    shin.loft(denim, [[354, 66, 81], [377, 84, 92], [449, 86, 101], [532, 89, 107]], 18)
    shin.loft(0x293448, [[336, 76, 85], [382, 82, 98]], 22)
    arm.loft(0x364d67, [[1053, 72, 78], [1211, 74, 81]], 19)
    fore.loft(linen, [[990, 69, 84], [1067, 77, 89]], 17)
    fore.loft(leather, [[836, 39, 45], [896, 50, 60]], 15)
  }
  if (!d.drawn) return
  iron(limbs[0].held)
  if (!d.battle) grimoire(extensions[0], 0x291c26, red, 5)
}

function breeze({ t, h, cloak, limbs, skirt, extensions }, d) {
  cape(cloak, 0x2d3152, { hem: 134, width: 421, fullness: 1.07, trim: 0xebc98d, lining: 0xceb27a, opening: 1.28 })
  limbs[0].arm.loft(0x2d3152, [[1174, 99, 126], [1317, 101, 117], [1391, 83, 97], [1432, 34, 59, 13]], 24)
  ruff(t, 0x3d4768, 1408, 146, 109, 36)
  collar(t, midnight, 63, brass)
  robe(skirt, d.top, { hem: 795, radius: 192, stripe: linen, gap: 0.03, opening: 0.21 })
  bandolier(t, leather, -1, { width: 26, extra: 27, back: 2 })
  belt(t, leather, brass, 999, 73, 164, 125)
  folio(t, leather, 1, 0x335460)
  for (const { s, fore, shin } of limbs) {
    t.tube(linen, [[s * 35, 1396, 113, 28, 8], [s * 67, 1250, 108, 26, 8],
      [s * 72, 1021, 99, 27, 8]], 1, 8)
    studs(t, brass, [s * 48, 1127, 113], [s * 49, 1324, 133], 4, 7)
    fore.loft(0x285848, [[795, 55, 59], [930, 62, 72]], 20)
    for (const y of [801, 920]) fore.loop(brass, [0, y, 0], y === 801 ? 55 : 63, y === 801 ? 59 : 74, 6, 'xz')
    shin.tube(brass, [[-62, 427, 33], [-8, 412, 86], [0, 382, 93], [12, 415, 86], [62, 427, 33]], 6)
  }
  limbs[1].arm.loft(0xe6cea4, [[1201, 89, 104], [1252, 99, 108], [1367, 92, 105],
    [1414, 75, 85], [1440, 39, 48]], 22, { folds: 5, seam: 0.031 })
  t.tube(0xe6cea4, [[102, 1388, 83, 105, 34], [184, 1340, 94, 103, 49],
    [253, 1220, 57, 97, 71], [292, 1106, -29, 86, 115]], 1, 13)
  sunPin(t, -105, 1331, 134, 0.8)
  gem(t, 0x3b9189, [0, 1361, 136], 18)
  h.tress(ink, [[-13, 105, 6, 33, 34], [42, 176, -19, 29, 22], [13, 253, -28]])
  if (d.wind && !d.battle) grimoire(extensions[0], 0x3c775a, 0xbbf796, 4)
}

function sea(parts, d) {
  const { h, t, limbs, skirt, cloak } = parts
  if (!d.armor) mantle(parts, d)
  const c = d.armor ? 0x83bddf : linen
  folio(t, 0x9d4a36, -1, 0x3d7b8e)
  pleats(skirt, d.armor ? 0x74adc4 : violet, 643, 224, c, 20, 991, 163)
  drape(cloak, c, [[284, 271, 204, 1.51, -73], [475, 257, 204, 1.37, -49],
    [642, 254, 184, 1.18, -31], [869, 217, 159, 0.67, -21], [993, 184, 129, 0.51]],
  { trim: d.armor ? 0x467591 : brass, seam: 5, lining: d.armor ? blue : 0xbcc5d6 })
  t.tube(violet, [[0, 1037, 111, 4, 6], [0, 1278, 121, 61, 8], [0, 1341, 111, 72, 6]], 1, 11)
  belt(t, 0x86523e, brass, 1017, 67, 168, 126)
  gem(t, 0x3b7872, [0, 1020, 142], 19)
  for (const { s, fore, shin, foot } of limbs) {
    ponytail(h, d.hair, [s * 95, 66, -58], 501, 48, s * 90, 0xa0aec3, violet, 85)
    // Petal-shaped gathers and a pair of folded ends at each tie.
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3
      h.ball(i % 2 ? violet : 0x713d7f, [s * 131, 64 + 19 * Math.sin(a), -45 + 17 * Math.cos(a)],
        [12, 14, 21], [-a, 0, -s * 0.21])
    }
    for (const edge of sides)
      h.lock(violet, [[s * 122, 61, -44, 9, 9], [s * (132 + 12 * edge), 24, -64 + 13 * edge, 10, 5],
        [s * (133 + 18 * edge), -13 + 7 * edge, -82 + 19 * edge, 4, 2]])
    h.ball(0xa269b2, [s * 143, 64, -45], [6, 11, 11])
    fore.loft(c, [[865, 74, 81], [913, 72, 87], [1049, 66, 75]], 21, { folds: 8, seam: 0.063 })
    fore.loft(0x635242, [[786, 49, 57], [865, 63, 68]], 20)
    fore.loop(brass, [0, 792, 0], 49, 56, 6, 'xz')
    shin.loft(c, [[159, 89, 97], [251, 76, 91], [382, 74, 92], [434, 71, 83]], 20)
    shin.loft(brass, [[394, 82, 93], [421, 84, 96]], 18)
    sandals(foot, 0xbda86f, 0x8c784d)
    if (d.armor) {
      for (let j = 0; j < 4; j++)
        h.lock(c, [[s * 98, 30 + 19 * j, 5, 16, 21], [s * (121 + j * 4), 86 + 29 * j, -52, 19, 20],
          [s * (135 + j * 11), 121 + 35 * j, -104]])
      t.ball(0x99cda9, [s * 116, 1309, 112], [46, 58, 19])
      t.tube(c, [[s * 164, 1372, 6, 81, 87], [s * 246, 1411, -19, 62, 85],
        [s * 308, 1484, -68, 2, 6]], 1, 10)
    }
  }
  collar(t, blue, 33, brass, 71, 73)
  gem(t, 0x4d9ca6, [0, 1388, 122], 12)
}

function darkness({ h, t, cloak, limbs, skirt }, d) {
  const rows = [[916, 347, 219, 1.68, -87], [1041, 304, 191, 1.44, -32],
    [1211, 294, 171, 1.38, -20], [1369, 237, 149, 0.81], [1421, 108, 105, 0.65]]
  // A half cape falls from the right shoulder.
  const first = cloak.start()
  for (const [y, rx, rz, gap, z = 0] of rows) for (let k = 0; k <= 26; k++) {
    const a = Math.PI + 0.81 - y / 1600 + (Math.PI - gap) * k / 26
    cloak.vertex(Math.sin(a) * rx, y + 13 * Math.sin(10 * a), z + rz * Math.cos(a), tone(bull, 0.9 + 0.1 * Math.cos(12 * a)))
  }
  cloak.link(first, 27, rows.length, false, false)
  limbs[0].arm.loft(bull, [[1169, 113, 146], [1378, 99, 113], [1424, 59, 71, 19]], 22)
  t.tube(bull, [[-68, 1428, 21, 62, 52], [-151, 1367, 71, 96, 72], [-203, 1288, 43, 68, 87]], 1, 12)
  bullPin(t, -144, 1331, 142)
  t.tube(bull, [[-149, 1357, 117], [-23, 1362, 132], [106, 1393, 86], [137, 1411, 6], [141, 1399, -97], [18, 1331, -135]], 7)
  t.tube(0x563832, [[-62, 1435, 55], [-35, 1374, 107], [0, 1288, 136], [54, 1382, 105], [62, 1435, 55]], 5)
  gem(t, 0x435c62, [0, 1271, 138], 14, steel)
  folio(t, leather, -1)
  belt(t, 0x342824, steel, 1024, 101, 167, 115)
  belt(skirt, 0x785130, brass, 914, 58, 181, 123)
  if (d.battle) blade(limbs[0].held, { grip: 0x735641, trim: brass, length: 834, width: 26, swept: 51, guard: 72, dir: 1 })
  if (!d.seated) sword(t, { empty: d.battle, c: ink, x: 178, z: 135, y: 982, h: 834, lean: 1.24, guard: 72, grip: 0x735641, metal: brass })
  for (const { fore, shin } of limbs) {
    fore.loft(leather, [[792, 48, 54], [866, 52, 61]], 16)
    for (const j of [334, 411]) shin.loft(0x28242b, [[j, 79, 99], [j + 39, 83, 98]], 21)
    shin.box(steel, [0, 356, 96], [44, 31, 13], 3)
  }
  for (const s of sides)
    h.tress(0x242336, [[s * 31, 114, 61, 19, 17], [s * 43, 77, 102, 16, 11],
      [s * 52 + 5, 41, 102, 11, 7], [s * 36, 26, 104]])
  h.tress(0x21202c, [[-17, 119, 77, 18, 16], [-21, 41, 116, 17, 8], [-24, 2, 108]])
}

function thunder(parts, d) {
  const { skirt, t, limbs } = parts
  mantle(parts, d)
  robe(skirt, mint, { hem: 644, y: 1045, radius: 231, stripe: 0x738f86, band: 9, fold: 8 })
  belt(t, leather, brass, 1061, 80, 155, 124)
  t.box(0x71402e, [0, 1231, 111], [155, 244, 24], 11)
  studs(t, brass, [0, 1148, 128], [0, 1318, 128], 4, 9)
  folio(t, leather, -1, sky)
  for (const { s, fore, shin, foot } of limbs) {
    fore.loft(mint, [[929, 62, 78], [961, 79, 83], [1019, 71, 77], [1067, 69, 72]], 17)
    for (let j = 0; j < 6; j++)
      shin.ball(brass, [s * 39, 133 + 56 * j, 54 + 8 * Math.sin(j)], [6, 7, 6], null, 8)
    if (!d.bolt) continue
    const c = 0x6eeaf2
    binding(fore, 0x286580, 809, 958, 49, 4, { taper: 22, thread: c })
    fore.tube(c, [[s * 44, 804, 12], [s * 116, 889, -72], [s * 93, 924, -64],
      [s * 163, 1098, -142]], 11, 6)
    foot.tube(c, [[s * 38, 56, 133], [s * 89, 61, 31], [s * 71, 82, -74],
      [s * 132, 171, -127]], 14, 7)
  }
}

function fire(parts, d) {
  const { h, t, limbs } = parts
  mantle(parts, d)
  belt(t, pearl, steel, 1001, 74, 159, 112)
  folio(t, bull, -1, red)
  spectacles(h, 0x929099, { width: 26, radius: 2.8, height: 14, lens: 0x322245 })
  for (let i = 0; i < 9; i++) {
    const z = 109 - i * 27
    h.tress(0x191522, [[0, 69, z, 28, 28], [4, 142 + 32 * Math.cos(i * 0.53), z - 12, 26, 28],
      [0, 224 + 39 * Math.cos(i * 0.48), z - 52]])
    for (const s of sides) {
      const peak = 215 + 33 * Math.cos(i * 0.47) + s * 12 * Math.cos(i * 2.3)
      h.tress(tone(0x2c253a, 0.77 + 0.37 * Math.cos(4.78 * i + s)),
        [[s * 19, 93, z - 4, 11, 16], [s * 24, 146 + 16 * Math.cos(i), z - 13, 14, 19],
          [s * 15, peak - 44, z - 34, 7, 14], [s * (3 + i % 3), peak, z - 61]], [0, 0, 1])
    }
  }
  for (const { s, fore } of limbs) {
    earring(h, s, brass, { drop: 12 })
    t.tube(pearl, [[s * 31, 1380, 116], [s * 18, 1269, 122], [s * 8, 1124, 112]], 7)
    fore.loft(0x33324a, [[921, 71, 79], [972, 68, 77], [1101, 66, 70]], 17)
    fore.loft(ink, [[771, 49, 56], [838, 53, 58]], 18)
  }
}

function flora(parts, d) {
  const { h, t, cloak, skirt, limbs } = parts
  mantle(parts, d)
  cape(cloak, 0xac4054, { trim: brass, lining: oxblood, width: 319, opening: 1.42, hem: 430 })
  collar(t, sky, 49, brass)
  ascot(t, 0x528a89, 0x33696c, 0.71, 1364)
  belt(t, leather, brass, 1011, 117, 169, 122)
  gem(t, 0x7fa53d, [0, 1008, 136], 22)
  for (let i = 0; i < 3; i++)
    robe(skirt, i === 2 ? 0xefe6d6 : linen, { hem: 663 + i * 66, y: 983, radius: 246 - i * 10, wave: 14,
      stripe: i === 2 ? brass : 0xbc9683, band: 8, fold: 14, depth: 0.074 })
  folio(t, leather, 1, 0x567848)
  for (const { s, fore, thigh } of limbs) {
    h.tress(d.hair, [[s * 84, 87, 11, 21, 24], [s * 119, -60, 4, 27, 26], [s * 96, -147, 54, 25, 21],
      [s * 129, -221, 47, 15, 14], [s * 158, -211, 29]])
    fore.loft(linen, [[824, 61, 75], [908, 72, 87], [1038, 73, 78]], 20, { folds: 8, seam: 0.057 })
    fore.loft(brass, [[780, 51, 61], [838, 62, 71]], 18)
    thigh.loft(0x794330, [[478, 68, 76], [559, 73, 81], [641, 83, 96]], 20)
  }
}

function time({ t, h, cloak, skirt, limbs }) {
  const ruby = 0x9d2634
  cape(cloak, ruby, { hem: 188, width: 406, opening: 1.162, lining: 0x772337, wind: 75 })
  drape(skirt, ruby, [[192, 346, 237, 0.089, -33], [419, 321, 216, 0.098, -14],
    [673, 272, 194, 0.11], [882, 243, 169, 0.13], [1056, 201, 148, 0.136]],
  { trim: pearl, seam: 26, lining: 0x671826, fold: 12 })
  robe(skirt, ruby, { hem: 193, radius: 287, y: 1056, waist: 188, wave: 3 })
  t.loft(ruby, [[978, 206, 148], [1162, 203, 131], [1365, 233, 153]], 24, { folds: 10, seam: 0.029 })
  collar(t, 0x404f81, 57, brass)
  for (const { arm, fore } of limbs) {
    arm.loft(ruby, [[1044, 104, 118], [1326, 99, 121], [1405, 72, 86]], 20)
    fore.loft(ruby, [[847, 113, 129], [1081, 112, 118]], 20)
    fore.loft(0x3d487a, [[778, 59, 67], [888, 78, 97]], 20)
    for (let j = 0; j < 16; j++) {
      const a = tau * j / 16
      fore.ball(pearl, [113 * Math.sin(a), 851, 127 * Math.cos(a)], [22, 31, 21], null, 8)
    }
  }
  for (let j = 0; j < 3; j++) ruff(t, pearl, 1407 - j * 42, 210 + j * 20, 149 + j * 18, 43)
  ruff(t, pearl, 1220, 174, 147, 32)
  t.tube(pearl, [[0, 1399, 149, 66, 33], [0, 1301, 198, 99, 42], [0, 1204, 186, 106, 37],
    [0, 1124, 149, 24, 23]], 1, 15)
  sunPin(t, 72, 1325, 224)
  gem(t, 0x397190, [72, 1325, 237], 23)
  h.tress(0xc09862, [[-33, 101, 59, 27, 18], [-46, 61, 91, 20, 18], [-71, -22, 92]])
}

function night({ h, t, cloak, limbs }, d) {
  ponytail(h, d.hair, [0, 108, -111], 472, 46, 71, 0x282539, undefined, 69)
  collar(t, dark, 72, 0x55525e, 106, 112)
  cape(cloak, 0x303747, { hem: 186, width: 366, trim: 0x161c26, lining: 0x1e2332, opening: 0.99 })
  for (let j = 0; j < 5; j++) {
    const y = 1142 + 53 * j, r = 263 + j * 5
    const path = []
    for (let i = 0; i <= 44; i++) {
      const a = tau * i / 44
      path.push([r * Math.sin(a), y + 56 * Math.sin(a) - 47 * Math.cos(a), Math.cos(a) * 162, 47, 15])
    }
    t.tube(tone(0x303747, 0.76 + 0.068 * j), path, 1, 9, { axis: [0, 1, 0], square: 0.72 })
  }
  t.loft(0x303747, [[1197, 208, 141], [1328, 267, 161], [1392, 218, 132], [1442, 96, 94]], 26)
  for (const y of [882, 929, 976, 1023, 1070])
    belt(t, 0x394266, null, y, 42, 178 - Math.abs(y - 892) * 0.128, 127)
  for (const { hand } of limbs) hand.loop(steel, [0, -21, 0], 33, 44, 4, 'xz')
  bullPin(t, 86, 1342, 166, 0.61)
}

function thread(parts, d) {
  const { h, t, skirt, limbs } = parts
  mantle(parts, d)
  if (d.hat) {
    h.loft(0x813044, [[93, 308, 248], [107, 302, 238], [133, 144, 149],
      [186, 121, 127], [276, 102, 107, 18, -6], [356, 63, 72, 71, -11],
      [379, 42, 46, 125, -18]], 36, { folds: 9, seam: 0.021 })
    h.lock(0x813044, [[85, 353, -18, 51, 62], [164, 375, -22, 41, 42],
      [214, 336, -16, 26, 28], [269, 345, -32]])
    h.loft(0xa6a7d4, [[131, 152, 154], [178, 137, 144], [201, 132, 138]], 26)
    gem(h, 0x416479, [12, 164, 148], 22)
  }
  collar(t, 0x562139, 46, brass)
  belt(t, 0x8e87ac, brass, 981, 94, 178, 123)
  robe(skirt, d.top, { hem: 664, y: 974, radius: 227, stripe: brass, band: 11, wave: 11, fold: 14 })
  folio(t, 0x7e6a9d, -1, 0x9c437a)
  for (const { fore, hand, s } of limbs) {
    fore.loft(d.top, [[784, 48, 56], [963, 56, 69]], 18)
    hand.loop(brass, [0, -5, 0], 35, 47, 6, 'xz')
    for (let j = 0; j < 4; j++)
      hand.tube(0xe686ac, [[s * 34, -11, -28], [s * 53, -57, j * 22 - 33], [s * 8, -114, j * 19 - 29]], 1.6, 5)
  }
}

function hoveringBook(rig, { breath, stride }) {
  const book = rig.attachments[0]
  book.rotation.set(-0.21 + breath * 0.072, -0.57, 0.06 * breath + stride * 0.15)
  book.position.y = 0.258 + 0.054 * breath
}
const armed = carry(-1, 0.31)
const asta = {
  id: 'asta', name: 'Asta', role: 'Anti Magic · Black Bulls', cm: 155,
  tufts: {
    edge: [
      [-151, 23], [-191, 65, -47], [-157, 83], [-216, 116], [-147, 120, 54], [-173, 172],
      [-127, 144, -69], [-113, 217], [-66, 181], [-51, 233, -62], [-23, 214, 36], [24, 248],
      [36, 204], [91, 241, -72], [94, 186, 43], [178, 194], [138, 143], [199, 142, 22],
      [172, 109], [212, 74, -37], [183, 70, 54], [145, 34],
    ],
    back: [[201, -127, 46], [147, -212, 32], [85, -236, 18], [23, -221, 26], [-39, -178, 7], [-108, -147]], width: 24, scatter: 1.23, lean: 0.22,
  },
  bangs: brush({ height: 73, tilt: 4, rise: 81, back: 31, rough: 1.56 }),
  hair: ash, skin: 0xf1b085, hairline: 68, length: 57, spikes: 68, sweep: 0.27, volume: 1.047, fringe: 'none',
  build: 1.14, armOut: 0.137, bulk: 1.17, headSize: 1.053, jaw: 1.041, chin: 0.971, stance: 1.09,
  face: { shout: 23, iris: 0x399856, width: 26, size: 10.7, height: 12, tilt: 0.222, browY: 19,
    brows: 0x514a3d, brow: 5.2, fierce: 0.096, teeth: 7, mouth: 29, smile: 8 },
  top: linen, sleeve: 'short', pants: denim, leggings: 0xf1b085, baggy: 0.68,
  bootY: 211, shoe: ink, sole: linen, shoes: { toe: pearl, cuff: 0x322b31 }, form: 'Squad robe', detail: antiMagic,
}
const yuno = {
  id: 'yuno-grinberryall', name: 'Yuno Grinberryall', role: 'Wind Magic · Golden Dawn', cm: 172,
  bangs: fringe(-17, [
    [-102, -51, 23, 19], [-91, -14, 11, 17], [-66, 2, 26, 19], [-51, 19, 13, 16],
    [-27, 4, 7, 14], [-17, 21, -8, 17], [3, 18, -19, 21], [17, -31, -23, 15],
    [34, 16, 6, 17], [60, 6, -17, 19], [66, 16, 9, 13], [94, -18, -29, 21],
    [99, -102, -11, 17],
  ]),
  tufts: {
    edge: [
      [-143, -52, -101], [-137, -22], [-166, 27, -47], [-140, 32], [-178, 91], [-144, 103, 33],
      [-131, 144], [-87, 159], [-55, 187], [-32, 163], [16, 192], [47, 154], [100, 161, -62],
      [117, 147], [151, 126], [161, 76, 28], [155, 47], [166, 11, -38], [128, -39, -87], [137, -78],
    ],
    back: [[152, -113, 29], [111, -153, 19], [69, -193, 41], [7, -168, 21], [-76, -158, -14], [-108, -114, 14, 6]], width: 21, lean: 0.18, bend: 0.34, scatter: 0.79,
  },
  hair: 0x161626, skin: 0xffdaba, part: -17, length: 113, sweep: 0.186, bangY: 5, spikes: 29, curl: 18,
  jaw: 0.943, chin: 1.066, headWidth: 0.928, build: 0.951, leg: 0.965, armOut: 0.124,
  face: { iris: 0x9b7737, width: 23.7, size: 8.5, height: 9.4, brow: 3.5, tilt: 0.192, smile: -1, mouth: 18 },
  top: oxblood, sleeves: linen, pants: linen, shoe: dark, bootY: 461, detail: breeze, form: 'Golden Dawn',
}
const noelle = {
  id: 'noelle-silva', name: 'Noelle Silva', role: 'Water Magic · Black Bulls', cm: 161,
  bangs: fringe(-4, [
    [-102, -69, 13, 17], [-94, -16, 13, 16], [-78, 5, 2, 11], [-68, 15, 12, 13],
    [-51, 7, 21, 15], [-30, 10, 4, 18], [-23, 12, 0, 13], [-7, 21, 2, 15],
    [7, 14, -4, 17], [26, 18, -5, 11], [36, 7, 4, 13], [55, 10, -13, 16],
    [66, 13, -7, 14], [82, 2, -14, 13], [93, -33, -12, 13], [107, -81, -9, 18],
  ]),
  body: 'f', hair: 0xd6d6e7, length: 102, part: -9, fringe: 'straight', bangY: 7, skin: 0xffd8bd,
  volume: 1.032, headWidth: 0.954, chin: 0.966, leg: 0.896, armOut: 0.129,
  face: { iris: 0xb35289, width: 26, size: 12.4, height: 12.4, tilt: 0.199, lashes: true,
    brow: 3.2, brows: 0x6b556a, browY: 23, blush: 0.26, smile: -2, mouth: 18 },
  top: linen, pants: 0x543855, shoe: linen, sole: 0x8d6c38, detail: sea, form: 'Squad robe',
}
const luck = {
  id: 'luck-voltia', name: 'Luck Voltia', role: 'Lightning Magic · Black Bulls', cm: 167,
  bangs: fringe(14, [
    [-101, -31, 6, 17], [-88, 4, 8, 14], [-75, -15, 3, 21], [-59, 11, 16, 19],
    [-28, -6, -8, 17], [-11, 2, -19, 18], [3, 11, -11, 13], [19, -12, -13, 23],
    [32, 9, -7, 15], [60, 4, -25, 19], [81, 1, -19, 20], [102, -41, -31, 15],
  ]),
  tufts: {
    edge: [
      [-134, -37], [-169, 8, -64], [-131, 19], [-174, 66, -7], [-143, 84], [-167, 133],
      [-127, 112, 47], [-121, 168], [-106, 142], [-86, 188, -74], [-24, 170, 26], [26, 207],
      [57, 182, 39], [106, 188], [130, 145, 39], [170, 144, -31], [148, 115], [178, 88, 57],
      [142, 54], [184, 41], [155, 18], [162, -17, -37], [128, -51, 27],
    ],
    back: [[164, -116, 51], [123, -171, 52], [101, -174, 41], [31, -183, 52], [-21, -157, 29], [-91, -124]], width: 18, lean: 0.51, bend: -0.52, scatter: 1.1,
  },
  hair: straw, length: 89, fringe: 'layered', sweep: 0.32, spikes: 31, wave: 0.43, skin: 0xffd3ad,
  chin: 0.96, headSize: 1.053, headWidth: 0.971, jaw: 0.923, build: 0.937, leg: 0.904, armOut: 0.112,
  face: { smirk: 2.1, iris: 0x369cc1, width: 26, size: 9.3, height: 13.9, brow: 2.9, browY: 23, tilt: 0.023,
    smile: 11, teeth: 10, mouth: 30, brows: 0x805934 }, top: mint, pants: 0x2b4b50, shoe: 0x704137,
  bootY: 472, sleeve: 'short', shoes: { cuff: leather }, detail: thunder, form: 'Squad robe',
}
const vanessa = {
  id: 'vanessa-enoteca', name: 'Vanessa Enoteca', role: 'Thread Magic · Black Bulls', cm: 170, body: 'f',
  bangs: fringe(-26, [
    [-94, -89, -2, 17], [-74, -1, 4, 13], [-58, 16, 21, 18], [-39, 21, 8, 15],
    [-17, 39, -13, 16], [14, 44, -29, 18], [61, 28, -42, 23], [87, 7, -45, 17],
    [101, -41, -22, 18],
  ]),
  hair: 0xda8195, length: 433, hairBack: 252, sideStart: 1.091, part: -32, sweep: 0.642, fringe: 'parted', wave: 1.34,
  volume: 1.139, skin: 0xf7caaf, jaw: 0.961, chin: 1.069, nose: 1.089, build: 0.924, armOut: 0.131,
  face: { smirk: 2.4, lipTint: 0.25, iris: 0x8e6293, width: 27, size: 10.4, height: 10, tilt: 0.196, lashes: true, lash: 3.3,
    brow: 3.2, smile: 5.8, mouth: 23, brows: 0x754156 }, top: 0x721d39, pants: 0x4e142e, shoe: 0x75203d,
  bootY: 443, sole: 0x38172b, hat: true, form: 'Witch hat', detail: thread,
}

export const cast = [
  { ...asta, alternate: { ...asta, id: 'asta-iron', drawn: true, equip: { grip: [0.71, 2.43], tip: [0, 1.511, 0] }, form: 'Demon-Slayer Sword',
    anchors: [[454, 1207, 207]], curlHand: [0.94, 0.51],
    pose(rig, state) { armed(rig, state); rig.limbs[0].held.rotation.z -= 0.27; hoveringBook(rig, state) } } },
  { ...yuno, alternate: { ...yuno, id: 'yuno-wind', form: 'Four-leaf grimoire', wind: true,
    anchors: [[451, 1209, 232]], emissive: { [0xbbf796]: 1.03 }, pose: hoveringBook } },
  { ...noelle, alternate: { ...noelle, id: 'noelle-armor', form: 'Valkyrie dress',
    armor: true, top: 0x83bddf, sleeves: 0x5c8caa, pants: 0xb0d8ea, shoe: 0x679ebf } },
  {
    id: 'yami-sukehiro', equip: { ...bladeGrip, tip: [0.042, 0.968, 0.029] }, name: 'Yami Sukehiro', role: 'Captain · Black Bulls', cm: 183,
    tufts: {
      edge: [
        [-127, -4], [-154, 61], [-163, 87, -53], [-141, 103], [-162, 151], [-99, 153, 52],
        [-114, 189], [-58, 173], [-36, 205, 46], [-2, 182, -79], [41, 211], [63, 186, 49],
        [103, 201], [94, 149], [163, 136], [146, 98, 54], [171, 87], [143, 37], [140, 19, -69],
      ],
      back: [[192, -119, -33], [137, -188, -31], [74, -207, -21], [24, -193, -16], [-39, -156], [-97, -119]], width: 20, lean: -0.31, bend: 0.29,
    },
    bangs: brush({ height: 69, peak: 10, tilt: -18, rise: 54, back: 36, rough: 1.51 }),
    hair: 0x1c1b22, skin: 0xd59870, hairline: 76, length: 89, spikes: 49, sweep: -0.63, fringe: 'none', sideStart: 1.64,
    chin: 1.15, nose: 1.32, jaw: 1.172, headWidth: 1.048, build: 1.278, depth: 1.212, bulk: 1.372,
    stance: 1.156, spread: 0.109, armOut: 0.148, athletic: 1.297, curlHand: 0.579,
    face: { smirk: -2.4, iris: 0x524a43, width: 23, size: 6.5, height: 7.6, tilt: 0.167, browY: 17,
      brow: 5.9, fierce: 0.19, tired: true, stubble: true, mouth: 32, smile: -2, angular: true },
    top: 0xdedfe5, sleeve: 'none', pants: 0x523c32, shoe: 0x26232c, bootY: 438, tucked: 456, baggy: 0.432,
    detail: darkness,
  },
  { ...luck, alternate: { ...luck, id: 'luck-bolt', form: 'Lightning armor', bolt: true,
    emissive: { [0x6eeaf2]: 1.21 }, curlHand: 0.87, armOut: 0.184 } },
  {
    id: 'magna-swing', name: 'Magna Swing', role: 'Fire Magic · Black Bulls', cm: 169,
    hair: 0x8a849e, skin: 0xeeb891, fringe: 'none', hairline: 64, length: 42, volume: 0.951,
    chin: 1.126, headWidth: 0.968, jaw: 1.041, nose: 1.197, build: 1.03, bulk: 1.051,
    face: { iris: 0x524762, width: 24, height: 8, size: 7, tilt: 0.256, browY: 20, brow: 5.2,
      fierce: 0.18, brows: dark, mouth: 27, teeth: 7, smile: 8 },
    paint({ shape }, layer) {
      if (layer === 'over') shape('M-9 101 L0 95 L9 101 L4 114 L-5 114 Z', '#312933')
    },
    top: 0x302f42, sleeve: 'short', pants: 0x35354a, shoe: dark, bootY: 483, armOut: 0.109, curlHand: 0.445,
    detail: fire,
  },
  {
    id: 'mimosa-vermillion', name: 'Mimosa Vermillion', role: 'Plant Magic · Golden Dawn', cm: 158,
    bangs: fringe(10, [
      [-104, -117, 5, 21], [-82, -53, 3, 25], [-69, 17, 12, 18], [-54, 14, 9, 14],
      [-31, 19, 9, 22], [-22, 18, 16, 16], [6, 22, 11, 19], [19, 19, 3, 18],
      [41, 17, 14, 19], [59, 19, -3, 19], [76, 10, -3, 18], [85, -36, 2, 23],
      [104, -93, -1, 16],
    ]),
    body: 'f', skin: 0xffd9b9, hair: 0xdb8835, length: 435, hairBack: 229, part: 9, wave: 1.26, curl: 53, fringe: 'straight',
    bangY: 13, volume: 1.134, jaw: 0.953, headSize: 1.064, armOut: 0.148,
    face: { iris: 0x84a142, width: 26, height: 13.3, size: 13.4, lashes: true, tilt: 0.07,
      brow: 2.78, brows: 0x945132, blush: 0.34, smile: 4, mouth: 17 },
    top: linen, mantle: 0xcca970, sun: true, trim: 0xe3cb8c, pants: 0x61392e, shoe: 0x794330, bootY: 501,
    detail: flora,
  },
  {
    id: 'julius-novachrono', name: 'Julius Novachrono', role: 'Wizard King · Clover Kingdom', cm: 180,
    bangs: fringe(32, [
      [-94, -19, 16, 18], [-71, 1, 27, 19], [-53, 28, 36, 17], [-42, 36, 51, 20],
      [-24, 37, 37, 18], [-12, 57, 32, 18], [19, 51, 8, 16], [49, 48, -14, 17],
      [66, 28, -18, 17], [84, -2, -31, 19], [98, -36, -21, 16],
    ]),
    hair: 0xc4a06c, skin: 0xf5c395, length: 86, sweep: 0.62, part: 32, fringe: 'parted',
    chin: 1.087, jaw: 1.061, nose: 1.139, build: 1.079, armOut: 0.181,
    face: { iris: 0x765097, width: 24.6, size: 8.9, height: 9.6, browY: 19, brows: 0x725033,
      tilt: 0.082, smile: 6, mouth: 25 },
    paint({ shape }, layer) {
      if (layer === 'over') shape('M39 -59 L43 -50 L52 -49 L45 -43 L48 -34 L39 -40 L30 -34 L33 -43 L26 -49 L36 -50 Z', '#475a95')
    },
    top: 0x394067, pants: 0xb9a383, shoe: 0x9e744e, bootY: 415, detail: time,
  },
  {
    id: 'nacht-faust', name: 'Nacht Faust', role: 'Vice-captain · Black Bulls', cm: 180,
    bangs: fringe(4, [
      [-94, -71, 13, 16], [-84, -14, 8, 18], [-61, 7, 2, 18], [-44, 6, 3, 17],
      [-29, 4, -2, 15], [-11, -2, 6, 15], [6, 8, 3, 16], [27, 5, 3, 14],
      [39, 4, -3, 14], [56, 6, -4, 14], [79, 5, -16, 18], [89, -53, -12, 19],
    ]),
    hair: 0x11111e, skin: 0xf6d5bc, length: 106, part: 2, bangY: -3, fringe: 'straight',
    headWidth: 0.905, jaw: 0.927, chin: 1.06, build: 0.913, bulk: 0.908, leg: 0.925,
    face: { iris: 0x718395, height: 8.8, size: 8.2, width: 23.4, tilt: 0.013, browY: 17,
      tired: true, mouth: 22, smile: 3.3 }, top: dark, pants: dark, shoe: ink, glove: dark,
    bootY: 411, armOut: 0.122, detail: night,
  },
  { ...vanessa, alternate: { ...vanessa, id: 'vanessa-robe', form: 'Squad robe', hat: false } },
]
