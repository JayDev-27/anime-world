import { recruitEffects } from './recruit-effects.js'
import { Vector3 } from 'three'
import { socket } from '../../../shared/cast/anchors.js'
import { sides, tau } from '../../../shared/cast/sculpt.js'
import { boom, clamp, fade, gather, petals, pi, shockwave, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, beam, dash, flame, pillar, placement, seal, shock, span, sparks, strike,
  up, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { field, pressure } from '../../../shared/combat/cast-elements.js'
import { charge, stream } from '../../../shared/combat/cast-flight.js'
import { mend, throwTool, whirl } from '../../../shared/combat/cast-common.js'
import { desert, nara } from './terrain-effects.js'

const a = new Vector3(), b = new Vector3()
const ice = '#c3f4ff', white = '#fffce6', blue = '#4b7eff'

function mouth(s, scale, jaw = 1) {
  socket(s, 'mouth', 'head', 0, -0.067 * scale * jaw, 0.096 * scale)
  gather(s, { tone: '#fd642c', edge: white, size: 0.16, hand: 'mouth' })
}
function footwork(s, tone, lift) {
  const left = s.step === 1
  aura(s, left ? 'toe' : 'heel', 0.16, tone, 0.01, s.hit + 0.14)
  strike(s, { tone, height: lift, tilt: [-0.28, 0.27, 1.02][s.step] })
}
function gentle(s) {
  for (const side of ['hand', 'off']) aura(s, side, 0.103 + s.step * 0.021, s.color, 0, s.hit + 0.08)
}
function knots(s, tone, target, turns, radius, from, until) {
  for (const sign of sides) {
    s.put('helix', from, until, (u, _, m, f) => {
      const height = 1 + Math.sin(u * pi)
      const r = radius * fade(u, 0.24, 0.74)
      span(m, f, s[target], up(s[target], height), 0.041 * fade(u), 0.024)
      Object.assign(f, { k: u, seed: sign * pi * 0.5, spin: turns * tau, sway: r,
        hot: 0.13, fan: turns * 2, alpha: fade(u, 0.13, 0.9) })
      f.tone.set(tone)
      f.edge.set(white)
    })
  }
}

export const effects = {
  ...desert, ...nara, ...recruitEffects,
  kunaiEdge(s) {
    aura(s, 'tip', 0.11, ice, 0, s.hit + 0.08)
    strike(s, { tone: '#86b7f3', reach: 0.72, tilt: [0.43, -0.54, 1.06][s.step] })
  },
  emberGlobe(s) {
    mouth(s, 1.111)
    charge(s, { hand: 'mouth', high: 1.27, edge: '#ffcc63', size: 0.058, lift: 0.45, growth: 24 })
    stream(s, { origin: 'mouth', tone: '#ffe06c', edge: '#ee4a1d', size: 0.077,
      from: s.wind, spin: 19, spread: 0.61, sway: 0.06, high: 1.27 })
    flame(s)
    boom(s, s.to, s.radius, { edge: '#ffa437', dirt: 0.51, flash: 0.55 })
  },
  phoenixVolley(s) {
    mouth(s, 1.111)
    for (let i = -2; i <= 2; i++) {
      const side = i * 1.41, rise = 2.44 - Math.abs(i) * 0.88
      const from = s.wind + Math.abs(i) * 0.042
      throwTool(s, 'shuriken', { size: 2.21, turns: 4, origin: 'mouth', from, side,
        rise, roll: i * 0.35, offset: i * 0.35 })
      s.put('flame', from, s.hit + 0.14, (u, age, m, f) => {
        const t = clamp((age - from) / (s.hit - from))
        const wave = Math.sin(t * pi)
        a.lerpVectors(s.release ?? s.mouth, up(s.to, 1), t)
        placement(m.position, s, a, wave * side + i * 0.35 * t, rise * wave - 0.16, 0)
        Object.assign(f, { rise: 0.42, spread: 0.33, size: 0.36, alpha: 0.77 * fade(u), seed: i })
        f.tone.set('#ff5e19')
        f.edge.set('#ffcb3e')
      })
    }
    flame(s, { radius: 2.39 })
    sparks(s, s.color, 'shards')
  },
  dancingLion(s) {
    for (const [i, foot] of ['toe', 'heel'].entries()) {
      const t = s.wind * (0.29 + i * 0.31)
      aura(s, foot, 0.16, ice, t, t + 0.47)
      swing(s, { tone: ice, tilt: i ? -1.36 : 1.31, back: !!i,
        from: t, to: t + 0.51, r: 1.78, y: 1.21 + 0.58 * i })
    }
    boom(s, s.to, s.radius, { tone: '#ffdb9e', dirt: 0.47, dome: 0.14, flash: 0.26 })
  },
  blueCurrent(s) {
    charge(s, { hand: 'off', tone: '#448cf9', edge: '#dcfeff', high: 1.11,
      size: 0.23, spin: 24, growth: 3 })
    arcs(s, 'off', s.color, 1.73, 0.04, s.hit + 0.17)
    arcs(s, 'off', '#334bfb', 1.08, s.wind * 0.49, s.hit + 0.31)
    trail(s, blue)
    shock(s, ice, 1.41)
    sparks(s, blue, 'shards', 2.86, 1.58, 1.13)
  },
  softPalm(s) {
    gentle(s)
    if (s.step === 2) shock(s, s.color, 1.42)
    else strike(s, { tone: s.color, reach: 0.59 })
  },
  airPalm(s) {
    gentle(s)
    pressure(s, s.color, 1.17, s.attack.hand === 'off' ? 4 : 6)
    charge(s, { edge: '#edf6ff', size: 0.21, growth: 2.48, alpha: 0.49 })
  },
  silkDome(s) {
    gentle(s)
    field(s, { tone: '#9693f5', at: 'feet', size: 2.17, count: 8, high: 0.39 })
    for (let i = 0; i < 9; i++) {
      swing(s, { r: 2.17, y: 0.61, back: i % 2 > 0, tilt: 0.33 * i,
        from: 0.09 + 0.054 * i, to: s.hit + 0.31 + 0.034 * i })
    }
    sparks(s, ice, 'burst', s.radius, 0.93, 0.36)
  },
  pointChain(s) {
    seal(s, '#63ebca', 'to', s.radius, 0, s.end, 8)
    for (const hand of ['off', 'hand']) aura(s, hand, 0.133, ice, 0, s.hit + 0.14)
    const start = s.wind * 0.14
    s.prop('palm-grid', start, s.hit + 0.34, (u, age, m) => {
      const t = (age - start) / (s.hit - start)
      placement(a, s, s.feet, 0, 1.19 * s.scale, 0.69 * s.scale)
      m.position.lerpVectors(a, up(s.to, 1.11), smooth(t, 0.46, 1))
      m.rotation.set(0, s.yaw, 0.12 * Math.sin(11 * age))
      m.pose(t)
    })
    for (let i = 0; i < 6; i++) {
      const t = start + i * (s.hit - start) / 6
      swing(s, { from: t, to: t + 0.24, back: i % 2 !== 0,
        y: 1.03 + 0.19 * Math.sin(i), tilt: 0.38 * Math.cos(i * 3.6), r: 0.93 })
    }
    shock(s, '#73dced', 1.54)
  },
  lionFists(s) {
    for (const sign of sides) {
      const hand = sign < 0 ? 'hand' : 'off'
      const end = s.hit + 0.43
      s.prop('blue-mane', 0.01, end, (u, age, m) => {
        const bite = smooth(age, 0.13, s.wind * 0.79) * (1 - smooth(age, s.wind, end))
        const thrust = smooth(age, s.wind, s.hit + 0.18)
        placement(a, s, s[hand], sign * 0.089, -0.064, 0.083)
        placement(b, s, s.to, sign * 0.23, 1.12, 0.16)
        m.position.lerpVectors(a, b, thrust)
        m.scale.setScalar((0.89 + 0.36 * bite) * fade(u, 0.23, 0.88))
        m.rotation.set(-0.13, s.yaw + sign * (0.31 - 0.39 * bite), 0)
        m.pose(age, bite)
      })
      flame(s, { tone: blue, edge: ice, at: hand, high: -0.073, radius: 0.39,
        from: 0, until: end, alpha: 0.47 })
    }
    shock(s, blue, 2.18)
    sparks(s, ice, 'shards', 2.44, 1.15)
  },
  heavenSpin(s) {
    whirlwind(s, s.color, 0.72, 7)
    knots(s, ice, 'feet', 2.7, 2.95, 0.11, s.hit + 0.56)
    field(s, { tone: blue, at: 'feet', size: 2.91, count: 8, high: 0.14 })
  },
  wallWave(s) {
    pressure(s, ice, 1.21, 7)
    for (const sign of sides) {
      charge(s, { hand: sign < 0 ? 'hand' : 'off', size: 0.24, side: sign * 1.13,
        growth: 6, alpha: 0.47, high: 1.14 })
      swing(s, { tone: ice, r: 2.32, tilt: sign * 1.07, y: 1.16, back: sign < 0,
        from: s.wind * 0.7, to: s.hit })
    }
    boom(s, s.to, s.radius, { tone: ice, dirt: 0.45, dome: 0.39, crater: 0 })
  },
  knuckleImpact(s) {
    strike(s, { reach: 0.72 })
    if (s.step === 2) boom(s, s.to, 1.61, { dirt: 0.41, dome: 0.07 })
  },
  blossomCrater(s) {
    charge(s, { size: 0.163, high: 0.17 })
    petals(s, s.to, 3.54, s.hit - 0.09, { high: 0.71 })
    boom(s, s.to, s.radius, { dirt: 1.58, flash: 0.53, dome: 0.37 })
  },
  axeHeel(s) {
    swing(s, { from: 0.29, to: s.hit + 0.04, y: 1.27, tilt: -1.48, r: 1.94 })
    aura(s, 'heel', 0.25, s.color, 0.27, s.wind)
    boom(s, s.to, s.radius, { dirt: 1.57, dome: 0.25, flash: 0.32 })
  },
  medicalPalm(s) {
    aura(s, 'hand', 0.27, '#49ff9b')
    mend(s)
  },
  healingSlug(s) {
    mend(s, '#4fefa8', ice)
    for (let i = 0; i < 4; i++) {
      const angle = i * tau / 3
      const target = s.at(s.span + (i ? 3.4 * Math.cos(angle) : 0.67),
        i ? 3.4 * Math.sin(angle) : 0)
      s.prop('healing-slug', s.wind * 0.39 + 0.17 * i, s.end, (u, age, m) => {
        const t = smooth(u, 0.02, 0.43)
        m.position.lerpVectors(s.to, target, t)
        m.rotation.set(0, s.yaw + (i ? angle : 2.39), 0)
        m.scale.setScalar((i ? 0.68 : 1.97) * fade(u, 0.31, 0.84))
        m.pose(age + i, Math.sin(pi * t))
      })
    }
    petals(s, s.to, s.radius, s.hit, { tone: '#8fffce', edge: ice })
  },
  sageBrawl(s) {
    strike(s, { reach: 0.9, tone: '#fdc59f' })
    sparks(s, s.color, 'burst', 0.93, 0.27, 0.81)
  },
  spiralPalm(s) {
    charge(s, { size: 0.32, growth: 2.43, spin: -22 })
    aura(s, 'hand', 0.26, ice)
    trail(s, ice)
    shock(s, blue, 1.86)
    whirl(s, s.color, 0.18)
  },
  needleMantle(s) {
    gather(s, { hand: 'palms', size: 0.21 })
    s.prop('needle-burst', s.wind * 0.39, s.end, (u, age, m) => {
      placement(m.position, s, s.feet, 0, 1.21, -0.17)
      m.rotation.set(0, s.yaw, 0)
      m.pose(u)
    })
    sparks(s, white, 'shards', 3.2, 0.37, 1.23)
  },
  oilBomb(s) {
    mouth(s, 1.075, 1.105)
    stream(s, { tone: '#58281a', edge: '#ffc643', origin: 'mouth', sway: 0.11, size: 0.091,
      spread: 0.63, from: s.wind * 0.87, high: 0.37, rise: 0.36 })
    beam(s, { hand: 'mouth', width: 0.22, scatter: 0.11, edge: '#ffdf67', high: 0.38,
      from: s.wind + 0.074, until: s.hit + 0.139 })
    flame(s, { tone: '#ff6623', radius: 3.97 })
    pillar(s, { height: 5.7, width: 1.53, from: s.hit - 0.05, alpha: 0.57 })
    boom(s, s.to, s.radius, { dome: 0.33, flash: 0.44 })
  },
  roofToad(s) {
    seal(s, '#e79139', 'to', s.radius * 0.81, 0, s.end, 8)
    gather(s, { hand: 'hand', size: 0.57 })
    flame(s, { tone: '#c0b199', edge: white, radius: 3.06, high: 6.5, from: s.wind - 0.46,
      until: s.hit - 0.17, alpha: 0.42 })
    s.prop('toad', s.wind - 0.31, s.end, (u, age, m) => {
      const t = clamp((age - s.wind + 0.31) / (s.hit - s.wind + 0.31))
      const squash = Math.sin(pi * clamp((age - s.hit) / 0.41))
      m.position.copy(s.to)
      m.position.y += (1 - t * t) * 5.87
      m.rotation.set(0.24 * (t - 1), s.yaw + 1.39 + 0.98 * t, -0.21 * (1 - t), 'YXZ')
      m.scale.set(1 + 0.17 * squash, 1 - 0.27 * squash, 1 + 0.17 * squash)
        .multiplyScalar(Math.max(0.001, 1.14 * fade(u, 0.12, 0.87)))
    })
    boom(s, s.to, s.radius, { tone: '#e39d52', dirt: 1.39, dome: 0.28, flash: 0.51 })
    flame(s, { tone: '#c4c1b9', edge: white, radius: 3.8, from: s.end - 0.38, alpha: 0.27 })
  },
  leafKicks(s) { footwork(s, white, [0.41, 0.91, 1.46][s.step]) },
  leafSpin(s) {
    whirlwind(s, '#87de74', 0.82, 3)
    aura(s, 'heel', 0.13, white, 0.14, s.wind + 0.09)
    petals(s, s.to, 2.77, s.hit - 0.21, { tone: '#9ea939', edge: '#387642', high: 0.37 })
  },
  risingWind(s) {
    dash(s, s.color, 0.87, 1)
    swing(s, { r: 1.93, y: 1.18, tilt: 1.54, from: 0.17, to: s.wind + 0.17 })
    pillar(s, { tone: ice, height: 3.17, width: 0.69, alpha: 0.48, from: s.hit - 0.13 })
  },
  lotusDrop(s) {
    for (const side of sides) {
      const wrist = side < 0 ? 'hand' : 'off'
      s.put('helix', 0.01, s.hit + 0.36, (u, age, m, f) => {
        const spread = smooth(u, 0.01, 0.22) * (1 - smooth(u, 0.81, 1))
        const land = smooth(age, s.hit * 0.58, s.hit)
        placement(b, s, s.feet, side * 0.24, 2.84 - 2.7 * land, 0.91)
        span(m, f, s[wrist], b, spread * 0.069, spread * 0.009)
        Object.assign(f, { k: u, seed: side * 1.57, sway: spread * 0.49, spin: 2.1 * tau,
          hot: 0, fan: 8, alpha: fade(u) })
        f.tone.set(white)
        f.edge.set('#b5a785')
      })
    }
    shockwave(s, () => up(s.feet, 0.16), s.color, 1.67, s.wind * 0.21)
    boom(s, s.to, s.radius, { dirt: 1.37, dome: 0.24, flash: 0.25 })
  },
  lotusGate(s) {
    flame(s, { tone: '#31ee99', edge: '#9fffda', radius: 1.46, alpha: 0.29, at: 'feet', from: 0,
      until: s.hit + 0.29 })
    arcs(s, 'feet', '#b8ff7e', 1.41, 0.12, 0.71)
    knots(s, '#6effcd', 'feet', 1.71, 0.87, 0.03, s.hit + 0.12)
    trail(s, ice)
    for (let i = 0; i < 5; i++) {
      const start = s.wind * (0.27 + i * 0.118)
      swing(s, { tone: i % 2 ? '#69ffa1' : white, tilt: 0.72 * i, back: !!(i % 2),
        y: 1.27 + i * 0.28, from: start, to: start + 0.31, r: 1.71 })
    }
    boom(s, s.to, s.radius, { dirt: 1.47, dome: 0.27, flash: 0.19 })
  },
}
