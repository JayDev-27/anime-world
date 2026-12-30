import { Vector3 } from 'three'
import { clamp, fade, smooth, pi } from './strokes.js'
import { effectHand, placement, span, up } from './cast-strokes.js'

const a = new Vector3(), b = new Vector3(), c = new Vector3()

// An individual projectile or a volley. Every member follows the same
// physical point on the release frame even if the original arm has recovered.
export function converge(s, { tone = s.color, count = 6, radius = 2.87, size = 0.26, high = 0.94,
  origin = effectHand(s), from = s.wind, end = s.hit, lift = 1.15, delay = 0.16, twist = 0,
  orbit = 0, tail = true, kind = 'orb', edge } = {}) {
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
      if (edge) f.edge.set(edge)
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

// A drawn edge with a leading point and a retracting tail. Source and
// destination are offsets (right, up, forward) in the attack's local frame.
export function trace(s, start, end, { tone = s.color, edge = '#fff8ea',
  width = 0.031, from = s.wind, until = s.hit + 0.38, at = 'to', speed = 0.3,
  sway = 0, alpha = 1, roll = 0 } = {}) {
  const p = new Vector3(), q = new Vector3()
  s.put('tether', from, until, (u, _, m, f) => {
    // Melee advances can stop early at a wall. Follow the actual contact.
    placement(p, s, s[at], ...start)
    placement(q, s, s[at], ...end)
    const front = smooth(u, 0, speed)
    const rear = smooth(u, Math.max(0.5, 1 - speed), 1)
    const wide = width * fade(u, 0.09, 0.66)
    span(m, f, a.lerpVectors(p, q, rear), b.lerpVectors(p, q, front), wide)
    Object.assign(f, { k: u, seed: roll, core: 1, sway, spin: 7, alpha: alpha * fade(u, 0.09, 0.72) })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}

export function charge(s, { tone = s.color, edge = '#fff6f6', kind = 'plasma',
  hand = effectHand(s), from = 0, until = s.hit + 0.2, side = 0, high = 1.2,
  size = 0.49, lift = 0, growth = 1.31, spin = 13, alpha = 0.97 } = {}) {
  s.put(kind, from, until, (u, age, m, f) => {
    const t = clamp((age - s.wind) / Math.max(0.04, s.hit - s.wind))
    const release = (s.attack.hand || 'hand') === hand ? s.release ?? s[hand] : s[hand]
    a.lerpVectors(release, up(s.to, high), t)
    placement(m.position, s, a, side * (1 - t), Math.sin(pi * t) * lift, 0)
    const build = smooth(age, from, Math.max(s.wind - 0.04, from + 0.07))
    m.scale.setScalar(Math.max(0.001, size * build * (1 + t * (growth - 1)) * (1 - smooth(age, s.hit, until))))
    m.rotation.set(t * 2.47, s.yaw - u * 1.67, 2 * u)
    Object.assign(f, { k: u, spin, seed: s.seed, alpha: alpha * fade(u, 0.12, 0.93) })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}

// A moving ribbon of small physical pieces. Confine the alpha envelope to
// each stream so the camera can fly through it without a full-screen flash.
export function stream(s, { tone = s.color, edge = '#fff3f9', origin = effectHand(s),
  from = s.wind * 0.42, until = s.hit + 0.51, size = 0.17, high = 0.93, rise = 0.73,
  sway = 0.67, spread = 0.96, spin = 11, roll = 0 } = {}) {
  s.put('streamers', from, until, (u, age, m, f) => {
    const start = s.release ?? s[origin]
    const t = smooth(age, from, s.hit)
    span(m, f, a.lerpVectors(start, up(s.to, high), smooth(age, s.hit, until)),
      b.lerpVectors(start, up(s.to, high), t), 1)
    m.rotateZ(roll)
    Object.assign(f, { k: u, alpha: fade(u, 0.16, 0.72), spin, size, rise: rise * t, sway: sway * t, spread })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
