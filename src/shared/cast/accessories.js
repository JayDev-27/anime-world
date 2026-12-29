import { sides, tau, tone } from './sculpt.js'
import { ink, gold, pearl, steel } from './tailor.js'

export function spectacles(h, c = steel, { width = 39, height = 20, square = 0.45, radius = 2.25, y = 0, lens, glint = true } = {}) {
  h.tube(c, [[-12, y, 108], [-4, y + 4, 110], [4, y + 4, 110], [12, y, 108]], radius)
  for (const s of sides) {
    const pts = []
    for (let j = 0; j <= 28; j++) {
      const a = tau * j / 28
      const curve = (v) => Math.sign(v) * Math.abs(v) ** square
      const x = 9 + width + width * curve(Math.sin(a))
      pts.push([s * x, y + height * curve(Math.cos(a)) + 0.034 * (x - width), 110 - x * 0.17])
    }
    h.tube(c, pts, radius, 7, { cap: false })
    h.tube(c, [[s * (7 + width * 2), y + 7, 96], [s * 101, y + 9, 88],
      [s * 110, y + 3, 19], [s * 107, y, -11]], radius + 0.4)
    if (glint) h.tube(pearl, [[s * 64, y - 3, 101], [s * 56, y + 13, 103]], 1.25, 5)
    if (lens) h.ball(lens, [s * (width + 9), y, 101], [width, height, 5], [0, s * 0.168, 0], 18)
  }
}

export function gem(p, c, [x, y, z], r, border = gold, shape = 8) {
  p.ball(border, [x, y, z], [r * 1.24, r * 1.24, r * 0.47], null, shape * 2)
  p.ball(c, [x, y, z + r * 0.34], [r, r, r * 0.56], null, shape)
  p.ball(pearl, [x - r * 0.29, y + r * 0.28, z + r * 0.84], [r * 0.17, r * 0.12, r * 0.05], null, 6, 0)
}

export function studs(p, c, from, to, n, r = 6) {
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0
    const pos = from.map((a, k) => a + (to[k] - a) * t)
    p.ball(c, pos, [r, r, r * 0.68], null, 8)
  }
}

export function ascot(t, c, knot = c, size = 1, y = 1366) {
  for (const s of sides) {
    const far = s * 87 * size
    t.tube(c, [[0, y, 129, 11, 7], [s * 35, y, 128, 21 * size, 15],
      [far, y + s * 9, 116, 35 * size, 10], [far * 1.04, y + s * 9, 115, 31 * size, 9]], 1, 12)
    t.tube(c, [[s * 6, y - 3, 129, 12, 4], [s * 25, y - 46, 133, 19, 5],
      [s * 38, y - 107 * size, 121, 26, 4]], 1, 10, { square: 0.28 })
  }
  t.ball(knot, [0, y, 135], [22, 21, 15])
}

export function tie(t, c, length = 292, width = 25, knot = c) {
  t.tube(c, [[0, 1384, 99, 15, 6], [0, 1319, 116, 15, 9],
    [0, 1235, 112, width * 0.82, 8], [0, 1412 - length, 106, width, 6],
    [0, 1384 - length, 109, 1, 5]], 1, 8, { square: 0.3 })
  t.loft(knot, [[1360, 14, 11, 0, 109], [1394, 24, 15, 0, 101], [1400, 19, 15, 0, 99]], 8)
}

export function jacket(t, c, { lining = tone(c, 0.72), lapel = c, open = 1, trim, hem = 895, button = ink } = {}) {
  const rows = [[hem, 181, 131], [Math.max(hem + 16, 989), 168, 117],
    ...(hem + 16 < 1087 ? [[1087, 151, 106]] : []),
    [1169, 158, 109], [1289, 187, 126], [1369, 190, 117], [1407, 146, 94], [1434, 86, 79]]
  for (const s of sides) {
    const seam = []
    const start = t.start(), n = 18
    for (const [y, w, r] of rows) {
      const gap = (y < 1169 ? 0.175 : y < 1369 ? 0.36 : 0.5) * open
      for (let j = 0; j < n; j++) {
        const k = s === 1 ? j : n - 1 - j
        const a = gap + (Math.PI - gap + 0.02) * k / (n - 1)
        const x = s * w * Math.sin(a), z = r * Math.cos(a)
        t.vertex(x, y, z, k === 0 ? lining : c)
        if (k === 0) seam.push([x, y, z])
      }
    }
    t.link(start, n, rows.length, false, false)
    if (trim) t.tube(trim, seam, 4)
    const e = seam.find((v) => v[1] === 1169)
    t.tube(lapel, [[s * 58, 1432, 59, 33, 12], [s * 103, 1389, 100, 34, 10],
      [s * 87, 1332, 116, 24, 9], [s * 103, 1325, 111, 39, 10],
      [s * 68, 1257, 124, 21, 8], [e[0], e[1], e[2] + 3, 2, 6]], 1, 10, { square: 0.36 })
    if (button && (s === 1 || open > 0.8)) for (let j = 0; j < 3; j++)
      t.ball(button, [s * (19 + 28 * open), 1123 - 69 * j, 106 + j ** 2 * 2], [8, 8, 6], null, 10)
  }
}
