import { sides } from '../../../shared/cast/sculpt.js'
import { ponytail } from '../../../shared/cast/hair.js'
import { crossover } from '../../../shared/cast/eastern.js'
import { belt } from '../../../shared/cast/tailor.js'
import { drape, robe } from '../../../shared/cast/layers.js'
import { sandals } from './field-gear.js'

const jade = 0x527e66, lining = 0x355746, linen = 0xc6c1b8, sash = 0x343052, ink = 0x323345
function coat({ t, h, skirt, limbs }, d) {
  const green = !d.released
  for (const s of sides) {
    ponytail(h, d.hair, [s * 84, -101, -117], 468, 41, s * 24, 0xe0ae61, sash, 43)
    h.tress(d.hair, [[s * 5, 132, 52, 22, 21], [s * 57, 91, 95, 29, 21],
      [s * 88, 15, 78, 23, 13], [s * 102, -101, 88, 18, 11], [s * 76, -191, 129]])
    for (let i = 0; i < 3; i++) {
      const x = s * (52 + 14 * i)
      h.tress([0xfbd989, 0xe9ba62, 0xe4af53][i], [
        [s * (2 + i * 5), 139, 27, 9, 15], [x * 0.58, 124, 84, 13, 11],
        [x, 86, 109 - i * 12, 12, 10], [x + s * 25, 30, 99 - i * 16, 8, 9],
        [x + s * 39, -72, 97 - i * 18, 8, 5], [x + s * 33, -122 + 6 * i, 104 - i * 16, 5, 4],
        [x + s * (16 - 5 * i), -179 + i * 27, 128 - i * 16]], [1, 0, -s * 0.6])
    }
    h.tress(0xffdd8d, [[s * 42, 118, 91, 0.7, 2], [s * 64, 82, 109, 6, 2],
      [s * 79, 34, 105, 4, 2], [s * 87, -3, 95]])
    t.tube(0x41363b, [[s * 62, 1450, 37], [s * 54, 1387, 90], [0, 1281, 143]], 3.6)
  }
  t.loft(0x50bbac, [[1227, 1, 1, 0, 144], [1261, 11, 9, 0, 146],
    [1277, 7, 8, 0, 143]], 6)
  crossover(t, linen, 0x736563, { wide: 31, extra: 12, to: 1120 })
  robe(skirt, linen, { hem: 748, radius: 217, y: 1088, stripe: 0x6d5e64, gap: 0.05, opening: 0.18 })
  belt(skirt, sash, null, 1067, 132, 193, 151)
  belt(skirt, 0x484065, null, 1073, 22, 194, 154)
  if (green) {
    drape(skirt, jade, [[602, 248, 192, 0.66, -24], [619, 247, 192, 0.65, -23],
      [762, 237, 178, 0.62, -19], [906, 227, 167, 0.59, -16],
      [1080, 217, 179, 0.63], [1224, 211, 159, 0.68], [1346, 233, 151, 0.68],
      [1400, 208, 126, 0.59], [1437, 88, 85, 0.48]],
    { trim: lining, seam: 10, lining, depth: 0.039, wave: 4 })
    t.ball(0xb8564b, [0, 1235, -158], [83, 83, 11])
    // A small stitched crest centred between the shoulder seams.
    for (let j = -1; j <= 1; j++) t.box(ink, [32, 1241 - j * 22, -170], [44, 6, 4])
    t.box(ink, [32, 1244, -170], [6, 78, 4])
    t.box(ink, [-24, 1237, -169], [41, 86, 5], 3)
    for (let j = -1; j <= 1; j++) t.box(0xb8564b, [-24, 1236 - j * 24, -173], [29, 16, 4])
  }
  for (const { s, fore, shin, ...leg } of limbs) {
    if (green) {
      fore.loft(jade, [[847, 95, 128, 0, -36], [895, 92, 118, 0, -27],
        [1031, 82, 85], [1090, 70, 78]], 20, { folds: 6, seam: 0.038 })
      fore.loft(lining, [[842, 96, 132, 0, -36], [858, 98, 133, 0, -36]], 20)
    }
    shin.loft(ink, [[351, 77, 91, 0, -13], [376, 82, 94, 0, -15],
      [462, 71, 85], [527, 64, 77]], 20)
    sandals({ ...leg, s }, d.skin, ink)
  }
}
const fifth = {
  id: 'tsunade', name: 'Tsunade', role: 'Fifth Hokage · Medical ninja', cm: 163.1, body: 'f',
  top: linen, sleeves: jade, pants: ink, skin: 0xffccaa, hair: 0xeec571, length: 167, hairline: 73,
  fringe: 'none', sideStart: 1.18, headSize: 1.034, chin: 1.044, nose: 1.052, jaw: 0.966,
  build: 0.956, leg: 1.011, stance: 1.04, armOut: 0.201, drape: 0.933, noShoes: true, bootY: 0,
  leggings: 0xffccaa, face: { shout: 20, lipTint: 0.16, iris: 0x9e5727, width: 26.8, height: 11.5, size: 10.9, tilt: 0.152,
    lash: 3.8, lashes: true, brow: 2.84, browY: 23, fierce: 0.11, brows: 0x896236,
    mouth: 23.5, smile: 2.4 },
  paint({ shape, line }, layer) {
    if (layer !== 'over') return
    shape('M0 -68 L10 -51 0 -34 -10 -51Z', '#574294', '#433354', 0.92)
    line('M-13 73 Q0 78 13 73', '#bc6857', 2.34)
  },
  form: 'Hokage coat', detail: coat,
  equip: { curlHand: 0.92, active: { paint: releasedSeal, selective: true } },
}
export const tsunade = { ...fifth, alternate: {
  ...fifth, id: 'tsunade-seal', form: 'Strength of a Hundred', released: true, sleeve: 'none',
  drape: 0, armOut: 0.067, curlHand: 0.94,
  paint: releasedSeal,
} }

function releasedSeal({ shape, line, ctx }, layer) {
  if (layer !== 'under') return
  shape('M0 -65 L11 -49 0 -32 -11 -49 Z', ink)
  for (const s of sides) {
    ctx.save()
    ctx.scale(s, 1)
    shape('M0 -48 L29 -70 39 -74 30 -54 34 -39 24 -31 15 -15 17 -33Z', ink)
    line('M29 -40 L63 -32 78 -4 72 22 76 38 56 56 50 79', ink, 4)
    ctx.restore()
  }
}
