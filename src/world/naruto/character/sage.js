import { brush } from '../../../shared/cast/tufts.js'
import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { ink, steel, collar, belt } from '../../../shared/cast/tailor.js'
import { drape, robe } from '../../../shared/cast/layers.js'
import { sealHands, plate, sandals, meshSleeve } from './field-gear.js'

const white = 0xf2f0df, hemp = 0x8b8a63, umber = 0x48322e, wine = 0x9b3027, lining = 0x651f25
const weave = 0x66605e
function scroll(t) {
  const y = 1025, z = -223
  const rod = (c, from, to, r) => t.tube(c, [[from, y, z], [to, y, z]], r, 32)
  rod(0x48624b, -336, 336, 121)
  rod(0x302521, -408, 408, 51)
  for (const s of sides) {
    const cap = s * 324
    rod(umber, cap - 16, cap + 16, 126)
    rod(0xc5a169, cap + s * 16, cap + s * 19, 89)
    rod(umber, s * 380, s * 413, 61)
    t.loop(0x2b201f, [s * 302, y, z], 121, 121, 6, 'yz')
    for (const x of [95, 106, 117]) t.loop(umber, [s * x, y, z], 123, 123, 7, 'yz')
    t.tube(umber, [[s * 111, y - 21, -91], [s * 111, y + 121, z], [s * 111, 1189, -129],
      [s * 106, 1256, -81]], 14)
  }
}
// Fan the inner locks over the horizontal scroll. Only their
// underside bends around the roll, keeping the outer silhouette.
function bend(height, depth) {
  const f = Math.min(1, Math.max(0, (-height - 84) / 252))
  return Math.min(depth, -116 - 189 * f * f * (3 - 2 * f))
}
function mane(p) {
  // Layered wedges fall forward from an arc behind the neck. The back
  // has its own pivot and trails the body over the top of the scroll.
  p.tube(white, [[0, 41, -7, 66, 57], [0, -56, -82, 118, 81], [0, -228, -186, 167, 111],
    [0, -423, -371, 179, 84], [0, -613, -331, 142, 78], [0, -806, -256, 32, 25]], 1, 26,
  { axis: [1, 0, 0] })
  for (let k = 0; k < 4; k++) {
    const n = 14 + 2 * k
    for (let j = 0; j < n; j++) {
      const a = tau * j / n + 0.29 * k, x = Math.sin(a), z = Math.cos(a)
      const twist = Math.cos(5.67 * j + 2.29 * k)
      const y = -54 - 144 * k + 33 * twist
      const deep = [101, 234, 357, 372][k] + 22 * twist
      const direction = [-185, -181, -34, 102][k] + 33 * Math.sin(1.58 * j)
      const color = tone(white, 0.91 + 0.12 * Math.sin(j * 1.41 + k))
      const tip = y - 251 - 67 * Math.sin(j * 3.99 + k)
      p.tress(color, [[x * 89, y + 76, bend(y + 76, z * 48 - deep + 63), 35, 34],
        [x * 159, y - 51, bend(y - 51, z * 115 - deep), 54, 45],
        [x * 183 + 21 * twist, y - 132, bend(y - 132, z * 134 - deep + direction * 0.4), 38, 31],
        [x * (250 - k * 21) + 34 * twist, tip, bend(tip, z * 175 - deep + direction)]], [z, 0, -x], 8)
    }
  }
}
function sage({ t, h, skirt, limbs, extensions: [tail] }, d) {
  scroll(t)
  const start = tail.start()
  mane(tail)
  if (d.battle) tail.fold(start, (x, y, z) => {
    const v = Math.min(1, Math.max(0, (-y - 20) / 433))
    return [x * (1 + 2.6 * v), y - 224 * v, z * (1 + v * 1.22)]
  }, 'needles')
  h.loft(wine, [[21, 121, 128], [76, 119, 127], [93, 109, 113]], 29)
  plate(h, 60, 131, 1.12, 'oil')
  for (const s of sides) {
    h.lock(steel, [[s * 65, 76, 126, 17, 13], [s * 79, 90, 136, 11, 10],
      [s * 93, 108, 151]], undefined, 12)
    for (let j = 0; j < 5; j++) {
      const x = 76 + j * 13, z = 113 - j * 15
      h.tress(tone(white, 0.94 + j * 0.035), [
        [s * (x - 18), 111, z * 0.56, 11, 15], [s * x, 45, z + 15, 12, 11],
        [s * (x + 11), -34, z + 29, 11, 8], [s * (x + 13), -108 + j * 9, z + 33, 7, 8],
        [s * (x + j * 13 - 22), -231 + j * 33, z + 52]], [1, 0, -s * 0.75])
      h.tress(tone(white, 0.87 + j * 0.031), [[s * (x - 27), 136 - j * 11, z * 0.56, 21, 21],
        [s * x, 66, z, 21, 24], [s * (x + 3), -52, z + 11, 25, 18],
        [s * (x + 13), -144 + j * 13, z + 16, 16, 11],
        [s * (x + j * 9), -259 + j * 36, z + 33]])
    }
  }
  robe(skirt, hemp, { y: 1057, hem: 717, radius: 217, stripe: 0x565540 })
  t.loft(weave, [[1333, 101, 119], [1401, 111, 108], [1438, 83, 87]], 22)
  collar(t, ink, 23, 0x383137, 79, 85)
  for (const s of sides) {
    t.tube(0x615c44, [[s * 90, 1433, 43, 12, 10], [s * 89, 1392, 92, 15, 9],
      [s * 72, 1332, 129, 12, 8], [0, 1234, 111, 10, 6], [-s * 84, 1071, 88, 8, 7]], 1, 10)
    for (let j = -2; j <= 2; j++) {
      const x = 24 * j
      t.tube(ink, [[x + s * 17, 1415, 103], [x, 1383, 116],
        [x - s * 32, 1339, 122]], 2.6, 5)
    }
  }
  belt(skirt, 0x47402d, null, 997, 63, 191, 141)
  drape(skirt, wine, [[537, 264, 226, 0.91, -73], [642, 265, 197, 0.811, -46],
    [816, 248, 176, 0.635, -21], [978, 219, 168, 0.597, -11], [1118, 207, 158, 0.54],
    [1277, 211, 153, 0.469], [1371, 214, 143, 0.498], [1423, 188, 120, 0.55],
    [1450, 121, 79, 0.76]], { trim: lining, seam: 4, depth: 0.061, lining })
  for (const { s, shin, fore, thigh, arm, foot, hand } of limbs) {
    arm.loft(hemp, [[1058, 78, 94], [1121, 86, 102], [1297, 80, 93],
      [1384, 67, 85], [1419, 45, 48]], 24, { folds: 7, seam: 0.056 })
    arm.loft(0x6f7152, [[1051, 79, 95], [1081, 92, 106], [1104, 84, 98]], 18)
    meshSleeve(fore, 801, 1069)
    hand.tube(umber, [[-s * 39, -54, -33], [s * 18, -56, -42], [s * 28, -54, 9],
      [s * 12, -54, 39], [-s * 29, -54, 49]], 9)
    thigh.loft(hemp, [[464, 81, 91], [491, 92, 101], [674, 103, 117], [827, 98, 115]], 21,
      { folds: 8, seam: 0.062 })
    meshSleeve(shin, 197, 451, 48, 72)
    shin.loft(hemp, [[403, 77, 84], [434, 97, 109], [480, 90, 102], [538, 84, 97]], 22,
      { folds: 8, seam: 0.042 })
    sandals({ s, foot }, d.skin, umber, true)
  }
}
export const jiraiya = {
  id: 'jiraiya', name: 'Jiraiya', role: 'Legendary Sannin · Toad sage', cm: 191.2,
  tufts: {
    edge: [
      [-196, -104, -18], [-173, -50, 44], [-242, -56, -74], [-206, 7, 51], [-239, 32],
      [-203, 76, -71], [-249, 122], [-188, 107, 76], [-213, 174], [-151, 153, -63], [-166, 227],
      [-103, 202], [-83, 247, 42], [-21, 216], [23, 276, -53], [51, 214, 56], [126, 245, 8],
      [149, 196, -69], [197, 208], [179, 154, 61], [243, 155], [192, 103, -62], [242, 74, 13],
      [205, 36, 56], [248, 6], [187, -36, 54], [224, -69], [167, -111, -56],
    ],
    back: [[233, -142, -14], [171, -228, 13], [109, -256, -12], [31, -289, -9], [-47, -241, 23], [-139, -204, -11]], width: 29, scatter: 1.15, lean: -0.1,
  },
  bangs: brush({ height: 97, peak: 6, tilt: 6, rise: 96, back: 8, rough: 1.78 }),
  hair: white, skin: 0xe3a581, length: 92, fringe: 'none', sideStart: 1.59, spikes: 81, volume: 1.077,
  top: hemp, pants: hemp, leggings: 0xe3a581, baggy: 0.72, sleeve: 'rolled', noShoes: true,
  bootY: 0, tucked: 422, armOut: 0.185, stance: 1.204, build: 1.162, bulk: 1.149, fit: 1.111,
  headSize: 1.075, headWidth: 1.09, nose: 1.28, jaw: 1.161, chin: 1.105, spread: 0.088,
  face: { smirk: -2.2, iris: 0x382826, size: 7.4, height: 8.6, width: 24.6, pupil: 0.73,
    brows: 0x8b7972, brow: 5.6, fierce: 0.101, lash: 3.3, tilt: 0.139, browY: 19, mouth: 32, smile: 6.5 },
  paint({ shape, ctx, line, oval }, layer) {
    if (layer !== 'over') return
    for (const s of sides) {
      ctx.save()
      ctx.scale(s, 1)
      shape('M51 9 L65 6 60 75 48 99 53 63 Z', wine)
      line('M18 10 Q38 20 61 15 M51 22 L63 19 M27 43 L36 54 43 65 41 73', '#8d5445', 1.27)
      ctx.restore()
    }
    oval(-39, 12, 3.3, 3.3, 0x462221)
  },
  equip: {
    ...sealHands,
    active: {
      selective: true, face: { iris: 0xd89a42, size: 10, matte: true, pupil: 0, smile: -3 },
      paintEye({ oval, x, y }) { oval(x, y, 6, 2, '#231514') },
      paint(tools, layer) {
        if (layer === 'under') {
          for (const s of sides) tools.oval(s * 44, -1, 35, 19, wine, null, 0, -0.16 * s)
          tools.line('M-51 5 Q0 -11 51 5', wine, 5.7)
        }
        jiraiya.paint(tools, layer)
      },
    },
  },
  anchors: [[0, 1488, -78]], portraitDistance: 1.985, detail: sage,
  pose({ attachments: [mane] }, { stride, phase, breath }) {
    mane.rotation.x = 0.06 + stride * (0.119 + 0.09 * Math.cos(phase * tau)) + 0.023 * breath
    mane.rotation.z = 0.041 * breath
  },
}
