import { MathUtils } from 'three/webgpu'
import { mix, sides, tau, tone } from './sculpt.js'
import { crown, curls, splitLock } from './locks.js'

const { sin, cos, max, abs } = Math
// The back of a high collar or folded hood should support the hair, including
// side locks. Begin the sweep at the nape and keep the root at the skull.
function drape(y, clearance, start) {
  // Low ties need to stay attached even when a long tail has to lift
  // clear of a sash at the waist. High ties arc back before the collar.
  const bend = Math.min(1, (start - y) / max(206, start + 224))
  return clearance * bend * (2 - bend) * (1 + max(0, -y - 245) * 0.0007)
}
const radial = (a, r, h, width, depth, c) =>
  [sin(a) * r, h, cos(a) * r - 11, width, depth, c]

// A continuous scalp cut to the hairline, then shaped locks in concentric
// courses. Sideburns, fringe, spikes and ties can each have separate colors.
export function hair(p, d) {
  const {
    hair: base, part = 0, length = 104, volume = 1, fringe = 'layered',
    hairline = 54, curl = 0, tips, split, spikes = 0, sweep = 0, wave = 0,
  } = d
  const tint = (a) => split && sin(a) > 0 ? split : base
  const top = 160 + 67 * (volume - 1)
  const start = p.start(), n = 60
  const polar = [
    [0, 0.89, 0.67], [0.1, 0.98, 0.78], [0.3, 1, 0.98], [0.55, 0.93, 1],
    [0.75, 0.76, 1.03], [0.91, 0.52, 1.08], [0.99, 0.23, 1.12], [1, 0.02, 1.14],
  ]
  for (const [t, r, gain] of polar) for (let j = 0; j < n; j++) {
    const a = j * tau / n
    const baseY = hairline - max(0, 1 - cos(a)) * 81 - 23 * abs(sin(a)) + 3 * sin(6 * a)
    const y = baseY + (top - baseY) * t
    const rad = r * volume * (1 + 0.014 * cos(13 * a))
    const front = max(0, cos(a))
    p.vertex(sin(a) * rad * 114, y, cos(a) * rad * (130 - 16 * front) - 10,
      tone(tint(a), gain), 0.8)
  }
  // The lower edge stays open. Closing it would cut the forehead.
  p.link(start, n, polar.length, false)
  p.ball(base, [0, top - 6, -10], [32, 7, 33])
  if (d.surge) p.undercoat(start)
  if (d.crop) return d.crop(p, d)
  if (!d.flatCrown) crown(p, d, top, tint)
  if (d.coils) curls(p, d, tint)
  else if (spikes) {
    const scale = spikes / 80
    for (let k = 0; k < 4; k++) {
      const count = [10, 15, 17, 15][k]
      for (let i = 0; i < count; i++) {
        const a = tau * (i + 0.51 * k) / count
        const dist = (0.74 + 0.24 * cos(9.13 * i + k)) * spikes
        const front = max(0, cos(a))
        if (k >= 2 && front > (k === 2 ? 0.78 : 0.39)) continue
        const r = [40, 87, 102, 98][k] * volume
        const y = [131, 99, 53, 4][k] + 7 * sin(1.9 * i)
        const up = [0.81, 0.68, 0.26, -0.22][k] + 0.27 * sin(8.34 * i + k)
        const push = [0.72, 0.9, 1.04, 0.93][k]
        const c = tone(tint(a), 0.86 + 0.15 * cos(i * 2.7 + k) + 0.045 * (3 - k))
        const bend = (sweep + 0.38 * sin(i * 7.9 + 0.3 * k)) * scale
        const path = [
          radial(a, r * 0.72, y - 22, 28, 22),
          radial(a + bend * 0.2, r + 9, y + 12, 32 + scale * 5, 24),
          radial(a + bend * 0.64, r + push * dist * 0.62, y + up * dist * 0.68 + 4, 19, 13),
          radial(a + bend, r + push * dist + (d.shards ? 20 : 14), y + up * dist + (k === 0 ? 22 : 9), 0.8, 0.8),
        ]
        const axis = [cos(a), 0, -sin(a)]
        p.tress(c, path, axis)
        if (d.shards || (i + k) % 3 !== 0) splitLock(p, c, path, axis, i + k * 21, d.shards ? 1.3 : 0.78)
      }
    }
  }
  if (length > 0) {
    const amount = length > 180 ? 20 : 17
    const root = d.sideStart ?? 1.23
    for (let i = 0; i < amount; i++) {
      const a = root + (tau - 2 * root) * (i / (amount - 1))
      const segment = length * (0.72 + 0.135 * (1 - cos(a)) + 0.094 * sin(i * 2.43))
      const flank = abs(sin(a))
      const c = tone(tint(a), 0.83 + 0.16 * cos(i * 3.54))
      const sway = 0.085 * sin(i * 1.6)
      const r = (131 - flank * 22) * volume
      const pts = [radial(a, r * 0.62, 109, 25, 19), radial(a + sway, r, 65, 27, 19),
        radial(a, r + 4, 14, 23, 16)]
      const divisions = Math.max(2, Math.round(segment / 60))
      for (let j = 1; j <= divisions; j++) {
        const f = j / divisions
        const arc = a + sway * f + wave * sin(i + j * 2) * 0.15
        const step = radial(arc, r + f * curl + wave * sin(i * 0.72 + j * 2.1) * 14,
          14 - segment * f, j === divisions ? 0.6 : 22, j === divisions ? 0.6 : 14,
          tips ? mix(c, tips, Math.pow(f, 3)) : c)
        step[2] -= Math.max(0, segment * f - 128) * (0.4 - 0.19 * flank)
        if (d.hairBack) {
          // Spread the side panels onto the shoulder line. A uniform offset
          // would lift the centre away from the back and leave the sides
          // buried. Keep part of the curl and the staggered ends.
          const fold = 8 * sin(2.43 * i) + 13 * wave * sin(i + 1.25 * j)
          const profile = d.hairBack + fold - 24 * cos(a) + 0.14 * max(0, -step[1] - 221)
          const sweep = MathUtils.smoothstep(-step[1], -15, 222 + 15 * cos(a))
          step[2] -= sweep * max(0, profile + step[2]) * 0.95
        }
        pts.push(step)
      }
      const axis = [cos(a), 0, -sin(a)]
      p.tress(c, pts, axis)
      if (i % 3 !== 1) splitLock(p, c, pts, axis, i * 3.2, i % 2 ? 0.56 : 0.94)
    }
  }
  if (d.bangs) return d.bangs(p, d, top)
  if (fringe === 'none') return
  for (const s of sides) {
    const panel = s === 1 && split ? split : base
    for (let i = 0; i < 5; i++) {
      const t = i / 4
      const x = (8 + 88 * t) * s, tilt = sweep * 0.25
      const rootX = part * (1 - t * 0.76) + x * 0.48
      const h = fringe === 'parted' ? 49 - 60 * t :
        fringe === 'straight' ? 19 - 8 * t : 24 - 21 * sin(i * 4.8 + s) - 31 * t ** 3
      const dx = (fringe === 'parted' ? (1 - t) * 53 : (part ? -part * 0.38 : 4)) * s
      const y = h + (d.bangY || 0)
      const z = 107 - t * t * 47
      const edge = (x + dx) * cos(tilt) + sin(tilt) * 42 + 10 * sin(7.7 * i + s) + sweep * 25
      const c = tone(panel, 0.91 + 0.085 * sin(5 * i + s))
      const middle = 76 + y * 0.3 - 9 * t
      const strand = [
        [rootX, top - 16, 26, 25, 12],
        [rootX * 0.65 + x * 0.35, 128 - 23 * t, z * 0.8, 28, 19],
        [x + (part - x) * 0.18, middle, z + 5, 25, 16],
        [x * 0.59 + edge * 0.41 + sweep * 24, y * 0.53 + middle * 0.47, z + 5, 15, 10],
        [edge, y, z + 1, fringe === 'straight' ? 11 : 0.56, 0.7],
      ]
      const axis = [1, 0, -s * t * 0.7]
      p.tress(c, strand, axis)
      if (i > 0 || !split) {
        splitLock(p, c, strand, axis, i + 16 * s, 0.94)
        // Fine, darker strokes divide the broad sculpted bangs.
        const line = strand.map(([x, y, z, w, r], j) => {
          const k = Math.sin(Math.PI * j / 4)
          const v = w * (0.24 + 0.18 * Math.sin(i * 1.5 + j * 0.46))
          return [x + s * v, y + 1.6, z + r * 0.96 + 0.63 - t * v * 0.61,
            0.15 + 0.69 * k, 0.31 + 0.34 * k]
        })
        p.tube(tone(c, 0.47), line, 0.5, 5, { axis, edge: 0.11, hairline: true })
      }
      if (d.streak && i % 2) {
        p.tress(mix(c, d.streak, 0.35), [
          [strand[1][0], strand[1][1], z * 0.8 + 17, 0.5, 0.2],
          [strand[2][0] - s * 4, middle + 9, z + 20, 5, 1.45],
          [strand[2][0] - s * 5, middle - 5, z + 20, 1.4, 0.34],
        ])
      }
    }
  }
}

export function ponytail(p, c, start, length, radius, flare = 0, tip, ribbon = 0x392934, clearance = 0) {
  const [x, y, z] = start
  p.ball(ribbon, start, [radius * 0.9, radius * 0.85, radius * 0.86], null, 12, 0.8, 0)
  for (let i = 0; i < 9; i++) {
    const a = i * tau / 9
    const shade = tone(c, 0.78 + 0.31 * cos(2.72 * i))
    const pts = []
    const offset = cos(i * 2.17 + x * 0.013)
    for (let j = 0; j <= 8; j++) {
      const t = j / 8, open = MathUtils.smoothstep(t, 0.61, 1)
      const r = radius * (0.33 + 0.48 * sin(t * 3.3) + open * (0.21 + 0.16 * offset))
      const w = (j === 8 ? 0.012 : 0.34 + 0.27 * sin(t * 3.4) - 0.21 * open) * radius
      const at = y - length * t * (0.905 + 0.095 * cos(i * 1.69))
      const arc = a + 0.24 * sin(4.4 * t + i) + open * 0.35 * offset
      pts.push([x + sin(arc) * r + flare * t + 0.26 * open * radius * offset, at,
        z + cos(arc) * r - 76 * sin(t * 2.74) - t * 46 - drape(at, clearance, y), w, w * 0.86,
        tip ? mix(shade, tip, t ** 3) : shade])
    }
    const axis = [cos(a), 0, -sin(a)]
    p.tress(shade, pts, axis)
    if (i % 3 === 1) splitLock(p, shade, pts, axis, i + x, 0.59)
  }
}
