import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { pearl, belt } from '../../../shared/cast/tailor.js'
import { crossover, sandals, sleeves } from '../../../shared/cast/eastern.js'

export const black = 0x1b1b26, white = 0xf0f1e8, cord = 0x4c3f39, teal = 0x78b8b8
export const uniform = {
  top: black, pants: black, boot: pearl, bootY: 219, shoe: pearl, sole: 0xd4b480,
  armOut: 0.141, drape: 0.48, stance: 1.104, spread: 0.081, sleeve: 'short', curlHand: 0.33,
}

export function knots(t, c, y, long = false) {
  belt(t, c, null, y, 66, 174, 134)
  for (let i = -1; i <= 1; i++) t.loop(tone(c, 0.78), [0, y + i * 17, 0], 178, 136, 3, 'xz', 32)
  for (const s of sides) {
    const height = long ? 268 - s * 32 : 88 - s * 15
    t.tube(c, [[s * 16, y, 142, 24, 16], [s * 51, y - 32, 162, 17, 9],
      [s * 54, y - 58, 173, 16, 10], [s * 21, y - 37, 177, 13, 11], [s * 13, y, 163, 13, 8]], 1, 9)
    t.tube(c, [[s * 18, y - 8, 161, 17, 11], [s * 17, y - height * 0.51, 181, 19, 9],
      [s * 38, y - height, 204, 21, 7]], 1, 8, { square: 0.34 })
  }
  t.box(c, [0, y - 7, 167], [51, 43, 36], 10, [0, 0, 0.12])
}

// Each trouser half has its own pleats. The deep fold at the inner knee
// is shared by a short overskirt so a stride can separate the two hems.
export function reaper({ skirt, t, limbs }, d) {
  crossover(t, black, white, { wide: 33, to: 1083 })
  if (d.open) {
    t.loft(d.skin, [[1239, 3, 6, 0, 109], [1334, 61, 17, 0, 99],
      [1394, 63, 18, 0, 84], [1430, 47, 17, 0, 58]], 20)
    for (const s of sides)
      t.tube(0xa27159, [[s * 8, 1397, 99], [s * 43, 1402, 96], [s * 56, 1409, 91]], 3, 6)
  }
  const folds = { folds: 9, seam: 0.068, square: 0.83 }
  skirt.loft(black, [[758, 199, 137], [859, 194, 133], [964, 173, 127], [1053, 160, 115]], 36,
    { folds: 14, seam: 0.057 })
  knots(t, d.sash || white, 1042, d.longSash)
  for (const limb of limbs) {
    const { s, thigh, shin, foot, fore } = limb
    thigh.loft(black, [[466, 142, 165, s * 23], [516, 139, 157, s * 22], [675, 122, 156, s * 8],
      [781, 118, 137], [891, 93, 122, -s * 6], [964, 75, 99]], 32, folds)
    shin.loft(black, [[154, 156, 177, s * 23], [174, 164, 181, s * 24], [294, 163, 176, s * 24],
      [417, 149, 168, s * 24], [510, 143, 162, s * 22], [543, 131, 155, s * 21]], 32, folds)
    shin.loft(tone(black, 0.7), [[145, 157, 177, s * 23], [160, 159, 180, s * 23]], 32, folds)
    sleeves(limb, d.coatSleeve || black, d.coatSleeve ? black : white, { short: !d.coatSleeve })
    if (d.cuffs) fore.loft(d.cuffs, [[789, 45, 53], [912, 58, 65], [1046, 63, 75]], 18)
    sandals(foot, 0xcbb287, cord)
  }
}

export function patch(h) {
  h.tube(black, [[-91, 7, 52], [-68, 4, 86], [-32, 3, 106], [47, 27, 97], [87, 57, 68]], 5, 7)
  h.ball(0x161722, [-44, 0, 96], [42, 24, 9], [0, -0.328, -0.17], 20)
}

// Map the appliqué to the same polar rows as the open coat. At the
// lower edge a variable cut creates the teeth on the Eleventh's mantle.
function coatPoint(level, fraction, d, depth = 0) {
  const f = Math.min(1, (1432 - level) / 1212)
  const angle = 0.31 + f * 0.16 + (tau - 0.62 - 0.32 * f) * fraction
  const neck = Math.min(1, (1432 - level) / 73)
  const wave = 1 + 0.03 * Math.sin(angle * 12 + f * 2)
  const radius = wave * (114 + 118 * neck + 110 * f) + depth
  const z = wave * (108 + 57 * neck + 83 * f) + depth
  const cut = d.ragged && level < 310 ? 63 * (0.36 + 0.64 * Math.sin(107 * fraction) ** 2)
    * Math.sin(27 * Math.PI * fraction) ** 2 : 0
  return [Math.sin(angle) * radius, level - cut + 5 * Math.sin(angle * 7), Math.cos(angle) * z - f * 37]
}

const ranks = {
  1: [[-37, 0, 36, 0]],
  6: [[-6, 36, 4, 23], [-36, 14, 36, 14], [-10, 0, -31, -26], [9, 0, 30, -27]],
  10: [[-36, 8, 36, 8], [0, 36, 0, -37]],
  11: [[-39, 8, 5, 8], [-17, 31, -17, -34], [15, 4, 42, 4]],
}

export function haori({ cloak }, d) {
  const n = 108
  const band = [220, 235, 253, 281, 321, 439, 616, 832, 974, 1091, 1185, 1298, 1360, 1400, 1432]
  for (const inner of [false, true]) {
    const start = cloak.start()
    for (const y of band) {
      for (let j = 0; j <= n; j++) {
        const fraction = inner ? 1 - j / n : j / n
        const point = coatPoint(y, fraction, d, inner ? -6 : 0)
        const shade = inner ? d.lining || 0xbec2c7 : tone(white, 0.94 + 0.082 * Math.cos(fraction * 68))
        cloak.vertex(...point, shade, 0.6)
      }
    }
    cloak.link(start, n + 1, band.length, false, false)
  }
  for (const a of [0, 1]) cloak.tube(0xdeddd4, band.map((y) => coatPoint(y, a, d, 1)), 5)
  for (let j = 0; j < 28; j++) {
    const u = (j + 0.5) / 28
    cloak.tube(black, [[...coatPoint(243, u, d, 5), 1, 1], [...coatPoint(281, u, d, 5), 8, 8],
      [...coatPoint(321, u, d, 5), 1, 1]], 1, 6)
  }
  const center = (x, h) => [x, 1252 + h, -198 + x * x / 570 - h * -0.086]
  cloak.tube(black, [[0, 78], [82, 0], [0, -78], [-82, 0], [0, 78]].map(([x, y]) => center(x, y)), 6, 7)
  for (const [a, b, c, f] of ranks[d.division])
    cloak.tube(black, [center(a, b), center(c, f)], 5, 7)
}
