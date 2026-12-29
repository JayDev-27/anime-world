import { sides, tau, tone } from '../../../shared/cast/sculpt.js'
import { ink, pearl } from '../../../shared/cast/tailor.js'
import { drape } from '../../../shared/cast/layers.js'

export const bull = 0x211f29, brass = 0xd2ac62, sky = 0x4a8292, midnight = 0x2e3650
export const leather = 0x6f4736, linen = 0xf4f1ea, oxblood = 0x82313b

// A raised skull, curving horns and two crossed stitch lines. Use one
// continuous back plate to keep the markings legible at street scale.
export function bullPin(p, x, y, z, r = 1) {
  const at = (a, b, c = 0, ...w) => [x + a * r, y + b * r, z + c * r, ...w.map((v) => v * r)]
  p.ball(bull, at(0, 0), [54 * r, 57 * r, 9])
  p.loop(brass, at(0, 0, 6), 50 * r, 52 * r, 2.7 * r, 'xy', 20)
  p.tube(brass, [at(0, -31, 11, 11, 4), at(0, -2, 10, 17, 5),
    at(0, 13, 11, 25, 6), at(0, 20, 12, 17, 4)], 1, 8, { square: 0.58 })
  for (const s of sides) {
    p.lock(brass, [at(12 * s, 7, 12, 7, 6), at(31 * s, 15, 12, 6, 4),
      at(34 * s, 29, 12, 3, 3), at(27 * s, 34, 12)])
    p.ball(bull, at(12 * s, 4, 16), [7 * r, 3.5 * r, 3], [0, 0, 0.39 * s], 8)
    p.tube(brass, [at(-9 * s, -32, 14), at(10 * s, -22, 14)], 2 * r)
  }
}
export function sunPin(p, x, y, z, size = 1) {
  p.loop(brass, [x, y, z], 26 * size, 26 * size, 4, 'xy', 24)
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12, r = (i % 2 ? 43 : 56) * size
    p.lock(brass, [[x + 22 * Math.sin(a) * size, y + 22 * Math.cos(a) * size, z, 7, 5],
      [x + Math.sin(a) * r, y + Math.cos(a) * r, z + 2]])
  }
  p.ball(0x3c9e92, [x, y, z + 3], [18 * size, 20 * size, 11], null, 10)
}

export function mantle({ t, cloak, limbs }, d) {
  const c = d.mantle || bull, trim = d.trim || brass
  drape(cloak, c, [[1152, 314, 187, 1.09, -31], [1198, 309, 177, 1.04, -25],
    [1310, 285, 158, 0.83, -9], [1399, 226, 139, 0.53], [1443, 104, 89, 0.34]],
  { trim, lining: tone(c, 0.64), seam: 5, depth: 0.041 })
  for (const { s, arm } of limbs) {
    arm.loft(c, [[1147, 112, 144, s * 3, -7, trim], [1158, 110, 143, s * 3, -7, trim],
      [1163, 108, 142, s * 3, -7], [1278, 98, 123], [1356, 90, 112, -s * 7],
      [1406, 67, 90, -s * 9], [1427, 28, 48, -s * 25]], 24, { folds: 7, seam: 0.029 })
    const pad = [[s * 53, 1421, 61, 53, 28], [s * 112, 1387, 79, 81, 42],
      [s * 141, 1301, 85, 84, 52], [s * 132, 1191, 83, 77, 42],
      [s * 141, 1149, 88, 66, 44]]
    t.tube(c, pad, 1, 14, { axis: [1, 0, 0], square: 0.56 })
    t.tube(trim, [[s * 50, 1428, 74], [s * 36, 1389, 108], [s * 55, 1305, 129],
      [s * 57, 1209, 123], [s * 73, 1153, 127], [s * 191, 1150, 121]], 5)
    t.ball(trim, [s * 32, 1371, 119], [12, 12, 7])
  }
  t.tube(trim, [[-31, 1372, 124], [1, 1353, 127], [31, 1372, 124]], 4)
  if (d.sun) sunPin(t, 124, 1298, 143, 0.74)
  else bullPin(t, 135, 1291, 142, 0.92)
}

// Two beveled covers, grouped pages, raised corners and an inlaid
// clover. The spine faces out of its loop when stowed.
export function grimoire(p, c, metal = brass, leaf = 4) {
  p.box(0xe2ceae, [0, 0, 0], [154, 212, 41], 5)
  for (const s of sides) {
    p.box(c, [0, 0, s * 25], [171, 225, 10], 4)
    p.box(metal, [s * 69, 0, 31], [3, 198, 3])
    p.box(metal, [0, s * 98, 31], [139, 3, 3])
    for (const side of sides)
      p.box(metal, [s * 65, side * 91, 32], [17, 15, 3], 2, [0, 0, 0.76])
  }
  p.box(tone(c, 0.74), [-81, 0, 0], [16, 225, 55], 5)
  for (const y of [-97, -67, 62, 97]) p.box(metal, [-81, y, 0], [19, 6, 58], 2)
  p.loop(metal, [0, 0, 32], 49, 58, 2.6, 'xy')
  for (let i = 0; i < leaf; i++) {
    const a = i * tau / leaf
    for (const s of sides) {
      const r = a + s * 0.272
      p.ball(metal, [Math.sin(r) * 23, Math.cos(r) * 23, 34], [9, 21, 3], [0, 0, -r], 9)
    }
  }
}
export function folio(t, c = leather, side = 1, shade = ink) {
  const x = 151 * side
  t.box(c, [x, 893, -88], [90, 196, 154], 8, [0.37, 0, 0.11 * side])
  t.box(shade, [x + side * 2, 970, -58], [74, 96, 147], 5, [0.37, 0, 0.11 * side])
  t.box(pearl, [x + side * 2, 1011, -41], [53, 16, 119], 4, [0.37, 0, 0.11 * side])
  t.box(brass, [side * 201, 923, -67], [9, 39, 27], 3, [0.37, 0, 0])
}

export function ruff(p, color = linen, y = 1394, rx = 177, rz = 138, radius = 36) {
  for (let j = 0; j < 32; j++) {
    const a = j * tau / 32
    const r = radius * (1 + 0.13 * Math.cos(a * 13))
    p.ball(tone(color, 0.88 + 0.11 * Math.cos(j * 7.02)),
      [rx * Math.sin(a), y - 43 * Math.cos(a) + 6 * Math.cos(a * 11), rz * Math.cos(a)],
      [r, r * 1.16, r], null, 9)
  }
}
