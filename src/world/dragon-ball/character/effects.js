import { Vector3 } from 'three'
import { boom, clamp, fade, gather, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, dash, effectHand, pillar, placement, shock, sparks, span, strike, up, volley } from '../../../shared/combat/cast-strokes.js'
import { field, rail } from '../../../shared/combat/cast-elements.js'
import { auraBurst, mend, spray, throwTool, whirl } from '../../../shared/combat/cast-common.js'
import { converge, saucer } from '../../../shared/combat/cast-flight.js'

const a = new Vector3(), b = new Vector3()
const gold = '#ffdb52'

function powerUp(s, tone) {
  for (const i of [-1, 1]) {
    s.put('flame', 0, s.hit + 0.26, (u, _, m, f) => {
      placement(m.position, s, s.feet, i * 0.42, 0, 0)
      Object.assign(f, { k: u, seed: s.seed + i * 7, rise: 2.61, spread: 0.49,
        size: 0.135, alpha: fade(u, 0.23, 0.68) * 0.53, hot: 0.41 })
      f.tone.set(tone)
      f.edge.set(tone).multiplyScalar(0.54)
    })
  }
  arcs(s, 'feet', tone, 1.48, 0.2, s.hit + 0.22)
}

function kiWave(s) {
  const w = s.attack.size ?? 0.44
  if (s.attack.surge) powerUp(s, gold)
  gather(s, { hand: effectHand(s), size: w * 1.27 })
  rail(s, s.color, '#c8def6', w * 0.76, true)
  // Follow the front of the moving beam, then flare at ground contact.
  s.put('orb', s.wind, s.hit + 0.22, (u, age, m, f) => {
    const t = clamp((age - s.wind) / (s.hit - s.wind))
    m.position.lerpVectors(s.release ?? s[effectHand(s)], up(s.to, 0.96), t)
    m.scale.setScalar(w * (1.14 + t * 0.73))
    Object.assign(f, { k: u, spin: 9, hot: 0.75, alpha: fade(u, 0.1, 0.86) })
    f.tone.set(s.color)
  })
}

function skyBomb(s) {
  const size = s.attack.single ? 1.41 : 1.85
  const point = (v, t) => {
    placement(v, s, s.from, s.attack.single ? -0.39 : 0, size + 2.43, 1.04)
    v.lerp(up(s.to, 0.8), t)
    v.y += Math.sin(t * pi) * 1.23
    return v
  }
  s.put('burst', 0, s.wind, (u, _, m, f) => {
    point(m.position, 0)
    Object.assign(f, { k: u, inward: 1, spread: 6, size: 0.14, alpha: fade(u) })
    f.tone.set(s.color)
  })
  for (const kind of ['plasma', 'glow', 'arcs']) s.put(kind, 0.05, s.hit + 0.21, (u, age, m, f) => {
    const radius = size * smooth(age, 0, s.wind) * fade(u, 0.09, 0.91)
    point(m.position, smooth(age, s.wind, s.hit))
    if (kind === 'arcs') Object.assign(f, { len: radius * 1.4, wide: 0.031, fan: 1, sway: 0.34 })
    else m.scale.setScalar(radius * (kind === 'plasma' ? 1 : 3.83))
    if (kind === 'glow') s.face(m)
    Object.assign(f, { k: u, spin: 7, alpha: kind === 'glow' ? 0.21 : 0.97, hot: 0.48 })
    f.tone.set(s.attack.single ? '#d62a36' : '#168cff')
    f.edge.set(s.attack.single ? '#ff9c24' : '#d2fcff')
  })
  boom(s, s.to, s.radius, { dome: 0.67, dirt: 0.52 })
}

function screw(s) {
  gather(s, { size: 0.51 })
  aura(s, 'hand', 0.21, gold)
  arcs(s, 'hand', s.color, 0.66)
  for (let i = 0; i < 2; i++) s.put(i ? 'helix' : 'tether', s.wind, s.hit + 0.41, (u, age, m, f) => {
    const origin = s.release ?? s.hand
    const t = clamp((age - s.wind) / (s.hit - s.wind))
    a.lerpVectors(origin, up(s.to, 1.09), t)
    span(m, f, origin, a, (i ? 0.066 : 0.106) * fade(u, 0.04, 0.79))
    Object.assign(f, { k: u, spin: 39 * t, sway: i * 0.42, core: 1, alpha: fade(u, 0.04, 0.88), hot: 0.93 })
    f.tone.set(i ? s.color : gold)
    f.edge.set(i ? '#ec9aff' : '#fffeb9')
  })
  boom(s, s.to, s.radius, { dirt: 0.33, edge: gold })
}

function disc(s) {
  if (s.attack.count === 2) {
    for (const side of [-1, 1]) saucer(s, s.color, { side: side * 1.81, tilt: side * 0.45, size: 0.87 })
  } else saucer(s, s.color)
  sparks(s, s.color, 'burst', s.radius, 0.4, 1.03)
  shock(s, s.color, s.radius)
}

export const effects = {
  kiWave, screw, skyBomb, disc,
  overdrive(s) { powerUp(s, s.color); trail(s, s.color); dash(s, s.color, 1.18, 4); strike(s, { reach: 1.95 }) },
  salvo(s) {
    aura(s, 'hand', 0.32, s.color)
    aura(s, 'off', 0.32, s.color)
    converge(s, { count: s.attack.count, radius: 1.51, lift: 0.38, delay: 0.71,
      origin: (v, i) => v.copy(i % 2 ? s.hand : s.off) })
    boom(s, s.to, s.radius, { dirt: 0.29, dome: 0.26 })
  },
  bigBang(s) {
    aura(s, effectHand(s), 0.63, s.color)
    arcs(s, effectHand(s), s.color, 0.74)
    volley(s, { size: 0.87, rise: 0.28 })
    boom(s, s.to, s.radius)
  },
  explode(s) { powerUp(s, gold); auraBurst(s) },
  eyeRay(s) {
    aura(s, 'eye', 0.12, s.color)
    for (const sign of [-1, 1]) s.put('tether', s.wind, s.hit + 0.28, (u, age, m, f) => {
      placement(a, s, s.eye, sign * 0.054, 0, 0.027)
      b.lerpVectors(a, up(s.to, 1.03), smooth(age, s.wind, s.hit))
      span(m, f, a, b, 0.027 * fade(u))
      Object.assign(f, { k: u, core: 1, alpha: fade(u), hot: 0.97, sway: 0 })
      f.tone.set(s.color)
    })
    sparks(s, s.color)
  },
  scatterKi(s) {
    gather(s, { size: 0.61 })
    converge(s, { count: s.attack.count, lift: s.attack.hero === 'krillin' ? 4.1 : 1.24, radius: 3.38 })
    sparks(s, s.color)
  },
  cage(s) {
    gather(s, { size: 0.71 })
    converge(s, { count: s.attack.count, from: s.wind * 0.38, radius: 3.7, orbit: 3.7, twist: 1.24, delay: 0.25 })
    boom(s, s.to, s.radius)
  },
  bladeRush(s) {
    trail(s, s.color)
    for (let i = 0; i < 4; i++) swing(s, { tilt: -1.2 + 0.63 * i, r: 1.86, y: 0.81 + i * 0.25,
      from: s.wind * 0.34 + 0.057 * i, to: s.hit + 0.13 + 0.057 * i })
    sparks(s, s.color, 'shards')
  },
  hopeBlade(s) {
    powerUp(s, gold)
    s.put('tether', 0.08, s.hit + 0.23, (u, _, m, f) => {
      a.subVectors(s.tip, s.hand).normalize().multiplyScalar(4.6 * smooth(u, 0, 0.62)).add(s.tip)
      span(m, f, s.hand, a, 0.18 * fade(u))
      Object.assign(f, { k: u, alpha: fade(u, 0.21, 0.81), core: 1, sway: 0, hot: 0.73 })
      f.tone.set(s.color)
      f.edge.set('#ffffff')
    })
    swing(s, { tilt: 1.52, r: 4.73, y: 1.41, from: s.wind * 0.68, to: s.hit + 0.21 })
    boom(s, s.to, s.radius, { dirt: 0.62, dome: 0.44 })
  },
  flare(s) {
    aura(s, 'eye', 0.47, s.color, 0, s.hit + 0.18)
    s.put('burst', s.wind * 0.61, s.hit + 0.61, (u, _, m, f) => {
      m.position.copy(s.eye)
      Object.assign(f, { k: u, alpha: fade(u), spread: 4.81, size: 0.19, hot: 0.9 })
      f.tone.set(s.color)
    })
    shock(s, '#fffeda', s.radius, 1.42)
  },
  blaster(s) {
    s.hold('stun-gun', 0, s.hit + 0.21, false, false, -1.38)
    spray(s, { tone: s.color, width: 0.036 })
  },
  radarSweep(s) { s.hold('reader', 0, s.hit + 0.47); field(s, { count: 7, at: 'feet' }); whirl(s) },
  smokeCase(s) {
    s.hold('capsule', 0, s.wind)
    throwTool(s, 'capsule', { height: 0.24, size: 1.14, turns: 3, rise: 1.09 })
    for (const offset of [-1, 0, 1]) s.put('blackflame', s.hit, s.end, (u, _, m, f) => {
      placement(m.position, s, s.to, offset * 0.61, 0.12, 0)
      Object.assign(f, { k: u, seed: offset + 1, size: 0.89, rise: 1.76, spread: 1.41, alpha: 0.61 * fade(u) })
      f.tone.set(s.color)
      f.edge.set('#878c95')
    })
  },
  repair(s) { s.hold('capsule', 0, s.wind + 0.12); mend(s) },
  drone(s) {
    const position = (v) => placement(v, s, s.from, -0.81, 2.53, 0.78)
    s.prop('capsule-drone', 0.06, s.end, (u, _, m) => {
      position(m.position)
      m.position.y += 0.41 * (smooth(u, 0, 0.22) - 1)
      m.rotation.set(0.13, s.yaw, 0.043 * Math.sin(u * 14), 'YXZ')
      m.scale.setScalar(fade(u, 0.19, 0.81))
    })
    converge(s, { origin: position, count: s.attack.count, radius: 1.25, lift: 0.52, delay: 0.91, size: 0.14 })
    sparks(s, s.color)
  },
  gravitate(s) {
    aura(s, 'hand', 0.33, s.color)
    converge(s, { kind: 'rock', tone: '#756960', radius: 2, size: 0.38, lift: 1.39, orbit: 2,
      delay: 0.18, twist: 2.8, from: 0.1, end: s.hit + 0.13, tail: false, origin: (v) => v.copy(s.to) })
    pillar(s, { height: 2.61, width: 1.32, alpha: 0.37 })
    sparks(s, s.color)
  },
}
