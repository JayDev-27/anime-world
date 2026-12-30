import { Vector3 } from 'three'
import { boom, fade, gather, petals, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, dash, flame, pillar, placement, seal, shock, sparks, strike, up, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { bind, fall, field, pressure, rail, veil } from '../../../shared/combat/cast-elements.js'
import { auraBurst, crescent, guard, lightning, mend, sphere, whirl } from '../../../shared/combat/cast-common.js'
import { charge, converge, stream, trace } from '../../../shared/combat/cast-flight.js'
import { quincy } from './quincy.js'
import { winter } from './winter.js'

const white = '#fff7ec', ink = '#190c2b', rose = '#ffa5cf', crimson = '#e9304f'
const sides = [-1, 1]
const end = new Vector3()

function serpent(s, skull, smash = false) {
  const start = s.wind * (skull ? 0.29 : 0.49)
  const stop = s.hit + (skull ? 0.76 : 0.43)
  const origin = smash ? s.at(0.87, -1.84) : null
  if (origin) origin.y += 1.26
  s.prop(skull ? 'jaw-spine' : 'whip-edge', start, stop, (u, age, m) => {
    const t = smooth(age, start, s.hit) * (1 - smooth(age, s.hit + 0.13, stop))
    m.position.copy(origin ?? s.tip)
    placement(end, s, s.to, 0, skull ? 1.26 : 0.98, 0)
    m.lookAt(end)
    m.rotateZ(Math.cos(age * 6.1) * (skull ? 0.37 : 0.82))
    const weight = Math.max(0.001, fade(u, 0.13, 0.84))
    m.scale.setScalar(weight)
    m.pose(Math.max(0.04, m.position.distanceTo(end) * t / weight),
      (skull ? 1.63 : 0.82) * t, (skull ? 2.06 : 0.55) * t, age, smooth(age, s.hit - 0.14, s.hit + 0.04))
  })
  sparks(s, s.color, 'shards', s.radius)
  if (skull) boom(s, s.to, s.radius, { dirt: 0.29, dome: 0.32 })
  else shock(s, crimson, 1.47)
}
function stageBlades(s, circular) {
  const base = circular ? s.to : s.at(s.span * 0.53)
  s.prop(circular ? 'blade-court' : 'blade-ranks', 0.07, s.end, (u, age, m) => {
    m.position.copy(base)
    const close = circular ? 1 - 0.79 * smooth(age, s.hit - 0.37, s.hit + 0.17) : 1
    const grow = Math.max(0.001, fade(u, 0.25, 0.79))
    m.scale.set(close, grow, close)
    m.rotation.y = s.yaw + (circular ? 1.42 * u : 0)
  })
  for (const side of sides) {
    const p = s.at(s.span * 0.67, side * 2.47)
    petals(s, p, 2.39, 0.32, { tone: rose, high: 1.27 })
  }
  stream(s, { spin: 16, spread: 1.97, size: 0.19, rise: 1.04 })
  petals(s, s.to, s.radius, s.hit, { tone: rose, high: 1.67 })
  shock(s, rose, s.radius)
}

function spirits(s, n, r, offset, rise) {
  const point = (i) => {
    const a = i * pi * 2 / n
    return [r * Math.sin(a), rise + r * Math.cos(a), offset]
  }
  for (let i = 0; i < n; i++) {
    const spot = point(i)
    trace(s, spot, point(i + 1), { at: 'from', from: 0.04, until: s.end, width: 0.028, edge: white })
    s.put('plasma', 0.03 * i, s.end, (u, _, m, f) => {
      placement(m.position, s, s.from, ...spot)
      m.scale.setScalar(0.181 * fade(u, 0.11, 0.84))
      Object.assign(f, { k: u, alpha: fade(u), spin: 11 })
      f.tone.set(s.color)
      f.edge.set(white)
    })
  }
  guard(s, s.color, r * (n === 3 ? 0.56 : 0.74))
}
function net(s) {
  bind(s, { tone: crimson, edge: ink, count: 3, wave: 0.91, width: 0.041, hand: 'tip' })
  const r = 2.19
  for (let i = -4; i < 5; i++) {
    const x = i * r * 0.26
    trace(s, [x, 0.09, -r], [x, 1.19, r], { from: s.wind * 0.83, until: s.end - 0.26, width: 0.014 })
    trace(s, [-r, 0.69 + x * 0.25, x], [r, 0.69 + x * 0.25, x], { from: s.wind, until: s.end - 0.21, width: 0.014 })
  }
  sparks(s, s.color, 'burst', r)
}
function fist(s) {
  s.hold('white-fist', 0, s.hit + 0.57, true, false, 1.57)
  aura(s, 'off', 0.26, crimson, 0.01, s.hit, 1)
}
function shadow(s) {
  for (const at of ['from', 'to']) {
    s.put('eclipse', 0, s.end, (u, _, m, f) => {
      m.position.copy(s[at])
      m.position.y += 0.038
      const r = (at === 'from' ? 1.51 : s.radius) * fade(u, 0.28, 0.76)
      m.scale.set(r, 0.113, r)
      Object.assign(f, { k: u, spin: 12, alpha: fade(u, 0.08, 0.83) })
      f.tone.set(s.color)
      f.edge.set(ink)
    })
  }
}
function cloak(s, at, radius) {
  s.put('eclipse', 0, s.hit + 0.17, (u, _, m, f) => {
    m.position.copy(up(s[at], at === 'feet' ? 1 : 0))
    m.rotation.y = 1.3 * u
    m.scale.set(1.2, 1.83, 1.2).multiplyScalar(Math.max(0.01, radius * fade(u)))
    Object.assign(f, { k: u, spin: -13, alpha: 0.59 * fade(u) })
    f.tone.set(s.color)
    f.edge.set(ink)
  })
}

export const effects = {
  ...winter, ...quincy,
  fang(s) {
    aura(s, 'tip', 0.249, s.color)
    swing(s, { y: 1.26, from: s.wind - 0.21, to: s.wind + 0.16, r: 2.47, tilt: 0.47 })
    crescent(s, s.color, 0.47, 1.38)
    shock(s, s.color, 2.31)
  },
  flashCut(s) { veil(s); strike(s, { reach: 1.76, tilt: 1.32 }); sparks(s, s.color) },
  blackMoon(s) {
    cloak(s, 'tip', 0.34)
    crescent(s, crimson, -0.94, 1.49)
    stream(s, { tone: ink, edge: crimson, spread: 1.79, rise: 0.17, size: 0.24 })
    flame(s, { dark: true, edge: ink, radius: 2.69 })
  },
  tensa(s) {
    cloak(s, 'feet', 0.89)
    arcs(s, 'tip', s.color, 1.43)
    whirlwind(s, crimson, 1.17, 8)
    flame(s, { dark: true, edge: ink, radius: 3.84 })
    for (const side of sides)
      trace(s, [-3.1, 1.24 + side * 2.47, 0], [3.1, 1.24 - side * 2.47, 0],
        { width: 0.1, edge: ink, from: s.wind - 0.18 })
  },
  extend(s) { aura(s, 'tip', 0.16, s.color); serpent(s, false) },
  teeth(s) { gather(s, { hand: 'tip' }); fall(s, { kind: 'crystal', count: 17, size: 0.91, rock: '#a3a8b1', from: 9.3 }) },
  baboonFang(s) { serpent(s, true) },
  kingBite(s) { serpent(s, true, true); dash(s, crimson, 1.24, 4); shock(s, s.color, s.radius, 0.44) },
  blossoms(s) {
    for (const side of sides) s.put('glow', 0, s.wind, (u, _, m, f) => {
      placement(m.position, s, s.eye, side * 0.117, 0.012, -0.048)
      s.face(m)
      m.scale.setScalar(0.17)
      f.tone.set(s.color)
      f.alpha = 0.77 * fade(u)
    })
    converge(s, { origin: 'eye', count: s.step + 1, kind: 'plasma', radius: 0.47, size: 0.13, lift: 0.39 })
    petals(s, s.to, 1.23, s.hit, { tone: s.color, edge: white })
  },
  triangle(s) { spirits(s, 3, 1.71, 1.27, 1.17); shock(s, s.color, 1.62) },
  restore(s) {
    mend(s)
    for (const j of sides) s.put('plasma', 0.04, s.end, (u, _, m, f) => {
      const a = u * 6.21
      placement(m.position, s, s.to, j * Math.cos(a) * 1.29, 0.47 + u, j * Math.sin(a) * 1.29)
      m.scale.setScalar(0.19 * fade(u, 0.13, 0.89))
      Object.assign(f, { k: u, alpha: fade(u), spin: 10 })
      f.tone.set(s.color)
      f.edge.set(white)
    })
    field(s, { count: 6, high: 0.47, size: 1.73 })
  },
  tsubaki(s) { charge(s, { size: 0.19, hand: 'eye' }); crescent(s, s.color, 0.07, 0.51) },
  repel(s) { spirits(s, 4, 1.64, 1.27, 1.42); pressure(s, s.color, 1.11, 5); sparks(s, s.color) },
  giants(s) { aura(s, 'hand', 0.21, s.color); strike(s, { reach: 0.91, height: 1.26 }) },
  direct(s) { rail(s, s.color, '#fcaebd', 0.27); shock(s, crimson, 2.79) },
  giantGuard(s) { trail(s, s.color); guard(s, s.color, 1.21); strike(s); shock(s, s.color, 2.49) },
  devilArm(s) { fist(s); strike(s, { height: 0.94, reach: 1.33 }); boom(s, s.to, s.radius, { tone: crimson, dome: 0.24 }) },
  muerte(s) {
    fist(s)
    trail(s, crimson)
    // Draw the sunken eye sockets and teeth into the energy imprint.
    sphere(s, { tone: crimson, radius: 1.63, high: 1.81, from: s.hit - 0.12, until: s.end })
    for (const side of sides) trace(s, [side * 0.23, 1.97, -1.69], [side * 1.19, 2.31, -1.45],
      { tone: white, width: 0.157, from: s.hit, until: s.end })
    for (let i = -2; i <= 2; i++)
      trace(s, [i * 0.25, 1.31, -1.67], [i * 0.25, 0.77, -1.51], { width: 0.061, until: s.end })
    shock(s, crimson, s.radius)
    sparks(s, white)
  },
  crimsonArc(s) { aura(s, 'tip', 0.18, crimson); crescent(s, crimson, -0.28, 0.93) },
  bloodScreen(s) { guard(s, crimson, 1.96); aura(s, 'tip', 0.16, s.color); shock(s, crimson, s.radius) },
  redNet: net,
  fireNet(s) {
    net(s)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4, r = 0.38 + 0.44 * i
      const point = s.at(s.span + r * Math.sin(a), r * Math.cos(a))
      boom(s, point, 1.26, { t: s.hit + i * 0.071, dirt: 0.19, tone: i % 2 ? '#ff9f37' : s.color })
    }
    flame(s, { edge: '#e12639', radius: 2.86 })
  },
  cat(s) {
    const start = s.wind * 0.13, stop = s.wind * 0.89
    s.fadeBody(start, stop)
    s.prop('shade-cat', start, stop, (u, age, m) => {
      m.position.copy(s.feet)
      m.position.y += 0.11 * Math.sin(u * pi)
      m.rotation.y = s.yaw
      m.scale.setScalar(1.57)
      m.pose(age * 29)
    })
    trail(s, s.color)
    for (const at of ['from', 'to'])
      flame(s, { dark: true, edge: ink, at, from: at === 'from' ? 0 : stop - 0.06,
        until: at === 'from' ? start + 0.17 : s.hit + 0.24, radius: 1.17 })
    strike(s, { height: 1.43, tilt: 1.21 })
  },
  thunderFist(s) { arcs(s, 'hand', s.color, 1.35); dash(s, s.color, 1.23, 6); lightning(s, s.color, 2, 3.17) },
  shunko(s) {
    for (const at of ['hand', 'off', 'eye']) arcs(s, at, s.color, at === 'eye' ? 2.17 : 1.31)
    auraBurst(s, '#7965e2')
  },
  raijin(s) {
    for (let i = 0; i < 6; i++) s.put('ring', 0.017 * i, s.hit + 0.29, (u, _, m, f) => {
      const a = i * pi / 3 + 0.6 * u
      placement(m.position, s, s.eye, Math.cos(a) * 1.17, 0.1 + 1.12 * Math.sin(a), -0.62)
      m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
      m.scale.setScalar(0.56 * fade(u, 0.16, 0.83))
      Object.assign(f, { k: 0.72, alpha: fade(u) })
      f.tone.set(s.color)
    })
    arcs(s, 'eye', s.color, 2.61)
    lightning(s, '#bd9bff', 6, 9.17, 0.11)
  },
  petalEdge(s) { strike(s, { reach: 1.19 }); petals(s, s.to, 1.47, s.hit, { tone: rose, high: 0.57 }) },
  scatterPetals(s) { stream(s, { size: 0.19, spin: 16 }); petals(s, s.to, s.radius, s.hit) },
  parade(s) { stageBlades(s, false) },
  senkei(s) { stageBlades(s, true); seal(s, rose, 'to', 5.29, 0.14, s.end, 14) },
  petalPrison(s) {
    field(s, { count: 9, size: 2.73 })
    for (let i = 0; i < 3; i++) s.put('streamers', i * 0.099, s.end, (u, age, m, f) => {
      m.position.copy(up(s.to, 1.41))
      m.rotation.set(0.84 * i, 1.22 * u + i, u * 2.6, 'XYZ')
      const r = (1.18 - smooth(age, s.hit - 0.19, s.hit + 0.17)) * s.radius
      Object.assign(f, { k: u, alpha: fade(u, 0.11, 0.74), spin: 10, size: 0.21,
        len: 0.04, spread: r, sway: r * 0.42, rise: 0 })
      f.tone.set(rose)
      f.edge.set(white)
    })
    petals(s, s.to, s.radius, s.hit)
  },
  intimidate(s) { auraBurst(s); arcs(s, 'eye', s.color, 2.41); field(s, { count: 11, high: 0.23 }) },
  ryodan(s) { aura(s, 'tip', 0.19, s.color); strike(s, { tilt: pi / 2, reach: 2.01 }); boom(s, s.to, s.radius, { dome: 0.19 }) },
  splitStone(s) {
    trail(s, s.color)
    swing(s, { r: 3.89, y: 1.46, tilt: 1.54, from: s.wind * 0.69, to: s.hit + 0.23 })
    fall(s, { lift: true, size: 0.67 })
    boom(s, s.to, s.radius, { dirt: 1.23, dome: 0.19 })
  },
  rampage(s) {
    flame(s, { dark: true, at: 'feet', from: 0, until: s.hit + 0.33, edge: ink, radius: 1.67 })
    whirlwind(s, s.color, 1.54, 7)
    arcs(s, 'tip', s.color, 2.04)
    sparks(s, crimson, 'shards', s.radius)
  },
  twinPetals(s) { strike(s, { reach: 1.17 }); aura(s, s.step % 2 ? 'tip' : 'otherTip', 0.15, rose) },
  windGame(s) { whirlwind(s, rose); whirl(s, rose); whirl(s, white, 1.35, 2.11) },
  shadowGame(s) { veil(s, rose); shadow(s); strike(s, { tilt: -0.54, reach: 1.48 }) },
  highGame(s) { dash(s, rose, 2.31, 2); strike(s, { tilt: 1.26, reach: 1.64 }); petals(s, s.to, 3.81, s.hit) },
  curtain(s) {
    shadow(s)
    pillar(s, { tone: '#7249bc', width: 4.56, height: 2.45, alpha: 0.29 })
    bind(s, { count: 7, tone: white, edge: ink, width: 0.022, height: 1.57, wave: 1.35 })
    for (let i = -1; i <= 1; i++)
      trace(s, [-4.23, 0.93 + i, 0], [4.23, 2.13 + i, 0.19], { from: s.hit - 0.14, width: 0.016 })
    petals(s, s.to, s.radius, s.hit, { tone: '#662391', edge: ink })
  },
}
