import { tau, tone } from '../../../../shared/cast/sculpt.js'
import { drape } from '../../../../shared/cast/layers.js'
import { brush } from '../../../../shared/cast/tufts.js'
import { plate, sandals } from '../field-gear.js'

const blue = 0x212333, inner = 0x861e32, crimson = 0xb82a35, bone = 0xede7d9
export const uniform = {
  top: blue, pants: 0x23212a, noShoes: true, leggings: 0xb6b6bd, tucked: 415,
  drape: 0.47, armOut: 0.105, hairline: 79, spread: 0.07,
}

export function protector(h, symbol = 'rain', y = 55, z = 118) {
  h.loft(0x262538, [[y - 35, 108, 114, 0, -5], [y - 32, 115, 121, 0, -5],
    [y + 23, 113, 120, 0, -6], [y + 35, 109, 112, 0, -7]], 32)
  plate(h, y, z, 1, symbol)
}

export function shortSpikes(height, rough = 1, tilt = 0, spread = 1) {
  const edge = [], back = []
  for (let j = -10; j <= 10; j++) {
    const a = j * 0.153
    const h = (Math.sin(8.41 * j) * 21 + Math.cos(2.33 * j) * 13) * rough
    edge.push([(121 + 0.61 * (height + h)) * Math.sin(a) * spread + tilt * Math.cos(a),
      54 + (100 + height + h) * Math.cos(a)])
  }
  for (let i = 0; i <= 10; i++) {
    const a = i * 0.225
    back.push([55 + Math.cos(a) * (84 + height + Math.sin(i * 1.85) * 21),
      -38 - Math.sin(a) * (91 + 0.79 * height + Math.cos(i * 1.61) * 18)])
  }
  return { tufts: { edge, back, lean: tilt / 94, scatter: rough, width: 20 },
    length: 54, bangs: brush({ height: 91, tilt, rise: height + 9, rough: rough * 1.47, back: 6 }) }
}

// A stitched motif bends around the elliptical shell at its actual radius.
// The four lobes and the tail share the curved surface and the garment skin.
export function cloud(p, a, y, rx, rz, scale, cz = 0) {
  const pos = (u, v, extra = 0) => {
    const angle = a + u * scale / rx
    return [(rx + extra) * Math.sin(angle), y + v * scale, cz + (rz + extra) * Math.cos(angle)]
  }
  const outline = [[-116, -16], [-95, 4], [-79, 10], [-87, 24], [-82, 40], [-69, 53],
    [-48, 54], [-33, 47], [-31, 67], [-17, 84], [4, 93], [28, 91], [48, 79], [60, 57],
    [59, 37], [75, 42], [91, 37], [104, 21], [106, 2], [96, -19], [78, -29], [52, -29],
    [63, -46], [60, -69], [42, -86], [21, -91], [-3, -84], [-16, -68], [-18, -44],
    [-42, -51], [-61, -49], [-79, -37], [-98, -21]]
  const first = p.start()
  for (const f of [1, 0.78, 0.55, 0.31, 0.08, 0]) {
    for (let j = outline.length - 1; j >= 0; j--) {
      const [x, v] = outline[j]
      p.vertex(...pos(f * x, f * v, 3), crimson, 0.01)
    }
  }
  p.link(first, outline.length, 6, false)
  const line = (points, r) => p.tube(bone, points.map(([u, v]) => pos(u, v, 5)), r * scale, 5, { edge: 0.05 })
  line([...outline, outline[0]], 3.65)
  line([[59, 41], [53, 26], [41, 14], [28, 12]], 2.59)
  line([[-21, -47], [-12, -29], [6, -23], [17, -28]], 2.5)
}

export function coat({ t, skirt, limbs }, d, short = false) {
  // Upper panel follows chest yaw. The split hem follows the leading knee.
  const hem = short ? 661 : 328
  drape(skirt, blue, [[hem, 241, 175, 0.34, -13], [hem + 8, 241, 175, 0.34, -13],
    [700, 216, 161, 0.086, -9], [804, 211, 158, 0.036, -6],
    [944, 198, 149, 0.033, -4], [1027, 187, 134, 0.03]],
  { lining: inner, trim: crimson, seam: 5.3, depth: 0.017 })
  drape(t, blue, [[950, 199, 150, 0.025, -4], [1046, 190, 140],
    [1164, 195, 141], [1254, 208, 142], [1350, 226, 149],
    [1398, 213, 143], [1431, 143, 110]], { trim: crimson, seam: 5.3, depth: 0.012 })
  t.loft(blue, [[1388, 168, 139], [1427, 170, 143], [1438, 71, 69]], 32)
  const y = d.neckline ?? 1471
  drape(t, blue, [[1353, 168, 139], [1391, 174, 147], [y - 8, 207, 183], [y, 207, 184]],
    { gap: 0.012, trim: crimson, seam: 4.4, lining: inner, depth: 0.008 })
  for (const limb of limbs) {
    const { arm, fore, s } = limb
    arm.loft(blue, [[1032, 78, 84], [1097, 76, 85], [1209, 81, 91], [1335, 92, 111, -18 * s],
      [1384, 87, 89, -21 * s], [1412, 54, 61, -23 * s], [1421, 11, 19, -25 * s]],
    24, { folds: 7, seam: 0.028 })
    fore.loft(blue, [[775, 94, 113, 0, -9, inner], [781, 96, 114, 0, -9, inner],
      [786, 97, 114, 0, -9], [905, 87, 103, 0, -8], [1012, 80, 91], [1101, 78, 82]],
    24, { folds: 7, seam: 0.03 })
    for (let i = 0; i < 5; i++) {
      const y = 183 + i * 40
      limb.shin.loft(tone(0xbdbbb8, 0.83 + 0.033 * i), [[y, 48 + i * 3, 61 + i * 4],
        [y + 4, 49 + i * 3, 63 + i * 4], [y + 39, 51 + i * 3, 64 + i * 4]], 16)
    }
    sandals(limb, d.skin, 0x272636)
    limb.hand.ball(0xba8891, [s * 6, -41, 34], [9, 7, 7], null, 8)
  }
  cloud(t, -0.18, 1165, 209, 150, 1.28)
  cloud(t, Math.PI, 1178, 213, 155, 1.33)
  if (!short) {
    cloud(skirt, 0.91, 639, 232, 174, 1.08, -10)
    cloud(skirt, -1.07, 477, 243, 181, 1.17, -11)
    cloud(skirt, tau * 0.54, 527, 244, 182, 1.23, -13)
  }
}

export function ripple({ oval, x, y }) {
  oval(x, y, 31, 27, 0xb6a7d1)
  for (const r of [5.3, 11, 16.8, 22.4, 27.8]) oval(x, y, r, r, null, 0x483754, 1.47)
  oval(x, y, 3.26, 3.26, 0x1c152b)
}
