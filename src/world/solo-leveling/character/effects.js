import { boom, fade, gather, petals, pi, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, beam, dash, flame, pillar, placement, shock, sparks, strike, volley, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { bind, fall, pressure, veil } from '../../../shared/combat/cast-elements.js'
import { auraBurst, crescent, guard, whirl } from '../../../shared/combat/cast-common.js'
import { converge } from '../../../shared/combat/cast-flight.js'
import { arise } from './army.js'

const cyan = '#6cf7ff', gold = '#ffda74', orange = '#ff9128'
function authority(s) {
  aura(s, 'hand', 0.41, s.color)
  bind(s, { count: 4, width: 0.031, wave: 1.02, hot: 0.69 })
  converge(s, { tone: '#604c46', radius: s.radius * 0.84, orbit: s.radius * 0.86,
    twist: 1.98, from: 0.02, lift: 1.34, size: 0.39, count: 10, kind: 'rock',
    tail: false, origin(v, i) {
      const a = i * 2.4
      return placement(v, s, s.to, s.radius * Math.cos(a), 0.13, s.radius * Math.sin(a))
    } })
  sparks(s, s.color)
  shock(s, s.color, s.radius, 0.87)
}
function reinforce(s) {
  if (s.attack.hero !== 'thomas-andre') return
  for (const left of [true, false]) {
    s.hold('raid-fist', 0, s.hit + 0.48, left, false, 1.57)
    arcs(s, left ? 'off' : 'hand', gold, 0.45, 0, s.hit + 0.13)
  }
}
function burst(s, y = 0.9) {
  aura(s, 'hand', 0.42, gold)
  shock(s, gold, s.radius * 0.78, y)
  boom(s, s.to, s.radius, { dirt: 0.71, dome: 0.26 })
}
function plume(s, count, radius, height) {
  for (let i = 0; i < count; i++) s.put('flame', 0.13 + (i % 3) * 0.045, s.end, (u, _, m, f) => {
    const a = i * 2 * pi / count + u * 4.9
    const r = radius * (1.16 - 0.87 * u)
    placement(m.position, s, s.to, r * Math.cos(a), u * height * 0.28, r * Math.sin(a))
    Object.assign(f, { k: u, size: 0.77, rise: height * (0.1 + 0.89 * u), spread: 0.68,
      seed: i + s.seed, alpha: fade(u, 0.24, 0.61) * 0.77 })
    f.tone.set(i % 2 ? orange : s.color)
    f.edge.set('#c41928')
  })
}
export const effects = {
  arise, authority,
  knives(s) {
    aura(s, s.step === 0 ? 'otherTip' : 'tip', 0.14, s.step === 0 ? cyan : '#ef4e45', 0, s.hit + 0.16)
    strike(s, { tone: s.step === 1 ? '#ef4e45' : s.color, reach: 0.93 })
  },
  stealth(s) { veil(s, s.color); strike(s, { edge: cyan, reach: 1.22 }) },
  multicut(s) {
    for (const hand of ['tip', 'otherTip']) aura(s, hand, 0.23, hand === 'tip' ? '#ed423f' : cyan, 0, s.hit + 0.21)
    whirlwind(s, s.color, 1.21, 6)
    dash(s, '#994bfa', 0.95, 3)
    sparks(s, cyan, 'shards')
  },
  shine(s) { aura(s, 'tip', 0.21, gold); crescent(s, gold, 0.62) },
  dance(s) {
    whirlwind(s, gold, 1.28, 6)
    petals(s, s.to, 3.47, s.hit - 0.17, { tone: s.color, high: 0.64 })
  },
  pierce(s) { aura(s, 'tip', 0.23, gold); dash(s, gold, 1.17, 4); strike(s, { tilt: 0.05, reach: 1.32 }) },
  finale(s) {
    aura(s, 'hand', 0.41, gold)
    swing(s, { r: 2.91, tilt: 1.46, y: 1.16, from: 0.53, to: s.hit + 0.21 })
    pillar(s, { tone: gold, height: 5.3, alpha: 0.56, width: 1.07 })
    petals(s, s.to, s.radius, s.hit - 0.12, { tone: s.color, high: 0.72 })
    boom(s, s.to, s.radius, { dirt: 0.19, dome: 0.24 })
  },
  bash(s) { trail(s, s.color); guard(s, s.color, 1.47); shock(s, gold, 2.79) },
  crest(s) {
    aura(s, 'tip', 0.29, s.color)
    dash(s, cyan, 1.57, 2)
    strike(s, { reach: 1.74, tilt: -1.21 })
  },
  gloom(s) { aura(s, 'tip', 0.34, cyan); crescent(s, '#503696', 1.19, 1.23); crescent(s, cyan, 1.29, 0.96, 0.06) },
  descent(s) {
    aura(s, 'tip', 0.53, cyan)
    swing(s, { r: 3.69, tilt: 1.51, from: 0.48, to: s.hit + 0.17 })
    pillar(s, { tone: cyan, width: 1.24, height: 7.43, alpha: 0.63 })
    boom(s, s.to, s.radius, { tone: '#4f33bb', edge: cyan })
  },
  rake(s) {
    for (let i = 0; i < 3; i++) swing(s, { r: 1.73, tilt: s.step % 2 ? 0.69 : -0.93,
      y: 1.16 + i * 0.11, from: 0.026, to: s.hit + 0.23, back: !!(s.step % 2) })
    sparks(s, s.color, 'burst', 1.51)
  },
  poison(s) { dash(s, s.color); strike(s, { height: 0.98, tilt: -0.1 }); sparks(s, s.color, 'burst', 1.36) },
  wingRush(s) { trail(s, s.color); whirlwind(s, s.color, 1.51, 4); sparks(s, cyan, 'shards') },
  roar(s) { arcs(s, 'eye', s.color, 1.23); pressure(s, s.color, 1.47, 6); boom(s, s.to, s.radius, { dome: 0.46 }) },
  lightBody(s) { auraBurst(s, gold); arcs(s, 'eye', s.color, 1.23) },
  reinforce(s) { reinforce(s); auraBurst(s) },
  piledriver(s) { reinforce(s); burst(s, 0.43) },
  finalFist(s) { reinforce(s); burst(s, 0.23); fall(s, { lift: true, count: 10, size: 0.49 }) },
  cinders(s) { volley(s, { count: s.step + 1, spread: 0.31, size: 0.21 }); flame(s, { radius: 0.78 }) },
  fireLance(s) { beam(s, { width: 0.14, edge: gold }); flame(s, { radius: 1.43 }) },
  fireWall(s) {
    gather(s, { size: 0.56 })
    for (let i = -3; i <= 3; i++)
      s.put('flame', s.wind * 0.51 + 0.059 * Math.abs(i), s.end, (u, _, m, f) => {
        placement(m.position, s, s.to, i * 0.87, 0, 0.65)
        Object.assign(f, { k: u, rise: 2.86, spread: 0.54, size: 0.78, seed: s.seed + i, alpha: fade(u) })
        f.tone.set(s.color)
        f.edge.set('#9a2238')
      })
  },
  tornado(s) { plume(s, 6, 1.62, 6.1); whirl(s, orange); pillar(s, { tone: gold, height: 4.71, width: 0.68 }) },
  furnace(s) {
    gather(s, { size: 0.63 })
    plume(s, s.attack.count, s.radius * 0.92, 7.14)
    pillar(s, { tone: orange, height: 9.1, width: 1.83, alpha: 0.64 })
    boom(s, s.to, s.radius, { dirt: 0.43, dome: 0.49 })
  },
}
