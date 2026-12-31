import { fade, gather, pi, smooth } from '../../../shared/combat/strokes.js'
import { arcs, aura, dash, shock, sparks, strike, up, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { bind, field, ridge } from '../../../shared/combat/cast-elements.js'
import { converge, saucer } from '../../../shared/combat/cast-flight.js'

const bone = '#fff8da'
export const recruitEffects = {
  riftFist(s) {
    const hand = s.step === 1 ? 'off' : 'hand'
    aura(s, hand, 0.16, '#593777', 0, s.hit + 0.13, 1)
    strike(s, { reach: 0.74, edge: '#f8c7ff', height: s.step === 2 ? 1.31 : 1.08 })
    if (s.step === 2) arcs(s, hand, '#c084ff', 0.94)
  },
  woodSprigs(s) {
    aura(s, 'hand', 0.18, '#adcc72')
    ridge(s, { height: 2.61, width: 0.37, count: 13 })
    ridge(s, { tone: '#866448', height: 1.74, width: 0.23, count: 9, side: 0.71 })
  },
  kamuiFold(s) {
    aura(s, 'eye', 0.082, '#ff4346')
    bind(s, { hand: 'eye', edge: '#352140', width: 0.027, wave: 0.12, count: 2 })
    // The outer lips contract into the same point at different rates.
    for (let i = 0; i < 3; i++) {
      s.put('swirl', 0.04 + i*0.045, s.end, (u, age, m, f) => {
        const radius = smooth(age, 0, s.hit) * (1 - smooth(u, 0.43 + i*0.06, 0.94))
        m.position.copy(up(s.to, 1.12))
        m.rotation.set(pi / 2 - 0.24*i, s.yaw, i*2.09 + 3*u, 'YXZ')
        m.scale.setScalar(0.01 + radius * s.radius * (1 - i*0.24))
        Object.assign(f, { k: u, spin: -12, seed: i, alpha: 0.79 * fade(u) })
        f.tone.set(i === 1 ? s.color : '#2c183f')
        f.edge.set('#c998ff')
      })
    }
    shock(s, s.color, 2.1)
  },
  boneShots(s) {
    gather(s, { hand: 'off', size: 0.12, tone: bone })
    converge(s, { origin: 'off', count: 5, radius: 0.84, lift: 0.26, twist: 0.9, size: 0.11 })
    sparks(s, bone, 'burst', 1.7)
  },
  camellia(s) {
    aura(s, 'tip', 0.122, bone, 0, s.hit + 0.17)
    whirlwind(s, bone, 1.02, 6)
  },
  clematis(s) {
    aura(s, 'tip', 0.16, bone)
    dash(s, s.color, 1.07, 2)
    for (let i = 0; i < 3; i++) {
      s.put('ring', i*0.06, s.hit + 0.19, (u, _, m, f) => {
        m.position.lerpVectors(s.hand, s.tip, u)
        m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
        m.scale.setScalar(0.01 + 0.29 * (1-u))
        f.tone.set(bone)
        Object.assign(f, { k: u, alpha: fade(u) })
      })
    }
  },
  boneFern(s) {
    aura(s, 'off', 0.21, bone)
    ridge(s, { count: 9, width: 0.34, height: 2.2 })
    ridge(s, { count: 19, width: 0.48, height: 4.5, radial: true })
  },
  scalpel(s) {
    aura(s, 'hand', 0.15, s.color)
    saucer(s, s.color, { tilt: -0.22, size: 0.81 })
    shock(s)
  },
  snakeHands(s) {
    bind(s, { count: 4, width: 0.098, flat: 0.91, wave: 0.49, hot: 0.13, edge: '#fbe4b6' })
    field(s, { count: 2, size: 0.78, high: 1 })
  },
  nerveStrike(s) {
    aura(s, 'hand', 0.19, s.color)
    dash(s, s.color, 1.2, 1)
    arcs(s, 'hand', '#bfffef', 0.64, 0.1, s.hit + 0.3)
    field(s, { count: 4, size: 1.4, high: 1.02 })
  },
}
