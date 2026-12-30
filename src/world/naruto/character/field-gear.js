import { sides, tone } from '../../../shared/cast/sculpt.js'
import { ink, steel, pouch, collar } from '../../../shared/cast/tailor.js'
import { studs } from '../../../shared/cast/accessories.js'

export const navy = 0x202c48, sage = 0x63755c, wrap = 0xdad9cd, sole = 0x191926

// A fitted ankle sock and a second, shorter layer around the instep leave
// the toes open. Build the foot in boot space so it follows the ankle roll.
export function sandals({ foot: p, s }, skin, c = navy, geta = false) {
  const height = geta ? 31 : 0
  if (geta) {
    for (const z of [-8, 112]) p.box(0x742921, [0, 17, z], [117, 34, 29], 3)
    p.box(0xa43d2a, [0, 43, 47], [128, 23, 244], 5)
  } else {
    p.loft(sole, [[0, 51, 119, 0, 46], [5, 58, 132, 0, 49], [20, 58, 131, 0, 49],
      [24, 56, 129, 0, 49]], 24, { square: 0.67 })
  }
  p.loft(skin, [[21, 52, 104, 0, 31], [41, 51, 102, 0, 31],
    [61, 49, 87, 0, 24], [94, 42, 57], [133, 41, 47]]
    .map(([y, ...row]) => [y + height, ...row]), 20, { square: 0.76 })
  for (let i = 0; i < 5; i++) {
    const r = 14 - 1.75 * i
    p.ball(skin, [s * [-37, -11, 9.5, 27, 43][i], 28 + height + r, 139 - i * 4],
      [r, r, 32 - i * 2], null, 10)
  }
  if (geta) {
    for (const sign of sides)
      p.tube(c, [[sign * 54, 56, 5], [sign * 42, 94, 49], [sign * 17 - s * 22, 94, 97],
        [-s * 23, 77, 121], [-s * 23, 46, 139]], 9)
    return
  }
  p.loft(c, [[21, 57, 97, 1, 21], [45, 56, 97, 0, 22], [67, 54, 88, 0, 25],
    [81, 49, 75, 0, 5], [104, 48, 62], [143, 48, 57]], 20, { square: 0.74 })
  p.loft(tone(c, 1.21), [[111, 50, 61], [125, 52, 64], [139, 50, 62]], 19)
  p.tube(tone(c, 0.68), [[-54, 22, 96], [-45, 63, 97], [0, 67, 114],
    [45, 63, 97], [54, 22, 96]], 3.4)
}

// Raised metal, fasteners and the stamped design all turn with the head.
// Separate, smaller plates can also be sewn to a collar, arm or waist.
export function plate(p, y, z, w = 1, mark = 'leaf') {
  p.box(0x434756, [0, y, z - 1], [154 * w, 61 * w, 10], 5)
  p.box(steel, [0, y + 1, z + 3], [148 * w, 55 * w, 8], 4)
  for (const s of sides) {
    const x = s * 63 * w
    studs(p, 0x595e70, [x, y - 17 * w, z + 8], [x, y + 17 * w, z + 8], 3, 3.6 * w)
  }
  function stroke(points, r = 2.6) {
    p.tube(0x262535, points.map(([x, v]) => [x * w, y + v * w, z + 8.6]), w * r, 6)
  }
  if (mark === 'leaf') {
    stroke([[-16, 1], [-29, -17], [-1, -17], [9, -14], [14, -8], [15, 1], [12, 8],
      [6, 13], [-3, 14], [-10, 11], [-15, 5], [-16, -2], [-12, -8], [-6, -11],
      [0, -10], [6, -6], [7, -1], [3, 4], [-2, 4], [-5, 1]])
    stroke([[10, 10], [19, 18], [28, 20]])
  } else if (mark === 'sand') {
    stroke([[-15, 18], [15, 18], [-15, -18], [15, -18], [-15, 18]])
    stroke([[-9, 10], [9, 10]])
    stroke([[-9, -10], [9, -10]])
  } else if (mark === 'mist' || mark === 'rain') {
    if (mark === 'rain') {
      for (const x of [-18, -6, 6, 18]) stroke([[x, -14], [x - 2, 14]], 3.1)
    } else {
      for (const x of [-17, 4]) for (const v of [-15, 5])
        stroke([[x - 1, v], [x, v + 5], [x + 5, v + 8], [x + 6, v + 14]])
    }
    stroke([[-57, -3], [-8, 0], [16, 0], [56, 3]], 1.74)
  } else if (mark === 'oil') {
    stroke([[-20, 16], [-13, 10]])
    stroke([[-22, 4], [-15, -1]])
    stroke([[-20, -19], [-13, -7]])
    stroke([[-6, -21], [-6, 10], [21, 10], [21, -18], [-6, -18]])
    stroke([[7, 21], [7, -16]])
    stroke([[-6, -3], [21, -3]])
  }
}
export function headband(h, band = navy, y = 56) {
  h.loft(band, [[y - 36, 108, 114, 0, -6], [y - 30, 114, 119, 0, -7],
    [y + 17, 114, 120, 0, -9], [y + 35, 110, 114, 0, -11]], 36)
  plate(h, y, 114)
  h.ball(band, [0, y - 1, -127], [35, 31, 26])
  for (const s of sides) {
    h.tube(band, [[0, y, -137, 16, 8], [s * 25, 0, -168, 13, 7],
      [s * 56, -70 + 15 * s, -195, 13, 6], [s * 64, -107 + s * 12, -207, 8, 5]], 1, 8)
  }
}

export function thighKit(thigh, color = navy, x = 1) {
  for (const [y, r] of [[646, 87], [674, 90], [726, 96], [754, 97]])
    thigh.loft(wrap, [[y - 2, (r - 2) * x, (r + 13) * x], [y + 1, r * x, (r + 16) * x],
      [y + 23, (r + 3) * x, (r + 18) * x], [y + 26, r * x, (r + 15) * x]], 20, { cap: false })
  pouch(thigh, color, [-103 * x, 718, 0], [105, 194, 47], -Math.PI / 2, steel)
}
export function kunai(p) {
  p.loft(ink, [[-91, 13], [56, 14]], 10)
  for (let i = 0; i < 8; i++) p.loop(wrap, [0, i * 15 - 71, 0], 14, 14, 4.7, 'xz', 9, 5)
  p.loop(0x515463, [0, 83, 0], 23, 23, 7, 'xy', 18)
  p.loft(0x383646, [[-258, 1, 1], [-133, 38, 12], [-89, 18, 7], [-79, 12, 9]], 4)
  for (const s of sides) p.tube(steel, [[0, -256, 0], [s * 37, -133, 1], [s * 16, -87, 1]], 2.1)
}

// Interlocking diamond net with a dark cuff at either end.
export function meshSleeve(fore, a = 825, b = 1041, from = 40, to = 63) {
  fore.loft(0x676467, [[a, from, from + 6], [b, to, to + 6]], 18)
  for (const s of sides) for (let i = 0; i < 9; i++) {
    const line = []
    for (let j = 0; j <= 13; j++) {
      const t = j / 13, u = i * 2 * Math.PI / 9 + s * t * 3.18
      const r = 1.2 + from + t * (to - from)
      line.push([Math.sin(u) * r, a + (b - a) * t, Math.cos(u) * (r + 6)])
    }
    fore.tube(ink, line, 1.62, 4)
  }
  for (const [y, r] of [[a, from], [b - 18, to]])
    fore.loft(ink, [[y, r + 3, r + 10], [y + 21, r + 6, r + 13]], 16)
}

export function vest({ t, skirt }, c = sage, pockets = true) {
  const edge = tone(c, 0.62), high = tone(c, 1.21)
  const rows = [[859, 176, 119], [875, 187, 127], [1009, 179, 118],
    [1168, 179, 117], [1275, 191, 131], [1362, 193, 117], [1408, 147, 101]]
  skirt.loft(c, rows, 28, { square: 0.89 })
  skirt.loft(edge, [[858, 178, 126], [875, 185, 128]], 22, { square: 0.87 })
  collar(t, high, 73, edge, 104, 93, 1390)
  skirt.tube(edge, rows.map(([y, , r]) => [0, y, r + 1]), 4.6)
  skirt.box(steel, [0, 1365, 122], [12, 29, 7], 2)
  skirt.loft(high, [[952, 183, 125], [957, 191, 137], [1031, 190, 135], [1036, 183, 126]],
    24, { square: 0.86, cap: false })
  for (const s of sides) {
    t.box(high, [s * 141, 1384, 53], [94, 66, 141], 12, [-0.26, 0.05 * s, -0.25 * s])
    t.ball(steel, [s * 141, 1373, 122], [7, 7, 5])
    if (pockets) for (let i = 0; i < 3; i++)
      pouch(t, i % 2 ? c : high, [s * (50 + 42 * i), 1201, 132 - i * i * 7],
        [39, 144, 29], (0.18 + 0.12 * i) * s, edge)
  }
  const spiral = []
  for (let i = 0; i <= 37; i++) {
    const a = i * 0.33, r = 12 + i * 1.7
    spiral.push([r * Math.cos(a), 1214 + r * Math.sin(a), -132 + 0.002 * r * r * Math.cos(a) ** 2])
  }
  t.tube(0x9b392e, spiral, 7.6, 7)
}

// The two central phalange chains follow the relaxed Morphora template.
// Keep the knuckles of the ring and little fingers closed on both hands.
function tiger(i, open, grip, s) {
  const extend = i >= 232 && i < 380
  const bend = extend ? 0.018 : 0.96
  const v = (j) => (open[3 * i + j] * (1 - bend) + grip[3 * i + j] * bend) * 0.1
  const angle = -s * 1.09 * Math.min(1, Math.max(0, (6 - v(1)) / 53))
  const x = s * v(0), z = v(2)
  const t = extend ? Math.min(1, Math.max(0, (-v(1) - 89) / 49)) : 0
  return [x * Math.cos(angle) + z * Math.sin(angle) - 8 * s * t, v(1),
    z * Math.cos(angle) - x * Math.sin(angle) + t * 7]
}
export const sealHands = { sign: { tiger }, leftSign: { tiger } }

// Put away a held knife during a two-handed seal, inside the fist. The
// same morph controls both passes and returns to its exact walking grip.
export function pocket(p, build) {
  const first = p.start()
  build(p)
  p.fold(first, (x, y, z) => [0.07 * x, 0.052 * y, 0.08 * z])
}
