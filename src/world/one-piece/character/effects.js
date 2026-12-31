import { rubberEffects } from './captain-effects.js'
import { Vector3 } from 'three'
import { socket } from '../../../shared/cast/anchors.js'
import { boom, clamp, fade, gather, petals, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, beam, dash, flame, pillar, placement, shock, span, sparks, strike,
  up, volley, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { fall, field, pressure, rail, ridge } from '../../../shared/combat/cast-elements.js'
import { crescent, lightning, mend, spray, whirl } from '../../../shared/combat/cast-common.js'
import { charge, stream, trace } from '../../../shared/combat/cast-flight.js'
import { grasp } from '../../../shared/combat/hand.js'

const sides = [-1, 1]
const a = new Vector3(), b = new Vector3()
const light = '#fafaff', steel = '#9ebedb', jade = '#49ce8c', blue = '#4b92ea', ice = '#a4f5ff'
const hot = '#ff5d2e', sunny = '#ffc832'
const worm = '#5e9135', deep = '#281444'

function edges(s, after = 0.24) {
  socket(s, 'jawEdge', 'head', 1.013, 0.029702, 0.16604)
  for (const at of ['tip', 'otherTip', 'jawEdge']) {
    const color = at === 'jawEdge' ? light : at === 'tip' ? s.color : steel
    aura(s, at, at === 'jawEdge' ? 0.031 : 0.052, color, s.wind * 0.17, s.hit + after)
  }
}

function storm(s, size, height, count) {
  gather(s, { hand: 'tip', size: 0.41 })
  s.prop('storm-crest', 0.14, s.end - 0.12, (u, age, m) => {
    const t = smooth(age, s.wind * 0.16, s.hit - 0.17)
    m.position.lerpVectors(s.release ?? s.tip, up(s.to, height), t)
    m.position.y += 1.4 * Math.sin(pi * t)
    m.rotation.y = s.yaw + 1.3 * u
    m.scale.setScalar(size * (0.12 + 0.88 * t) * fade(u, 0.23, 0.77))
    m.pose(age)
  })
  lightning(s, sunny, count, height, 0.13)
  arcs(s, 'tip', s.color, 0.43, 0.01, s.wind)
  for (const side of sides)
    trace(s, [side * size * 0.82, height + 0.21, -0.93], [0, height - size * 0.57, -0.38],
      { tone: sunny, edge: '#f19d36', width: 0.076, sway: 0.49, from: s.hit - 0.37 })
}

// End the elastic on the moving fork tips. The ammunition leaves at the
// midpoint on release, including if the player turns during the draw.
function sling(s, tone, size, lift) {
  socket(s, 'leftProng', -1, -0.123, 0.359, 0)
  socket(s, 'rightProng', -1, 0.123, 0.359, 0)
  for (const prong of ['leftProng', 'rightProng']) {
    s.put('tether', 0, s.hit + 0.21, (u, age, m, f) => {
      const t = smooth(age, 0, s.wind * 0.58) * (1 - smooth(age, 0.8 * s.wind, s.wind))
      span(m, f, s[prong], a.lerpVectors(s.tip, s.off, t), 0.007)
      Object.assign(f, { k: u, seed: s.seed, hot: 0.11, sway: 0, spin: 0, alpha: 0.94 })
      f.tone.set('#734021')
      f.edge.set('#e49364')
    })
  }
  s.put('rock', 0, s.hit + 0.053, (u, age, m, f) => {
    const t = clamp((age - s.wind) / Math.max(0.032, s.hit - s.wind))
    if (age < s.wind) m.position.lerpVectors(s.off, s.tip, smooth(age, 0.8 * s.wind, s.wind))
    else m.position.lerpVectors(s.release ?? s.tip, up(s.to, 0.89), t)
    m.position.y += lift * Math.sin(t * pi)
    m.scale.setScalar(size * fade(u, 0.13, 0.91) * (0.26 + t))
    m.rotation.set(u * 4.8, s.yaw, -u * 6.1)
    f.tone.set(tone)
    Object.assign(f, { k: u, seed: 8, alpha: 1, hot: 0.21 })
  })
}

function kick(s, high, size, side = false) {
  const at = side ? 'toe' : 'heel'
  const until = s.hit + 0.13
  aura(s, at, size * 0.17, s.color, s.wind * 0.25, until)
  swing(s, { r: size, y: high, tilt: (side ? -1 : 1) * 0.53, back: side,
    from: s.wind * 0.62, to: until + 0.1 })
  shock(s, s.color, size, high)
}
function burningFoot(s, azure) {
  const c = azure ? '#288aff' : hot
  const at = 'heel'
  flame(s, { tone: c, at, from: 0.052, until: s.hit + 0.22, high: -0.11,
    radius: azure ? 0.42 : 0.34, edge: azure ? ice : sunny })
  arcs(s, at, s.color, 0.47, s.wind * 0.41, s.hit + 0.27)
  for (let j = 0; j < 3; j++) {
    swing(s, { tone: j === 1 ? '#fff5dc' : s.color, tilt: -0.45 + 0.37 * j, r: 1.63 + j * 0.21,
      y: 0.41 + j * 0.33, from: s.wind * (0.28 + j * 0.18), to: s.hit + 0.19 })
  }
  sparks(s, c, 'burst', 2.41)
  boom(s, s.to, s.radius, { tone: c, edge: s.color, dome: 0.21, dirt: 0.29, flash: 0.57 })
}

function blossom(s, count, size, options = {}, dark = false) {
  grasp(s, dark ? 'ink-palm' : 'bloom-palm', { count, size, ...options })
  petals(s, s.to, Math.min(3.21, s.radius), s.wind * 0.67, { tone: s.color, edge: dark ? deep : '#ffdfde' })
}
function flow(s, at, size) {
  field(s, { tone: blue, size, high: 0.81, at, count: 5, edge: ice })
  sparks(s, ice, 'shards', size * 1.13)
}
function current(s, height, radius) {
  s.put('water', s.wind * 0.51, s.hit + 0.31, (u, age, m, f) => {
    const t = smooth(age, s.wind * 0.51, s.hit)
    placement(a, s, s.from, -0.49 - (1 - t) * 0.61, 0.16, -1.3 * (1 - t))
    b.lerpVectors(a, up(s.to, 0.62), t)
    m.position.copy(a)
    m.lookAt(b)
    Object.assign(f, { k: 1.21, len: a.distanceTo(b), sway: height, spin: 6,
      size: radius * fade(u, 0.18, 0.61), rise: height, alpha: 0.93 * fade(u, 0.13, 0.72) })
    f.tone.set('#148ac5')
    f.edge.set(ice)
  })
}

export const effects = {
  ...rubberEffects,
  steelFans(s) {
    edges(s, 0.09)
    strike(s, { reach: 1.38, tone: s.step === 1 ? light : s.color })
    if (s.step === 2) swing(s, { tilt: -0.74, back: true, r: 1.57, y: 1.46 })
  },
  onigiri(s) {
    edges(s)
    trail(s, jade)
    for (const side of sides) swing(s, { tilt: side * 0.73, r: 2.3, back: side > 0,
      y: 1.23, from: s.wind * 0.53, to: s.hit + 0.24 })
    trace(s, [-2.6, 1.47, 0.16], [2.27, 1.57, 0.26], { width: 0.041, alpha: 0.72, from: s.wind * 0.87 })
    sparks(s, light)
  },
  poundPhoenix(s) {
    edges(s)
    for (let i = 0; i < 3; i++) crescent(s, i === 1 ? light : jade, i * 2 * pi / 3 + 0.6, 0.96, i * 0.046)
    stream(s, { origin: 'tip', tone: '#6aa798', edge: jade, spin: 12.34, size: 0.142, spread: 1.31 })
  },
  ropeDragon(s) {
    edges(s)
    whirlwind(s, jade, 0.84, 7)
    for (let i = 0; i < 3; i++) s.put('tether', 0.04 + i * 0.058, s.end, (u, _, m, f) => {
      const angle = 2 * i * pi / 3 + u * 14.82
      placement(a, s, s.to, Math.sin(angle) * 1.16, 0.08, Math.cos(angle) * 1.16)
      placement(b, s, s.to, 2.67 * Math.sin(angle + 1.14), 5.47 * fade(u, 0.43, 0.77), 2.67 * Math.cos(angle + 1.14))
      span(m, f, a, b, 0.17 * fade(u), 0.034)
      Object.assign(f, { k: u, seed: i, spin: 13.21, hot: 0.19, alpha: 0.85 * fade(u), sway: 2.11 })
      f.tone.set(deep)
      f.edge.set(s.color)
    })
    pressure(s, jade, 0.63)
  },
  worlds(s) {
    edges(s)
    dash(s)
    for (const side of sides)
      for (let j = 0; j < 4; j++)
        swing(s, { tone: j % 2 ? steel : s.color, back: side < 0, r: 1.46 + 0.47 * j,
          tilt: (1.37 - j * 0.39) * side, y: 1.07 + 0.17 * j, from: 0.14 + j * 0.17, to: 0.61 + j * 0.17 })
    trace(s, [-4.19, 1.14, -1.12], [4.12, 1.69, 1.28], { width: 0.073, alpha: 0.76, from: s.hit - 0.09 })
    boom(s, s.to, s.radius, { dome: 0.079, dirt: 0.17 })
  },
  weather(s) {
    const tone = [sunny, ice, '#9d87ff'][s.step]
    charge(s, { tone, hand: 'tip', edge: light, size: 0.18, lift: 0.41, high: 1.07 })
    sparks(s, tone, 'shards', 1.13)
    if (s.step === 2) arcs(s, 'to', tone, 0.98, s.hit - 0.08, s.hit + 0.24)
  },
  gust(s) {
    arcs(s, 'tip', ice, 0.37)
    stream(s, { origin: 'tip', edge: '#559ab1', spin: 17, size: 0.139, high: 1.11, spread: 1.46 })
    pressure(s, light)
  },
  mirage(s) {
    gather(s, { hand: 'tip', size: 0.41 })
    field(s, { size: 2.33, count: 7, at: 'feet', high: 1.37 })
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.44
      trace(s, [x, 0.081, -0.38], [x + Math.sin(i * 2.31), 2.71, 0.37],
        { width: 0.24, sway: 0.37, alpha: 0.34, from: s.wind - 0.16 + 0.084 * i, until: s.end })
    }
    sparks(s, ice, 'shards', 3.32, 1.82)
  },
  thunderTempo(s) { storm(s, 1.43, 4.73, 3) },
  thunderHead(s) {
    storm(s, 3.14, 7.34, 6)
    pillar(s, { width: 0.85, height: 7.21, alpha: 0.49, from: s.hit - 0.13 })
    boom(s, s.to, s.radius, { dome: 0.17 })
  },
  leadStar(s) { sling(s, steel, 0.113, 0.19); sparks(s, sunny, 'burst', 1.09) },
  firebird(s) {
    sling(s, hot, 0.17, 0.4)
    charge(s, { size: 0.242, from: s.wind * 0.84, edge: sunny, lift: 0.43 })
    for (const side of sides) s.put('waveBlade', s.wind, s.hit + 0.14, (u, age, m, f) => {
      const t = clamp((age - s.wind) / (s.hit - s.wind))
      a.lerpVectors(s.release ?? s.tip, up(s.to, 0.86), t)
      placement(m.position, s, a, side * 1.19 * Math.sin(t * pi), 0.49, -1.24)
      m.rotation.set(0, s.yaw, side * (0.57 + 0.57 * Math.sin(t * 11)), 'YXZ')
      m.scale.setScalar(1.71 * fade(u, 0.26, 0.78))
      Object.assign(f, { k: u, seed: side, alpha: fade(u) })
      f.tone.set(hot)
      f.edge.set(sunny)
    })
    flame(s, { radius: 1.54 })
  },
  rootTrap(s) {
    sling(s, worm, 0.19, 1.07)
    ridge(s, { tone: worm, height: 2.1, count: 9, width: 0.43, radial: true })
    field(s, { tone: jade, edge: worm, size: s.radius * 0.66, high: 0.38 })
    petals(s, s.to, 2.71, s.hit, { tone: worm, edge: jade })
  },
  bombgrass(s) {
    sling(s, '#a2c753', 0.21, 2.48)
    s.prop('seed-skull', s.hit - 0.053, s.end, (u, _, m) => {
      m.position.copy(up(s.to, 0.87 + 3.51 * smooth(u, 0.01, 0.74)))
      m.rotation.y = s.yaw
      m.scale.setScalar(1.93 * fade(u, 0.29, 0.67))
    })
    flame(s, { tone: hot, radius: 1.84 })
    boom(s, s.to, s.radius, { dome: 0.23, crater: 0.53 })
  },
  impactWolf(s) {
    sling(s, worm, 0.18, 0.71)
    // At the Grand Canal railing the full-size muzzle would envelop
    // the archer. Keep it out in front and let it turn into the bite.
    const size = Math.min(2.31, 0.46 * s.span)
    s.prop('seed-wolf', s.wind * 0.91, s.hit + 0.61, (u, age, m) => {
      const t = smooth(age, s.wind, s.hit)
      m.position.lerpVectors(s.release ?? s.tip, up(s.to, 1.33), t)
      const arc = Math.sin(t * pi)
      placement(m.position, s, m.position, -0.78 * size * arc, 0.26 * size * arc, 0)
      m.rotation.y = s.yaw + 0.91 * Math.sin(2.36 * t)
      m.scale.setScalar(size * fade(u, 0.42, 0.61))
      m.pose(smooth(age, s.hit - 0.089, s.hit + 0.067))
    })
    pressure(s, jade, 1.08)
    petals(s, s.to, s.radius, s.hit, { tone: jade, edge: worm })
  },
  blackLeg(s) { kick(s, 0.46 + s.step * 0.47, 1.28, s.step === 1) },
  skyStep(s) {
    const steps = [s.at(s.span * 0.13), s.at(s.span * 0.49)]
    for (let i = 0; i < 2; i++) s.put('ring', s.wind * (0.14 + i * 0.41), s.hit + 0.12, (u, _, m, f) => {
      m.position.copy(steps[i]).y += 0.061 + i * 0.62
      m.rotation.x = -pi / 2
      m.scale.setScalar(1.59 * u + 0.38)
      Object.assign(f, { k: u, alpha: fade(u, 0.1, 0.51) })
      f.tone.set(ice)
    })
    kick(s, 1.47, 2.09)
    trail(s, light)
  },
  diable(s) { burningFoot(s, false) },
  concasse(s) {
    swing(s, { tilt: -1.54, y: 1.31, r: 1.47, from: s.wind * 0.31, to: s.hit + 0.09 })
    fall(s, { lift: true, size: 0.34, count: 9 })
    boom(s, s.to, s.radius, { dome: 0.07, dirt: 0.81, crater: 0.71 })
  },
  ifrit(s) {
    burningFoot(s, true)
    flame(s, { tone: '#1665d5', edge: ice, radius: 1.62, alpha: 0.69 })
    arcs(s, 'to', s.color, 3.21, s.hit - 0.09, s.hit + 0.41)
  },
  doctor(s) {
    strike(s, { height: 0.39 + s.step * 0.14, reach: 0.74 })
    sparks(s, sunny, 'burst', 0.74, 0.42, 0.28)
  },
  guardPoint(s) {
    s.fadeBody(0.19, s.end - 0.19)
    s.prop('fur-guard', 0.037, s.end, (u, age, m) => {
      const t = fade(u, 0.29, 0.79), brace = Math.sin(pi * smooth(age, s.hit - 0.1, s.hit + 0.27))
      const size = t * (0.918 - 0.062 * brace)
      m.position.copy(up(s.feet, Math.max(0.35, 1.22 * size)))
      m.rotation.y = s.yaw
      m.scale.setScalar(size)
      m.pose(age, brace)
    })
    pressure(s, '#fcce8e', 0.56, 3)
  },
  hornPoint(s) {
    s.prop('new-horns', 0.017, s.hit + 0.47, (u, age, m) => {
      const wind = smooth(age, 0.09, s.hit - 0.15)
      const hit = smooth(age, s.hit - 0.15, s.hit + 0.05)
      placement(m.position, s, s.eye, 0, 0.09, -0.12)
      m.rotation.y = s.yaw
      m.scale.setScalar(0.87 * fade(u, 0.26, 0.72))
      m.pose(wind, hit)
    })
    dash(s, sunny, 0.55, 3)
    fall(s, { lift: true, count: 8, size: 0.25 })
    shock(s, sunny, 2.32, 0.64)
  },
  treat(s) {
    s.prop('island-case', 0.01, s.end, (u, _, m) => {
      placement(m.position, s, s.feet, -0.49, 0.015, 0.16)
      m.rotation.y = s.yaw + 0.57
      m.scale.setScalar(1.21 * fade(u, 0.18, 0.76))
      m.pose(fade(u, 0.32, 0.69))
    })
    mend(s, s.color, light)
    petals(s, s.to, s.radius, s.wind, { tone: '#ffb8c5', edge: light })
  },
  monster(s) {
    const begin = s.wind * 0.81, end = s.end - 0.08
    const scale = Math.min(1, Math.max(0.52, s.span / 4.16))
    const origin = s.at(Math.max(0, s.span - 3.43 * scale))
    s.put('orb', 0.02, begin, (u, _, m, f) => {
      m.position.lerpVectors(s.hand, up(s.eye, -0.094), smooth(u, 0.18, 0.94))
      m.scale.setScalar(0.068 * fade(u, 0.21, 0.87))
      f.tone.set(sunny)
      Object.assign(f, { k: u, alpha: fade(u), hot: 0.24 })
    })
    s.fadeBody(begin + 0.041, end - 0.17)
    s.prop('heavy-hoof', begin, end, (u, age, m) => {
      const grow = smooth(age, begin, begin + 0.41)
      const drop = smooth(age, s.hit - 0.36, s.hit)
      const rise = smooth(age, begin, s.hit - 0.29) * (1 - drop)
      const recover = smooth(age, s.hit + 0.18, s.hit + 0.72)
      const back = smooth(age, end - 0.57, end)
      m.position.lerpVectors(s.feet, origin, grow * (1 - back))
      m.rotation.y = s.yaw
      m.scale.setScalar(1)
      m.pose(age, rise, drop * (1 - recover), scale * (0.11 + 0.89 * grow) * (1 - back))
    })
    boom(s, origin, 2.11, { t: begin, tone: sunny, dirt: 0.56, dome: 0.13 })
    boom(s, s.to, s.radius, { dirt: 1, dome: 0.11, crater: 0.83, flash: 0.45 })
    fall(s, { lift: true, count: 14, size: 0.51 })
  },
  dosFleur(s) {
    blossom(s, 2, 1.49, { distance: 0.71, lift: 0.45, around: pi / 2, high: 0.93 + s.step * 0.13 })
    shock(s)
  },
  clutch(s) {
    for (let j = 0; j < 3; j++)
      blossom(s, 2, 2.17, { around: pi / 2 + j * 0.83, distance: 1.08,
        drift: 0.82, pitch: -0.38, high: 0.49 + 0.41 * j, start: 0.061 + 0.09 * j })
    shock(s, s.color, 1.71)
  },
  giantHand(s) {
    blossom(s, 1, 6.23, { distance: 0.49, high: 0.87, pitch: 0.29, lift: -3.63, curl: 0.33, around: pi })
    fall(s, { lift: true, size: 0.39, count: 9 })
    boom(s, s.to, s.radius, { dirt: 0.74, dome: 0.09 })
  },
  handWing(s) {
    for (const side of sides) for (let j = 0; j < 4; j++) {
      const height = 1.07 + j * 0.13
      grasp(s, 'bloom-palm', { at: 'feet', around: -pi / 2 * side, side: 0.38 * side,
        pitch: 0.33 - j * 0.43, reach: -0.17, distance: 0.05, high: height,
        lift: 0.14, size: 2.6, curl: 0.083, twist: side * 1.43, start: j * 0.051 })
    }
    trail(s, s.color)
    petals(s, s.to, s.radius, s.hit, { tone: '#ffbfd9', edge: light })
  },
  demonHands(s) {
    blossom(s, 6, 5.3, { distance: 2.25, pitch: -0.46, drift: 1.5, high: 1.17, lift: 2.73 }, true)
    field(s, { tone: s.color, edge: deep, size: 2.97, high: 0.29 })
    sparks(s, s.color, 'burst', s.radius)
  },
  ironBox(s) {
    strike(s, { reach: 1.72, height: 1.54, tone: steel })
    sparks(s, sunny, 'burst', 1.36, 0.73, 1.41)
  },
  strongRight(s) {
    const begin = s.wind * 0.27, end = s.hit + 0.43
    const course = (age) => {
      const t = smooth(age, s.wind * 0.87, s.hit) * (1 - smooth(age, s.hit + 0.071, end))
      a.lerpVectors(s.hand, up(s.to, 1.42), t)
      return placement(a, s, a, -1.09 * Math.sin(pi * t), 0.43 * Math.sin(pi * t), 0.08)
    }
    s.prop('wrist-rocket', begin, end, (u, age, m) => {
      m.position.copy(course(age))
      m.rotation.set(0, s.yaw, Math.sin(pi * u) * -0.63, 'YXZ')
      m.scale.setScalar(fade(u, 0.17, 0.91))
    })
    s.prop('wrist-chain', begin, end, (u, age, m) => {
      const target = course(age)
      m.position.copy(s.hand)
      m.lookAt(target)
      m.scale.setScalar(1)
      m.pose(m.position.distanceTo(target), age, 0.146 * fade(u))
    })
    sparks(s, sunny, 'burst', 2.16, 0.94, 1.38)
    shock(s, s.color, 2.59, 1.43)
  },
  weaponsLeft(s) {
    aura(s, 'off', 0.16, sunny)
    spray(s, { count: 7, origin: 'off', tone: sunny, width: 0.047, edge: hot, spread: 0.64 })
    sparks(s, sunny, 'burst', 2.4)
  },
  vent(s) {
    gather(s, { size: 0.37, hand: 'palms' })
    stream(s, { origin: 'palms', edge: ice, size: 0.211, spin: 19, spread: 1.78 })
    pressure(s, light, 1.08, 5)
    shock(s, ice, 3.41)
  },
  radical(s) {
    gather(s, { tone: '#ffd94a', hand: 'palms', size: 0.73 })
    rail(s, '#ff992d', '#fff8b6', 0.316)
    boom(s, s.to, s.radius, { dome: 0.49, tone: sunny, dirt: 0.57 })
  },
  cane(s) {
    aura(s, 'tip', 0.091, ice)
    strike(s, { height: 1.76, reach: 1.67, edge: steel })
  },
  humCut(s) {
    trail(s, ice)
    trace(s, [-2.09, 0.89, 0.31], [2.61, 1.39, -0.37], { from: s.hit + 0.07, width: 0.044 })
    sparks(s, light, 'shards', s.radius, 1.03, 0.93, s.hit + 0.16)
  },
  lullaby(s) {
    for (let i = 0; i < 5; i++) {
      s.prop('silent-note', i * 0.063, s.end, (u, age, m) => {
        const t = smooth(age, s.wind - 0.11 + 0.052 * i, s.hit + i * 0.11)
        const angle = 2 * pi * i / 5 + u * 5.13
        a.lerpVectors(s.release ?? s.tip, up(s.to, 1.41 + t), t)
        placement(m.position, s, a, 1.66 * t * Math.cos(angle), 0.69 * Math.sin(age * 5.71 + i), 1.17 * t * Math.sin(angle))
        m.scale.setScalar(1.42 * fade(u, 0.2, 0.78))
        m.rotation.set(0, s.yaw, 0.46 * Math.cos(6 * u + i), 'YXZ')
      })
    }
    field(s, { edge: '#8742cc', high: 0.61, size: 2.6 })
  },
  soulSolid(s) {
    aura(s, 'tip', 0.21, ice)
    dash(s)
    ridge(s, { height: 2.23, count: 7, width: 0.74 })
    sparks(s, light, 'shards', 2.53, 1.36)
  },
  soulKing(s) {
    s.prop('sea-soul', 0.06, s.end, (u, age, m) => {
      const t = smooth(age, s.wind - 0.21, s.hit)
      a.lerpVectors(s.eye, up(s.to, 2.83), t)
      placement(m.position, s, a, -1.31 * Math.sin(u * pi), 0.44 + 1.47 * Math.sin(u * pi), 0)
      m.rotation.y = s.yaw + pi + 0.67 * Math.sin(age * 4.3)
      m.scale.setScalar(4.36 * fade(u, 0.42, 0.76))
      m.pose(age)
    })
    stream(s, { origin: 'eye', edge: '#226966', size: 0.133 })
    ridge(s, { tone: ice, count: 9, radial: true, height: 2.97, width: 0.93 })
  },
  tidePalm(s) { strike(s, { height: 1.35, reach: 1.67, edge: ice }); sparks(s, blue, 'shards', 1.33) },
  brickFist(s) {
    dash(s)
    flow(s, 'to', 1.46)
    pressure(s, ice, 1.36, 4)
    boom(s, s.to, s.radius, { dirt: 0.49, dome: 0.078 })
  },
  droplets(s) {
    gather(s, { tone: ice, size: 0.39 })
    volley(s, { count: 7, spread: 0.47, size: 0.21, rise: 0.56 })
    sparks(s, s.color, 'shards', s.radius)
  },
  shoulderTide(s) {
    current(s, 1.16, 1.23)
    flow(s, 'to', 2.31)
    whirl(s, ice, 0.41)
  },
  vagabond(s) {
    flow(s, 'feet', 1.72)
    current(s, 0.53, 0.74)
    beam(s, { tone: ice, edge: blue, hand: 'palms', width: 0.21, from: s.wind * 0.88 })
    pressure(s, s.color, 1.43, 5)
    shock(s, ice, s.radius)
  },
}
