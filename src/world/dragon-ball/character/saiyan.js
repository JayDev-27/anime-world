import { sides, tone } from '../../../shared/cast/sculpt.js'

// Large tapered clumps form the outside silhouette. Each has a broad
// lower half, a flattened tip and a thin ridge on the lit edge.
function point(h, c, a, b, d, w) {
  const row = (p, r) => [...p, w * r, w * r * 0.72]
  h.tress(c, [row(a, 0.78), row(b, 1), [b[0] * 0.53 + d[0] * 0.47, b[1] * 0.54 + d[1] * 0.46,
    b[2] * 0.54 + d[2] * 0.46, w * 0.54, w * 0.43], d], undefined, 13)
  // A shorter foil bends away from the leading tuft at the end. Use the
  // perpendicular in the drawn silhouette so horizontal locks keep a fork.
  const dx = d[0] - a[0], dy = d[1] - a[1]
  const length = Math.hypot(dx, dy) || 1
  const sign = Math.sign(dx) || 1
  const slip = (t, gap, r) => [
    b[0] + t * (d[0] - b[0]) + sign * dy / length * w * gap,
    b[1] + t * (d[1] - b[1]) - sign * dx / length * w * gap,
    b[2] + t * (d[2] - b[2]) + w * (0.39 - 0.26 * t), w * r, w * r * 0.7,
  ]
  h.tress(tone(c, 1.22), [row(a, 0.26), slip(-0.07, 0.52, 0.41),
    slip(0.38, 0.56, 0.24), slip(0.82, 0.56, 0.01)], undefined, 8)
  const ridge = (p, t, r) => [p[0] - w * 0.18, p[1] + w * t * 0.58, p[2] + w * t * 0.51, r, r]
  h.tress(tone(c, 1.87), [ridge(a, 0.5, 1), ridge(b, 0.9, 4),
    ridge(b.map((q, j) => q * 0.37 + d[j] * 0.63), 0.35, 0.4)])
}
function scalp(h, c) {
  const root = h.start()
  h.loft(c, [[-80, 59, 55, 0, -49], [-33, 92, 78, 0, -42],
    [21, 109, 90, 0, -37], [75, 114, 117, 0, -16], [114, 96, 109, 0, -6],
    [157, 53, 72]], 22)
  h.ball(c, [0, 98, -34], [114, 84, 115], null, 20)
  h.undercoat(root)
  for (const s of sides)
    h.tress(c, [[s * 85, 75, 14, 31, 30], [s * 95, 27, 29, 19, 16], [s * 89, -27, 40]])
}
export function sunburst(h, c, teen = false) {
  scalp(h, c)
  const locks = teen ? [
    [[-28, 94, 9], [-104, 173, -1], [-142, 227, 17], 53],
    [[31, 83, 9], [111, 195, -43], [151, 253, -139], 56],
    [[0, 111, 5], [12, 223, -6], [-45, 344, 45], 65],
    [[43, 106, 18], [83, 199, 4], [94, 309, 63], 44],
    [[-11, 111, -91], [-41, 201, -142], [-81, 237, -226], 61],
  ] : [
    [[-55, 86, 0], [-126, 171, -19], [-246, 222, 5], 56],
    [[-23, 122, 0], [-73, 225, -21], [-178, 274, -39], 56],
    [[22, 112, 15], [13, 206, -8], [-31, 325, -5], 43],
    [[19, 111, -22], [77, 174, -38], [103, 279, -62], 37],
    [[32, 74, 0], [124, 116, -27], [259, 157, -37], 38],
    [[0, 42, -95], [33, 93, -164], [96, 119, -243], 64],
    [[0, -8, -65], [-41, -18, -133], [-126, -46, -226], 49],
  ]
  for (const [a, b, d, w] of locks) point(h, c, a, b, d, w)
  for (const s of sides) {
    const size = teen ? 0.61 : 1
    point(h, c, [s * 71, 59, -27], [s * 166 * size, 75, -80], [s * (s < 0 ? 256 : 299) * size, 113, -128], 47)
    point(h, c, [s * 81, 35, -47], [s * 151 * size, 17, -69], [s * (s < 0 ? 211 : 264) * size, s < 0 ? -8 : 8, -116], 42)
    point(h, c, [s * 61, -4, -33], [s * 131 * size, -38, -76], [s * 199 * size, -68, -93], 29)
    point(h, c, [s * 59, 82, -49], [s * 82, 125, -131], [s * (teen ? 125 : 157), 186, -186], 48)
    h.tress(c, [[s * 53, 114, 76, 46, 23], [s * 83, 69, 84, 32, 16], [s * 92, -3, 60]])
  }
  h.tress(c, [[34, 143, 72, 44, 33], [14, 96, 115, 37, 21],
    [-4, 33, 115, 21, 14], [teen ? -8 : -11, teen ? 6 : -18, 109]])
  h.tress(tone(c, 1.16), [[32, 138, 86, 17, 16], [37, 108, 115, 14, 13],
    [13, 53, 124, 7, 6], [4, 19, 117]])
  if (!teen) {
    h.tress(c, [[-22, 132, 89, 32, 21], [-49, 73, 107, 33, 19], [-67, -4, 96]])
    h.tress(c, [[45, 106, 92, 26, 14], [47, 64, 104, 20, 14], [31, 27, 99]])
  }
}

export function flame(h, c) {
  scalp(h, c)
  for (const s of sides) {
    for (let j = 0; j < 5; j++) {
      const y = 6 + j * 37
      point(h, c, [s * 69, y, -26], [s * (113 - j * 8), y + 59, -79],
        [s * (171 - j * 18), y + 109 + 19 * j, -138 - j * 16], 35 + j * 4)
    }
    h.tress(c, [[0, 91, 80, 20], [s * 26, 133, 84, 41, 23], [s * 46, 194, 58, 28], [s * 63, 248, 32]])
    point(h, c, [s * 27, 84, 8], [s * 79, 174, 0], [s * 112, 267, -29], 51)
    h.tress(c, [[s * 76, 122, 60, 27, 21], [s * 81, 88, 75, 26, 19], [s * 90, 18, 54]])
  }
  point(h, c, [0, 78, -43], [3, 206, -9], [-44, 362, -43], 78)
  point(h, c, [0, 149, -31], [43, 246, -38], [30, 333, -77], 44)
  h.tress(c, [[0, 153, 64, 69, 44], [0, 109, 93, 41, 29],
    [0, 73, 102, 17, 15], [0, 34, 100]])
}
