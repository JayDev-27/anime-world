import { Vector3 } from 'three'
import { boom, clamp, fade, pi, smooth, swing } from './strokes.js'
import { arcs, aura, effectHand, placement, seal, shock, span, sparks, up } from './cast-strokes.js'

const end = new Vector3(), place = new Vector3()

// A tied end follows the wrist until the loop tightens. For cloth the outer
// edge is woven light, for tendrils it is a contrasting band of energy.
export function bind(s, { tone = s.color, edge = '#f4f3ff', count = 3, width = 0.063,
  flat = 0.44, height = 1, sweep = 0, hand = effectHand(s), wave = 0.27, hot = 0.38 } = {}) {
  for (let i = 0; i < count; i++) {
    const angle = i * pi * 2 / count
    const radius = 0.45 + Math.sin(i * 2.38) * 0.25
    const start = s.wind * (0.52 + i * 0.4 / count)
    s.put('tether', start, s.hit + 0.49, (u, age, m, f) => {
      const t = smooth(age, start, s.hit) * (1 - smooth(age, s.hit + 0.19, s.hit + 0.49))
      const curl = angle + u * 6.91
      const side = sweep ? Math.cos(pi * u) * sweep : Math.cos(curl) * radius
      const origin = s[hand]
      placement(end, s, s.to, side, height + Math.sin(curl) * radius, sweep * Math.sin(pi * u) * 0.72)
      if (hand === 'eye') {
        place.copy(origin)
        place.y -= 0.052 * s.scale
      }
      const root = hand === 'eye' ? place : origin
      end.lerp(root, 1 - t)
      const wide = Math.max(0.001, width * fade(u))
      span(m, f, root, end, wide, wide * flat)
      Object.assign(f, { k: u, alpha: fade(u, 0.08, 0.91), seed: angle, spin: 8.6 + i,
        fan: 3.2, hot, sway: wave * (1.6 - t) * Math.sin(pi * u), rise: t * Math.sin(angle) * 0.48 })
      f.tone.set(tone)
      f.edge.set(edge)
    })
  }
  shock(s, edge, 1.13, height)
}

export function ridge(s, { tone = s.color, height = 3.9, width = 1.23, count = 11, side = 0,
  wall = false, radial = false } = {}) {
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const a = t * 2 * pi
    const off = radial ? Math.sin(a) * s.radius * 0.8 : wall ?
      (t - 0.5) * s.radius * 1.85 : side + Math.sin(13.14 * i) * 0.37
    const forward = radial ? s.span + Math.cos(a) * s.radius * 0.8 :
      wall ? s.span + Math.sin(i * 22) * 0.34 : Math.max(0.52, s.span * t)
    const foot = s.at(forward, off)
    const y = height * (0.78 + 0.24 * Math.sin(i * 5.12)) * (wall || radial ? 1 : 0.21 + t)
    const start = wall || radial ? s.hit - 0.09 + 0.02 * (i % 3) :
      s.wind * 0.65 + t * (s.hit - s.wind * 0.65 - 0.06)
    s.put('crystal', start, s.end, (u, _, m, f) => {
      m.position.copy(foot)
      m.position.y -= 0.13
      m.rotation.set(0.19 + Math.sin(i) * 0.2, s.yaw + i * 1.51, Math.cos(i * 2.4) * 0.24, 'YXZ')
      const scale = Math.max(0.001, smooth(u, 0, 0.138) * (1 - smooth(u, 0.71, 1)))
      m.scale.set(width * scale, y * scale, width * scale)
      Object.assign(f, { k: u, alpha: fade(u, 0.045, 0.84), seed: i })
      f.tone.set(tone)
    })
  }
  sparks(s, tone, 'shards')
}

export function fall(s, { tone = s.color, rock = '#956951', count = 9, lift = false, from = 10,
  glow = 0.23, kind = 'rock', size = 0.47 } = {}) {
  seal(s, tone, 'to', s.radius * 0.88, 0.03, s.hit + 0.3, 3)
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4
    const radius = Math.sqrt(i / count) * s.radius * 0.75
    const high = from * (0.65 + 0.42 * Math.sin(i * 8.61))
    const h = size * (0.9 + 0.36 * Math.cos(i * 3.6))
    const onset = (lift ? 0 : s.wind * 0.76) + (i % 4) * 0.033
    const t = s.hit + (i % 4) * 0.073
    s.put(kind, onset, t + 0.31, (u, age, m, f) => {
      const a = angle + 0.78 * u
      const k = clamp((age - (lift ? s.wind : onset)) / Math.max(0.03, t - (lift ? s.wind : onset)))
      const y = high * (lift ? smooth(age, onset, s.wind) : 1) * (1 - k * k)
      placement(m.position, s, s.to, Math.sin(a) * radius, y, Math.cos(a) * radius)
      m.rotation.set(i + 2 * u, 3.4 * u, 1.87 * i + 1.49 * u)
      m.scale.setScalar(Math.max(0.001, h * fade(u, 0.13, 0.76)))
      Object.assign(f, { k: u, hot: glow, seed: i, alpha: fade(u) })
      f.tone.set(rock)
      f.edge.set(tone)
    })
  }
  boom(s, s.to, s.radius, { tone, dirt: 0.6, dome: 0.31 })
}

export function field(s, { tone = s.color, count = 6, size = s.radius, high = 0.86,
  at = 'to', edge = '#ffffff', rot = 0.42 } = {}) {
  seal(s, tone, at, size, 0.01, s.end, count)
  s.put('orb', s.wind * 0.61, s.end, (u, _, m, f) => {
    m.position.copy(s[at])
    m.position.y += high
    const radius = Math.max(0.001, smooth(u, 0, 0.37) * size)
    m.scale.set(radius, radius * 0.8, radius)
    Object.assign(f, { k: u, alpha: 0.46 * fade(u, 0.2, 0.57), hollow: 1, spin: rot })
    f.tone.set(tone)
    f.edge.set(edge)
  })
  sparks(s, tone, 'burst', size, 1.33)
}
export function pressure(s, tone, high = 1.1, count = 4) {
  for (let j = 0; j < count; j++) {
    const release = Math.min(s.wind, s.hit - 0.19) + 0.034 * j
    s.put('ring', release, s.hit + 0.31, (u, _, m, f) => {
      m.position.lerpVectors(s.release ?? s.hand, up(s.to, high), Math.min(u * 1.53, 1))
      m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
      m.scale.setScalar(0.19 + (0.37 + j * 0.2) * s.radius * u)
      Object.assign(f, { k: u, alpha: fade(u, 0.14, 0.67) })
      f.tone.set(tone)
    })
  }
  shock(s, tone, s.radius * 0.81, high)
}

export function veil(s, tone) {
  s.fadeBody(s.wind * 0.17, s.wind * 0.83)
  for (const key of ['from', 'to']) {
    const t = key === 'from' ? 0 : s.wind * 0.65
    s.put('blackflame', t, t + 0.57, (u, _, m, f) => {
      m.position.copy(s[key])
      Object.assign(f, { rise: 1.75, size: 0.8, spread: 1.13, alpha: 0.48 * fade(u) })
      f.tone.set(tone)
      f.edge.set('#d5edff')
    })
  }
  swing(s, { tone, r: 2.4, tilt: -0.43, from: s.hit * 0.79, to: s.hit + 0.29 })
  shock(s, tone)
}
export function rail(s, tone, edge = '#ffffff', width = 0.29, electrified = false) {
  const origin = effectHand(s)
  aura(s, origin, width + 0.19, tone)
  if (electrified) arcs(s, origin, tone, 0.89)
  for (let i = 0; i < 3; i++) {
    s.put('tether', s.wind, s.hit + 0.45, (u, age, m, f) => {
      const t = clamp((age - s.wind) / Math.max(0.06, s.hit - s.wind))
      const start = s.release ?? s[origin]
      end.lerpVectors(start, up(s.to, 0.96), t)
      span(m, f, start, end, (i === 0 ? width : Math.min(0.033, width * 0.16)) * fade(u, 0.09, 0.62))
      Object.assign(f, { k: u, sway: i ? width * 1.45 : 0, spin: 13, core: 1, seed: i * pi,
        hot: i === 0 ? 0.46 : 0.18, alpha: fade(u, 0.06, 0.76) * (i ? 0.71 : 0.98) })
      f.tone.set(i === 0 ? edge : tone)
      f.edge.set(tone).multiplyScalar(i === 0 ? 0.41 : 0.68)
    })
  }
  boom(s, s.to, s.radius, { tone, edge, dirt: 0.39 })
}
