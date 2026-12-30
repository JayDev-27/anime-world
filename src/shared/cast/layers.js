import { mix, sides, tau, tone } from './sculpt.js'
import { gold, pearl, ink } from './tailor.js'

// A strip of folded cloth between two front seams. Rows ascend from the
// hem and may specify separate opening angles, offsets and bands of color.
// Offset the inner facing so both layers keep their own normals and piping.
export function drape(p, color, rows, {
  gap = 0, fold = 11, depth = 0.048, trim, lining, seam = 0, n = 48, wave = 0,
} = {}) {
  const edges = [[], []]
  for (const inside of [false, true]) {
    if (inside && !lining) continue
    const first = p.start()
    for (const [y, rx, rz, opening = gap, cz = 0, shade = color] of rows) {
      for (let j = 0; j <= n; j++) {
        const k = inside ? n - j : j
        const a = opening + (tau - 2 * opening) * k / n
        const light = Math.sin(a * fold + y * 0.0017)
        const amount = depth * (1 - 0.8 * Math.min(1, y / 1560))
        const radius = 1 + light * amount - (inside ? 0.025 : 0)
        const x = rx * Math.sin(a) * radius
        const z = cz + rz * Math.cos(a) * radius
        const height = y + wave * Math.sin(4 * a + 0.003 * y) + (inside ? 0.8 : 0)
        const c = inside ? lining : shade
        p.vertex(x, height, z, tone(c, 0.93 + 0.15 * light), inside ? 0.1 : 0.8)
        if (!inside && (j === 0 || j === n)) edges[j === 0 ? 0 : 1].push([x, height, z])
      }
    }
    p.link(first, n + 1, rows.length, false, false)
  }
  if (trim && seam > 0) for (const edge of edges) p.tube(trim, edge, seam, 7)
  return edges
}

// Long skirts use the lower-body skin. The wider back clears the heel on
// a run. The small curve at the edge keeps the hem off the ground.
export function robe(skirt, color, {
  hem = 176, radius = 268, waist = 162, y = 1020, stripe, gap = 0, opening = gap,
  fold, depth, lining, seam = 0, wave = 0, band = 12,
} = {}) {
  const rows = []
  const bands = [hem, hem + 4, hem + band, hem + band + 3, 242, 345, 411, 464, 519, 588, 669, 750, 831, 914, y]
  for (const level of [...new Set(bands)].sort((a, b) => a - b)) {
    if (level < hem || level > y) continue
    const f = (y - level) / (y - hem)
    const r = waist + (radius - waist) * Math.sin(1.46 * f) ** 0.7
    rows.push([level, r, 0.77 * r, gap * (1 - f) + opening * f, -4 - f * 19,
      stripe && level < hem + band + 1 ? stripe : color])
  }
  drape(skirt, color, rows, { trim: stripe, gap, fold, depth, lining, seam, wave })
}

export function cape(cloak, color, {
  hem = 151, width = 376, opening = 1.23, trim, lining = tone(color, 0.6),
  depth = 0.074, wave = 6, wind = 0, fullness = 1,
} = {}) {
  const rows = []
  for (const y of [hem, hem + 12, hem + 16, 363, 572, 784, 986, 1163, 1288, 1354, 1405, 1443]) {
    if (y < hem || y <= (rows.at(-1)?.[0] || 0)) continue
    const t = (1443 - y) / (1443 - hem)
    const stretch = Math.min(1, (1443 - y) / 152)
    const r = (101 + (169 + 12 * fullness) * stretch + (width - 282) * t) * fullness
    const gap = 0.36 + (opening - 0.36) * Math.min(1, stretch * 0.63 + t)
    rows.push([y, r, (94 + stretch * 67 + Math.min(111, (1443 - hem) * 0.082) * t) * fullness, gap,
      -(12 + Math.min(86, (1443 - hem) * 0.07) * t + wind * t * t), y < hem + 16 && trim ? trim : color])
  }
  return drape(cloak, color, rows, { trim, depth, lining, fold: 13, seam: trim ? 4 : 0, wave })
}

export function binding(p, primary, from, to, radius, n, { taper = 0, thread, phase = 0 } = {}) {
  const h = (to - from) / n
  for (let j = 0; j < n; j++) {
    const y = from + j * h, r = radius + taper * j / n
    const c = j % 2 ? primary : tone(primary, 0.88)
    p.loft(c, [[y - 1, r - 1, r + 7], [y + 3, r + 2, r + 9], [y + h, r, r + 7]], 16)
    if (thread && j % 2 === phase)
      p.tube(thread, [[-r * 0.85, y, r * 0.63], [0, y + h * 0.46, r + 9], [r * 0.84, y + h, r * 0.65]], 2, 6)
  }
}

export function clasp(t, metal = gold, start = 1366, n = 4, separation = 68, width = 47) {
  for (let j = 0; j < n; j++) {
    const y = start - j * separation
    const z = 96 + 18 * Math.sin((y - 1094) * Math.PI / 360)
    t.tube(metal, [[-width, y, z], [0, y, z + 6], [width, y, z]], 5, 8)
    for (const s of sides) t.ball(metal, [s * width, y, z + 1], [7, 7, 5], null, 8)
  }
}

export function scarf(t, color, { size = 1, n = 4, y = 1386, style = 0 } = {}) {
  for (let j = 0; j < n; j++) {
    const r = size * (137 - j * 9)
    const ring = []
    for (let k = 0; k <= 36; k++) {
      const a = Math.PI + k * tau / 36
      const drop = 27 * Math.cos(a) - 24 * Math.sin(a + j * 2.93 + style)
      ring.push([r * Math.sin(a), y + j * 25 - drop, (r * 0.81 + 20) * Math.cos(a), 31, 17])
    }
    t.tube(tone(color, 0.82 + 0.058 * j), ring, 1, 10, { axis: [0, 1, 0], square: 0.76, cap: false })
  }
}

export function bandolier(t, color, s = 1, { metal = gold, width = 22, extra = 0, back = extra } = {}) {
  for (const f of sides) {
    const chain = [[-147, 995, 56], [-93, 1073, 82], [-21, 1154, 103],
      [51, 1234, 113], [107, 1320, 98], [129, 1391, 83], [122, 1432, 0]]
      .map(([x, y, z]) => [s * x, y, f * (z + (f < 0 ? back : extra)), width, 8])
    t.tube(color, chain, 1, 12, { square: 0.3 })
  }
  if (metal) {
    t.box(metal, [s * 38, 1221, 126 + extra], [width * 2.6, width * 2.3, 14], 4, [0, 0, -0.68 * s])
    t.box(tone(color, 0.7), [s * 38, 1221, 134 + extra], [width * 2, width * 1.6, 5], 1, [0, 0, -0.68 * s])
  }
}

export function braid(h, c, path, radius, tie = ink) {
  const n = path.length
  for (let j = 0; j < n - 1; j++) {
    const [x, y, z] = path[j]
    const [xx, yy, zz] = path[j + 1]
    const r = radius * (1 - j / n * 0.61)
    for (const s of sides) {
      const dx = r * s
      const dye = mix(c, pearl, s === 1 ? 0.035 : 0.01)
      h.tress(dye, [[x - dx * 0.33, y + 7, z, r * 0.54, r * 0.49],
        [x + dx * 0.56, (y + yy) * 0.5, z - dx * 0.36, r * 0.61, r * 0.66],
        [xx + dx * 0.21, yy - 5, zz, r * 0.64, r * 0.57], [xx - dx * 0.49, yy - 23, zz]])
    }
  }
  const [x, y, z] = path[n - 1]
  h.ball(tie, [x, y, z], [radius * 0.61, 15, radius * 0.65], null, 12, 0.8, 1)
  h.tress(c, [[x, y, z, radius * 0.38, radius * 0.45],
    [x + 9, y - 67, z - 15, radius * 0.65, radius * 0.45], [x + 32, y - 147, z - 21]])
}
