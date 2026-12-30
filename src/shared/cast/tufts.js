import { tone } from './sculpt.js'
import { splitLock } from './locks.js'

const { sin, cos, atan2, abs, min, max } = Math

// Front (x,y,z) and side (y,z) contours, in mm from the eyes. The first
// follows individual tips along the temples and crown. Sweep the second
// around the back with staggered layers so there is no flat rear plane.
export function tufts(p, d, tint) {
  const { edge, back, width = 22, lean = 0, bend = 0, scatter = 1 } = d.tufts
  const volume = d.volume || 1
  function shape(q, base, middle, tip, axis, w, facing) {
    const gain = 0.98 + 0.12 * cos(4.21 * q) + 0.12 * sin(2.876 * q)
    const c = tone(tint(facing), gain)
    const [x, y, z] = tip
    const [u, v, r] = middle
    const hook = w * (bend + 0.34 * cos(2.78 * q)) * 0.67
    const path = [
      [...base, w * 0.76, w * 0.62],
      [u, v, r, w * 1.17, w * 0.96],
      [u * 0.51 + x * 0.49 + hook * axis[0], v * 0.51 + y * 0.49 + hook * axis[1],
        r * 0.51 + z * 0.49 + hook * axis[2], w * 0.86, w * 0.58],
      [u * 0.2 + x * 0.8 + hook * axis[0] * 0.61, v * 0.2 + y * 0.8 + hook * axis[1] * 0.61,
        r * 0.2 + z * 0.8 + hook * axis[2] * 0.61, w * 0.41, w * 0.31],
      [x, y, z, 0.43, 0.41],
    ]
    p.tress(c, path, axis, 9)
    if (q % 3 !== 1) splitLock(p, c, path, axis, q + 0.15, (0.6 + 0.26 * cos(q)) * scatter)
  }

  for (const [i, [x, y, z = -25 + 41 * cos(4.22 * i), w = width]] of edge.entries()) {
    const theta = atan2(x / 116, (y - 42) / 124)
    // Root and tip are offset along the whorl. Low locks begin above the
    // ear. The crown can lean across the part in either direction.
    const a = theta - 0.17 * sin(theta) - lean * max(0, cos(theta)) + 0.115 * sin(7.42 * i)
    const radius = volume * (1 - min(0.16, abs(z + 12) * 0.0013))
    const u = 107 * radius * sin(a), v = 43 + 107 * radius * cos(a)
    const r = z * 0.47 - 6 + 12 * sin(3.83 * i)
    shape(i, [u * 0.62, v * 0.57 + 15, -14], [u, v, r], [x, y, z],
      [cos(a), -sin(a), -0.19 * sin(i)], w, a)
  }
  for (const [row, [y, z, sweep = 0, count = 9]] of back.entries()) {
    const a = atan2(-z - 11, y - 40)
    const root = a * 0.76
    const size = volume * (0.24 + 0.76 * sin(root))
    const first = (row % 2 ? 0.67 : 0.37)
    for (let i = 0; i < count; i++) {
      const q = i + 31 * row + edge.length, f = (i + first) / count
      const b = (f - 0.5) * 2.87 + 0.086 * cos(q * 7.15)
      const bias = 0.79 + 0.23 * cos(q * 8.29)
      const side = sin(b), depth = cos(b)
      const x = 105 * size * side
      const h = 35 + 103 * volume * cos(root) - 43 * abs(side) + 8 * sin(q * 1.96)
      const r = -13 - 119 * size * depth
      const reach = 1.18 + scatter * 0.17 * sin(q * 7.84)
      // At the nape, taper toward the neck and rise behind both ears.
      const nape = min(1, max(0, (38 - y) / 102))
      const tip = [x * reach * (1 - 0.22 * nape) + sweep * depth * bias,
        y + (97 * nape - 42) * abs(side) + scatter * 16 * sin(q * 2.47),
        z * depth * (0.93 + 0.086 * sin(2.18 * q)) - 18 * abs(side)]
      shape(q, [x * 0.53, h * 0.59 + 27, r * 0.64], [x, h, r], tip,
        [depth, 0, side], width * (0.78 + bias * 0.31), Math.PI - b)
    }
  }
}

// A brushed-up hairline. Fit the feet just inside the forehead, pass over
// the frontal bone, then lean into the crown. Keep the temples lower.
export function brush({ height = 65, peak = 0, tilt = 0, rise = 45, back = 15, rough = 1 }) {
  return (p, d) => {
    for (let i = -7; i <= 7; i++) {
      const k = i / 7, s = Math.abs(k), q = sin(i * 8.19)
      const x = i * 13, z = 99 - 49 * k * k + rough * sin(i * 2.01) * 4
      const y = height - 34 * k * k - peak * (1 - s) ** 3 + rough * cos(i * 4.43) * 6
      const w = 14 - s * 3
      const drift = tilt + q * 21 * rough + 19 * k * rough
      const h = 144 + rise * (0.74 + 0.28 * q) - 59 * s * s
      const c = tone(d.hair, 0.96 + 0.16 * sin(2.71 * i))
      const axis = [1, 0, -k * 0.87]
      const path = [
        [x, y + 10, z - 19, 5, 4],
        [x + k * 5, y, z + 3, 7, 6],
        [x + k * 14 - q * rough * 4, y + 28, z + 13, w, 10],
        [x + drift * 0.34 + k * 18, h * 0.71 + y * 0.29, z - 15, w * 1.2, 15],
        [x * 1.23 + drift * 0.62, h - 24, z * 0.6 - back * 0.37, w * 0.83, 11],
        [x * 1.34 + drift, h, 41 - back - 21 * s + 28 * q * rough],
      ]
      p.tress(c, path, axis)
      if (i % 2) splitLock(p, c, path, axis, i * 0.47, 0.6)
    }
  }
}
