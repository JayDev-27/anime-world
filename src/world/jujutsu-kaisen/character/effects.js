import { Vector3 } from 'three'
import { boom, clamp, fade, gather, pi, shockwave, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, beam, dash, flame, pillar, placement, seal, shock, span, sparks, strike, up,
  whirlwind } from '../../../shared/combat/cast-strokes.js'
import { bind, fall, field, pressure, rail } from '../../../shared/combat/cast-elements.js'
import { auraBurst, crescent, guard, lightning, sphere, throwTool, whirl } from '../../../shared/combat/cast-common.js'
import { charge, converge, trace } from '../../../shared/combat/cast-flight.js'
import { grasp } from '../../../shared/combat/hand.js'

const red = '#ff3b50', blue = '#3875fc', white = '#fff8ee', ink = '#100c20'
const water = '#69cfff'
const pair = [-1, 1]
const edgeA = new Vector3(), edgeB = new Vector3()

function night(s, edge = '#050417') {
  s.put('expanse', s.wind * 0.63, s.end, (u, _, m, f) => {
    m.renderOrder = 6
    m.position.copy(s.to)
    m.position.y += 0.72
    m.rotation.y = s.yaw
    m.scale.setScalar(s.radius * (0.21 + 0.93 * smooth(u, 0, 0.37)))
    Object.assign(f, { k: u, alpha: fade(u, 0.21, 0.79) })
    f.tone.set(s.color)
    f.edge.set(edge)
  })
}
function hounds(s, garden = false) {
  for (const side of pair) {
    const from = (garden ? 0.57 : 0.06) + (side + 1) * 0.05
    const end = s.hit + (garden ? 0.84 : 0.42)
    const p = garden ? s.at(s.span + 2, side * s.radius * 0.78) : s.at(0.38, side * 0.95)
    const q = s.at(s.span - 0.78, side * 0.63)
    s.prop(side > 0 ? 'night-paw' : 'day-paw', from, end, (u, age, m) => {
      const t = smooth(age, from + 0.12, s.hit + 0.21)
      const stride = Math.sin((age - from) * 19)
      const leap = smooth(t, 0.51, 0.85) * (1 - smooth(t, 0.92, 1))
      const arc = Math.sin(pi * t)
      const h = 0.1 * (1 - stride) + 0.76 * leap
      m.position.lerpVectors(p, q, t)
      placement(m.position, s, m.position, side * 1.25 * arc, h, 0)
      m.rotation.y = s.yaw + (garden ? -side * (1.83 + t * 0.61) : side * (0.35 - t * 0.91))
      const weight = fade(u, 0.14, 0.77)
      m.scale.set(1, weight, 1).multiplyScalar(1.14 * (0.27 + 0.73 * weight))
      m.pose((age - from) * 19, leap)
    })
  }
  for (const side of pair) swing(s, { tilt: side, r: 2.11, y: 1.27, from: s.hit - 0.11, to: s.hit + 0.24 })
  sparks(s, s.color, 'shards')
}
function lattice(s, n, radius, center, when) {
  for (const sign of pair) {
    for (let j = -n; j <= n; j++) {
      const side = j * radius * 0.71 / n
      const from = when + 0.038 * (j + n) + 0.04 * (sign + 1)
      trace(s, [side - sign * radius, center + radius * 0.76, side * 0.41],
        [side + sign * radius, center - radius * 0.76, -side * 0.41], {
          from, until: from + 0.43, width: n > 2 ? 0.047 : 0.025, edge: ink,
        })
    }
  }
}
function speech(s, count = 4, scale = 0.73) {
  aura(s, 'eye', 0.13, s.color, 0.04, s.wind + 0.03, 1)
  for (let i = 0; i < count; i++) {
    const t0 = s.wind * 0.62 + i * 0.056
    s.put('ring', t0, s.hit + 0.47, (u, age, m, f) => {
      const t = smooth(age, t0, s.hit + 0.089 * i)
      const mouth = s.release ?? s.eye
      m.position.lerpVectors(mouth, up(s.to, 1.17), t)
      m.position.y -= 0.062 * (1 - t)
      m.rotation.set(pi * 0.5, s.yaw, 0, 'YXZ')
      m.scale.setScalar((0.13 + scale * t) * (1 + u * 0.41))
      Object.assign(f, { k: 0.64 + u * 0.31, alpha: fade(u, 0.09, 0.71) })
      f.tone.set(i % 2 ? white : s.color)
    })
  }
  shock(s, s.color, scale * 2)
}
function knuckles(s) {
  for (const left of [true, false]) {
    s.hold('core-fist', 0, s.hit + 0.53, left, false, 1.57)
    arcs(s, left ? 'off' : 'hand', s.color, 0.53)
  }
}

export const effects = {
  fists(s) {
    aura(s, s.step === 1 ? 'off' : 'hand', 0.126, s.color, 0, s.hit + 0.09)
    strike(s, { reach: 0.81 })
  },
  delayed(s) {
    trail(s, s.color)
    strike(s, { height: 0.91 })
    arcs(s, 'hand', s.color, 1.33, s.wind * 0.4, s.hit + 0.34)
    boom(s, s.to, s.radius, { t: s.hit + 0.14, dirt: 0.11, crater: 0, dome: 0.33 })
  },
  blackFlash(s) {
    const grip = s.attack.hand || 'hand'
    gather(s, { hand: grip, edge: red, size: 0.27 })
    sphere(s, { at: grip, radius: 0.23, high: 0, edge: '#08020d' })
    sphere(s, { radius: 1.04, high: 1.16, from: s.hit - 0.08, until: s.hit + 0.37, edge: '#060409' })
    arcs(s, grip, red, 2.1, s.wind * 0.52, s.hit + 0.31)
    for (let i = 0; i < 8; i++) {
      const a = i * pi * 0.25 + 0.28, r = s.radius * (1.3 + 0.38 * (i % 2))
      trace(s, [0, 1, 0], [Math.cos(a) * r, 1.04 + Math.sin(a) * r, 0.81 * Math.cos(4.72 * a)],
        { from: s.hit, until: s.hit + 0.43, edge: '#070619', width: 0.095, sway: 0.24, roll: a })
    }
    sparks(s, red, 'burst', s.radius * 1.15)
    shock(s, red, s.radius)
  },
  soulPunch(s) {
    charge(s, { edge: '#d2faf1', size: 0.33 })
    dash(s, s.color, 1.04, 2)
    field(s, { count: 7, size: 3.15 })
    boom(s, s.to, s.radius, { dome: 0.21, dirt: 0.28 })
  },
  pack(s) { seal(s, s.color, 'from', 1.68, 0, s.hit); hounds(s) },
  nue(s) {
    seal(s, s.color, 'from', 1.63, 0, s.hit)
    s.prop('wing-omen', 0.08, s.hit + 0.59, (u, age, m) => {
      const t = smooth(age, s.wind * 0.37, s.hit)
      m.position.lerpVectors(s.from, s.to, t)
      const sweep = smooth(age, s.hit - 0.14, s.hit + 0.59)
      placement(m.position, s, m.position, 1.2 * Math.sin(t * pi),
        1.12 + 3.54 * fade(u, 0.38, 0.48) + 4.19 * sweep, 3.54 * sweep)
      m.rotation.set(t * 0.54 - sweep * 1.25, s.yaw, Math.sin(t * pi * 2) * 0.29, 'YXZ')
      m.scale.setScalar(fade(u, 0.21, 0.81))
      m.pose(age * 11)
    })
    lightning(s, '#d1b6ff', 5, 6.91)
  },
  flood(s) {
    gather(s, { hand: 'palms', tone: water, size: 0.43 })
    const tip = new Vector3(), target = new Vector3()
    s.prop('river-mask', 0.13, s.hit + 0.61, (u, age, m) => {
      placement(m.position, s, s.from, 1.24, 2.65 + Math.sin(pi * u) * 0.19, 0.39)
      m.rotation.y = s.yaw - Math.atan2(1.24, s.span)
      m.scale.setScalar(1.18 * fade(u, 0.34, 0.82))
      m.pose(age, smooth(age, 0.19, s.wind), tip)
    })
    for (let j = 0; j < 5; j++) s.put('tether', s.wind, s.hit + 0.41, (u, age, m, f) => {
      const a = j * 1.571 + u * 9
      const t = smooth(age, s.wind, s.hit)
      const r = j ? t * 0.63 : 0
      placement(target, s, s.to, Math.cos(a) * r, 0.34, Math.sin(a) * r)
      target.lerp(tip, 1 - t)
      span(m, f, tip, target, (j ? 0.089 : 0.21) * fade(u, 0.13, 0.79))
      Object.assign(f, { k: u, seed: a, spin: 11, hot: 0.37, core: 1, alpha: 0.87 * fade(u),
        sway: j ? 0.17 : 0.043, rise: 1.93 * t })
      f.tone.set(j ? water : '#1a72b6')
      f.edge.set(j ? '#f8fffc' : water)
    })
    whirl(s, water)
    pillar(s, { tone: water, width: 1.87, height: 3.23, from: s.hit - 0.13, alpha: 0.53 })
    sparks(s, water, 'shards', s.radius, 1.1)
  },
  garden(s) {
    s.put('eclipse', 0.01, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.position.y += 0.027
      const r = s.radius * smooth(u, 0, 0.33)
      m.scale.set(r, 0.081, r)
      Object.assign(f, { k: u, alpha: fade(u, 0.16, 0.76), spin: 7 })
      f.tone.set(s.color)
      f.edge.set(ink)
    })
    seal(s, s.color, 'to', s.radius, s.wind * 0.37, s.end, 10)
    hounds(s, true)
    bind(s, { tone: ink, edge: '#8669d9', width: 0.18, count: 4, hand: 'palms', wave: 1.1 })
  },
  nailShot(s) {
    gather(s, { hand: 'tip', size: 0.23 })
    throwTool(s, 'iron-nail', { size: 1.54, turns: 0, rise: 0.13 })
    beam(s, { width: 0.036, hand: 'tip', until: s.hit + 0.11 })
    sparks(s, s.color, 'shards', 1.3)
  },
  resonance(s) {
    s.hold('straw-talisman', 0, s.hit + 0.49, true, false, 1.81)
    aura(s, 'off', 0.23, s.color, 0.07, s.hit, 1)
    bind(s, { count: 2, hand: 'off', width: 0.024, edge: red })
    for (const side of pair)
      trace(s, [1.58 * side, 2.47, 0], [-1.58 * side, 0.07, 0], { edge: red, from: s.hit - 0.13 })
    sparks(s, red, 'shards', 2.71)
  },
  hairpin(s) {
    aura(s, 'tip', 0.17, s.color)
    for (let i = -3; i <= 3; i++)
      throwTool(s, 'iron-nail', { side: i * 0.31, offset: i * 0.69, height: 0.21,
        from: s.wind + 0.024 * Math.abs(i), turns: 0.5, size: 1.77, rise: 2.95, pitch: 1.13 })
    for (let i = 0; i < 3; i++) {
      const p = s.at(s.span, (i - 1) * 1.81)
      boom(s, p, 1.62, { t: s.hit + i * 0.072, tone: i === 1 ? red : s.color, dome: 0.39 })
    }
  },
  infinity(s) {
    aura(s, s.step === 1 ? 'off' : 'hand', 0.19, s.color, 0, s.hit + 0.18, 1)
    guard(s, s.color, 0.68 + s.step * 0.19)
    shock(s, s.color, 1 + s.step * 0.28)
  },
  blue(s) {
    sphere(s, { high: 1.49, radius: 1.38, edge: '#0e114b', until: s.hit + 0.48 })
    converge(s, { kind: 'rock', tail: false, lift: 1, twist: 2.9, orbit: 2.84,
      tone: '#6e727d', from: 0.03, count: 13, high: 1.49,
      origin: (v, i) => placement(v, s, s.to, Math.sin(2.4 * i) * 4.8, 0.14, Math.cos(2.4 * i) * 4.8) })
    bind(s, { count: 2, width: 0.041, wave: 0.39 })
    shock(s, blue, 2.79, 1.4)
  },
  red(s) {
    charge(s, { size: 0.27, growth: 2.73, edge: '#ffe2bc' })
    arcs(s, 'hand', red, 0.47)
    pressure(s, red, 1.19)
    boom(s, s.to, s.radius, { dirt: 0.24, dome: 0.38 })
  },
  purple(s) {
    for (const sign of pair) s.put('plasma', 0.03, s.wind, (u, _, m, f) => {
      placement(m.position, s, s.palms, sign * (1 - smooth(u, 0.31, 1)) * 1.15, 0.06, 0.39)
      m.scale.setScalar(0.43 * fade(u, 0.31, 0.89))
      Object.assign(f, { k: u, alpha: fade(u, 0.17, 0.92), spin: sign * 9 })
      f.tone.set(sign === 1 ? blue : red)
      f.edge.set(white)
    })
    charge(s, { from: s.wind * 0.72, size: 0.68, growth: 3.01, high: 1.47, edge: '#eaa6fc' })
    arcs(s, 'hand', s.color, 0.97, 0.79, s.wind + 0.13)
    boom(s, s.to, s.radius, { dirt: 0.39, dome: 0.44 })
  },
  void(s) {
    gather(s, { size: 0.21, tone: blue })
    night(s)
    sphere(s, { high: 1.67, radius: 1.32, until: s.end, from: s.wind })
    converge(s, { radius: 3.17, twist: 2.53, orbit: 3.41, count: 12,
      size: 0.16, high: 1.67, end: s.end - 0.3 })
    seal(s, s.color, 'to', s.radius, s.wind, s.end, 13)
  },
  dismantle(s) {
    s.put('tether', 0.07, s.wind, (u, _, m, f) => {
      const w = 0.3 * fade(u, 0.55, 0.76)
      placement(edgeA, s, s.hand, -w, -w * 0.79, 0.14)
      placement(edgeB, s, s.hand, w, w * 0.79, 0.14)
      span(m, f, edgeA, edgeB, 0.012)
      Object.assign(f, { k: u, alpha: fade(u), sway: 0, rise: 0, core: 1 })
      f.tone.set(red)
      f.edge.set(white)
    })
    crescent(s, white, 0.67)
    crescent(s, red, -0.93, 1.09, 0.08)
  },
  cleaveMark(s) { trail(s, red); lattice(s, 1, 1.44, 1.23, s.wind * 0.53); sparks(s, red) },
  furnace(s) {
    flame(s, { at: 'hand', from: 0, until: s.wind, radius: 0.71 })
    rail(s, s.color, '#ffbd60', 0.14)
    pillar(s, { from: s.hit, width: 1.53, height: 7.31 })
    flame(s, { edge: red })
    boom(s, s.to, s.radius, { dome: 0.26 })
  },
  shrine(s) {
    const spot = s.at(s.span + 2.72)
    night(s, '#310510')
    seal(s, red, 'to', s.radius, 0.21, s.end, 8)
    s.prop('red-altar', 0.14, s.end, (u, _, m) => {
      m.position.copy(spot)
      m.rotation.y = s.yaw + pi
      m.scale.set(1.39, 1.39 * fade(u, 0.36, 0.81), 1.39)
    })
    lattice(s, 4, 4.95, 2.17, s.hit - 0.24)
    sparks(s, red, 'shards', s.radius)
    shock(s, red, s.radius, 0.17)
  },
  speech(s) { speech(s); bind(s, { hand: 'eye', width: 0.022, wave: 0.73 }) },
  spiritArm(s) {
    aura(s, 'off', 0.27, s.color)
    sphere(s, { high: 1.91, radius: 1.29 })
    grasp(s, 'vow-palm', { high: 1.45, distance: 1.89, lift: -3.64, size: 5.11, pitch: 0.37, drift: 2.52 })
    boom(s, s.to, s.radius, { dirt: 0.32, dome: 0.28 })
  },
  love(s) {
    grasp(s, 'vow-palm', { at: 'from', side: -1.02, reach: -0.31, high: 1.77, distance: 0.36,
      lift: -0.73, size: 3.86, pitch: -0.18, curl: 0.36, around: pi })
    rail(s, s.color, white, 0.47, true)
    boom(s, s.to, s.radius, { dirt: 0.23, dome: 0.41 })
  },
  vault(s) { aura(s, 'tip', 0.21, s.color); trail(s, s.color); strike(s, { reach: 1.74, tilt: 1.15 }) },
  parry(s) { guard(s, s.color, 1.43); strike(s, { reach: 1.43, tilt: -0.27 }); sparks(s, white) },
  dance(s) { aura(s, 'tip', 0.27, s.color); whirlwind(s, s.color, 1.43, 7) },
  vaultFinish(s) {
    aura(s, 'tip', 0.39, s.color)
    dash(s, s.color, 1.47, 2)
    swing(s, { r: 3.13, from: 0.47, to: s.hit + 0.13, tilt: 1.51 })
    boom(s, s.to, s.radius, { dirt: 0.71, dome: 0.14 })
  },
  ratio(s) {
    trail(s, s.color)
    const from = 0, until = s.hit + 0.46
    trace(s, [-2.52, 1.21, 0], [1.08, 1.21, 0], { width: 0.017, from, until })
    for (let i = 0; i <= 10; i++) {
      const x = (i - 7) * 0.36, h = i === 7 ? 0.63 : i % 5 === 0 ? 0.26 : 0.14
      trace(s, [x, 1.21 - h, 0], [x, 1.21 + h, 0],
        { width: i === 7 ? 0.04 : 0.018, from: i * 0.011, until, tone: i === 7 ? red : s.color })
    }
    strike(s, { tilt: 1.31, reach: 1.49 })
    sparks(s, s.color)
  },
  overtime(s) { auraBurst(s); arcs(s, 'hand', s.color, 1.27); whirl(s) },
  collapse(s) {
    aura(s, 'tip', 0.31, s.color)
    strike(s, { tilt: 1.54, reach: 1.38 })
    fall(s, { count: 13, lift: true, size: 0.41 })
    boom(s, s.to, s.radius, { dirt: 1.13, dome: 0.13 })
  },
  slumber(s) { speech(s, 5, 0.58); whirl(s); field(s, { count: 3, high: 0.42, size: 2.19 }) },
  expel(s) { speech(s, 7, 1.57); pressure(s, s.color, 1.21, 5); sparks(s, s.color) },
  crush(s) {
    speech(s, 4, 1.38)
    for (let i = 0; i < 4; i++) s.put('ring', s.wind + 0.048 * i, s.hit + 0.38, (u, age, m, f) => {
      const k = clamp((age - s.wind - 0.048 * i) / s.attack.fly)
      m.position.copy(s.to)
      m.position.y += 2.67 - i * 0.43 - 0.61 * k
      m.scale.setScalar(s.radius * (1.07 - k))
      Object.assign(f, { k: 0.91, alpha: fade(u, 0.1, 0.69) })
      f.tone.set(i % 2 ? s.color : white)
    })
    boom(s, s.to, s.radius, { dirt: 0.5, dome: 0.21 })
  },
  roll(s) { trail(s, s.color); whirlwind(s, s.color, 0.72, 3); shock(s, s.color, s.radius, 0.43) },
  pandaGuard(s) { knuckles(s); guard(s); field(s, { size: 1.57, at: 'feet', count: 3 }) },
  gorilla(s) {
    knuckles(s)
    // Keep the bright core below the outstretched arms at the strike.
    arcs(s, 'feet', s.color, 1.21, s.wind * 0.24, s.hit + 0.39)
    pillar(s, { target: 'feet', height: 1.04, width: 0.76, alpha: 0.26, from: 0.12 })
    boom(s, s.to, s.radius, { dirt: 0.23, dome: 0.21, flash: 0.22 })
    fall(s, { lift: true, count: 7 })
  },
  drumming(s) {
    knuckles(s)
    trail(s, s.color)
    for (let i = 0; i < 4; i++)
      shockwave(s, () => up(s.to, 0.21 + i * 0.35), i % 2 ? white : s.color,
        2.47 + 0.61 * i, s.hit + i * 0.11)
    boom(s, s.to, s.radius, { dirt: 0.81, dome: 0.24 })
  },
}
