import { boom, fade, gather, palmStorm, pi, swing, trail } from '../../../shared/combat/strokes.js'
import {
  arcs, aura, beam, dash, flame, shock, sparks, strike, volley, whirlwind,
} from '../../../shared/combat/cast-strokes.js'
import { bind, fall, pressure, ridge, veil } from '../../../shared/combat/cast-elements.js'

function jets(s, hands = false) {
  for (const at of hands ? ['hand', 'off'] : ['heel', 'toe']) {
    flame(s, { at, tone: s.color, edge: '#ffffff', from: 0, until: s.hit,
      radius: hands ? 0.55 : 0.37, alpha: 0.67 })
    s.put('tether', 0.02, s.hit, (u, _, m, f) => {
      m.position.copy(s[at])
      m.rotation.set(0.21, s.yaw + pi, 0, 'YXZ')
      Object.assign(f, { len: 1.85 * fade(u), wide: 0.068, size: 0.067, alpha: fade(u),
        hot: 1.64, sway: 0.04, k: u })
      f.tone.set('#ffffff')
      f.edge.set(s.color)
    })
  }
}
const kick = (s) => {
  arcs(s, 'heel', s.color, 1.19)
  dash(s, s.color, 1.06, 4)
}
const jet = (s) => {
  jets(s, s.attack.hero === 'katsuki-bakugo')
  dash(s, s.color, 0.82)
}
export const schoolEffects = {
  sparks(s) {
    arcs(s, s.step === 1 ? 'toe' : 'heel', s.color, 0.52)
    strike(s, { height: 0.61 + s.step * 0.34 })
  },
  pressure(s) {
    gather(s, { tone: s.color, size: 0.4 })
    pressure(s, s.color)
    sparks(s, s.color)
  },
  tendril: (s) => bind(s, { tone: '#081722', edge: '#26ffc1', width: 0.066, flat: 1, wave: 0.49 }),
  electricity: kick,
  smash(s) {
    palmStorm(s, { tone: s.color, arcs: 1.1 })
    pressure(s, '#d2ffe6', 1, 5)
    boom(s, s.to, s.radius, { tone: s.color, dirt: 0.61 })
  },
  blast(s) {
    strike(s)
    flame(s, { at: s.step === 1 ? 'off' : 'hand', from: 0.08, radius: 0.5 })
    sparks(s, '#ffb241', 'burst', 1.51)
  },
  pierce: (s) => beam(s, { tone: '#ff8c24', width: 0.12 }),
  flash(s) {
    gather(s, { size: 0.66 })
    boom(s, s.to, s.radius, { dirt: 0, crater: 0, dome: 0.32 })
    sparks(s, '#fff897')
  },
  jet(s) {
    if (s.attack.slot) return jet(s)
    jets(s)
    strike(s, { height: 0.68 + s.step * 0.33 })
  },
  inferno(s) {
    jets(s, true)
    whirlwind(s, '#ffc71f')
    flame(s)
    sparks(s, '#ff9d3d', 'rubble')
  },
  thermal(s) {
    if (s.step !== 1) {
      aura(s, 'hand', 0.24, '#91e5ff')
      sparks(s, s.color, 'shards', 1.41)
    } else flame(s, { at: 'off', from: 0.04, radius: 0.58, tone: '#ff7237' })
    strike(s, { tone: s.step !== 1 ? s.color : '#ff7430' })
  },
  glacier(s) {
    aura(s, 'hand', 0.36, s.color)
    ridge(s, { side: -0.44 })
    ridge(s, { height: 3.1, count: 7, wall: true, width: 1.63 })
  },
  fire(s) {
    flame(s, { at: 'off', from: 0, until: s.wind, radius: 0.43 })
    volley(s, { count: 3, size: 0.42, spread: 0.4, hand: 'off' })
    flame(s)
  },
  frostStep(s) {
    trail(s, s.color)
    ridge(s, { side: 0.51, height: 1.09, count: 8 })
    shock(s)
  },
  heatwave(s) {
    flame(s, { at: 'off', from: 0, radius: 1.09 })
    ridge(s, { radial: true, height: 2.3, tone: '#b4ecff' })
    boom(s, s.to, s.radius, { tone: '#ff9151', dirt: 0, crater: 0 })
    flame(s, { from: s.hit, radius: s.radius * 0.62 })
  },
  bubble(s) {
    aura(s, s.step === 1 ? 'off' : 'hand', 0.17, s.color, 0, s.hit + 0.28, 1)
    strike(s)
  },
  orbit: (s) => fall(s, { count: 6, from: 4.7, lift: true, size: 0.34 }),
  comet(s) {
    s.hold('steel-beam', 0.04, s.hit + 0.29)
    swing(s, { r: 3.3, tilt: -0.17, from: 0.28, to: s.hit + 0.23 })
    sparks(s, '#e0d0c7', 'rubble')
    shock(s)
  },
  rain: (s) => fall(s, { count: 8, from: 6, rock: '#988b9e' }),
  meteors: (s) => fall(s, { count: 16, from: 12, lift: true, size: 0.69 }),
  turbine(s) {
    jets(s)
    kick(s)
  },
  exhaust: jet,
  flare(s) {
    jets(s)
    dash(s, s.color, 1.38, 2)
    sparks(s, '#c6fdff')
  },
  turbo(s) {
    jets(s)
    arcs(s, 'toe', s.color, 1.36)
    whirlwind(s, s.color, 0.87, 7)
  },
  impact: (s) => strike(s),
  crosscut(s) {
    dash(s, s.color, 1.21, 2)
    for (const tilt of [-0.78, 0.78])
      swing(s, { tilt, r: 2.47, from: 0.41, to: s.hit + 0.22 })
  },
  funnel: (s) => whirlwind(s, s.color, 1.24, 8),
  crater(s) {
    gather(s, { size: 1.14 })
    pressure(s, '#b7cbff')
    boom(s, s.to, s.radius, { dirt: 1.12, dome: 0.61 })
    sparks(s, '#ffc244', 'burst', s.radius * 1.35, 1.24, 0.81, s.hit + 0.19)
  },
  cloth: (s) => bind(s, { width: 0.107, wave: 0.58, flat: 0.1 }),
  scarf(s) {
    bind(s, { width: 0.13, wave: 0.62, flat: 0.08, sweep: 2.42 })
    dash(s)
  },
  snare: (s) => bind(s, { count: 7, width: 0.116, sweep: 2.7, wave: 1.58, flat: 0.12 }),
  erase(s) {
    aura(s, 'eye', 0.15, '#ff1334')
    beam(s, { hand: 'eye', width: 0.019, scatter: 0 })
    bind(s, { tone: '#b8acb0', width: 0.1, flat: 0.11 })
  },
  splash(s) {
    strike(s, { height: 0.68 + s.step * 0.32 })
    sparks(s, '#73d9ef', 'burst', 1.15)
  },
  tongue: (s) => bind(s, { count: 1, edge: '#ab3547', width: 0.064, flat: 0.87, wave: 0.09 }),
  sweep: (s) => bind(s, { count: 1, edge: '#aa4052', width: 0.059, flat: 0.83, wave: 0.2, sweep: 4 }),
  mist: (s) => veil(s, s.color),
  surge(s) {
    trail(s, s.color)
    sparks(s, '#7bd3f2', 'shards', 3.1, 1.38)
    boom(s, s.to, s.radius, { dirt: 0, crater: 0, dome: 0.35 })
  },
}
