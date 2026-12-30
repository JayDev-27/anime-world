import { sides, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl, belt, collar, pouch } from '../../../shared/cast/tailor.js'
import { ponytail } from '../../../shared/cast/hair.js'
import { binding, robe } from '../../../shared/cast/layers.js'
import { crossover } from '../../../shared/cast/eastern.js'
import { hood } from '../../../shared/cast/street.js'
import { headband, plate, thighKit, navy, wrap, sandals } from './field-gear.js'

const lily = 0xb9a1d6, base = 0x352e4b, sand = 0xcfbca7, pale = 0xe6dece
const hyugaEyes = { iris: 0xd4cde5, matte: true, pupil: 0, size: 15.6, roundness: 1 }

function paleEye({ oval, x, y, size }) {
  oval(x, y, size, size, '#ddd9f1', '#9387aa', 1.3)
  oval(x, y + 1.3, size * 0.84, size * 0.87, '#e8e5f6')
  oval(x, y + 0.5, size * 0.36, size * 0.37, '#eeedf9', '#d3cbe6', 0.69)
}
function activeEye(tools) {
  paleEye(tools)
  const { oval, x, y, size } = tools
  oval(x, y, size * 0.84, size * 0.84, null, '#978ba5', 0.74)
  oval(x, y, size * 0.27, size * 0.29, '#eeedf9', '#918998', 1.22)
}
function veins({ ctx, line }, layer) {
  if (layer !== 'over') return
  for (const s of sides) {
    ctx.save()
    ctx.scale(s, 1)
    for (const path of [
      'M65 -10 L78 -14 86 -29 110 -35 M78 -14 L89 -8 101 -9',
      'M69 6 L79 9 84 18 97 27 M84 18 L78 31 84 43 78 52',
      'M88 -25 L95 -37 104 -42 M93 33 L106 41 109 51',
    ]) {
      line(path, '#ad796f', 1.45)
      ctx.translate(-1.6, 0.5)
      line(path, '#ffdfcd', 1.23)
    }
    ctx.restore()
  }
}

const byakugan = {
  paintEye: paleEye, paint: undefined,
  active: { paint: veins, paintEye: activeEye },
}

// A blunt cut. Each blade ends in a short, nearly horizontal edge. Wisps
// project below a few seams, leaving the pale eyes completely uncovered.
function fringe(h, d, top) {
  for (let i = -6; i <= 6; i++) {
    const x = i * 12, s = Math.sign(i)
    const y = 25 - 0.0012 * x * x + 2 * Math.sin(i * 3.52)
    const z = 116 - x * x * 0.0049
    const axis = [1, 0, -x * 0.011]
    h.tress(tone(d.hair, 0.93 + Math.sin(i * 2.1) * 0.12), [
      [x * 0.4, top - 8, 32, 15, 16], [x * 0.8, 116, z * 0.75, 16, 20],
      [x - 3, 76, z, 11, 15], [x - 1, y + 9, z + 2, 10, 9],
      [x, y, z + 4, 7, 1]], axis, 10)
    if (i % 2) h.tress(d.hair, [[x, 92, z + 2, 4, 5], [x + s * 3, 45, z + 11, 6, 5],
      [x + s * 5, y + 5, z + 9, 3, 3], [x + s * 7, y - 8, z + 8]], axis, 7)
  }
}

function jacket({ h, t, limbs, skirt }, d) {
  const early = d.early, lining = early ? 0xf7f2e2 : 0xf5e3f1
  const rib = early ? 0xbca68d : 0x795a8d
  hood(t, d.top, lining, rib)
  const hem = early ? 829 : 861
  const rows = [[hem, 193, 134], [918, 199, 138], [1074, 170, 123],
    [1200, 181, 119], [1311, 199, 137], [1377, 195, 117], [1400, 124, 94]]
  skirt.loft(d.top, rows, 28, { folds: 6, seam: 0.023 })
  if (!early) {
    // The inset curves round to the sides and stays on the jacket when bending.
    const n = 21, first = skirt.start()
    for (const [y, x, z] of rows) for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * (y < 1080 ? 1.83 : 1.42)
      skirt.vertex((x + 8) * Math.sin(a), y, (z + 6) * Math.cos(a), 0xf0e8f1)
    }
    skirt.link(first, n, rows.length, false, false)
  }
  skirt.tube(rib, rows.map(([y, , r]) => [0, y, r + 8]), 5)
  skirt.box(0xbcb7c7, [0, 1307, 151], [14, 43, 8], 3)
  collar(t, navy, 53, null, 96, 94, 1393)
  plate(t, 1406, 111, 0.92)
  skirt.loft(lining, [[hem - 14, 192, 135], [hem - 4, 209, 143], [hem + 40, 208, 145],
    [hem + 53, 197, 140]], 36, { folds: 19, seam: 0.023 })
  if (early) for (let i = 0; i < 34; i++) {
    const a = i * Math.PI / 17
    skirt.ball(lining, [204 * Math.sin(a), hem + 16, 142 * Math.cos(a)], [26, 30, 22], null, 8)
  }
  for (const { s, arm, fore, shin, ...leg } of limbs) {
    arm.ball(lining, [s * 72, 1264, 11], [18, 53, 52])
    arm.ball(early ? 0xce6e2d : 0x8a6098, [s * 82, 1264, 11], [12, 42, 41])
    arm.ball(early ? 0xdbb248 : lily, [s * 90, 1264, 11], [6, 29, 29])
    fore.loft(d.top, [[778, 59, 65], [828, 63, 72], [929, 68, 81], [1053, 69, 79],
      [1096, 57, 65]], 21, { folds: 5, seam: 0.032 })
    fore.loft(rib, [[776, 59, 66], [813, 63, 73]], 25, { folds: 16, seam: 0.03 })
    if (s === -1) thighKit(leg.thigh)
    shin.loft(d.pants, [[276, 68, 83, 3 * s, -13], [291, 74, 90, 3 * s, -13],
      [365, 75, 93, 4 * s, -15], [455, 72, 86], [531, 66, 77, 0, 2]], 20, { folds: 6, seam: 0.029 })
    sandals({ ...leg, s }, d.skin)
    h.tress(d.hair, [[s * 64, 83, 64, 16, 18], [s * 91, 36, 66, 19, 14],
      [s * 88, -41, 63, 14, 12], [s * (early ? 76 : 80), early ? -105 : -155, 78]])
  }
}

const scout = {
  id: 'hinata-hyuga', name: 'Hinata Hyuga', role: 'Team 8 · Gentle Fist', cm: 160, body: 'f',
  skin: 0xffd9c0, hair: 0x272744, streak: 0x7171a2, fringe: 'straight', bangY: 10,
  length: 571, hairBack: 188, sideStart: 1.16, curl: 24, headSize: 1.093, jaw: 0.96, chin: 0.983,
  face: { ...hyugaEyes, width: 26, height: 14, tilt: 0.01, brow: 2.48, browY: 25, lashes: true,
    blush: 0.3, mouth: 17, smile: 3.6 }, paintEye: activeEye, paint: veins,
  top: lily, pants: base, leggings: 0xffd9c0, noShoes: true, bootY: 0, drape: 0.853,
  baggy: 0.21, armOut: 0.167, build: 0.85, stance: 1.06, bend: 0.05, curlHand: 0.11,
  form: 'Byakugan', detail: jacket, bangs: fringe, equip: byakugan,
}
export const hinata = { ...scout, alternate: {
  ...scout, id: 'hinata-fleece', early: true, cm: 147.3, form: 'Fleece jacket', paint: undefined,
  paintEye: paleEye, top: sand, pants: 0x32303f, headSize: 1.121, length: 78, curl: 4,
  face: { ...scout.face, height: 13, size: 14.3, smile: 4.4 },
} }

function prodigy({ t, h, skirt, limbs }, d) {
  headband(h, ink)
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = 72 + j * 11
      const y = (d.early ? -272 : -193) + j * 34
      h.tress(tone(d.hair, 0.81 + j * 0.16), [
        [s * (x - 23), 122, 35, 17, 13], [s * x, 83, 97 - j * 22, 13, 10],
        [s * (x + 9), 36, 104 - j * 19, 9, 7], [s * (x + 17), -38, 89 - j * 12, 8, 7],
        [s * (x + 9), y + 58, 99 - j * 12, 6, 6], [s * (x + 1), y, 111 - j * 11]],
      [1, 0, -s * 0.71])
    }
  }
  for (const s of sides) for (let i = 0; i < 4; i++) {
    const x = s * (99 + 3 * i)
    h.tress(tone(d.hair, 0.85 + i * 0.1), [
      [x * 0.42, 127, -4, 18, 15], [x, 69, 51 - i * 18, 16, 13],
      [x, -25, 47 - i * 23, 17, 11], [x * 0.92, -117, 34 - i * 31, 16, 8],
      [x * 0.65, -205, -137 - i * 12, 12, 8], [x * 0.3, -258, -183]],
    [s * 0.34, 0, -1])
  }
  ponytail(h, d.hair, [0, -262, -196], 319, 59, 0, null, 0xa8a4a7)
  for (const s of sides) h.tress(d.hair, [[s * 74, 107, 34, 21, 16],
    [s * 91, 57, 57, 19, 15], [s * 103, -68, 71, 15, 13], [s * 92, d.early ? -311 : -217, 104]])
  if (d.early) {
    collar(t, sand, 58, 0x97816e, 98, 92)
    skirt.loft(sand, [[817, 207, 146], [909, 194, 133], [1001, 166, 116], [1084, 145, 97]],
      24, { square: 0.82 })
    skirt.tube(0x756362, [[0, 817, 148], [0, 925, 136], [0, 1005, 120], [0, 1073, 111],
      [0, 1178, 114], [0, 1281, 127], [0, 1369, 119], [0, 1407, 105], [0, 1465, 99]], 4.8)
  } else {
    crossover(t, pearl, 0xc6c2bb, { wide: 36 })
    robe(skirt, d.top, { y: 1042, radius: 235, hem: 587, gap: 0.01, opening: 0.07 })
    belt(skirt, 0x504b4d, null, 995, 108, 187, 147)
    pouch(t, 0x51494b, [111, 986, -128], [159, 123, 71], 2.81)
  }
  for (const { s, arm, fore, shin, ...leg } of limbs) {
    if (d.early) {
      if (s === -1) thighKit(leg.thigh, ink, 1.07)
      else binding(fore, wrap, 806, 1088, 36, 12, { taper: 25, thread: pearl })
      shin.loft(ink, [[358, 77, 93, 0, -11], [396, 78, 95, 0, -9], [532, 68, 79]], 18)
    } else {
      arm.loft(pearl, [[1060, 99, 104], [1124, 96, 101], [1307, 79, 93],
        [1381, 73, 79], [1414, 52, 59]], 22, { folds: 6, seam: 0.042 })
      fore.loft(pale, [[849, 91, 98], [861, 98, 108], [1076, 92, 106]], 24, { folds: 7, seam: 0.037 })
      shin.loft(pearl, [[216, 68, 78], [249, 88, 96, 0, -11], [386, 84, 98, 0, -11],
        [452, 82, 98], [532, 69, 81]], 20, { folds: 6, seam: 0.04 })
      binding(shin, tone(wrap, 0.86), 131, 224, 51, 5, { taper: 5 })
    }
    sandals({ ...leg, s }, d.skin, d.early ? navy : ink)
  }
}
const clan = {
  id: 'neji-hyuga', name: 'Neji Hyuga', role: 'Team Guy · Hyuga clan', cm: 172.1, hair: 0x2e2326,
  skin: 0xf7cfb9, fringe: 'none', hairline: 49, length: 369, hairBack: 153, sideStart: 1.86, curl: -43, headWidth: 0.95,
  jaw: 0.985, chin: 1.034, face: { ...hyugaEyes, width: 26.7, height: 10.8, size: 12.1, tilt: 0.162,
    brow: 3.6, fierce: 0.085, browY: 21, mouth: 20, smile: -1.1 }, paintEye: activeEye, paint: veins,
  top: pearl, pants: pearl, leggings: 0xf7cfb9, sleeve: 'rolled', bootY: 0, noShoes: true, baggy: 0.4,
  armOut: 0.144, spread: 0.075, stance: 1.132, curlHand: 0.04, form: 'White robes', detail: prodigy, equip: byakugan,
}
export const neji = { ...clan, alternate: {
  ...clan, id: 'neji-exam', form: 'Chunin exams', early: true, cm: 159.2, headSize: 1.08,
  top: sand, pants: ink, drape: 0.46, fit: 1.083, sleeve: 'short', paintEye: paleEye, paint: undefined,
} }
