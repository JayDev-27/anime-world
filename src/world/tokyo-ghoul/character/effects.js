import { Vector3 } from 'three'
import { boom, fade, petals, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { dash, placement, shock, span, sparks, strike, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { pressure, veil } from '../../../shared/combat/cast-elements.js'
import { mend, throwTool } from '../../../shared/combat/cast-common.js'

const target = new Vector3(), source = new Vector3(), edge = '#481329'

function arms(s) {
  if (!s.limbs) s.limbs = Array.from({ length: 4 }, () => s.from.clone().setY(s.from.y + 1.22))
}
function lashes(s, count, { curl = 0.5, cross = false, circle = 0, low = false, offset = 0 } = {}) {
  arms(s)
  for (let i = 0; i < count; i++) {
    const start = s.wind * (0.14 + i * 0.091)
    const index = (i + offset) % 4
    const side = index % 2 ? 1 : -1
    const high = (index < 2 ? 1.43 : 0.74) * (low ? 0.67 : 1)
    s.put('tendril', start, s.hit + 0.41, (u, age, m, f) => {
      const progress = smooth(age, start, s.hit) * (1 - smooth(age, s.hit + 0.09, s.hit + 0.41))
      const phase = i * pi * 2 / count + 2 * pi * u * 1.53
      const reach = circle ? Math.sin(phase) * circle : 0.17 * Math.sin(phase)
      const x = circle ? Math.cos(phase) * circle : side * (cross ? 0.96 - u * 2.11 : 0.27)
      const origin = s.limbs[index]
      placement(target, s, circle ? s.feet : s.to, x, high + 0.22 * Math.sin(phase), reach)
      target.lerp(origin, 1 - progress)
      const r = Math.max(0.001, 0.109 * fade(u, 0.16, 0.89))
      span(m, f, origin, target, r, r * 0.84)
      Object.assign(f, { k: u, alpha: fade(u, 0.04, 0.94), sway: curl * fade(u, 0.24, 0.85),
        rise: side * 0.18, spin: 4.35 + curl * 1.55, seed: index * 1.57 })
      f.tone.set(s.color)
      f.edge.set(edge)
    })
  }
  sparks(s, s.color, 'burst', Math.min(2.79, s.radius), 0.63, 0.92)
  shock(s, s.color, 1.17)
}

function wing(s, size = 1) {
  arms(s)
  s.prop('ukaku-wing', 0.01, s.hit + 0.56, (u, _, m) => {
    m.position.copy(s.limbs[0])
    m.rotation.set(0.15, s.yaw - 0.45 + u * 0.75, -0.32 + 0.75 * Math.sin(u * 5.6), 'YXZ')
    m.scale.setScalar(Math.max(0.01, size * fade(u, 0.23, 0.68)))
  })
}
function feathers(s, n) {
  wing(s, n > 8 ? 1.29 : 1)
  for (let i = 0; i < n; i++) {
    const t = s.wind + (i % 6) * 0.029
    s.put('tendril', t, s.hit + (i % 6) * 0.029 + 0.078, (u, _, m, f) => {
      const k = i / n - 0.5
      const a = source
      placement(a, s, s.limbs[0], -0.64 + k, 0.32 + 0.81 * k, -0.16)
      placement(target, s, s.to, s.radius * 0.81 * k, 1.1 + 0.43 * Math.sin(i * 7), -k)
      const p = Math.min(1, u * 1.27)
      a.lerp(target, Math.max(0, p - 0.18))
      target.lerpVectors(a, target, Math.min(1, 0.19 / Math.max(0.01, 1 - p)))
      span(m, f, a, target, 0.068, 0.047)
      Object.assign(f, { k: u, sway: 0, spin: 5.6, alpha: fade(u) })
      f.tone.set(s.color)
      f.edge.set('#8a1638')
    })
  }
  sparks(s, s.color, 'shards', s.radius * 0.81)
}
function shell(s) {
  arms(s)
  for (const i of [0, 1]) {
    s.prop('chimera-panel', 0.04, s.end, (u, _, m) => {
      m.position.copy(s.limbs[i])
      m.rotation.set(0, s.yaw + (i ? -1 : 1) * 0.91 * fade(u, 0.47, 0.62), 0, 'YXZ')
      const k = Math.max(0.01, fade(u, 0.23, 0.69))
      m.scale.set(i ? k : -k, k, k)
    })
  }
  shock(s, s.color, 1.51)
}
function radio(s) {
  for (let i = 0; i < 4; i++) {
    s.put('ring', 0.042 + i * 0.092, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.position.y += 0.08 + i * 0.14
      m.scale.setScalar((0.33 + 0.21 * i) * s.radius)
      Object.assign(f, { k: u, alpha: fade(u) })
      f.tone.set(s.color)
    })
  }
}
function reaper(s, turns = 5) {
  s.hold('quinque-jason', 0, s.hit + 0.27)
  whirlwind(s, s.color, 1.05, turns)
  sparks(s, s.color, 'shards', 2.83)
}

export const effects = {
  rake: (s) => lashes(s, s.step === 2 ? 2 : 1, { offset: s.step + 2, cross: true, curl: 0.24 }),
  thrust: (s) => lashes(s, 2, { curl: 0.27 }),
  bindFour: (s) => lashes(s, 4, { curl: 0.79, cross: true }),
  fangs(s) { trail(s, s.color); lashes(s, 2, { cross: true, curl: 0.57 }) },
  centipede(s) { lashes(s, 4, { circle: 4.63 }); whirlwind(s, s.color, 1.03, 5) },
  feathers: (s) => feathers(s, 6),
  wingbeat(s) { wing(s); dash(s, s.color, 1.19, 4); sparks(s, s.color, 'shards', 1.83) },
  rain(s) {
    wing(s)
    for (let j = 0; j < 13; j++) {
      const k = j * 2.39996, r = Math.sqrt(j / 13) * s.radius * 0.85
      s.put('tendril', s.wind + j * 0.018, s.hit + j * 0.021 + 0.07, (u, _, m, f) => {
        placement(m.position, s, s.to, Math.cos(k) * r, 9 - 8.1 * u, Math.sin(k) * r)
        m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
        Object.assign(f, { k: u, wide: 0.11, size: 0.078, len: 1.38, sway: 0, alpha: fade(u) })
        f.tone.set(s.color)
        f.edge.set(edge)
      })
    }
    sparks(s, s.color, 'shards')
  },
  blossom: (s) => feathers(s, 14),
  getaway(s) { trail(s, s.color); sparks(s, '#c6ae95', 'rubble', 1.8) },
  flare(s) {
    s.put('glow', s.wind * 0.59, s.hit + 0.45, (u, _, m, f) => {
      m.position.lerpVectors(s.hand, s.to, Math.min(1, u * 1.57))
      m.position.y += 1.11 * Math.sin(pi * u)
      m.scale.setScalar(0.3 + 0.79 * smooth(u, 0.42, 0.59))
      s.face(m)
      f.alpha = fade(u, 0.13, 0.57) * 0.75
      f.tone.set(s.color)
    })
    sparks(s, s.color)
  },
  radio,
  rescue(s) { radio(s); mend(s) },
  drill(s) { dash(s, s.color); pressure(s, '#eebfff', 1.03, 4) },
  rose(s) { dash(s, s.color, 1.21, 5); petals(s, s.to, s.radius, s.hit, { tone: s.color }) },
  bat(s) { swing(s, { r: 2.71, from: 0.18, to: s.hit + 0.28 }); boom(s, s.to, s.radius, { dirt: 0.21 }) },
  knife(s) {
    for (const left of [true, false]) s.hold('scorpion-knife', 0, s.hit + 0.22, left)
    strike(s)
  },
  knives(s) {
    s.hold('scorpion-knife', 0, s.wind)
    for (let i = -2; i <= 2; i++) throwTool(s, 'scorpion-knife', { turns: 2, side: i * 0.42, offset: i * 0.63 })
    sparks(s, s.color)
  },
  turn(s) { s.hold('scorpion-knife', 0, s.hit + 0.19); dash(s, s.color, 1.12, 3) },
  reaper: (s) => reaper(s),
  dance: (s) => reaper(s, 8),
  shell,
  chimera(s) { shell(s); lashes(s, 2, { low: true, cross: true, offset: 2 }) },
  hunt(s) { veil(s, s.color); lashes(s, 2, { low: true, cross: true }) },
  feast(s) { lashes(s, 4, { circle: 4.17, low: true, curl: 0.83 }); sparks(s, s.color, 'shards', 3.76) },
}
