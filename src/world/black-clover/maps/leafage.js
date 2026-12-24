import * as T from 'three/webgpu'
import { random } from '../../../shared/terrain-math.js'

// Leaves as pictures worked out once from their outlines. Three cells side by
// side: a bough of broad leaves, a spruce bough, and a whole clump of leaves
// for trees further off. Red is the distance to the nearest edge (half is the
// edge itself), green is light and shade, blue is a number for each leaf.
const { sin, cos, PI, min, max, abs, floor, ceil, hypot } = Math
const clamp = (v) => min(1, max(0, v))
export const cells = 3
const size = 512

function sheet(n) {
  return {
    n,
    edge: new Float32Array(n * n).fill(-1),
    light: new Float32Array(n * n).fill(0.4),
    id: new Float32Array(n * n),
  }
}
/** A pointed leaf laid over whatever is already there, with a shadow round it. */
function lay(s, x, y, a, long, wide, light, id) {
  const { n } = s
  const dx = cos(a),
    dy = sin(a)
  const pad = 0.012
  const cx = x + (dx * long) / 2,
    cy = y + (dy * long) / 2,
    r = long / 2 + pad
  const i0 = max(0, floor((cx - r) * n)),
    i1 = min(n - 1, ceil((cx + r) * n))
  const j0 = max(0, floor((cy - r) * n)),
    j1 = min(n - 1, ceil((cy + r) * n))
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const px = (i + 0.5) / n - x,
        py = (j + 0.5) / n - y
      const t = (px * dx + py * dy) / long,
        across = py * dx - px * dy
      let d
      if (t < 0 || t > 1) d = -hypot(t < 0 ? t * long : (t - 1) * long, across)
      else d = wide * sin(PI * t ** 0.8) ** 0.8 - abs(across)
      const k = j * n + i
      if (d >= 0) {
        // One half of the blade catches more light, and the rib shows pale.
        const rib = clamp(1 - abs(across) / 0.0022) * 0.22
        s.light[k] = light + (across > 0 ? 0.09 : -0.07) + rib * (1 - t) + 0.08 * t
        s.id[k] = id
        s.edge[k] = max(d, 0.0005)
      } else {
        if (s.edge[k] < 0) s.edge[k] = max(s.edge[k], d)
        else s.light[k] *= 1 - 0.45 * clamp(1 + d / 0.012)
      }
    }
}
/** A thin line of wood. */
function twig(s, x, y, u, v, r) {
  const { n } = s
  const long = hypot(u - x, v - y),
    steps = ceil(long * n)
  for (let q = 0; q <= steps; q++) {
    const t = q / steps,
      w = r * (1 - 0.7 * t)
    const ci = (x + (u - x) * t) * n,
      cj = (y + (v - y) * t) * n
    for (let j = floor(cj - w * n); j <= cj + w * n; j++)
      for (let i = floor(ci - w * n); i <= ci + w * n; i++) {
        if (i < 0 || j < 0 || i >= n || j >= n) continue
        const d = w - hypot(i - ci, j - cj) / n
        if (d < 0) continue
        const k = j * n + i
        s.edge[k] = max(s.edge[k], d)
        s.light[k] = 0.26
      }
  }
}
function bough(n) {
  const s = sheet(n),
    rng = random(71)
  const spine = (t) => [0.5 + 0.03 * sin(t * 5), t * 0.84]
  const shoots = [{ at: [0.5, 0], a: PI / 2, long: 0.84, main: true }]
  for (let i = 0; i < 9; i++) {
    const t = 0.06 + i * 0.095,
      e = i % 2 ? 1 : -1
    shoots.push({
      at: spine(t),
      a: PI / 2 - e * (0.95 - 0.35 * t),
      long: 0.44 * sin(PI * (0.24 + 0.62 * t)),
    })
  }
  const leaves = []
  for (const { at, a, long, main } of shoots) {
    const point = (t) =>
      main ? spine((t / 0.84) * 0.84) : [at[0] + cos(a) * long * t, at[1] + sin(a) * long * t]
    const end = point(main ? 1 : 1)
    if (!main) twig(s, ...at, ...end, 0.006)
    const count = main ? 9 : 4 + Math.round(long * 10)
    for (let i = 0; i < count; i++) {
      const t = (i + 0.7) / count,
        e = i % 2 ? 1 : -1
      const [x, y] = point(t)
      const turn = a + e * (0.8 - 0.55 * t + 0.4 * (rng() - 0.5))
      const size = (0.105 + 0.045 * rng()) * (1 - 0.18 * t)
      leaves.push([x, y, i === count - 1 ? a : turn, size, size * 0.24, rng()])
    }
  }
  twig(s, 0.5, 0, ...spine(1), 0.01)
  // Lower layers first and darker, so the bough has depth.
  const order = leaves.map((l) => [rng(), l]).sort((a, b) => a[0] - b[0])
  order.forEach(([, [x, y, a, long, wide, id]], i) =>
    lay(s, x, y, a, long, wide, 0.24 + 0.46 * (i / order.length) + 0.12 * (id - 0.5), id),
  )
  return s
}
function spruce(n) {
  const s = sheet(n),
    rng = random(23)
  const needles = (x, y, u, v, long, light) => {
    const span = hypot(u - x, v - y),
      a = Math.atan2(v - y, u - x),
      count = ceil(span * 105)
    for (let i = 0; i < count; i++) {
      const t = i / count
      for (const e of [-1, 1]) {
        const l = long * (0.75 + 0.5 * rng()) * (1 - 0.35 * t)
        lay(
          s,
          x + (u - x) * t,
          y + (v - y) * t,
          a + e * (0.62 + 0.22 * (rng() - 0.5)),
          l,
          0.0034,
          light + 0.16 * (rng() - 0.5),
          rng(),
        )
      }
    }
    lay(s, u, v, a, long, 0.004, light, rng())
    twig(s, x, y, u, v, 0.0045)
  }
  const pairs = 10
  for (let i = 0; i < pairs; i++) {
    const t = 0.02 + (0.86 * i) / pairs
    for (const e of [-1, 1]) {
      const reach = 0.47 * (1 - t) ** 0.72 * (0.82 + 0.25 * rng()) + 0.03
      const a = 0.72 + 0.12 * (rng() - 0.5)
      needles(
        0.5,
        t,
        0.5 + e * reach * cos(a),
        min(0.97, t + reach * sin(a)),
        0.055,
        0.42 + 0.2 * rng(),
      )
    }
  }
  needles(0.5, 0.02, 0.5, 0.93, 0.05, 0.62)
  twig(s, 0.5, 0, 0.5, 0.94, 0.008)
  return s
}
function clump(n) {
  const s = sheet(n),
    rng = random(9)
  // Several rounded tufts, so the outline is broken like a real crown's.
  const tufts = [[0.5, 0.5, 0.2]]
  for (let i = 0; i < 13; i++) {
    const a = i * 2.39996 + 0.4,
      r = 0.19 + 0.13 * rng()
    tufts.push([0.5 + cos(a) * r, 0.5 + sin(a) * r, 0.09 + 0.07 * rng()])
  }
  const leaves = []
  for (const [x, y, r] of tufts)
    for (let i = 0; i < r * r * 1500; i++) {
      const a = rng() * PI * 2,
        q = r * rng() ** 0.62 * 1.25
      const u = x + cos(a) * q,
        v = y + sin(a) * q
      const height = (v - y) / r
      leaves.push([
        u,
        v,
        a + 0.9 * (rng() - 0.5),
        0.062 + 0.03 * rng(),
        0.45 + 0.2 * height + 0.12 * (rng() - 0.5),
        rng(),
      ])
    }
  const order = leaves.map((l) => [rng() + l[4], l]).sort((a, b) => a[0] - b[0])
  order.forEach(([, [x, y, a, long, light, id]], i) =>
    lay(
      s,
      x - cos(a) * long * 0.4,
      y - sin(a) * long * 0.4,
      a,
      long,
      long * 0.3,
      light - 0.27 + 0.46 * (i / order.length),
      id,
    ),
  )
  return s
}
const byte = (v) => 255 * clamp(v)
/** Halve a picture. Light is averaged over leaf and not over the gaps. */
function half(a, w, h) {
  const out = new Float32Array((w * h) | 0)
  const W = w / 2,
    H = h / 2
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const to = (j * W + i) * 4
      let sum = 0
      for (const k of [
        (2 * j * w + 2 * i) * 4,
        (2 * j * w + 2 * i + 1) * 4,
        ((2 * j + 1) * w + 2 * i) * 4,
        ((2 * j + 1) * w + 2 * i + 1) * 4,
      ]) {
        const part = a[k + 3] + 0.02
        sum += part
        out[to] += a[k] / 4
        out[to + 1] += a[k + 1] * part
        out[to + 2] += a[k + 2] * part
        out[to + 3] += a[k + 3] / 4
      }
      out[to + 1] /= sum
      out[to + 2] /= sum
    }
  return out
}
/**
 * Each smaller picture is shifted until the same share of every cell is leaf.
 * Without this, thin leaves melt into solid plates or vanish with distance.
 */
export function pictures(n = size) {
  const parts = [bough(n), spruce(n), clump(n)]
  let w = n * cells,
    h = n
  let base = new Float32Array(w * h * 4)
  parts.forEach((s, c) => {
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i,
          to = (j * w + c * n + i) * 4
        // Three pixels of soft edge.
        base[to] = clamp(0.5 + (s.edge[k] * n) / 6)
        base[to + 1] = s.light[k]
        base[to + 2] = s.id[k]
        base[to + 3] = s.edge[k] >= 0 ? 1 : 0
      }
  })
  // How much of each cell is above every one of 256 steps.
  const share = (a, w, h, c) => {
    const above = new Uint32Array(257)
    const cw = w / cells
    for (let j = 0; j < h; j++)
      for (let i = c * cw; i < (c + 1) * cw; i++) above[(a[(j * w + i) * 4] * 255.99) | 0]++
    for (let i = 255; i >= 0; i--) above[i] += above[i + 1]
    return (step) => above[step] / (cw * h)
  }
  const goal = parts.map((_, c) => share(base, w, h, c)(128))
  const levels = []
  for (;;) {
    const cut = parts.map((_, c) => {
      const at = share(base, w, h, c)
      let step = 5
      while (step < 250 && at(step) > goal[c]) step++
      return levels.length ? step / 256 : 0.5
    })
    const data = new Uint8Array(w * h * 4)
    const cw = w / cells
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = (j * w + i) * 4,
          c = floor(i / cw)
        data[k] = byte(
          0.5 + (base[k] - cut[c]) * (base[k] > cut[c] ? 0.5 / (1 - cut[c]) : 0.5 / cut[c]),
        )
        data[k + 1] = byte(base[k + 1])
        data[k + 2] = byte(base[k + 2])
        data[k + 3] = 255
      }
    levels.push({ data, width: w, height: h })
    if (h <= 8) break
    base = half(base, w, h)
    w /= 2
    h /= 2
  }
  return { levels, goal }
}
let map
export function leafage() {
  if (map) return map
  const { levels } = pictures()
  const [first] = levels
  map = new T.DataTexture(first.data, first.width, first.height)
  map.mipmaps = levels
  map.generateMipmaps = false
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}
export function clearLeafage() {
  map?.dispose()
  map = undefined
}
