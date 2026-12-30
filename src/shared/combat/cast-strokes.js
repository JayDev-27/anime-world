import { Vector3 } from 'three'
import { boom, clamp, fade, gather, pi, shockwave, smooth, swing, trail } from './strokes.js'

const forward = new Vector3(0, 0, 1)
const point = new Vector3(), a = new Vector3(), b = new Vector3()
export const up = (v, y) => point.copy(v).setY(v.y + y)
export const effectHand = (s) => s.attack.hand || (s.step === 1 ? 'off' : 'hand')

export function placement(v, s, base, side, high, reach) {
  const { x, z } = s.dir
  return v.copy(base).addScaledVector(s.dir, reach).set(v.x + z * side, v.y + high, v.z - x * side)
}
export function span(m, f, start, end, width, height = width) {
  m.position.copy(start)
  const direction = b.subVectors(end, start)
  f.len = Math.max(0.001, direction.length())
  if (f.len > 0.001) m.quaternion.setFromUnitVectors(forward, direction.normalize())
  f.wide = width
  f.size = height
}
export function sparks(s, tone, kind = 'burst', radius = s.radius, rise = 0.78, high = 0.47, t = s.hit) {
  s.put(kind, t, Math.min(t + 0.83, s.end), (u, _, m, f) => {
    m.position.copy(s.to)
    m.position.y += high
    Object.assign(f, { k: u, spread: radius, rise: radius * rise, drop: radius * (rise + 0.39),
      spin: 9, alpha: fade(u, 0.03, 0.71), size: Math.min(0.39, radius * 0.098) })
    f.tone.set(tone)
    f.edge.set(tone).multiplyScalar(0.27)
  })
}
export function aura(s, target, r, tone, from = 0, until = s.wind, hollow = 0) {
  s.put('orb', from, until, (u, _, m, f) => {
    m.position.copy(s[target])
    m.scale.setScalar(Math.max(0.001, r * smooth(u, 0, 0.43)))
    Object.assign(f, { k: u, alpha: 0.77 * fade(u, 0.15, 0.8), seed: s.seed, hollow })
    f.tone.set(tone)
  })
}
export function seal(s, tone, target = 'to', size = s.radius, from = 0, until = s.end, count = 5) {
  s.put('sigil', from, until, (u, _, m, f) => {
    m.position.copy(s[target])
    m.position.y += 0.067
    m.rotation.y = u * 0.95
    m.scale.setScalar(size * (0.12 + 0.88 * smooth(u, 0, 0.35)))
    Object.assign(f, { k: u, alpha: 0.87 * fade(u, 0.18, 0.68), fan: count, spin: 4 })
    f.tone.set(tone)
  })
}
export function shock(s, tone = s.color, size = 1.25, height = 0.94) {
  shockwave(s, () => up(s.to, height), tone, size)
}
export function arcs(s, origin, tone, radius, from = 0, until = s.hit + 0.17) {
  s.put('arcs', from, until, (u, _, m, f) => {
    m.position.copy(s[origin])
    Object.assign(f, { fan: 1, len: radius * Math.max(0.14, Math.sin(pi * u)),
      sway: 0.15 * radius, wide: 0.019 + 0.009 * radius, alpha: fade(u), seed: s.seed })
    f.tone.set(tone)
  })
}

export function strike(s, { tone = s.color, edge = '#ffffff', height = 1.02, reach = 1, tilt } = {}) {
  const step = s.step
  const back = step % 2 !== 0
  const r = reach * (1.42 + 0.14 * step)
  const from = Math.max(0, s.hit - 0.14)
  const angle = tilt ?? [0.6, -0.5, 1.13, 1.57][step]
  swing(s, { tone, r, tilt: angle, back, y: height, from, to: s.hit + 0.21 })
  swing(s, { tone: edge, r: r * 0.91, tilt: angle, y: height + 0.028, back,
    from: from + 0.024, to: s.hit + 0.17 })
  shock(s, tone, 0.7 + 0.14 * step, height)
  if (step >= 2) sparks(s, tone, 'burst', 1.26)
}
export function dash(s, tone = s.color, high = 1, count = 3) {
  trail(s, tone)
  for (let i = 0; i < count; i++) {
    const angle = i * 2 * pi / count
    swing(s, { tone, r: 1.65 + 0.13 * i, tilt: angle + 0.27, y: high, back: i % 2 === 1,
      from: s.wind * (0.36 + 0.38 * i / count), to: s.hit + 0.28 })
  }
  shock(s, tone, s.radius * 0.54, high)
}
export function whirlwind(s, tone = s.color, height = 1, turns = 5) {
  trail(s, tone)
  for (let i = 0; i < turns; i++) {
    const t = s.wind * (0.18 + i * 0.76 / turns)
    swing(s, { tone, y: height + (i % 4 - 1.2) * 0.26, tilt: Math.sin(i * 7.5) * 0.33,
      r: Math.min(3.8, 1.14 + i * 0.46), from: t, to: t + 0.42 })
  }
  boom(s, s.to, s.radius * 0.81, { tone, dirt: 0.28, crater: 0 })
}
export function beam(s, { tone = s.color, edge = '#ffffff', width = 0.2, nerves = false,
  hand = effectHand(s), scatter = 0.015, from = s.wind, until = s.hit + 0.37, high = 1 } = {}) {
  gather(s, { tone, hand, size: width + 0.21 })
  const fire = (u, age, m, f) => {
    const progress = clamp((age - from) / Math.max(0.05, s.hit - from))
    const origin = hand === s.attack.hand || hand === 'hand' ? s.release ?? s[hand] : s[hand]
    a.lerpVectors(origin, up(s.to, high), progress)
    const scale = width * fade(u, 0.08, 0.73)
    span(m, f, origin, a, scale)
    Object.assign(f, { sway: scatter, seed: s.seed, alpha: fade(u, 0.06, 0.75), core: 1, k: u })
    f.tone.set(tone)
    f.edge.set(edge)
  }
  s.put('tether', from, until, fire)
  s.put('bolt', from, until, (u, age, m, f) => {
    fire(u, age, m, f)
    f.sway = nerves ? 0.21 + width : width * 0.37
    f.wide = width * 0.75
  })
  shock(s, tone, Math.min(s.radius, width * 5 + 0.81), high)
}
export function volley(s, { tone = s.color, count = 1, size = 0.32, rise = 0, spread = 0,
  piece = 'orb', hand = effectHand(s), high = 0.94 } = {}) {
  if (s.attack.slot) gather(s, { tone, size: size * 0.8, hand })
  else if (piece === 'orb') {
    s.releaseSocket = hand
    aura(s, hand, Math.min(size * 0.8, 0.19), tone)
  }
  for (let i = 0; i < count; i++) {
    const side = i - (count - 1) * 0.5
    const start = s.wind + Math.min(0.16, Math.abs(side) * 0.035)
    s.put(piece, start, s.hit + 0.08, (u, age, m, f) => {
      const t = clamp((age - start) / Math.max(0.04, s.hit - start))
      const arc = Math.sin(t * pi)
      const at = a.lerpVectors(s.release ?? s[hand], up(s.to, high), t)
      placement(m.position, s, at, side * (spread * arc + 0.19 * t), rise * arc, 0)
      m.rotation.set(0, s.yaw + side * (0.5 - t) * 0.14, (i % 2 ? -1 : 1) * t * pi)
      m.scale.setScalar(Math.max(0.01, size * fade(u, 0.12, 0.86)))
      Object.assign(f, { k: u, alpha: 0.93, seed: s.seed + i * 8, hot: piece === 'rock' ? 0 : 0.8 })
      f.tone.set(tone)
    })
  }
  shock(s, tone, Math.min(s.radius, size * 3 + 0.41), high)
}
export function flame(s, { tone = s.color, dark = false, edge = '#fff6a1', at = 'to', high = 0.02,
  from = s.hit - 0.11, until = s.end, radius = s.radius, alpha = 0.77 } = {}) {
  s.put(dark ? 'blackflame' : 'flame', from, until, (u, _, m, f) => {
    m.position.copy(s[at])
    m.position.y += high
    Object.assign(f, { rise: radius * 1.19, spread: radius * 0.65, size: radius * 0.77,
      alpha: alpha * fade(u, 0.13, 0.36), seed: s.seed })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
export function pillar(s, { tone = s.color, from = s.wind, until = s.end, target = 'to',
  height = 5, width = 1.4, alpha = 0.73 } = {}) {
  s.put('column', from, until, (u, _, m, f) => {
    m.position.copy(s[target])
    const scale = smooth(u, 0, 0.23)
    m.scale.set(Math.max(0.001, width * scale), Math.max(0.001, height * scale), Math.max(0.001, width * scale))
    Object.assign(f, { k: u, alpha: alpha * fade(u, 0.12, 0.59), seed: s.seed })
    f.tone.set(tone)
  })
}
