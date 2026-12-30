import { Vector3 } from 'three'
import { boom, clamp, fade, gather, petals, pi, shockwave, smooth, swing, trail } from './strokes.js'
import { arcs, aura, beam, dash, effectHand, flame, pillar, placement, seal, shock, span,
  sparks, strike, up, volley, whirlwind } from './cast-strokes.js'
import { bind, fall, field, pressure, rail, ridge, veil } from './cast-elements.js'

const a = new Vector3(), b = new Vector3()
const light = '#fffbe7'

export function guard(s, tone = s.color, size = 2, face = 'cells', delay = 0) {
  s.put(face, delay, s.end, (u, _, m, f) => {
    placement(m.position, s, s.feet, 0, s.faceHeight ? s.faceHeight * 0.73 : 1.18, 1.25)
    m.rotation.set(pi / 2 - 0.04, s.yaw, 0, 'YXZ')
    m.scale.setScalar(size * (0.24 + smooth(u, 0, 0.26) * 0.76))
    Object.assign(f, { k: u, alpha: 0.84 * fade(u, 0.13, 0.62), fan: 3, spin: -2 })
    f.tone.set(tone)
    f.edge.set(light)
  })
  shock(s, tone, size * 0.74)
}
export function mend(s, tone = s.color, edge = light) {
  const r = s.radius * 0.91
  aura(s, 'off', 0.24, tone)
  seal(s, tone, 'to', r, 0, s.end, s.attack.points || 4)
  for (let j = 0; j < 3; j++) {
    s.put('ring', s.wind * 0.62 + j * 0.15, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.position.y += 0.09 + 1.8 * u
      m.scale.setScalar(r * (1.04 - u * 0.61))
      Object.assign(f, { alpha: fade(u, 0.17, 0.71) * 0.51, k: u })
      f.tone.set(j % 2 ? tone : edge)
    })
  }
  sparks(s, tone, 'burst', r * 0.82, 0.99, 0.04, s.wind * 0.61)
}
export function crescent(s, tone = s.color, tilt = 0.79, size = 1, delay = 0) {
  const start = Math.max(0, s.wind - 0.083 + delay)
  const end = s.hit + 0.26 + delay
  s.put('waveBlade', start, end, (u, age, m, f) => {
    const t = clamp((age - s.wind - delay) / Math.max(0.08, s.hit - s.wind))
    const r = size * (1.17 + t * 1.19)
    const angle = tilt + (0.46 - t) * 0.17
    const offset = 0.39 * r
    // Pitch the plane toward the trailing camera. Keep the front of the
    // curved blade at the target's chest even on stairs or steep slopes.
    a.lerpVectors(s.from, s.to, t)
    placement(m.position, s, a, offset * Math.sin(angle), 1.13 - offset * Math.cos(angle), 0.76 * (1 - t) - 0.74 * r)
    m.rotation.set(-0.64, s.yaw, angle, 'YZX')
    m.scale.setScalar(r)
    Object.assign(f, { k: u, seed: s.seed, alpha: 0.97 * fade(u, 0.11, 0.74) })
    f.tone.set(s.attack.dark ? '#180f24' : tone)
    f.edge.set(s.attack.dark ? tone : light)
  })
  sparks(s, tone, 'burst', s.radius * 0.88, 0.71, 0.52, s.hit + delay)
}
export function lightning(s, tone = s.color, count = 3, height = 11, width = 0.093) {
  for (let i = 0; i < count; i++) {
    const t = s.hit - 0.1 + i * 0.059
    const angle = i * 2.39996
    s.put('bolt', t, t + 0.41, (u, _, m, f) => {
      placement(a, s, s.to, Math.sin(angle) * 2, height, Math.cos(angle) * 1.34)
      const r = i ? 0.47 * s.radius : 0
      placement(b, s, s.to, r * Math.sin(angle), 0.09, r * Math.cos(angle))
      span(m, f, a, b, width * fade(u))
      Object.assign(f, { k: u, alpha: fade(u, 0.05, 0.54), seed: 41 * i + s.seed, sway: 0.64 })
      f.tone.set(i % 2 ? light : tone)
    })
  }
  sparks(s, tone)
  shockwave(s, () => up(s.to, 0.2), tone, s.radius)
}
export function spray(s, { tone = s.color, count = 1, width = 0.023,
  origin = effectHand(s), rise = 0, spread = 0.21, edge = light } = {}) {
  for (let i = 0; i < count; i++) {
    const side = i - (count - 1) * 0.5
    const delay = 0.023 * i
    s.put('tether', s.wind + delay, s.hit + delay + 0.098, (u, age, m, f) => {
      const p = s.release ?? s[origin]
      const t = clamp((age - s.wind - delay) / Math.max(s.hit - s.wind, 0.05))
      placement(b, s, s.to, side * spread, 1 + Math.cos(i * 5) * spread, 0)
      a.lerpVectors(p, b, Math.max(0, t - 0.29))
      b.lerpVectors(p, b, Math.max(0.025, t))
      span(m, f, a, b, width * fade(u))
      Object.assign(f, { k: u, sway: 0, rise, core: 1, hot: 1.08, alpha: fade(u, 0.04, 0.69) })
      f.tone.set(tone)
      f.edge.set(edge)
    })
  }
  sparks(s, tone, 'burst', Math.min(1.77, s.radius), 0.72, 1)
}

function smash(s) {
  gather(s, { hand: effectHand(s), size: 0.51 })
  swing(s, { y: 1.41, r: 2.42, tilt: 1.51, from: s.wind * 0.48, to: s.hit + 0.19 })
  boom(s, s.to, s.radius, { dirt: 0.83, dome: 0.17 })
}
function cyclone(s) { whirlwind(s, s.color, s.attack.high ?? 1.05, s.attack.count ?? 5) }
function kick(s) {
  strike(s, { height: 0.61 + s.step * 0.39 })
  if (s.step === 2) arcs(s, 'heel', s.color, 0.57)
}
function guardBreak(s) {
  guard(s, s.color, 1.56)
  dash(s, s.color, 0.9, 2)
}

export const common = {
  strike: (s) => strike(s, { height: s.attack.high, reach: s.attack.size }),
  slice(s) {
    strike(s, { height: s.attack.high, reach: s.attack.size ?? 1.15 })
    sparks(s, s.color, 'burst', 1.11 + s.step * 0.16, 0.58, 0.98)
  },
  cleave: smash, twirl: cyclone, kick, counter: guardBreak,
  dash: (s) => dash(s, s.color, s.attack.high ?? 1, s.attack.count || 3),
  blink: (s) => veil(s, s.color),
  rush(s) { trail(s, s.color); strike(s, { reach: 1.54 }); shock(s, s.color, s.radius * 0.69) },
  smash,
  quake(s) { smash(s); ridge(s, { height: 1.61, radial: true, width: 0.61, count: 12 }) },
  wave(s) { crescent(s, s.color, s.attack.tilt, s.attack.size) },
  twinWave(s) { crescent(s, s.color, 0.63); crescent(s, s.color, -0.63, 1, 0.078) },
  guard: (s) => guard(s, s.color, s.attack.size),
  ward: (s) => field(s, { at: 'feet', count: s.attack.points ?? 6, size: s.attack.size ?? 2.41 }),
  mend: (s) => mend(s),
  flurry: (s) => spray(s, { count: s.attack.count || 5, spread: s.attack.spread ?? 0.38 }),
  shot: (s) => spray(s, { count: s.attack.count, width: s.attack.size }),
  lance: (s) => beam(s, { width: s.attack.size ?? 0.13, nerves: !!s.attack.electric }),
  rail: (s) => rail(s, s.color, s.attack.edge, s.attack.size, !!s.attack.electric),
  bolt: (s) => volley(s, { count: s.attack.count ?? 1 + s.step, size: s.attack.size ?? 0.21, spread: 0.47 }),
  volley(s) {
    volley(s, { count: s.attack.count || 7, size: s.attack.size || 0.29, spread: 0.65, rise: 0.56 })
    sparks(s, s.color)
  },
  storm(s) { gather(s, { size: 0.41 }); lightning(s, s.color, s.attack.count ?? 5) },
  shock(s) {
    // Compress two sleeves of wind round the moving fist before releasing
    // the broad expanding fronts. Leave the target clear until impact.
    for (const side of [-1, 1]) {
      s.put('ring', s.wind * (side < 0 ? 0.04 : 0.28), s.wind + 0.026, (u, _, m, f) => {
        placement(m.position, s, s.release ?? s.hand, 0, 0, (1 - u) * side * 0.32)
        m.rotation.set(pi / 2 + (1 - u) * side * 0.61, s.yaw, side * u * pi, 'YXZ')
        m.scale.setScalar(0.13 + 0.59 * (1 - u) ** 2)
        Object.assign(f, { k: u, alpha: 0.78 * fade(u, 0.23, 0.8) })
        f.tone.set(side < 0 ? light : s.color)
      })
    }
    gather(s, { size: 0.27 })
    pressure(s, s.color, s.attack.high, s.attack.count)
    sparks(s, s.color)
  },
  snare(s) { bind(s, { count: s.attack.count || 5, width: s.attack.size ?? 0.062, wave: 0.62 }) },
  bind(s) { bind(s, { count: s.attack.count ?? 2, width: s.attack.size, flat: 0.91, wave: 0.21 }) },
  scatter(s) { fall(s, { rock: s.attack.rock, count: s.attack.count, from: s.attack.lift, size: s.attack.size }) },
  ice(s) { ridge(s, { height: s.attack.high, wall: !!s.attack.wall, radial: !!s.attack.radial }) },
  flower(s) { mend(s); petals(s, s.to, s.radius * 0.85, s.wind * 0.8, { tone: s.color, high: 0.53 }) },
  spell(s) { seal(s, s.color, 'feet', 1.7); rail(s, s.color, light, s.attack.size ?? 0.22) },
  burst(s) {
    aura(s, effectHand(s), 0.45, s.color)
    volley(s, { size: 0.62, rise: 0.31 })
    boom(s, s.to, s.radius, { dirt: 0.46 })
  },
  flame(s) {
    volley(s, { count: 3, size: 0.34, spread: 0.34 })
    flame(s, { radius: s.radius * 0.72, dark: !!s.attack.dark })
    boom(s, s.to, s.radius, { dirt: 0.13, dome: 0.3 })
  },
  pillar(s) { seal(s, s.color); pillar(s, { width: 0.36 * s.radius, height: s.attack.high || 11 }); sparks(s, s.color) },
  inferno(s) {
    seal(s, s.color, 'to', s.radius)
    pillar(s, { height: 12, width: s.radius * 0.38, alpha: 0.66 })
    flame(s, { radius: s.radius * 0.79, dark: !!s.attack.dark })
    boom(s, s.to, s.radius)
  },
}

export function sphere(s, { tone = s.color, edge = '#0e091e', radius = s.radius * 0.75,
  at = 'to', high = radius * 0.72, from = 0.05, until = s.hit + 0.24, alpha = 0.95 } = {}) {
  s.put('eclipse', from, until, (u, _, m, f) => {
    m.position.copy(s[at])
    m.position.y += high
    m.rotation.y = u * 2
    m.scale.setScalar(Math.max(0.002, radius * fade(u, 0.49, 0.74)))
    Object.assign(f, { k: u, seed: s.seed, spin: 13, alpha: fade(u, 0.12, 0.86) * alpha })
    f.tone.set(tone)
    f.edge.set(edge)
  })
}
export function whirl(s, tone = s.color, height = 0.071, radius = s.radius) {
  s.put('swirl', 0, s.end, (u, _, m, f) => {
    m.position.copy(s.to)
    m.position.y += height
    m.rotation.set(-pi / 2, 0, -u * 3.3)
    m.scale.setScalar(Math.max(0.005, radius * 2.53 * fade(u, 0.29, 0.74)))
    Object.assign(f, { k: 0.41 + 0.35 * u, alpha: 0.79 * fade(u, 0.13, 0.75) })
    f.tone.set(tone)
  })
}
export function auraBurst(s, tone = s.color, edge = light) {
  aura(s, 'hand', 0.32, tone)
  aura(s, 'off', 0.32, tone)
  arcs(s, 'feet', tone, 1.21, s.wind * 0.24, s.hit + 0.39)
  pillar(s, { tone, target: 'feet', height: 3.69, width: 0.97, alpha: 0.51, from: 0.12 })
  boom(s, s.to, s.radius, { tone, edge, dirt: 0.23, dome: 0.33 })
}

export function marksman(s) {
  const { count = 1, size = 0.021, spread = 0.14 } = s.attack
  // A glint catches the sight on the two long braces. Muzzle light and
  // tracers still start only on firing.
  if (s.wind > 0.5) {
    s.put('glow', s.wind * 0.29, s.wind * 0.74, (u, _, m, f) => {
      m.position.copy(s.tip)
      s.face(m)
      m.scale.setScalar(0.118)
      f.alpha = 0.63 * fade(u, 0.47, 0.56)
      f.tone.set(light)
    })
  }
  spray(s, { count, width: size, spread })
  for (let i = 0; i < count; i++) {
    const t = s.wind + i * 0.023
    s.put('glow', t, t + 0.062, (u, _, m, f) => {
      m.position.copy(s.release ?? s.hand)
      s.face(m)
      m.scale.setScalar(0.58 - 0.37 * u)
      f.tone.set(s.color)
      f.alpha = fade(u, 0.06, 0.21) * 0.71
    })
  }
  if (s.attack.slot) shock(s, s.color, 0.88 + 0.079 * count)
}

export function throwTool(s, id, { size = 1, turns = 1, height = 1,
  side = 0, rise = 1, from = s.wind, end = s.hit, pitch = 0, roll = 0,
  origin = effectHand(s), offset = 0 } = {}) {
  s.prop(id, from, end + 0.17, (u, age, m) => {
    const t = clamp((age - from) / Math.max(0.05, end - from))
    a.lerpVectors(s.release ?? s[origin], up(s.to, height), t)
    const arc = Math.sin(t * pi)
    placement(m.position, s, a, side * arc + offset * t, arc * rise, 0)
    m.rotation.set(pitch, s.yaw + turns * pi * 2 * t, roll, 'YXZ')
    m.scale.setScalar(size * fade(u, 0.07, 0.85))
  })
}
