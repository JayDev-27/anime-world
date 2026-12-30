import { Vector3 } from 'three'
import { boom, clamp, fade, gather, petals, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, beam, dash, flame, pillar, placement, seal, shock, span, sparks,
  strike, up, volley, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { bind, fall, field, pressure, rail, ridge, veil } from '../../../shared/combat/cast-elements.js'
import { auraBurst, crescent, guard, lightning, mend, sphere, whirl } from '../../../shared/combat/cast-common.js'
import { charge, converge, stream, trace } from '../../../shared/combat/cast-flight.js'
import { read } from './grimoire-effects.js'

const green = '#87e996', white = '#f5fff2', depth = '#170d27', red = '#d93244', blue = '#2079b4'
const sides = [-1, 1]
const a = new Vector3(), b = new Vector3()

function wing(s, dark) {
  s.prop(dark ? 'dark-wing' : 'wind-wing', 0.03, s.hit + 0.72, (u, age, m) => {
    placement(m.position, s, s.eye, dark ? -0.07 : 0.07, -0.19, -0.24)
    m.rotation.y = s.yaw
    m.scale.setScalar(1.26 * fade(u, 0.18, 0.79))
    m.pose(age, fade(u, 0.36, 0.78))
  })
  for (let j = 0; j < 3; j++) {
    const t = j * 0.14
    s.put('petals', t, s.hit + 0.51, (u, _, m, f) => {
      placement(m.position, s, s.eye, dark ? -0.78 : 0.78, 0.19, -0.39)
      Object.assign(f, { k: u, spin: 7, size: 0.071, spread: 0.87, rise: 1.21,
        drop: 2.63, hot: 0.13, alpha: 0.84 * fade(u), seed: s.seed + j })
      f.tone.set(dark ? depth : green)
      f.edge.set(dark ? red : white)
    })
  }
}
function tide(s, size, at = 'to') {
  field(s, { tone: s.color, edge: '#3586cf', size, high: 0.76, at, count: 5 })
  for (const side of sides) s.put('swirl', 0.08, s.end, (u, _, m, f) => {
    m.position.copy(up(s[at], 0.51 + u))
    m.rotation.set(pi / 2.23, u * 3, side * 0.28, 'YXZ')
    m.scale.setScalar(2.06 * size * fade(u, 0.31, 0.81))
    Object.assign(f, { k: u, seed: side, spin: 11 * side, alpha: 0.56 * fade(u) })
    f.tone.set(side < 0 ? '#a5efff' : s.color)
    f.edge.set(blue)
  })
}

function bloom(s, size, at = 'to', side = 0, h = 0.3, forward = 0) {
  s.prop('flower-face', 0.017, s.end, (u, age, m) => {
    placement(m.position, s, s[at], side, h + 0.31 * smooth(u, 0, 0.24), forward)
    m.rotation.set(at === 'to' ? -1.38 : 0.04, s.yaw, 0.17 + u * 1.29, 'YXZ')
    m.scale.setScalar(size * fade(u, 0.19, 0.79))
    m.pose(fade(u, 0.36, 0.81), age * 8.2)
  })
}
function clock(s, radius, high, rotate = 1, sky = false) {
  const base = sky ? s.at(s.span * 0.55) : s.to
  s.prop('clover-dial', 0.025, s.end, (u, age, m) => {
    const extending = fade(u, 0.32, 0.72)
    // Turn the dial toward the third-person camera as the view settles.
    // Keep its lowest tick clear of the floor throughout the rotation.
    const settle = sky ? smooth(age, s.wind * 0.91, s.hit + 0.12) : 0
    const tilt = sky ? pi * (0.36 - settle * 0.22) : -0.23
    const h = sky ? 0.26 + Math.max(high - 1.74 * settle, radius * Math.cos(tilt)) * extending : high
    m.position.copy(up(base, h))
    m.rotation.set(tilt, s.yaw, 0, 'YXZ')
    m.scale.setScalar(radius * extending)
    m.pose(rotate * (age < s.hit ? age * 1.43 : 1.43 * s.hit + (age - s.hit) * 0.023))
  })
  seal(s, s.color, 'to', radius * 1.19, 0.05, s.end, 12)
  shock(s, s.color, radius * 1.21)
}
function pool(s) {
  for (const at of ['from', 'to']) s.put('eclipse', 0, s.end, (u, _, m, f) => {
    const r = (at === 'to' ? s.radius : 1.23) * fade(u, 0.17, 0.73)
    m.position.copy(up(s[at], 0.022))
    m.scale.set(r, 0.16, r)
    m.rotation.y = u * 5
    Object.assign(f, { k: u, spin: 11, alpha: fade(u, 0.16, 0.74) })
    f.tone.set(s.color)
    f.edge.set('#0e0819')
  })
}
function skein(s, n = 5, lift = 0.41) {
  bind(s, { tone: s.color, edge: '#ffe5ff', width: 0.017, count: n, wave: lift })
}
const spells = {
  ironBlade(s) { aura(s, 'tip', 0.18, red); strike(s, { reach: 1.71 }); sparks(s, red, 'burst', 1.18) },
  blackSlash(s) { arcs(s, 'tip', red, 0.69); crescent(s, s.color, -0.93, 1.34); sparks(s, red, 'shards') },
  blackHurricane(s) {
    whirlwind(s, s.color, 1.08, 7)
    flame(s, { at: 'feet', from: 0.09, until: s.hit + 0.53, dark: true, edge: depth, radius: 2.37 })
    whirl(s, red)
  },
  blackMeteor(s) {
    wing(s, true)
    dash(s, s.color)
    flame(s, { dark: true, edge: depth, radius: 2.23 })
    boom(s, s.to, s.radius, { dome: 0.17 })
  },
  divider(s) {
    wing(s, true)
    s.put('tether', 0.12, s.hit + 0.25, (u, _, m, f) => {
      const extend = 1.03 + 1.94 * fade(u, 0.52, 0.77)
      span(m, f, s.hand, a.lerpVectors(s.hand, s.tip, extend), 0.27 * fade(u), 0.08)
      Object.assign(f, { k: u, alpha: fade(u), seed: s.seed, spin: 11, sway: 0.064, hot: 0.13 })
      f.tone.set(depth)
      f.edge.set(red)
    })
    trail(s, red)
    swing(s, { r: 4.23, tilt: 1.39, from: s.wind * 0.71, to: s.hit + 0.19 })
    fall(s, { size: 0.51, count: 12, lift: true })
  },
  breeze(s) { crescent(s, green, s.step % 2 ? -0.96 : 0.89, 0.46 + 0.083 * s.step) },
  tornado(s) {
    whirl(s, green, 0.11)
    for (let i = 0; i < 4; i++) s.put('streamers', 0.12 + i * 0.071, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.rotation.set(-pi / 2, s.yaw + i * pi / 2 + u * 5.71, 0, 'YXZ')
      Object.assign(f, { k: u, spread: 2.31, size: 0.107, len: 6.4 * smooth(u, 0, 0.37),
        spin: 13, rise: 1.77, sway: 1.04, alpha: fade(u, 0.13, 0.73) })
      f.tone.set(green)
      f.edge.set('#176d57')
    })
    pillar(s, { height: 5.87, width: 0.77, alpha: 0.37 })
    shock(s, green, s.radius)
  },
  sylph(s) { wing(s, false); auraBurst(s, green); whirl(s, green) },
  spiritStorm(s) { wing(s, false); rail(s, green, white, 0.32); stream(s, { edge: '#2f9568', size: 0.19 }) },
  zephyr(s) {
    wing(s, false)
    s.hold('zephyr-edge', 0.04, s.hit + 0.26)
    whirlwind(s, s.color, 1.41, 5)
    petals(s, s.to, s.radius, s.hit, { tone: white, edge: green })
  },
  drops(s) { volley(s, { count: 1 + s.step, size: 0.21, rise: 0.51, spread: 0.39 }); sparks(s, s.color, 'shards', 1.12) },
  lair(s) { guard(s, s.color, 1.41); tide(s, 1.87, 'feet') },
  cradle(s) { tide(s, s.radius); bind(s, { count: 2, width: 0.11, edge: blue }) },
  roar(s) {
    gather(s, { hand: 'palms', size: 0.43 })
    s.put('water', s.wind * 0.57, s.hit + 0.26, (u, age, m, f) => {
      const t = smooth(age, s.wind * 0.57, s.hit)
      placement(m.position, s, s.from, 0.84 * (1 - t), 0.46 + 0.73 * t, 0.73)
      b.copy(up(s.to, 0.64 + 2.57 * Math.sin(t * pi)))
      m.lookAt(b)
      Object.assign(f, { k: 1.12, sway: 0.92, alpha: fade(u, 0.21, 0.82), size: 0.78 * smooth(u, 0, 0.36),
        len: Math.max(0.12, m.position.distanceTo(b) * t) })
      f.tone.set(blue)
      f.edge.set('#cafaff')
    })
    whirl(s)
    sparks(s, s.color, 'shards')
  },
  valkyrie(s) {
    s.prop('water-spear', 0.026, s.hit + 0.32, (u, age, m) => {
      m.position.copy(s.hand)
      m.rotation.set(0.17 * Math.cos(u * pi), s.yaw, age * 18, 'YXZ')
      m.scale.setScalar(fade(u, 0.17, 0.81))
    })
    trail(s, s.color)
    for (const side of sides)
      swing(s, { tone: s.color, back: side > 0, r: 1.81, from: 0.21, to: s.hit + 0.14, tilt: 0.71 * side })
    sparks(s, s.color, 'shards')
    shock(s, s.color, 3.51)
  },
  yamiBlade(s) { aura(s, 'tip', 0.19, s.color); strike(s, { reach: 1.33 }); sparks(s, depth, 'shards', 1.38) },
  shadowCut(s) { crescent(s, s.color, 0.29); stream(s, { tone: depth, edge: '#685790', size: 0.124 }) },
  hole(s) {
    sphere(s, { edge: '#0c0317', high: 1.52, radius: 1.61, until: s.end - 0.15 })
    converge(s, { kind: 'rock', tone: '#5f4473', orbit: 2.7, high: 1.52, lift: 1.07,
      twist: 2.4, from: 0.05, end: s.hit + 0.21, count: 11, tail: false,
      origin: (v, i) => placement(v, s, s.to, 4.7 * Math.cos(i * 2.4), 0.11, 4.7 * Math.sin(i * 2.4)) })
    shock(s, s.color, 2.7)
  },
  thrust(s) {
    trail(s, s.color)
    sphere(s, { at: 'tip', radius: 0.38, high: 0 })
    beam(s, { width: 0.19, hand: 'tip', edge: depth, from: s.wind * 0.71 })
    pressure(s, s.color, 1.16)
  },
  rupture(s) {
    sphere(s, { at: 'tip', radius: 0.24, high: 0 })
    crescent(s, s.color, -1.12, 1.72)
    for (let i = 0; i < 2; i++)
      trace(s, [-3.43, 6.43, -2.17], [2.47, -1.13, 2.19], { tone: i ? white : depth,
        edge: s.color, width: i ? 0.024 : 0.33, from: s.wind - 0.04 + i * 0.021, until: s.end - i * 0.13 })
    sparks(s, s.color, 'shards')
  },
  electric(s) {
    arcs(s, s.step === 1 ? 'off' : 'hand', s.color, 0.39)
    strike(s, { edge: '#328ce8', reach: 0.97 })
    sparks(s, s.color, 'burst', 0.97)
  },
  boots(s) {
    for (const foot of ['heel', 'toe']) {
      arcs(s, foot, s.color, 0.47)
      aura(s, foot, 0.15, '#c7ffff', 0, s.hit + 0.13)
    }
    dash(s, s.color, 0.29, 4)
    swing(s, { tone: s.color, tilt: -0.27, y: 1.1, r: 1.61 })
    shock(s)
  },
  claw(s) {
    for (const hand of ['hand', 'off']) {
      arcs(s, hand, s.color, 0.43)
      aura(s, hand, 0.18, white, 0, s.hit + 0.13)
    }
    dash(s, blue, 1.12, 5)
    for (let i = -1; i <= 1; i++)
      trace(s, [-1.11, 2.1 + i * 0.17, -0.36], [1.72, i * 0.18, 0.38],
        { from: s.wind * 0.79, width: 0.066, sway: 0.093, edge: white })
    lightning(s, s.color, 2, 2.8)
  },
  ballLightning(s) {
    arcs(s, 'hand', s.color, 0.61)
    charge(s, { size: 0.43, edge: '#c2efff', growth: 1.64, lift: 0.42, spin: 17 })
    arcs(s, 'to', blue, 2.3, s.hit - 0.07, s.end)
    boom(s, s.to, s.radius, { edge: white, dome: 0.28 })
  },
  lightningBody(s) {
    for (const at of ['eye', 'hand', 'off', 'toe', 'heel'])
      arcs(s, at, s.color, 0.63, 0.03, s.hit + 0.21)
    auraBurst(s, s.color)
    dash(s, blue, 0.83, 6)
    lightning(s, s.color, 4)
    pressure(s, white, 0.41, 3)
  },
  pitch(s) {
    charge(s, { size: 0.133 + s.step * 0.039, lift: 0.27, edge: '#ffec78', growth: 1.22 })
    sparks(s, s.color, 'burst', 0.85)
  },
  explosive(s) {
    charge(s, { size: 0.47, edge: '#ffcf35', high: 0.61, lift: 2.31, growth: 1.42 })
    flame(s, { radius: 1.8 })
    boom(s, s.to, s.radius, { dirt: 0.41, crater: 0.47 })
  },
  vanishPitch(s) {
    s.put('plasma', 0, s.hit + 0.14, (u, age, m, f) => {
      const t = clamp((age - s.wind) / (s.hit - s.wind))
      const hide = 1 - smooth(t, 0.21, 0.32) + smooth(t, 0.68, 0.78)
      m.position.lerpVectors(s.release ?? s.hand, up(s.to, 0.9), t)
      placement(m.position, s, m.position, -1.61 * Math.sin(pi * t), 1.39 * Math.sin(pi * t), 0)
      m.scale.setScalar(0.41 * fade(u, 0.16, 0.91) * hide)
      m.rotation.y = s.yaw + 6 * u
      Object.assign(f, { k: u, spin: 17, seed: s.seed, alpha: hide })
      f.tone.set(s.color)
      f.edge.set('#ffdf70')
    })
    flame(s, { radius: 1.13 })
    sparks(s, s.color)
  },
  scattershot(s) {
    aura(s, 'hand', 0.37, s.color, 0.09, s.wind + 0.12)
    converge(s, { kind: 'plasma', tone: '#ed4314', edge: '#ffb519', radius: 5.6, count: 9, size: 0.43, lift: 4.82,
      twist: 2.72, orbit: 2.94, high: 0.49 })
    flame(s, { radius: 2.11 })
    boom(s, s.to, s.radius, { dome: 0.18, crater: 0.57 })
  },
  chain(s) {
    aura(s, 'hand', 0.23, red, 0, s.hit + 0.13)
    s.prop('soul-link', 0.12, s.end, (u, age, m) => {
      const t = smooth(age, s.wind * 0.28, s.hit) * (1 - smooth(u, 0.83, 1))
      m.position.copy(s.hand)
      b.copy(up(s.to, 1.1))
      m.lookAt(b)
      m.pose(s.hand.distanceTo(b) * t, age, (0.38 + 0.83 * (1 - t)) * t)
      m.scale.setScalar(fade(u, 0.13, 0.92))
    })
    seal(s, red, 'to', s.radius, s.wind * 0.61, s.end, 6)
    flame(s, { radius: 0.92 })
  },
  vine(s) {
    bind(s, { count: 1, width: 0.029, wave: 0.12, edge: '#3f873f' })
    charge(s, { size: 0.104, edge: '#ffffb0', lift: 0.08 })
  },
  chart(s) {
    bloom(s, 1.03, 'feet', 0.23, 0.62, 0.69)
    seal(s, s.color, 'to', s.radius, s.wind * 0.62, s.end, 9)
    for (let i = 0; i < 8; i++) {
      const r = s.radius * (0.54 + Math.sin(i * 1.77) * 0.29)
      const x = r * Math.cos(i * 2.4), z = r * Math.sin(i * 2.4)
      trace(s, [x, 0.06, z], [x, 0.53 + r * 0.36, z], { width: 0.044, until: s.end, tone: green })
    }
  },
  cradleBloom(s) {
    bloom(s, 1.93, 'to', 0, -0.15)
    mend(s, green, '#fff5af')
    petals(s, s.to, s.radius, s.wind * 0.6, { tone: '#ffe8c3', edge: green })
  },
  blossomCannon(s) {
    bloom(s, 0.86, 'palms', 0, -0.25, 0.33)
    beam(s, { hand: 'palms', edge: '#ffffcc', width: 0.34 })
    stream(s, { origin: 'palms', tone: green, edge: '#ffffba', size: 0.16 })
    sparks(s, white)
  },
  robe(s) {
    for (let i = 0; i < 3; i++) {
      const t = i * pi * 2 / 3
      bloom(s, 1.43, 'to', 1.97 * Math.cos(t), -0.09, 1.97 * Math.sin(t))
    }
    mend(s, s.color, '#ffef9f')
    field(s, { edge: green, high: 1.64, count: 7, size: s.radius * 0.67 })
    petals(s, s.to, s.radius, s.wind * 0.4, { tone: '#fff5aa', edge: green })
  },
  seconds(s) {
    const a = pi * s.step * 0.47
    volley(s, { count: 1, size: 0.172 })
    trace(s, [0, 1, 0], [Math.sin(a), 1 + Math.cos(a), 0],
      { width: 0.041, from: s.hit - 0.073, until: s.hit + 0.26 })
  },
  stasis(s) { clock(s, 1.42, 1.52); sphere(s, { radius: 1.24, high: 1.43, edge: '#805e33', alpha: 0.32 }) },
  rewind(s) { clock(s, 1.83, 2.14, -1); mend(s, s.color, white) },
  hourglass(s) {
    clock(s, 2.13, 1.94)
    converge(s, { size: 0.186, high: 1.94, twist: 2.17, count: 12, orbit: 2.26,
      origin: (v, i) => placement(v, s, s.to, 3.43 * Math.sin(i * pi / 6), 1.93, 3.43 * Math.cos(i * pi / 6)) })
    sphere(s, { radius: 2.11, high: 1.94, edge: '#81452a', alpha: 0.28 })
  },
  timeSky(s) {
    gather(s, { hand: 'hand', size: 0.49 })
    clock(s, 5.46, 5.35, -1, true)
    pillar(s, { target: 'to', height: 8.1, width: 1.47, alpha: 0.23 })
    sparks(s, s.color, 'shards', s.radius, 5.31)
  },
  shadeClaws(s) {
    for (let i = 0; i < 3; i++)
      swing(s, { tone: i === 1 ? depth : s.color, r: 1.37 + i * 0.07, tilt: (s.step === 1 ? -1 : 1) * 0.71,
        y: 0.93 + i * 0.16, from: s.wind * 0.32, to: s.hit + 0.24 })
    sparks(s, depth, 'shards', 1.3)
  },
  corridor(s) { pool(s); veil(s, s.color) },
  hunting(s) {
    aura(s, 'palms', 0.23, s.color)
    pool(s)
    ridge(s, { count: 13, height: 3.94, width: 0.81, radial: true, tone: depth })
    bind(s, { tone: depth, edge: s.color, wave: 0.49, width: 0.09, count: 4 })
  },
  canis(s) {
    pool(s)
    dash(s, depth)
    for (const side of sides) s.put('tendril', 0.07, s.hit + 0.27, (u, age, m, f) => {
      const t = smooth(age, 0.07, s.hit)
      placement(a, s, s.from, side * (0.33 + t * 1.47), 0.21, t * s.span * 0.53)
      placement(b, s, s.to, side * 0.25, 0.67 + 1.24 * t, 0.51)
      b.lerp(a, 1 - t)
      span(m, f, a, b, 0.31 * fade(u), 0.21)
      Object.assign(f, { k: u, sway: 0.38, spin: 8, seed: side, alpha: 0.94 * fade(u) })
      f.tone.set(depth)
      f.edge.set(s.color)
    })
    pressure(s, s.color, 1.24, 3)
  },
  equus(s) {
    pool(s)
    for (const side of sides) s.prop('shadow-hoof', 0.07, s.end, (u, age, m) => {
      const t = smooth(age, s.wind * 0.51, s.hit)
      placement(m.position, s, s.to, side * 0.79, 0.79 + (1 - t) * 3.21, side * 0.26)
      m.rotation.set(pi / 2 - (1 - t) * 0.57, s.yaw, 0, 'YXZ')
      m.scale.setScalar(fade(u, 0.18, 0.77))
    })
    fall(s, { lift: true, tone: '#464258', size: 0.44, count: 11 })
    boom(s, s.to, s.radius, { dirt: 0.63, crater: 0.64 })
  },
  threads(s) { skein(s, 2 + s.step, 0.27) },
  tie(s) {
    skein(s)
    field(s, { tone: s.color, size: 0.91, high: 1.17, count: 5, edge: white })
  },
  threadSwing(s) {
    skein(s, 2, 0.17)
    trail(s, s.color)
    swing(s, { tilt: -1.24, r: 2.31, y: 1.16, from: s.wind * 0.76, to: s.hit + 0.24 })
    shock(s)
  },
  web(s) {
    skein(s, 3, 0.18)
    const corner = (i, r) => [r * Math.cos(i * pi / 3), 1.57 + r * Math.sin(i * pi / 3) * 0.68, 0]
    for (let i = 0; i < 6; i++) {
      const from = s.wind * 0.68 + 0.021 * i
      trace(s, [0, 1.57, 0], corner(i, 2.91), { from, until: s.end, width: 0.021 })
      for (const r of [1.13, 2.41])
        trace(s, corner(i, r), corner(i + 1, r), { from: from + 0.088 * r, until: s.end, width: 0.022 })
    }
  },
  rouge(s) {
    const until = s.end - 0.07
    s.prop('thread-cat', 0.061, until, (u, age, m) => {
      const t = smooth(u, 0, 0.56)
      const angle = u * 2.17 * pi - 0.69
      a.lerpVectors(s.feet, s.to, t)
      placement(m.position, s, a, Math.cos(angle) * 1.21, 0.011 + 0.52 * Math.sin(u * pi) ** 6, Math.sin(angle) * 1.21)
      m.rotation.y = s.yaw - angle
      m.scale.setScalar(1.2 * fade(u, 0.13, 0.88))
      m.pose(age * 19)
    })
    skein(s, 3, 0.39)
    mend(s, red, s.color)
    seal(s, s.color, 'to', 1.86, 0.13, until, 6)
  },
}

export const effects = Object.fromEntries(Object.entries(spells).map(([id, perform]) => [id, (s) => {
  if (s.attack.slot) read(s)
  perform(s)
}]))
