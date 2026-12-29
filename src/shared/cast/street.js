import { sides, tone } from './sculpt.js'
import { collar, ink, pearl, steel } from './tailor.js'
import { jacket, tie, studs } from './accessories.js'

export function shirt(t, cloth = pearl, buttons = 0xb5ad9f, size = 1) {
  collar(t, cloth, 30, null, 74, 77)
  for (const s of sides) {
    t.tube(cloth, [[s * 40, 1426, 65, 28, 9], [s * 55, 1391, 93, 36, 11],
      [s * 49 * size, 1321, 114, 1, 2]], 1, 8, { square: 0.32 })
  }
  t.tube(tone(cloth, 0.85), [[0, 962, 99], [0, 1091, 93], [0, 1255, 111], [0, 1334, 109]], 4)
  studs(t, buttons, [0, 1011, 102], [0, 1285, 116], 5, 5)
}

export function suit({ t, pelvis, limbs }, cloth, neck = ink,
  { lapel = tone(cloth, 1.27), button = 0x252330, lining = pearl, kerchief = null, open = 0.68, hem = 869 } = {}) {
  shirt(t, lining)
  jacket(t, cloth, { open, button, hem, lapel })
  if (neck) tie(t, neck, 292, 21)
  for (const { fore, s } of limbs) {
    t.box(lapel, [s * 114, 1002, 93], [91, 29, 13], 3, [0.03, s * 0.49, 0])
    fore.loft(lining, [[779, 39, 44], [815, 41, 46]], 16)
    fore.loft(cloth, [[802, 43, 50], [866, 46, 53]], 18)
    if (button) studs(fore, button, [s * 42, 819, -8], [s * 46, 865, -9], 3, 5)
  }
  if (kerchief) t.box(kerchief, [103, 1287, 110], [71, 12, 9], 2, [0, 0.4, 0.078])
  t.box(lapel, [103, 1272, 111], [79, 19, 12], 2, [0, 0.4, 0.078])
  if (button) pelvis.box(button, [0, 974, 107], [41, 32, 14], 3)
}

export function caseHandle(held, c = 0x4f5062, trim = steel, { w = 113, h = 323, d = 446, inset = 0 } = {}) {
  const x = inset, y = -86 - h / 2
  held.tube(ink, [[x, -99, -74], [0, -7, -63], [0, 0, -43], [0, 0, 39],
    [0, -6, 60], [x, -99, 77]], 13, 10)
  held.box(c, [x, y, 0], [w, h, d], 13)
  held.box(tone(c, 1.19), [x, y, 0], [13, h + 4, d + 5], 2)
  for (const s of sides) {
    held.box(trim, [x, -82, s * d * 0.34], [w * 0.42, 13, 47], 3)
    for (const k of sides)
      held.box(trim, [x, y + k * (h / 2 - 19), s * (d / 2 - 19)], [w + 7, 42, 42], 6)
  }
}

export function zipper(t, c = steel, a = 1015, b = 1411, n = 20) {
  const at = (y, x = 0, extra = 0) => [x, y,
    (y > 1293 ? 118 - 0.179 * (y - 1293) : 99 + 19 * Math.max(0, (y - 1102) / 191)) + extra]
  const pts = Array.from({ length: n }, (_, i) => at(a + (b - a) * i / (n - 1)))
  t.tube(tone(c, 0.42), pts, 5)
  for (let i = 0; i < n; i++)
    t.box(c, at(pts[i][1], i % 2 ? 3 : -3, 4), [13, 6, 3], 0)
  t.box(c, at(b - 22, 0, 9), [15, 41, 7], 3)
}

export function hood(t, c, lining = tone(c, 0.47), chord = pearl) {
  t.loft(c, [[1194, 45, 29, 0, -124], [1269, 120, 59, 0, -111], [1365, 167, 78, 0, -88],
    [1437, 152, 76, 0, -69], [1467, 110, 49, 0, -69]], 24, { folds: 9, seam: 0.056 })
  for (const s of sides) {
    t.tube(c, [[s * 14, 1366, 97, 22, 24], [s * 91, 1406, 73, 46, 37],
      [s * 127, 1414, 0, 37, 52], [s * 84, 1410, -77, 63, 45]], 1, 14)
    t.tube(lining, [[s * 18, 1387, 98], [s * 78, 1433, 68], [s * 119, 1464, -21],
      [s * 83, 1467, -72]], 9)
    if (chord) {
      t.tube(chord, [[s * 47, 1398, 117], [s * 49, 1287, 123], [s * 44, 1199 + s * 22, 109]], 4)
      t.box(steel, [s * 44, 1198 + s * 22, 109], [9, 21, 9], 1)
    }
  }
}

export function shorts(thigh, c, { hem = 661, width = 85, cuff = tone(c, 1.12), puff = 0 } = {}) {
  thigh.loft(c, [[hem, width, width * 1.18], [hem + 44, width + 4 + puff, width * 1.22 + puff],
    [hem + (929 - hem) * 0.7, 90 + puff, 112 + puff], [900, 93, 111, 0, -8],
    [947, 79, 94]], 24, { folds: 8, seam: 0.029 })
  thigh.loft(cuff, [[hem - 8, width + 2, width * 1.18 + 3],
    [hem - 3, width + 5, width * 1.18 + 7], [hem + 28, width + 8 + puff, width * 1.22 + puff + 6]], 24)
}
