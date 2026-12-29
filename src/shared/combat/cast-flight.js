import { Vector3 } from 'three'
import { clamp, fade, smooth, pi } from './strokes.js'
import { effectHand, placement, span, up } from './cast-strokes.js'

const a = new Vector3(), b = new Vector3(), c = new Vector3()

// An individual projectile or a volley. Every member follows the same
// physical point on the release frame even if the original arm has recovered.
export function converge(s, { tone = s.color, count = 6, radius = 2.87, size = 0.26, high = 0.94,
  origin = effectHand(s), from = s.wind, end = s.hit, lift = 1.15, delay = 0.16, twist = 0,
  orbit = 0, tail = true, kind = 'orb' } = {}) {
  for (let i = 0; i < count; i++) {
    const a0 = 2 * pi * (i + 0.33) / count
    const start = from + delay * (end - from) * (i % 4) / 3
    const point = (v, t) => {
      const arc = Math.sin(t * pi)
      const theta = a0 + t * twist
      const time = orbit ? smooth(t, 0, 0.59) : t
      const middle = orbit ? fade(t, 0.31, 0.73) : arc
      const src = typeof origin === 'function' ? origin(c, i) : s.release ?? s[origin]
      v.lerpVectors(src, up(s.to, high), time)
      return placement(v, s, v, radius * middle * Math.cos(theta),
        (lift + radius * (orbit ? 0.19 : 0.52) * Math.sin(theta)) * middle,
        orbit * middle * Math.sin(theta))
    }
    const time = (age) => clamp((age - start) / Math.max(0.015, end - start))
    s.put(kind, start, end + 0.065, (u, age, m, f) => {
      const t = time(age)
      point(m.position, t)
      m.scale.setScalar(size * fade(u, 0.095, 0.92))
      m.rotation.set(t * 6 + a0, a0 + t * 4.5, t * 2)
      Object.assign(f, { k: u, seed: i, alpha: 0.92, hot: kind === 'rock' ? 0 : 0.91, spin: 7 })
      f.tone.set(tone)
    })
    if (tail) s.put('tether', start, end, (u, _, m, f) => {
      span(m, f, point(a, Math.max(0, u - 0.09)), point(b, u), size * 0.29 * fade(u))
      Object.assign(f, { k: u, core: 1, alpha: 0.67, sway: 0, spin: 11, hot: 0.61 })
      f.tone.set(tone)
      f.edge.set(tone).multiplyScalar(0.38)
    })
  }
}

export function saucer(s, tone, { side = 0, hand = effectHand(s), height = 1.03,
  size = 1.23, tilt = 0.07, from = 0.03, until = s.hit + 0.09 } = {}) {
  const end = new Vector3()
  for (let i = 0; i < 2; i++) s.put('orb', from, until, (u, age, m, f) => {
    const t = smooth(age, s.wind, s.hit)
    const arc = Math.sin(t * pi)
    const r = size * smooth(age, 0, s.wind * 0.73) * (1 - smooth(age, s.hit, until))
    end.lerpVectors(s.release ?? s[hand], up(s.to, height), t)
    placement(m.position, s, end, side * (0.22 + arc), 0.31 * (1 - t) + arc * 0.3, 0)
    m.rotation.set(arc * 0.13, s.yaw, tilt + arc * 0.18, 'YXZ')
    m.scale.set(r, i ? 0.065 : 0.018, r)
    Object.assign(f, { k: u, alpha: i ? 0.77 : 0.93, spin: i ? -11 : 13, hollow: i ? 1 : 0 })
    f.tone.set(i ? '#ffffff' : tone)
    f.edge.set(tone)
  })
}
