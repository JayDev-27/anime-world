import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { cape, drape } from '../../../shared/cast/layers.js'
import { black, white } from './haori.js'

const rose = 0xe98198

export function hat(h, straw = false) {
  // Individual tapered sections give a continuous stripe from crown to
  // brim. Model both faces so the underside stays legible in portrait.
  const n = straw ? 18 : 22
  const rows = straw
    ? [[54, 292], [61, 293], [78, 271], [143, 153], [187, 53], [193, 49], [201, 3]]
    : [[37, 182], [43, 182], [48, 165], [73, 141], [169, 112], [177, 106], [183, 97], [185, 1]]
  const at = (y, r, a) => {
    const x = Math.sin(a) * r, z = Math.cos(a) * r
    return [x, y + x * (straw ? 0.076 : 0.039) - z * 0.075 + (r / 88) * Math.cos(5 * a), z - 6]
  }
  for (let i = 0; i < n; i++) {
    const c = straw ? (i % 2 ? 0xb79762 : 0xc1a274) : (i % 2 ? 0x50714b : white)
    const a = i * tau / n
    for (const inner of [0, 1]) {
      const start = h.start()
      for (const [y, r] of rows) for (let k = 0; k <= 5; k++) {
        const angle = a + tau / n * (inner ? 1 - k / 5 : k / 5)
        h.vertex(...at(y - inner * 3, r, angle), inner ? tone(c, 0.56) : c)
      }
      h.link(start, 6, rows.length, false, false)
    }
    if (straw) h.tube(0x907340, rows.slice(1, -1).map(([y, r]) => at(y + 2, r, a)), 2, 6)
  }
  const ring = (c, y, r, width) => h.tube(c,
    Array.from({ length: 65 }, (_, j) => at(y, r, tau * j / 64)), width, 6, { cap: false })
  ring(straw ? 0x8e643e : 0x3e4a44, ...rows[0], 3)
  if (straw) {
    for (let i = 0; i < 17; i++) ring(i % 2 ? 0xb59861 : 0xd3b787, 68 + i * 7, 287 - i * 14, 1.7)
    ring(black, 192, 51, 5)
    for (const s of sides) h.tube(0x5b442e, [[s * 122, 98, 9], [s * 97, -57, 21],
      [s * 54, -95, 51], [0, -116, 68]], 3, 7)
  }
}

export function blossom(p, center, scale = 1, petal = 0xb5224b, heart = 0xffde89, orientation = 0) {
  for (let i = 0; i < 5; i++) {
    const a = tau * i / 5 + 0.15, dx = Math.sin(a) * 15 * scale
    p.ball(petal, [center[0] + Math.cos(orientation) * dx, center[1] + Math.cos(a) * 15 * scale,
      center[2] - Math.sin(orientation) * dx], [11 * scale, 16 * scale, 4],
    [0, orientation, -a], 8)
  }
  p.ball(heart, center, [9 * scale, 9 * scale, 7], null, 9)
}

export function flowerCoat({ cloak, t }) {
  cape(cloak, rose, { trim: 0xaf3956, hem: 372, width: 442, fullness: 1.12,
    lining: 0x684467, opening: 1.29, wind: 135 })
  for (const s of sides) {
    t.tube(rose, [[s * 109, 1400, 34, 41, 46], [s * 176, 1378, 33, 64, 86],
      [s * 234, 1314, 36, 72, 100], [s * 264, 1195, 29, 59, 111],
      [s * 307, 1099, 6, 42, 98], [s * 333, 966, -27, 35, 82]], 1, 16, { axis: [1, 0, 0] })
    t.tube(0x963248, [[s * 130, 1417, 80], [s * 177, 1366, 116],
      [s * 246, 1286, 138], [s * 303, 1146, 125]], 4)
    for (const [x, y, z, scale] of [[162, 1394, 114, 0.76], [214, 1332, 131, 1.21],
      [256, 1247, 139, 0.89], [281, 1196, 132, 0.54], [290, 1148, 119, 1.14], [326, 1078, 92, 0.4]])
      blossom(t, [s * x, y, z], scale, y % 4 ? 0xce4367 : 0xa3144a)
    for (const [x, y, z] of [[98, 1379, -166], [187, 1320, -157], [72, 1216, -218],
      [203, 1166, -188], [154, 1110, -212], [88, 1055, -245]])
      blossom(cloak, [s * x, y, z], 1.1, 0xbe305e, 0xf1bb73, Math.PI - s * 0.35)
  }
}

export function shopCoat({ cloak }) {
  const color = 0x292e37
  drape(cloak, color, [[526, 284, 224, 0.51, -16], [643, 263, 209, 0.48, -11],
    [735, 244, 202, 0.45, -24], [918, 217, 189, 0.45, -16], [1085, 203, 142, 0.43],
    [1242, 208, 146, 0.43], [1369, 224, 138, 0.39], [1447, 95, 105, 0.38]],
  { lining: 0x171e24, trim: 0x414555, seam: 6, depth: 0.021 })
  for (let i = 0; i < 13; i++) {
    const a = 0.76 + (tau - 1.52) * i / 12
    const on = (y, rx, rz, r) => [Math.sin(a) * rx, y, rz * Math.cos(a) - 12, r, 8]
    cloak.tube(white, [on(554, 290, 227, 1), on(639, 274, 219, 34), on(721, 258, 199, 1)],
      1, 8, { axis: [Math.cos(a), 0, -Math.sin(a)] })
  }
}
