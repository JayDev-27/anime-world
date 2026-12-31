import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { belt } from '../../../shared/cast/tailor.js'
import { spectacles } from '../../../shared/cast/accessories.js'
import { robe } from '../../../shared/cast/layers.js'
import { rinkaku, ripple } from './rinkaku.js'

const frock = 0xf4f6fa, hem = 0xc9cddd, indigo = 0x5357ad, velvet = 0x272744
const ribbon = 0xf4dfef

// Gather the rear panels at the nape before sweeping them over the
// right shoulder. Tie and curls use the same transition to chest space.
function gather(h, { hair, tips }) {
  for (let j = 0; j < 16; j++) {
    const a = 1.28 + (tau - 2.56) * j / 15
    const x = Math.sin(a), z = Math.cos(a), q = Math.sin(j * 2.31)
    h.tress(tone(hair, 0.83 + 0.15 * q), [
      [82 * x, 88, 89 * z - 8, 21, 17], [110 * x, 15, 126 * z - 10, 26, 19],
      [102 * x - 9, -61 + 12 * x, 86 * z - 52, 27, 21],
      [61 * x - 58, -111 + 21 * x, 49 * z - 78, 27, 18],
      [-106 + 24 * z, -119 + 26 * x, -43, 24, 15],
      [-127 + 21 * z, -125 + 22 * x, 23, 22, 15],
      [-125 + 13 * z, -143 + 14 * x, 89, 14, 11],
      [-118, -166, 102],
    ], [Math.cos(a), 0, -x])
  }
  for (let j = -3; j <= 3; j++) {
    const q = Math.cos(2.1 * j)
    h.tress(tone(hair, 0.93 + 0.17 * q), [
      [-123, -139, 82, 15, 11], [-124 + j * 5, -170, 106, 17, 12],
      [-129 + j * 9, -229, 117 + 7 * q, 17, 13],
      [-109 + j * 8, -283, 133 + 7 * q, 15, 10],
      [-84 + j * 6, -327 + 12 * q, 143, 11, 7, tips],
      [-95 + j * 5, -377 + j * 13, 143, 6, 5, tips],
      [-117 + j * 9, -401 + j * 16 + q * 17, 131],
    ], [1, 0, 0])
  }
  for (const s of sides) {
    h.tress(hair, [[81 * s, 81, 38, 17, 11], [102 * s, 9, 46, 20, 16],
      [99 * s, -91, 69, 19, 12], [81 * s, -171, 97, 17, 11],
      [63 * s, -234, 119, 13, 8], [56 * s, -276, 142, 7, 6, tips], [79 * s, -301, 139]])
  }
  h.tube(0xd8b9dc, [[-125, -136, 79, 34, 29], [-124, -155, 100, 32, 28]], 1, 18)
  h.ball(ribbon, [-152, -143, 112], [19, 18, 16])
  for (const sign of sides) {
    h.lock(ribbon, [[-150, -142, 110, 9, 6], [-177, -137 + 16 * sign, 108, 18, 9],
      [-199, -143 + 34 * sign, 92, 21, 8], [-219, -145 + 60 * sign, 63]], [0, 1, 0], 12)
    h.lock(0xd1afcf, [[-153, -143, 120, 3], [-179, -137 + 16 * sign, 118, 2],
      [-202, -143 + 37 * sign, 99]])
  }
}

function flounce(arm, s, tier) {
  const first = arm.start(), n = 54
  for (const [dy, radius] of [[0, 102], [5, 103], [23, 93], [47, 76], [52, 69]]) {
    for (let i = 0; i < n; i++) {
      const a = i * tau / n
      const fold = Math.sin(9 * a + tier * 1.7)
      const r = radius + (1 - dy / 54) * 12 * fold - tier * 3
      const y = 1263 + tier * 39 + dy + 8 * fold + 9 * s * Math.sin(a)
      arm.vertex(Math.sin(a) * r - s * tier * 7, y, Math.cos(a) * r * 0.92,
        tone(dy === 0 ? hem : frock, 0.87 + fold * 0.13 - dy * 0.003), 0.54)
    }
  }
  arm.link(first, n, 5)
}

export function librarian({ t, h, skirt, limbs, extensions }, d) {
  gather(h, d)
  spectacles(h, 0x632441, { width: 37, height: 16, square: 0.61, radius: 2.6, y: -2, glint: false })
  robe(skirt, frock, { hem: 358, radius: 269, waist: 156, depth: 0.057, fold: 8,
    lining: hem, wave: 5, stripe: 0xe1e5ef, band: 7 })
  belt(skirt, 0x242e39, null, 1028, 43, 169, 135)
  t.loft(frock, [[1022, 150, 113], [1104, 146, 106], [1182, 156, 112],
    [1251, 179, 127], [1292, 186, 129], [1307, 183, 125]], 42, { folds: 9, seam: 0.024 })
  const neckline = t.start()
  for (const dy of [0, 11, 23, 28]) {
    for (let j = 0; j < 64; j++) {
      const a = tau * j / 64, x = Math.sin(a), z = Math.cos(a)
      const rise = dy * 1.6 * (1 - z) + 29 * x * x + 3 * Math.cos(a * 24)
      t.vertex(183 * x, 1297 + dy + rise, (124 - rise * 0.23) * z,
        z < 0.52 ? frock : dy < 23 ? velvet : 0x403956, 0.38)
    }
  }
  t.link(neckline, 64, 4, false)
  t.loft(frock, [[1284, 146, 25, 0, -91], [1366, 149, 22, 0, -91],
    [1407, 118, 18, 0, -75], [1417, 68, 13, 0, -69]], 32)
  for (const { s, arm, fore, foot } of limbs) {
    h.ball(0xb76889, [s * 85, 3, 97], [3, 3, 2], null, 8)
    skirt.box(0xd7b871, [s * 115, 1028, 105], [52, 32, 9], 3, [0, s * 0.69, 0])
    t.tube(frock, [[s * 67, 1296, 118, 23, 8], [s * 107, 1315, 102, 38, 14],
      [s * 138, 1374, 74, 49, 18], [s * 134, 1411, 14, 48, 17],
      [s * 118, 1403, -49, 46, 20], [s * 88, 1331, -98, 47, 21],
      [s * 80, 1284, -103, 44, 15]], 1, 18, { axis: [1, 0, 0] })
    arm.loft(indigo, [[1057, 46, 51], [1114, 53, 61], [1205, 61, 73],
      [1227, 78, 84], [1278, 74, 79]], 22)
    for (let i = 0; i < 3; i++) flounce(arm, s, i)
    fore.loft(indigo, [[920, 45, 50], [1012, 57, 62], [1097, 49, 55], [1117, 45, 49]], 22)
    fore.loft(velvet, [[908, 52, 57], [918, 54, 59], [934, 52, 57]], 24, { folds: 12, seam: 0.056 })
    foot.loft(0xda6382, [[109, 54, 65, 0, -3], [128, 54, 65, 0, -3]], 22)
    for (let i = -2; i <= 2; i++) foot.box(i % 2 ? 0x6966ad : 0x9288ca,
      [i * 18, 69 - i * i * 2, 119], [19, 14, 39], 4, [0.21, 0, -i * 0.18])
  }
  if (d.battle) rinkaku(extensions, true)
}

export function poise(rig, state) {
  ripple(rig, state)
  const rest = (1 - state.stride) * (1 - state.air) * (1 - state.gesture)
  rig.head.rotation.z -= 0.082 * rest
  rig.limbs[1].elbow.rotation.x -= 0.15 * rest
}
