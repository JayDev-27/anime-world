import { sides, tone } from '../../../shared/cast/sculpt.js'
import { collar, belt, ink, pearl, steel, pleats } from '../../../shared/cast/tailor.js'
import { robe, binding, scarf } from '../../../shared/cast/layers.js'
import { spectacles, jacket, studs, ascot } from '../../../shared/cast/accessories.js'
import { shirt, suit, caseHandle, zipper, shorts } from '../../../shared/cast/street.js'
import * as cuts from './hair.js'
import { bladeGrip, carry } from '../../../shared/cast/arms.js'

const tar = 0x12101e, red = 0xa11132, wine = 0x63122d, navy = 0x221e39, plum = 0x393159
const amber = 0xffb225, denim = 0x50698b, pin = 0xee3c41, cool = 0xd8dfe8

// Four separate roots on either side of the spine. Each outer filament
// follows the surface, including the taper around the return bend.
const roots = [[-42, 1117, -84], [42, 1117, -84], [-42, 1040, -84], [42, 1040, -84]]
function rinkaku({ extensions }, c = red) {
  for (const [i, p] of extensions.entries()) {
    const s = i % 2 ? 1 : -1
    const path = i < 2 ?
      [[0, 0, 0, 46], [s * 268, 58, -267, 78], [s * 516, 317, -329, 74], [s * 580, 591, -243, 58],
        [s * 504, 820, -102, 38], [s * 378, 895, 103, 2]] :
      [[0, 0, 0, 54], [s * 186, -141, -322, 81], [s * 464, -316, -382, 63],
        [s * 665, -321, -244, 47], [s * 718, -209, 11, 24], [s * 676, 28, 148, 1]]
    p.lock(c, path.map(([x, y, z, r], k) => [x, y, z, r, r * 0.77, tone(c, 0.5 + k * 0.26)]))
    for (let k = -2; k <= 2; k++) {
      const shade = k === 0 ? 0xf53940 : k % 2 ? wine : 0x43182b
      p.lock(shade, path.map(([x, y, z, r], j) => [x + k * r * 0.33, y + r * 0.46 * Math.cos(j),
        z + r * (0.79 - 0.12 * Math.abs(k)), r * 0.15, r * 0.16]))
    }
    for (let j = 1; j <= 3; j++) {
      const [x, y, z, r] = path[j]
      p.lock(wine, [[x, y, z, r * 0.71, r * 0.64], [x + s * r * 0.86, y + r * 0.33, z, r * 0.36, r * 0.38],
        [x + s * r * 1.39, y + r, z]])
    }
  }
}
function ripple({ attachments }, { time, stride, phase }) {
  for (const [i, b] of attachments.entries()) {
    const side = i % 2 ? 1 : -1
    const wave = 2.05 * time + i * 0.91
    b.rotation.set(Math.sin(wave) * 0.074 - stride * 0.34,
      side * (0.085 * Math.cos(wave) + stride * 0.21),
      side * (0.066 * Math.sin(wave - 1) + 0.068 * stride * Math.sin(6.28 * phase)))
  }
}

function student({ t, limbs }) {
  shirt(t)
  t.loft(0x59545b, [[895, 164, 131], [968, 165, 119], [1121, 150, 111], [1263, 183, 116],
    [1368, 186, 113], [1413, 122, 92]], 28, { folds: 11, seam: 0.019 })
  for (const { s, fore } of limbs) {
    t.tube(pearl, [[s * 55, 1401, 103, 32, 9], [s * 17, 1340, 116, 17, 6], [0, 1314, 119, 3, 4]])
    t.tube(0x3d3a43, [[s * 82, 1412, 84], [s * 52, 1352, 116], [0, 1298, 123]], 9)
    fore.loft(pearl, [[784, 39, 45], [812, 41, 47]], 18)
  }
}

function centipede({ t, pelvis, limbs, extensions }) {
  rinkaku({ extensions })
  collar(t, tar, 84, 0x676676)
  zipper(t, 0x9998ac, 1011, 1415, 32)
  belt(pelvis, tar, 0x383842, 968, 52, 162, 112)
  for (const { s, arm, fore, thigh, shin } of limbs) {
    arm.loft(cool, [[1307, 71, 77], [1360, 75, 79], [1399, 57, 63], [1422, 11, 14]], 16)
    t.tube(0xbac4da, [[s * 23, 1303, 115], [s * 109, 1311, 96], [s * 166, 1299, 58]], 5)
    t.tube(0x626375, [[s * 18, 1288, 116], [s * 98, 1294, 101], [s * 157, 1289, 63]], 4)
    for (let j = 0; j < 3; j++) t.tube(0x696574, [[s * 146, 1232 - 61 * j, 33],
      [s * 119, 1190 - 57 * j, 67], [s * 65, 1178 - 59 * j, 93]], 4)
    fore.loft(0x474551, [[806, 47, 50], [853, 43, 49]], 14)
    binding(fore, 0x3b3543, 856, 1021, 41, 4, { taper: 15 })
    shorts(thigh, 0x20202e, { width: 98, hem: 613, puff: 7 })
    shin.loft(0x292833, [[257, 63, 67], [311, 65, 76], [338, 63, 72]], 20)
  }
}

function asymmetric(h, c, s, reach = 83) {
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 12
    h.tress(tone(c, 0.84 + 0.056 * j), [[-s * (35 + x), 122 - j * 3, 43, 23, 19],
      [s * (16 + x * 1.31), 76 - j, 101 - 0.24 * x, 26, 17],
      [s * (48 + x), 12 + j * 3, 97 - 0.5 * x, 24, 13],
      [s * (69 + x * 0.83), -reach * (1 - j * 0.088 + 0.07 * Math.sin(j * 3.9)), 77 - 0.56 * x]])
  }
}

function rabbit({ h, t, pelvis, limbs }, d) {
  asymmetric(h, d.hair, -1, 99)
  jacket(t, denim, { open: 0.57, lining: navy, lapel: 0x394965, hem: 934, trim: plum })
  scarf(t, 0xeee0bf, { size: 0.86, n: 4, y: 1391 })
  belt(pelvis, navy, ink, 969, 46, 155, 117)
  for (const { s, thigh, fore, shin } of limbs) {
    fore.loft(navy, [[793, 46, 52], [854, 50, 57]], 18)
    t.box(navy, [s * 96, 1097, 88], [72, 14, 18], 3, [0, s * 0.56, s * 0.47])
    t.tube(0x2b334b, [[s * 145, 1388, 76, 25, 11], [s * 133, 1293, 96, 22, 10],
      [s * 146, 1234, 67, 19, 9]])
    shorts(thigh, navy, { hem: 692, width: 89 })
    shin.loft(0x362e42, [[290, 65, 75], [389, 72, 77], [404, 74, 78]], 18)
    shin.loft(0xd55065, [[397, 70, 84, 0, -9], [435, 66, 79, 0, -9]], 18)
  }
}

function hide({ t, h, limbs, pelvis }) {
  const grass = 0x388452
  // The undyed roots fan out from a small, irregular central whorl.
  for (let j = 0; j < 21; j++) {
    const a = j * 2 * Math.PI / 21
    const u = Math.sin(a), v = Math.cos(a), q = Math.sin(4.38 * j)
    const r = 83 + q * 21, rise = 14 + 12 * Math.cos(8.41 * j)
    h.tress(tone(0x532c1f, 1 + 0.26 * q), [
      [1, 158, 8, 12, 8], [23 * u, 170 + rise * 0.13, 8 + 29 * v, 14, 9],
      [46 * u + q * 4, 159 + q * 6, 16 + 43 * v, 16, 11],
      [r * u, 118 - 13 * v + rise, 24 + r * v],
    ], [v, 0, -u])
  }
  collar(t, amber, 44)
  zipper(t, pearl, 988, 1373)
  belt(pelvis, pearl, steel, 956, 54, 166, 117)
  t.tube(0xec5327, [[-122, 1399, 78], [-142, 1433, -1], [0, 1456, -111], [142, 1433, -1], [122, 1399, 78]], 22)
  for (const { s, fore, arm, shin } of limbs) {
    t.ball(0xd43f20, [s * 92, 1371, 97], [49, 62, 40])
    t.ball(0xff812d, [s * 93, 1371, 126], [34, 46, 23])
    t.ball(ink, [s * 92, 1371, 147], [24, 31, 7])
    t.tube(amber, [[s * 143, 1381, 78, 38, 11], [s * 138, 1257, 67, 25, 14],
      [s * 119, 1084, 66, 23, 11], [s * 127, 984, 66, 28, 13]])
    t.tube(pearl, [[s * 102, 1084, 74], [s * 73, 1008, 90]], 6)
    arm.loop(0xf7782f, [0, 1116, 0], 63, 69, 11, 'xz')
    binding(fore, pearl, 787, 843, 49, 2, { thread: 0xef5923 })
    shin.loft(grass, [[347, 74, 83], [390, 77, 88], [443, 75, 85], [510, 81, 94],
      [541, 75, 80]], 18, { folds: 7, seam: 0.071 })
    shin.loft(0xbcc6b1, [[325, 81, 87], [389, 85, 93]], 20)
  }
}

function gourmet({ h, t, limbs, pelvis }, d) {
  asymmetric(h, d.hair, 1, 9)
  shirt(t, 0xad2337, 0xea9070)
  ascot(t, 0x461531, 0x5e1c32, 0.64)
  belt(pelvis, navy, steel, 987, 38)
  t.tube(0x22172d, [[-133, 1388, 68], [-66, 1324, 118], [-14, 1239, 120],
    [71, 1094, 97], [128, 1001, 69]], 14)
  const { fore, hand } = limbs[0]
  for (let j = 0; j < 4; j++) {
    const y = 893 + 61 * j
    fore.loft(0x393c9c, [[y - 72, 63, 72], [y, 101, 96], [y + 27, 66, 77]], 14)
    fore.loft(0x702759, [[y, 104, 98], [y + 29, 73, 84]], 14)
  }
  hand.lock(0x34388d, [[0, 0, 1, 80, 87], [-51, -233, 0, 96, 87],
    [-222, -324, 27, 71, 58], [-297, -185, 142, 41, 47], [-349, 288, 246]])
  hand.lock(0x9a406b, [[-79, -162, 35, 19, 26], [-218, -283, 51, 24, 28],
    [-294, -186, 166, 18, 23], [-350, 260, 248]])
}

function investigator(parts, d) {
  suit(parts, d.pants, 0x273248, { button: 0x525a64, open: 0.74, kerchief: pearl })
  const { held } = parts.limbs[0]
  if (d.battle) {
    held.loft(0x272538, [[-236, 21], [370, 22], [415, 64], [1090, 79], [1130, 72]], 12)
    for (let j = 0; j < 8; j++) {
      const y = 391 + j * 92
      held.loft(j % 2 ? 0x455062 : 0x393a4e,
        [[y, 77], [y + 53, 108], [y + 77, 85]], 9, { square: 0.72 })
      held.loop(0x8d96a4, [0, y + 58, 0], 103, 103, 5, 'xz', 12, 6)
      held.ball(red, [0, y + 37, 98], [11, 18, 7])
    }
    held.loft(steel, [[-268, 6], [-231, 42], [-204, 31]], 10)
    return
  }
  caseHandle(held, 0x737985, steel, { w: 136, h: 329, d: 521, inset: -14 })
  held.box(0x3d4251, [-88, -197, 0], [8, 69, 121], 3)
  for (const x of [-29, 0, 29]) held.box(0xb8c4d6, [-95, -198, x], [8, 41, 16], 2, [0.35, 0, 0])
}

function stitches({ line, oval }, layer) {
  if (layer === 'over') {
    line('M-53 42 L-19 55 M-49 39 L-52 48 M-42 41 L-46 52 M-36 44 L-40 54 M-29 47 L-32 57 M-22 49 L-25 59', '#92283b', 2)
    line('M3 67 L1 77 M8 68 L7 76 M12 67 L11 74', '#9e3446', 1.9)
    oval(-68, 17, 1.4, 1.4, '#8e6453')
  }
}

function braces({ h, t, limbs, pelvis }) {
  for (let i = -2; i <= 2; i++) h.tube(pin, [[-87, 63 + i * 12, 83], [-65, 66 + i * 12, 106],
    [-39, 67 + i * 12, 121]], 3)
  h.tube(pin, [[-74, 102, 95], [-64, 70, 112], [-56, 33, 111]], 3)
  shirt(t, pearl, 0xc39154)
  belt(pelvis, tar, steel, 983, 41)
  for (const { s, fore, shin, arm } of limbs) {
    const pts = [[s * 122, 973, 89], [s * 118, 1096, 76], [s * 113, 1237, 92],
      [s * 113, 1359, 92], [s * 119, 1416, 30], [s * 120, 1411, -46],
      [s * 78, 1276, -113], [0, 1152, -108], [-s * 96, 983, -91]]
    t.tube(0x5fb4d6, pts.map((a) => [...a, 21, 7]), 1, 8, { square: 0.17, axis: [1, 0, 0] })
    for (let j = 0; j < 9; j++) t.ball(j % 2 ? 0xe45165 : 0xf4e188,
      [s * (120 - j), 1019 + j * 43, 87 + 16 * Math.cos(j * 0.76)], [9, 9, 8], null, 8)
    t.box(0xd5a449, [s * 119, 1003, 95], [47, 41, 13], 3, [0, s * 0.51, 0])
    arm.loft(0xf2e6e7, [[1068, 68, 74], [1127, 74, 82], [1143, 69, 72]], 16)
    fore.loop(0x973042, [0, 1002, 0], 55, 61, 2.3, 'xz')
    if (s === -1) {
      fore.tube(red, [[-19, 827, 36], [24, 876, 38], [-15, 945, 48], [11, 1012, 62]], 2)
      for (let j = 0; j < 9; j++) {
        const x = 17 * Math.sin(0.83 * j - 0.9), y = 838 + 19 * j
        fore.tube(wine, [[x - 9, y - 3, 39 + 2 * j], [x + 8, y + 4, 40 + 2 * j]], 2)
      }
      fore.loop(wine, [0, 841, 0], 34, 42, 2.5, 'xz')
    }
    shin.loft(0xd8a83e, [[325, 72, 86, 0, -8], [445, 72, 84, 0, -8]], 19)
    for (let i = 0; i < 8; i++) {
      const a = i * 0.7854
      shin.tube(tar, [[Math.sin(a) * 72, 337, Math.cos(a) * 78],
        [Math.sin(a + 0.45) * 75, 383, Math.cos(a + 0.45) * 84],
        [Math.sin(a + 0.86) * 72, 438, Math.cos(a + 0.86) * 81]], 8)
    }
    shin.loft(0x20212a, [[432, 79, 87], [472, 87, 96], [537, 81, 94]], 20, { folds: 9, seam: 0.082 })
  }
  for (let j = 0; j < 4; j++) t.ball(j % 2 ? 0xd17070 : 0x98c9e9,
    [0, 1023 + j * 101, 107 + j * 4], [11, 11, 8])
}

function reader({ h, t, limbs, skirt }, d) {
  h.tube(0x5d4735, [[-109, 26, 35], [-104, 104, 41], [-66, 149, 44], [14, 165, 42],
    [76, 138, 44], [112, 71, 28], [111, 11, 21]], 9)
  for (let i = 0; i < 8; i++) {
    const a = -0.72 + 0.215 * i
    const x = 120 * Math.sin(a), y = 18 + 146 * Math.cos(a)
    for (let j = 0; j < 5; j++) h.ball(0xf7e7cd,
      [x + 8 * Math.sin(1.257 * j), y + 9 * Math.cos(1.257 * j), 64], [6, 6, 8], null, 8)
    h.ball(0xcc994a, [x, y, 71], [5, 5, 3])
  }
  scarf(t, 0xe8a869, { size: 1.03, n: 4, y: 1366 })
  for (const s of sides) {
    t.ball(0xe8aa79, [s * 113, 1367, 122], [71, 80, 33])
    for (let k = 0; k < 8; k++) {
      const a = s * 0.74 * k
      t.ball(k % 2 ? 0xf6be87 : 0xd28454, [s * 112 + 39 * Math.sin(a), 1367 + 42 * Math.cos(a), 151],
        [28, 33, 10], [0, 0, -a])
    }
    t.ball(0xffc992, [s * 114, 1369, 165], [26, 24, 16])
    t.tube(0xd3b28c, [[s * 91, 1296, 111], [s * 34, 1235, 123], [0, 1171, 106]], 12)
  }
  studs(t, 0x643d29, [0, 964, 121], [0, 1174, 116], 4, 16)
  t.loft(0xf3e1c8, [[851, 218, 149], [888, 206, 139], [925, 189, 134], [1018, 157, 104],
    [1157, 147, 106]], 28, { folds: 11, seam: 0.039 })
  pleats(skirt, 0x7098ba, 674, 236, 0xa9d4db, 15, 941, 182)
  if (d.battle) return
  const { held } = limbs[1]
  held.box(0xeacfa8, [42, -83, 0], [43, 238, 187], 3)
  for (const s of sides) held.box(0x804435, [42 + s * 24, -83, 0], [8, 246, 194], 2)
  held.box(0x62342d, [42, -84, -97], [58, 246, 13], 4)
  held.box(0xb38a56, [71, -39, 0], [5, 44, 124], 1)
}

function librarian({ t, h, pelvis, skirt, limbs }) {
  spectacles(h, 0x92274b, { width: 40, height: 17, square: 0.66, radius: 2.7, y: -1 })
  const frock = 0xf1f0f7
  robe(skirt, frock, { hem: 249, radius: 263, waist: 155, depth: 0.046, fold: 7, lining: 0xc2bfd5 })
  belt(pelvis, 0x292138, 0xd5aa58, 1001, 58, 158, 111)
  t.loft(frock, [[1006, 152, 111], [1176, 150, 111], [1284, 188, 129], [1329, 189, 118]], 30)
  for (const { s, arm, fore } of limbs) {
    arm.loft(frock, [[1291, 81, 77], [1332, 98, 86], [1394, 89, 88, -s * 18],
      [1425, 27, 42, -s * 22]], 20, { folds: 8, seam: 0.128 })
    for (let k = 0; k < 6; k++) t.ball(frock,
      [s * (28 + 29 * k), 1320 + k * 11, 129 - k * 8], [39, 33, 27], [0, 0.22 * s, 0.46 * s])
    fore.loft(0x433977, [[940, 59, 63], [1102, 55, 62]], 18)
    t.tube(0x332035, [[s * 46, 1004, 113], [s * 118, 1073, 91], [s * 144, 1201, 56]], 13)
  }
}

export const cast = [
  {
    id: 'ken-kaneki', name: 'Ken Kaneki', role: 'One-eyed ghoul · 20th Ward', cm: 169,
    bangs: cuts.white, hair: 0xebeaf2, skin: 0xf7d3bf, length: 113, part: -22, sweep: 0.54, volume: 1.03, spikes: 0, bangY: 3,
    face: { shout: 16, iris: 0x615e67, right: 0xed0a30, rightSclera: '#281326', size: 10.8, width: 25,
      height: 12, pupil: 0.47, brow: 2.6, brows: 0x473740, tired: true, smile: -2, mouth: 18 },
    paintEye({ s, oval, x, y, line }) {
      if (s !== 1) return
      oval(x, y, 7, 8, null, 0xfd2336, 1.4)
      line('M8 -2 L14 0 L18 -4 L26 -3 M7 5 L16 7 L18 4 L23 6', '#b51931', 0.86)
    },
    build: 0.942, bulk: 0.95, headWidth: 0.963, jaw: 0.931, top: tar, pants: tar,
    shoe: 0x24212b, bootY: 291, armOut: 0.125, bend: 0.134, curlHand: 0.59, spread: 0.087,
    detail: centipede, pose: ripple, anchors: roots,
    tipsOfArms: [[-0.378, 0.895, 0.103], [0.378, 0.895, 0.103], [-0.676, 0.028, 0.148], [0.676, 0.028, 0.148]], form: 'Rinkaku',
    alternate: { id: 'kaneki-student', form: 'Student', cm: 169, skin: 0xffdcc3, hair: 0x181721, length: 101,
      jaw: 0.922, build: 0.89, bulk: 0.926, part: 27, sweep: -0.42, bangY: -9, top: 0x59545b, pants: tar,
      face: { iris: 0x4b4549, width: 25, height: 13, size: 13, brow: 3, smile: 3 },
      shoe: ink, sole: amber, shoes: { laces: pearl, toe: steel }, detail: student },
  },
  {
    id: 'touka-kirishima', name: 'Touka Kirishima', role: 'Barista · Anteiku', cm: 156, body: 'f',
    skin: 0xffdbc8, hair: 0x292241, tips: 0x433b68, fringe: 'none', length: 132, wave: 0.26,
    chin: 0.99, jaw: 0.941, headSize: 1.042, nose: 0.76,
    face: { iris: 0x56518d, width: 25, height: 11.3, size: 12, tilt: 0.16, lashes: true, blush: 0.11, smile: -2 },
    top: 0xe8e3da, sleeves: denim, hips: navy, pants: 0xffdbc8, shoe: 0x292639, bootY: 394, detail: rabbit,
  },
  {
    id: 'hideyoshi-nagachika', name: 'Hideyoshi Nagachika', role: 'Student · Kamii University', cm: 171,
    tufts: {
      edge: [
        [-132, -52], [-150, -23, -55], [-144, 1], [-156, 37], [-137, 55], [-153, 84],
        [-143, 110], [-122, 127], [-96, 158], [-72, 163], [-68, 182], [24, 190, -42], [46, 175],
        [69, 194, -61], [86, 160], [152, 146, -29], [134, 125], [163, 97], [145, 37, 53],
        [153, 52, -53], [142, 4], [143, -27], [114, -38],
      ],
      back: [[177, -87, 18], [134, -141, 24], [79, -172], [12, -172], [-29, -161], [-108, -127]], width: 18, lean: 0.16, bend: -0.21,
    },
    bangs: cuts.hide, hair: 0xf3b855, skin: 0xf4bd8a, length: 91, part: 20, sweep: 0.21, spikes: 49, volume: 1.03,
    face: { iris: 0x825431, width: 25, size: 10, height: 11, tilt: 0.081, blush: 0.21, mouth: 33, smile: 8, teeth: 9 },
    top: 0x262731, sleeves: amber, pants: 0x388452, leggings: 0xf4bd8a, shoe: 0xe77028, sole: pearl,
    shoes: { laces: ink, toe: amber, stripes: pearl }, drape: 0.43, baggy: 0.52, detail: hide,
  },
  {
    id: 'shuu-tsukiyama', name: 'Shuu Tsukiyama', role: 'Gourmet · 20th Ward', cm: 180,
    hair: 0x4b447c, skin: 0xfbd4b9, part: -44, fringe: 'parted', length: 68, sweep: 0.79,
    jaw: 0.968, chin: 1.12, headWidth: 0.942, build: 0.955, leg: 0.959, armOut: 0.112,
    face: { smirk: 3.2, iris: 0xbd2033, width: 25.5, height: 7.1, size: 8.4, tilt: 0.08, brow: 3.2, smile: 6, mouth: 27 },
    top: 0xad2337, pants: navy, shoe: 0x542034, sole: 0x281827, detail: gourmet,
  },
  {
    id: 'koutarou-amon', name: 'Koutarou Amon', role: 'Investigator · CCG', cm: 191,
    hair: 0x1d1b2b, length: 73, skin: 0xeac09b, part: 18, sweep: -0.46, bangY: 16,
    jaw: 1.12, chin: 1.065, nose: 1.24, headWidth: 1.027, build: 1.133, bulk: 1.118,
    face: { iris: 0x423939, size: 7.1, height: 7, width: 23, browY: 18, tilt: 0.143,
      brow: 6, fierce: 0.125, mouth: 23, smile: -3 },
    top: pearl, sleeves: 0x36414e, pants: 0x36414e, shoe: 0x26242a, curlHand: [0.97, 0.31],
    spread: 0.069, pose: carry(-1, -0.09), detail: investigator, equip: bladeGrip,
  },
  {
    id: 'juuzou-suzuya', name: 'Juuzou Suzuya', role: 'Investigator · CCG', cm: 160,
    bangs: cuts.juuzou, hair: 0xe8e2e6, skin: 0xffd8c6, part: 28, length: 163, curl: 26, wave: 0.8, bangY: -14,
    face: { iris: 0xab394a, width: 25.2, height: 13, size: 12, tilt: 0, brow: 2, lashes: true,
      brows: 0x965959, smile: 5, mouth: 18, tired: true },
    chin: 0.92, headSize: 1.068, jaw: 0.93, build: 0.876, leg: 0.948, armOut: 0.029,
    top: 0xf8eeed, sleeve: 'rolled', pants: 0x20212a, leggings: 0xffd8c6, baggy: 0.82,
    shoe: 0xb21e35, sole: wine, bootY: 117, paint: stitches, detail: braces,
  },
  {
    id: 'hinami-fueguchi', name: 'Hinami Fueguchi', role: 'Reader · Anteiku', cm: 148, body: 'f',
    skin: 0xffddc5, hair: 0x775035, fringe: 'straight', length: 142, sideStart: 0.968, chin: 0.887, jaw: 0.957,
    volume: 1.071, headSize: 1.123, nose: 0.66, build: 0.831, bulk: 0.863,
    face: { iris: 0x895842, width: 26, height: 14, size: 14.1, tilt: -0.021, brow: 3, lashes: true, smile: 4, blush: 0.25 },
    top: 0xf3e1c8, hips: 0x7098ba, thighColor: 0xeabc52, leg: 0.864, pants: 0xeabc52, shoe: 0xc29979, sole: 0x634332, drape: 0.46, bootY: 338,
    curlHand: [0.18, 0.53], pose: carry(1, -0.18), detail: reader, equip: { pose: undefined, curlHand: 0.18 },
  },
  {
    id: 'rize-kamishiro', name: 'Rize Kamishiro', role: 'Binge Eater · 20th Ward', cm: 164, body: 'f',
    bangs: cuts.rize, hair: 0x672851, tips: 0x873a67, length: 518, wave: 0.52, part: -29, sweep: 0.714,
    face: { smirk: 2.1, lipTint: 0.21, iris: 0x86405f, height: 9.5, width: 24, size: 10, tilt: 0.122, brow: 3, lashes: true, smile: 6, mouth: 26 },
    jaw: 0.931, chin: 1.061, leg: 0.902, skin: 0xffd2ba, pants: 0xe1d4ad, top: 0x433977, sleeve: 'rolled',
    shoe: 0xb93355, sole: navy, armOut: 0.037, detail: librarian,
  },
]
