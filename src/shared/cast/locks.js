import { mix, tau, tone } from './sculpt.js'

const { abs, sin, cos, min, max } = Math

// Secondary locks share a root with the large shape. Their tips separate
// tangentially rather than extending the complete silhouette in all directions.
export function splitLock(p, c, path, axis, seed, amount = 1) {
  const end = path.length - 1
  const sign = sin(13.093 * seed + 0.23) > 0 ? 1 : -1
  const variation = Math.cos(seed * 41.32)
  const dx = axis[0], dz = axis[2]
  const fine = amount < 0.65
  const fork = path.map(([x, y, z, rx = 1, rz = 1, shade = c], j) => {
    const t = j / end
    const tip = j === end
    const bend = 0.82 * sin(t * Math.PI) + 0.24 * t
    const width = tip ? 0.44 : max(0.9, rx * (0.23 + variation * 0.07) * amount)
    const offset = sign * (bend * rx + (13 + variation * 6) * t * t)
    const lift = (rz * 0.57 + 3 * t) * sin(t * 2.12)
    return [x + dx * offset - dz * lift, y + t * t * (variation * 9 + (fine ? -5 : 1)),
      z + dz * offset + dx * lift, width, tip ? 0.4 : width * 0.68,
      tone(shade, 0.72 + 0.3 * variation)]
  })
  p.tress(c, fork, axis, 5)
}

// A hair whorl following the crown and occiput. The part affects both
// sides. At a two-tone part the right and left roots must never cross.
export function crown(p, d, top, tint) {
  const { volume = 1, part = 0, spikes = 0, wave = 0, length = 104 } = d
  const root = d.sideStart ?? 1.23
  const n = spikes ? 17 : 24
  const axisX = d.split ? 0 : part * 0.68
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n
    const a = root - 0.25 + (tau - 2 * root + 0.5) * k
    const s = sin(a) > 0 ? 1 : -1
    const lock = d.split ? 0.02 * s : 0.08 * sin(2.36 * i)
    const drift = wave * 0.05 * cos(i * 1.83)
    const y = 76 + 19 * sin(i * 2.36)
    const radius = volume * (abs(sin(a)) * -20 + 130) * (d.crownFit || 1)
    const direction = [cos(a), 0, -sin(a)]
    const near = (q, r, h, w, l) => [r * sin(q), h, r * cos(q) - 11, w, l]
    const c = tone(tint(a), 0.98 + cos(4.21 * i) * 0.145)
    const strand = [
      [axisX + s * 2, top - 4, -20 + i % 4, 7, 4],
      near(a + lock, radius * 0.41, top - 4 + sin(i * 2), 14, 9),
      near(a + lock * 0.66, radius * 0.77, top - 26, 19, 12),
      near(a + drift, radius, 92 + 0.2 * (y - 60), 16 + sin(i * 5) * 4, 11),
      near(a - lock, radius * 1.04 + 4, y - 22, 11, 8),
      near(a - lock * 1.31 - drift, radius * 1.05 + 6, y - 52 - min(70, length * 0.43), 0.5, 0.55),
    ]
    p.tress(c, strand, direction, 8)
    if (!spikes && i % 3 === 0) splitLock(p, c, strand, direction, i + 0.81, 0.62)
  }
}

// Curls bend back on themselves with a dark inner layer. The irregular
// lengths and uneven root spacing keep the crown from becoming a starburst.
export function curls(p, d, tint) {
  const { volume = 1 } = d
  for (let row = 0; row < 4; row++) {
    const n = [9, 14, 17, 15][row]
    for (let i = 0; i < n; i++) {
      const q = row * 33 + i
      const a = tau * (i + row * 0.41) / n + sin(q * 7.1) * 0.066
      const front = max(0, cos(a))
      if (row > 1 && front > (row === 2 ? 0.72 : 0.23)) continue
      const r = [32, 76, 102, 110][row] * volume
      const h = [130, 108, 62, 12][row] + 13 * sin(q * 0.72)
      const bias = sin(8.1 * q)
      const drift = (bias > 0 ? 1 : -1) * (0.18 + 0.053 * cos(q))
      const bend = 36 - row * 17 + 16 * cos(q * 10.58)
      const forward = 1 - 0.42 * front
      const ring = (v, dr, dy, w, l) => [(r + dr * forward) * sin(v), h + dy,
        (r + dr * forward) * cos(v) - 11, w, l]
      const axis = [cos(a), 0, -sin(a)]
      const c = mix(tone(tint(a), 0.77 + cos(4.2 * q) * 0.31), 0x217754, 0.046 * (3 - row))
      const track = [
        ring(a, -24, -29, 25, 21),
        ring(a - drift * 0.34, 4, 5, 34, 25),
        ring(a, 26, 18 + bend * 0.54, 26, 18),
        ring(a + drift * 0.68, 49 + bias * 8, 17 + bend, 13, 9),
        ring(a + drift, 72 + bias * 14, 8 + bend * 1.29, 0.45, 0.41),
      ]
      p.tress(c, track, axis, 10)
      splitLock(p, c, track, axis, q)
    }
  }
}
