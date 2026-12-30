import { sides, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl, steel, belt, collar } from '../../../shared/cast/tailor.js'
import { robe, binding, bandolier } from '../../../shared/cast/layers.js'
import { sandals, meshSleeve, wrap } from './field-gear.js'

const red = 0x76342b, shell = 0xceb179, stone = 0x918883, bark = 0x4f3227
const fire = 0x8c2b31, dark = 0x251d24

// Gourd axis points up in attachment space. The waist, cork and seal
// bands use the same surface function so the marks stay flush on a turn.
function gourd(p, battle) {
  const radii = [[-493, 73], [-469, 134], [-417, 191], [-360, 227], [-280, 254],
    [-219, 253], [-153, 232], [-92, 192], [-28, 112], [4, 88], [54, 103],
    [104, 168], [168, 198], [219, 206], [286, 197], [361, 168], [412, 126],
    [443, 72], [462, 54]]
  p.loft(shell, radii, 52)
  function surface(a, y, extra = 4) {
    const i = radii.findIndex(([h]) => h >= y)
    const [lo, r] = radii[i - 1], [hi, v] = radii[i]
    const w = r + (v - r) * (y - lo) / (hi - lo) + extra
    return [Math.sin(a) * w, y, Math.cos(a) * w]
  }
  p.loft(0xb69864, [[446, 66], [451, 76], [482, 77], [490, 68], [493, 46]], 28)
  p.loft(0x533925, [[491, 43], [494, 44]], 24)
  const plug = p.start()
  p.loft(bark, [[486, 43], [513, 51], [518, 43]], 19)
  if (battle) p.fold(plug, (x, y, z) => [x * 0.86, y - 58, z * 0.86])
  for (let i = -2; i <= 2; i++) {
    const r = 110 + 7 * i * i
    p.loft(tone(ink, 0.8 + 0.092 * (i + 2)), [[-2 + i * 17, r], [18 + i * 17, r + 2]], 34)
  }
  for (const [y, s] of [[-267, -1], [219, 1]]) for (const sign of sides) {
    const a = s * Math.PI / 2 + sign * 0.735
    function patch(c, from, to, low, high, extra) {
      const n = 13
      const points = p.start()
      for (let j = 0; j <= 5; j++) for (let i = 0; i < n; i++) {
        const x = from + (to - from) * i / (n - 1)
        const h = low + j * (high - low) / 5
        p.vertex(...surface(a + x, y + h, extra), c)
      }
      p.link(points, n, 6, false, false)
    }
    patch(ink, -0.509, 0.509, -63, 63, 4)
    patch(0xe9c987, -0.44, 0.44, -46, 46, 6)
    for (let k = -1; k < 2; k++) patch(ink, 0.24 * k - 0.067, 0.24 * k + 0.067, -44, 22, 9)
    const hairline = [[-0.3, 91], [-0.08, 126], [0.11, 127], [0.23, 152], [0.52, 166]]
    p.tube(0x927954, hairline.map(([x, v]) => surface(a + x, y + v * s, 2.4)), 2, 5)
    p.tube(0x927954, [[0, -1], [0.19, -1.23], [0.18, -1.46], [0.32, -1.6]]
      .map(([x, v]) => surface(a + x, y + v * 91 * s, 1.9)), 1.7, 5)
  }
}

function envoy({ h, t, skirt, limbs, extensions }, d) {
  gourd(extensions[0], d.battle)
  const leather = d.early ? bark : stone
  bandolier(t, leather, 1, { width: 52, metal: null, extra: 27 })
  t.tube(leather, [[122, 1431, 32, 52, 8], [122, 1437, 0, 52, 9], [122, 1431, -32, 52, 8]], 1, 9)
  // Two lengths of webbing buckle around the narrow neck behind the shoulder.
  for (const s of sides) {
    t.tube(bark, [[s * 88, 1164 - s * 84, -91, 32, 13], [s * 82, 1148 - s * 80, -191, 32, 13],
      [s * 74, 1140 - s * 74, -302, 32, 12], [s * 74, 1140 - s * 74, -385, 32, 12]], 1, 10,
    { axis: [1, 1, 0], square: 0.54 })
  }
  t.loft(leather, [[1008, 167, 128], [1103, 162, 119], [1184, 165, 120], [1209, 162, 119]], 25,
    { square: 0.74 })
  belt(t, leather, steel, 1087, 53, 178, 136)
  if (d.early) {
    bandolier(t, pearl, -1, { width: 79, metal: null, extra: 69 })
    skirt.tube(pearl, [[119, 1021, 149, 63, 24], [151, 891, 159, 41, 15],
      [126, 674, 174, 43, 17], [112, 411, 193, 43, 16]], 1, 12, { square: 0.55 })
  } else {
    collar(t, red, 73, 0x4c2121, 83, 86)
    t.ball(steel, [-39, 1435, 77], [7, 7, 6])
    t.tube(0x441d20, [[0, 1203, 116], [0, 1286, 117], [-15, 1398, 97], [-16, 1476, 92]], 3.1)
    robe(skirt, red, { y: 1016, hem: 146, gap: 0.014, opening: 0.669,
      radius: 269, waist: 175, trim: 0x471f22, lining: 0x4a2827, fold: 8, depth: 0.039 })
    for (const s of sides) {
      const line = []
      for (let i = 0; i <= 36; i++) {
        const a = i * Math.PI / 18
        line.push([Math.sin(a) * 201, 974 + s * (Math.sin(a) * 29 + 26), Math.cos(a) * 167 - 4, 22, 8])
      }
      skirt.tube(stone, line, 1, 9, { axis: [0, 1, 0], cap: false, square: 0.5 })
    }
  }
  for (const { s, arm, shin, ...leg } of limbs) {
    if (d.early) {
      meshSleeve(arm, 1066, 1214, 55, 69)
      binding(shin, wrap, 131, 335, 54, 8, { taper: 17, thread: pearl })
      shin.loft(d.pants, [[303, 79, 98], [366, 81, 99, 0, -7], [529, 67, 79]], 20)
    } else {
      shin.loft(d.pants, [[115, 55, 68], [124, 62, 75], [348, 78, 94, 0, -12],
        [514, 67, 76]], 18, { folds: 7, seam: 0.044 })
      binding(shin, stone, 394, 431, 81, 2)
    }
    sandals({ ...leg, s }, d.skin, dark)
  }
  // The fringe parts above the left eyebrow, leaving room for the mark.
  for (let i = -4; i <= 3; i++) {
    const x = i * 19, z = 116 - x * x * 0.0061
    const y = 34 + x * 0.29 + Math.sin(i * 1.82) * 8
    const tip = x - 13 + 7 * Math.sin(i * 2.1)
    h.tress(tone(fire, 0.94 + 0.29 * Math.cos(i * 3.24)), [
      [x * 0.51 + 14, 123, z * 0.52, 13, 14], [x + 8, 96, z + 3, 11, 12],
      [x + 1, 65 + x * 0.29, z + 10, 8, 9], [tip + 7, y, z + 6, 4, 3],
      [tip, y - 8, z - 2]], [1, 0, -0.008 * x])
    h.tress(tone(fire, 0.88 + 0.21 * Math.sin(i * 2.2)), [[x * 0.59 + 24, 131, z * 0.48, 27, 18],
      [x + 13, 91, z - 3, 24, 19], [x, 57 + x * 0.31, z, 13, 10],
      [tip - 9, 36 + x * 0.26 + Math.sin(i * 2.78) * 14, z - 3]])
  }
}
const kazekage = {
  id: 'gaara', name: 'Gaara', role: 'Fifth Kazekage · Hidden Sand', cm: 166.1,
  tufts: {
    edge: [
      [-128, -25], [-151, 23, -46], [-127, 43, 41], [-164, 74], [-133, 99], [-166, 126, -42],
      [-116, 130, 61], [-124, 183], [-64, 152], [-55, 201, 12], [-23, 183, 54], [14, 193],
      [61, 174], [87, 201, -53], [103, 157, 31], [149, 168], [129, 112], [164, 103, 7],
      [141, 79], [174, 46, -71], [126, 32, 41], [154, -3], [121, -44],
    ],
    back: [[176, -118, 16], [143, -159, -13], [75, -186, 31], [26, -204, -11], [-39, -162, -13], [-98, -141, -13, 7]], width: 20, lean: -0.23, bend: -0.19,
  },
  top: red, pants: 0x494736, hair: fire, length: 66, spikes: 47, sweep: -0.24, hairline: 78,
  fringe: 'none', sideStart: 1.78, skin: 0xffdbcb, headSize: 1.01, headWidth: 1.013, chin: 1.031,
  armOut: 0.123, stance: 1.055, noShoes: true, bootY: 0, anchors: [[0, 1140, -359]],
  face: { iris: 0xa3c9bf, width: 28, height: 10.74, size: 10.2, pupil: 0,
    matte: true, tilt: 0.24, mouth: 21, smile: -1.1, brow: 0, lash: 4.6 },
  paint({ ctx, shape, line, dark }, layer) {
    if (layer !== 'under') return
    for (const s of sides) {
      ctx.save()
      ctx.scale(s, 1)
      shape('M11 10 Q15 -15 72 -20 L81 -25 Q73 18 11 10 Z', dark)
      line('M8 6 Q8 -9 18 -14', '#804545', 1.9)
      ctx.restore()
    }
    ctx.save()
    ctx.translate(51, -43)
    ctx.rotate(0.24)
    // The forehead mark is drawn as strokes so its shape does not depend on
    // a particular CJK font being present on the player's device.
    const ink = '#97263a'
    line('M-14 -13 L10 -21 M-11 -11 l5 6 M0 -14 l2 6 M14 -14 l-6 9', ink, 2.8)
    line('M-13 6 L-16 -2 16 -8 16 -2 M-8 0 l-2 7 M-3 -2 q2 8 10 2 M2 -3 l4 2 M12 -3 l5 4', ink, 3)
    line('M-2 6 L-12 18 M-5 12 L9 8 Q3 20 -7 23 M-5 10 L13 19', ink, 3.12)
    ctx.restore()
  },
  pose({ attachments: [vessel] }, { stride, phase }) {
    vessel.rotation.z = -0.794 + 0.031 * stride * Math.sin(phase * Math.PI * 2)
  },
  equip: {
    sign: {
      fist(i, open, grip, s) { return [s * grip[3 * i] / 10, grip[3 * i + 1] / 10, grip[3 * i + 2] / 10] },
    },
  },
  form: 'Kazekage', detail: envoy,
}
export const gaara = { ...kazekage, alternate: {
  ...kazekage, id: 'gaara-sand', form: 'Chunin exams', early: true, cm: 146.1, headSize: 1.134,
  top: 0x31282d, pants: 0x31282d, sleeve: 'short', tucked: 412, leggings: wrap,
} }
