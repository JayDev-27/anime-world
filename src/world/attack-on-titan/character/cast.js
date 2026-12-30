import { sides, tone } from '../../../shared/cast/sculpt.js'
import { pearl, steel, belt } from '../../../shared/cast/tailor.js'
import { scarf, robe } from '../../../shared/cast/layers.js'
import { ascot, spectacles, gem, jacket } from '../../../shared/cast/accessories.js'
import { hood } from '../../../shared/cast/street.js'
import { ponytail } from '../../../shared/cast/hair.js'
import { kit, uniform, blades, drawn } from './gear.js'

const chestnut = 0x4d3026, soot = 0x1a1920, linen = 0xe3dac4
const olive = 0x989174, ash = 0x654633, wheat = 0xe7bf78, smoke = 0x24242b
const crimson = 0x7f2229

function centerLocks(h, c, length, side = 0, span = 45) {
  for (const s of sides) for (let j = 0; j < 3; j++) {
    const x = s * (span + 14 * j)
    h.tress(tone(c, 0.92 + 0.09 * j),
      [[side + s * 3, 128, 43, 27, 18], [side * 0.67 + x * 0.51, 97, 90, 26, 16],
        [x * 0.84, 36, 119 - j * 9, 17, 10], [x + 6 * s, -length + 8 * j, 91 - j * 9]])
  }
}

// The cropped styles show the hairline at the temples. Use a fitted layer
// above the ears with narrow locks turning in the direction of the part.
function crop(h, c, swept) {
  h.loft(tone(c, 0.59), [[6, 101, 72, 0, -44], [53, 106, 95, 0, -25],
    [88, 102, 99, 0, -14], [124, 72, 76, 0, -8], [144, 19, 34]], 26)
  h.loft(tone(c, 0.48), [[-69, 61, 41, 0, -48], [-39, 89, 58, 0, -49],
    [8, 98, 79, 0, -39], [62, 97, 78, 0, -36]], 24)
  for (let j = -7; j <= 7; j++) {
    const x = j / 7
    const y = (swept > 0 ? 99 : swept === 0 ? 88 : 69) - 31 * x * x +
      9 * Math.sin(6.1 * x) + 7 * Math.cos(2.78 * j)
    const root = x * (79 + 4 * Math.cos(j * 5.12))
    h.tress(tone(c, 0.93 + 0.16 * Math.sin(j * 4)),
      [[root, 82, -79, 18, 18], [x * 69, 149 - 29 * x * x + 4 * Math.sin(j), -13, 24, 22],
        [x * 68 + swept * 23, 142 - 43 * x * x, 56, 19, 20],
        [x * 90, y + 42, 86 - x * x * 29, 18, 14],
        [x * 89 - 18 * swept + Math.sin(4 * j) * 4, y - 24, 105 - x * x * 41]])
    // Split the repeated saw-tooth edge with fine comb lines and a
    // staggered second row rather than increasing the volume of the cap.
    h.tress(tone(c, 0.71 + 0.14 * Math.cos(j)), [[root, 110, -56, 8, 7],
      [x * 69 + 3, 157 - x * x * 32, 17, 7, 6],
      [x * 77 + swept * 16, 133 - x * x * 28, 79 - x * x * 21, 9, 6],
      [x * 86 + 7, y + 28, 102 - x * x * 31, 6, 3],
      [x * 85 - 13 * swept, y - 13, 108 - x * x * 44]], [1, 0, -x * 0.73], 7)
  }
  for (const s of sides) for (let j = 0; j < 8; j++) {
    const y = 8 + 9 * j
    h.tress(tone(c, 0.54 + j * 0.042), [[s * 86, y + 39, -47, 11, 7],
      [s * 99, y + 14, -12, 13, 8], [s * (92 + 3 * Math.sin(j)), y, 43, 9, 6],
      [s * 83, y - 17 + 3 * Math.cos(j), 63]], [0, 1, 0], 7)
  }
}

function key(t) {
  t.tube(0x453122, [[-45, 1374, 114], [0, 1207, 134], [45, 1374, 114]], 3, 7)
  t.loop(0xc08d46, [0, 1194, 136], 12, 15, 4)
  t.box(0xd8b065, [0, 1157, 136], [7, 51, 8], 1)
  for (const y of [1134, 1146]) t.box(0xc89850, [7, y, 136], [18, 7, 7], 1)
}
function cadet(parts, d) {
  uniform(parts, d)
  centerLocks(parts.h, d.hair, 14, 18, 58)
  key(parts.t)
}
function traveler({ t, skirt, h, pelvis }, d) {
  jacket(t, smoke, { hem: 913, button: null, open: 1.5 })
  robe(skirt, smoke, { hem: 494, gap: 0.58, radius: 244, opening: 0.69, lining: 0x171923 })
  hood(t, smoke, soot, null)
  belt(pelvis, 0x302927, steel)
  for (const s of sides) h.tress(d.hair, [[s * 13, 117, 49, 28, 20],
    [s * 68, 74, 86, 35, 18], [s * 85, -43, 69, 24, 16],
    [s * 116, -204, 85, 23, 15], [s * 84, -318, 133]])
  for (let j = 0; j < 4; j++)
    t.tube(0x7d7058, [[-29, 1361 - 19 * j, 113], [24, 1344 - j * 19, 114]], 3)
}
function guard(parts, d) {
  uniform(parts, d)
  scarf(parts.t, crimson, { size: 1.034, y: 1383, n: 4, style: 1.9 })
  parts.cloak.tube(crimson, [[-106, 1417, -28, 39, 22], [-153, 1371, -143, 36, 18],
    [-241, 1254, -213, 41, 11], [-277, 1157, -343, 43, 8], [-246, 1031, -401, 49, 7]],
  1, 12, { axis: [1, 0, 0], square: 0.44 })
  parts.h.tress(soot, [[-17, 106, 95, 23, 14], [7, 43, 121, 15, 8], [29, -45, 98]])
  blades(parts)
}
function strategist(parts, d) {
  uniform(parts, d)
  const { t, h } = parts
  t.tube(0x795634, [[-61, 1380, 98], [0, 1324, 125], [61, 1380, 98]], 5)
  gem(t, 0x4c8094, [0, 1311, 125], 14, 0x946f32)
  for (const s of sides)
    h.tress(d.hair, [[s * 81, 91, 52, 28, 24], [s * 94, 31, 46, 23, 21], [s * 94, -69, 39, 11, 9]])
}
function captain(parts, d) {
  uniform(parts, d)
  const { h, t } = parts
  centerLocks(h, d.hair, 14, -6, 57)
  h.tress(d.hair, [[-3, 112, 74, 13, 12], [-7, 43, 117, 11, 7], [-12, -29, 107]])
  for (let j = 0; j < 3; j++) {
    const w = 64 - 12 * j
    t.tube(j === 2 ? pearl : 0xd3d1c5, [[0, 1402, 138 + j * 8, 26, 13],
      [0, 1350, 147 + j * 8, w, 11], [0, 1264 + j * 37, 139 + j * 8, w * 0.68, 9]],
    1, 12, { axis: [1, 0, 0], square: 0.51 })
  }
  blades(parts)
}
function commander(parts, d) {
  uniform(parts, d)
  crop(parts.h, d.hair, 1)
  for (let j = 0; j < 5; j++) parts.h.tress(tone(d.hair, 0.94 + j * 0.045),
    [[-36, 114, 61, 20, 17], [0, 117 + j * 5, 86, 24, 12],
      [76, 81 + j * 4, 70, 25, 14], [101, 53, 29 - j * 9]])
  ascot(parts.t, linen, linen, 0.62, 1351)
  gem(parts.t, 0x31756c, [0, 1351, 161], 14, 0xc4aa77)
}
function researcher(parts, d) {
  uniform(parts, d)
  const { h, t, pelvis } = parts
  ponytail(h, d.hair, [0, 60, -118], 255, 51, 18)
  h.ball(d.hair, [0, 68, -108], [66, 67, 65])
  h.tress(d.hair, [[-7, 129, 88, 24, 13], [39, 70, 114, 24, 14], [82, -51, 94]])
  spectacles(h, 0x402e25, { height: 17, radius: 2.7, square: 0.39 })
  // The field goggles have a separate strap and two raised metal rims.
  h.loop(chestnut, [0, 84, -8], 118, 128, 11, 'xz')
  for (const s of sides) {
    h.ball(0x574434, [s * 48, 87, 100], [44, 42, 24], [0, s * 0.29, 0])
    h.ball(0xa5bec1, [s * 48, 87, 113], [37, 37, 18], [0, s * 0.29, 0])
    h.loop(steel, [s * 48, 87, 120], 35, 35, 4)
    h.ball(pearl, [s * 49 - 12, 105, 132], [9, 6, 2])
  }
  t.tube(chestnut, [[-35, 1391, 105], [-14, 1321, 119], [39, 1393, 104]], 3)
  pelvis.box(chestnut, [155, 921, 81], [108, 135, 47], 7, [0, 0.85, 0])
  pelvis.box(linen, [159, 965, 95], [88, 47, 29], 3, [0, 0.85, 0])
}

function recruit(parts, d) {
  uniform(parts, d)
  crop(parts.h, d.hair, d.id === 'jean-kirstein' ? -0.64 : 0)
  if (d.id === 'reiner-braun') {
    for (let j = -3; j <= 3; j++) {
      const x = j * 22
      parts.h.tress(d.hair, [[x, 107, 51, 22, 16], [x + 6, 133 - Math.abs(j) * 9, 68, 19, 11], [x - 17, 172 - Math.abs(j) * 12, 49]])
    }
  }
}
function police(parts, d) {
  uniform(parts, d)
  hood(parts.t, linen, 0xab9f8c)
  parts.h.ball(wheat, [0, -56, -124], [65, 54, 54])
  for (let j = 0; j < 4; j++) {
    parts.h.tress(tone(d.hair, 0.86 + j * 0.09), [[28, 123, 68, 18, 17], [-12 - j * 11, 64, 108, 25, 12],
      [-30 - j * 14, 10, 109 - j * 7, 14, 10], [-49 - j * 14, -67 - j * 11, 89 - j * 7]])
  }
  parts.limbs[0].hand.loop(steel, [-11, -87, -17], 8, 9, 2.4, 'xz', 13)
}

export const cast = [
  {
    ...kit, id: 'eren-yeager', name: 'Eren Yeager', role: '104th Cadet Corps · Shiganshina', cm: 170,
    hair: 0x382821, skin: 0xeabb92, fringe: 'parted', length: 103, hairline: 66, part: 24, sweep: -0.43,
    face: { shout: 25, iris: 0x407b72, size: 11, width: 25, height: 12, brow: 5.6,
      tilt: 0.183, fierce: 0.1, mouth: 22, smile: -3, browY: 19 },
    build: 0.982, top: 0xa69e79, jaw: 0.948, form: 'Cadet', detail: cadet,
    alternate: { id: 'eren-coat', form: 'Long coat', cm: 183, skin: 0xe9ba98, hair: 0x2f2421, jaw: 1.045,
      length: 327, sideStart: 1.02, part: 8, fringe: 'none', wave: 0.39, hairline: 75, chin: 1.12,
      face: { iris: 0x628b7e, size: 8.1, width: 26, height: 8, brow: 5, browY: 18,
        tired: true, stubble: true, tilt: 0.09, smile: -3, mouth: 26 }, top: 0xbbb5a6,
      pants: 0x453b32, sleeves: smoke, shoe: 0x302523, bootY: 315, armOut: 0.05, detail: traveler },
  },
  {
    ...kit, id: 'mikasa-ackerman', name: 'Mikasa Ackerman', role: 'Scout · Shiganshina', cm: 170,
    body: 'f', skin: 0xf5cfb4, hair: soot, part: -33, sweep: 0.55, length: 172, sideStart: 1.053,
    jaw: 0.944, chin: 1.021, build: 0.947, bulk: 0.965, top: 0xe9dfcf,
    face: { iris: 0x595763, height: 8.5, size: 9, tilt: 0.123, browY: 19, width: 24.5,
      lashes: true, brow: 3.8, smile: -3, mouth: 18 },
    paint({ line }, layer) { if (layer === 'over') line('M41 20 L67 27', '#a06150', 1.6) },
    curlHand: 0.956, detail: guard, pose: drawn,
  },
  {
    ...kit, id: 'armin-arlert', name: 'Armin Arlert', role: 'Scout · Tactician', cm: 163,
    hair: 0xe9c379, skin: 0xf7cfa9, fringe: 'straight', part: -18, length: 111, volume: 1.046,
    face: { iris: 0x427eae, height: 13.4, width: 25.9, size: 13.5, tilt: -0.023, brows: 0x8d5528,
      browY: 22, smile: 1, mouth: 16, blush: 0.15 },
    chin: 0.951, jaw: 0.92, headSize: 1.054, nose: 0.82, build: 0.919, top: 0xeddbb5,
    mantle: true, training: true, detail: strategist,
  },
  {
    ...kit, id: 'levi-ackerman', name: 'Levi Ackerman', role: 'Captain · Special Operations', cm: 160,
    hair: 0x1b1821, skin: 0xe7c0a0, fringe: 'parted', length: 42, part: -11, volume: 1.016,
    face: { smirk: 1.5, iris: 0x666778, width: 24.6, height: 6.5, size: 7.4, tilt: 0.147, browY: 15, brow: 3.4,
      fierce: 0.06, tired: true, mouth: 19, smile: -3 },
    chin: 1.083, jaw: 0.964, headWidth: 0.948, bangY: 4, top: 0xa9aba5, build: 1.017, mantle: true,
    curlHand: 0.966, detail: captain, pose: drawn,
  },
  {
    ...kit, id: 'erwin-smith', name: 'Erwin Smith', role: 'Commander · Survey Corps', cm: 188,
    bald: true, skin: 0xe6b088, hair: 0xcba25c, top: linen, headWidth: 1.01, jaw: 1.163, chin: 1.133, nose: 1.28,
    face: { shout: 23, iris: 0x517f9b, size: 8, width: 22.6, height: 7.5, brow: 8.9, browY: 18, tilt: 0.086,
      fierce: 0.069, brows: 0x593d26, mouthY: 75, mouth: 27, smile: -1 },
    build: 1.101, bulk: 1.134, stance: 1.08, mantle: true, training: true, detail: commander,
  },
  {
    ...kit, id: 'hange-zoe', name: 'Hange Zoe', role: 'Section commander · Survey Corps', cm: 170,
    body: 'f', hair: 0x4a2824, skin: 0xedbf96, part: -23, sweep: 0.6, chin: 1.054, length: 112,
    face: { smirk: -2.2, iris: 0x76422a, width: 24, height: 10, size: 9, tilt: 0.195, brow: 3.5, mouth: 26, smile: 7, teeth: 6 },
    top: 0xd3bf9f, training: true, build: 0.93, detail: researcher,
  },
  {
    ...kit, id: 'jean-kirstein', name: 'Jean Kirstein', role: 'Cadet · Trost District', cm: 175,
    skin: 0xe4b38c, bald: true, hair: ash, jaw: 1.019, chin: 1.134, headWidth: 0.964, nose: 1.24,
    face: { iris: 0x865136, height: 7.1, width: 24, size: 7, brow: 5, browY: 16, tilt: 0.15, smile: 3, mouth: 26 },
    top: olive, build: 1.032, training: true, detail: recruit,
  },
  {
    ...kit, id: 'reiner-braun', name: 'Reiner Braun', role: 'Warrior · 104th Cadet Corps', cm: 185,
    skin: 0xd9a47e, hair: 0xd2b27d, bald: true, headWidth: 1.1, jaw: 1.212, chin: 1.125, nose: 1.28,
    face: { shout: 20, iris: 0x937446, width: 22, height: 7.6, size: 7, tilt: 0.069, browY: 17,
      brow: 6.5, brows: 0x724730, mouth: 27, smile: -3, mouthY: 73 },
    top: 0x594236, build: 1.18, bulk: 1.222, leg: 1.123, stance: 1.116, detail: recruit,
  },
  {
    ...kit, id: 'annie-leonhart', name: 'Annie Leonhart', role: 'Cadet · Military Police', cm: 153,
    body: 'f', hair: 0xe3c684, skin: 0xf2c9ac, fringe: 'parted', length: 69, part: 33, headSize: 1.05,
    jaw: 0.985, chin: 1.018,
    chinProfile: [[-109, 12, 13, 52], [-108, 21, 20, 47], [-105, 30, 29, 41], [-99, 42, 42, 31]],
    nose: 1.24, build: 0.896, top: linen,
    face: { iris: 0x6084a3, width: 25, height: 8.1, size: 8.8, browY: 17,
      lashes: true, brow: 3.3, brows: 0x70503f, tired: true, smile: -2, mouth: 20, tilt: 0.039 },
    training: true, hooded: true, detail: police,
  },
]
