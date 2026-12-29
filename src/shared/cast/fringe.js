import { tone } from './sculpt.js'

// A drawn fringe specified from left to right in eye space. Each key gives
// the tip, the comb direction at the forehead, width, and optional depth.
// The broad blade and the fine tip behind it share a root at the part.
export function fringe(part, keys) {
  return (p, d, top) => {
    for (const [i, [x, y, bend, w = 18, push = 0]] of keys.entries()) {
      const k = Math.min(1, Math.abs(x) / 110)
      const s = Math.sign(x) || 1
      const start = part * (1 - 0.36 * k) + x * 0.34
      const end = 109 + push - 59 * k * k
      const z = (q) => 114 + push - Math.min(56, (q * q) / 176)
      const middle = x + bend
      const c = tone(d.split && x > 0 ? d.split : d.hair, 0.88 + 0.14 * Math.cos(4.28 * i))
      const axis = [1, 0, -s * k * 0.85]
      const path = [
        [start, top - 9, 9, w * 0.77, 12],
        [0.7 * start + 0.3 * middle, top - 23 - k * 21, 72 - 18 * k, w * 1.14, 17],
        [0.83 * middle + 0.17 * start, 92 + y * 0.21, 0.94 * z(middle), w, 16],
        [middle, 59 + y * 0.36, z(middle), w * 0.82, 11],
        [x + bend * 0.57, 23 + y * 0.67, end + 6, w * 0.46, 6],
        [x, y, end, 0.63, 0.55],
      ]
      p.tress(c, path, axis, 11)
      if (w < 11) continue
      const side = (i % 2 === 0 ? 1 : -1)
      const wisp = path.slice(1).map(([a, b, c, radius, depth], j) => {
        const v = (0.57 * radius + j * j * 0.7) * side
        return [a + v, b + (j === 4 ? 8 + 8 * Math.sin(i) : -j), c + depth * 0.72 - s * k * v * 0.8,
          0.28 + radius * 0.25, 0.34 + depth * 0.47]
      })
      p.tress(tone(c, 0.67 + 0.24 * Math.sin(i * 1.8)), wisp, axis, 7)
    }
  }
}
