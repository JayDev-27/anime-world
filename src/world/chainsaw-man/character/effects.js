import { Vector3 } from 'three'
import { boom, fade, gather, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { aura, dash, effectHand, flame, placement, seal, shock, span, sparks, strike, up, volley, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { bind, pressure } from '../../../shared/combat/cast-elements.js'
import { guard, mend, spray, throwTool, whirl } from '../../../shared/combat/cast-common.js'
import { grasp } from '../../../shared/combat/hand.js'

const aim = new Vector3()
const red = '#f73545', amber = '#ffb044'

function cut(s, count, height, length) {
  trail(s, s.color)
  for (let i = 0; i < count; i++)
    swing(s, { tilt: (i % 2 ? 1 : -1) * (0.78 + i * 0.14),
      r: length, y: height + 0.18 * i, from: s.wind * 0.48 + i * 0.039, to: s.hit + 0.16 + i * 0.027 })
  sparks(s, s.color, 'burst', Math.min(s.radius, 2.41), 0.77, height)
}
function iron(s, where = effectHand(s), size = 0.73) {
  s.put('burst', 0.03, s.hit + 0.24, (u, _, m, f) => {
    m.position.copy(s[where])
    Object.assign(f, { k: u, seed: s.seed, spread: size, rise: 0.37, drop: 0.56, spin: 6,
      size: 0.053, alpha: fade(u, 0.12, 0.81) })
    f.tone.set(amber)
    f.edge.set(red)
  })
}
function ringEye(s, at, start, high, size) {
  for (let i = 0; i < 3; i++) s.put('sigil', start + 0.045 * i, s.hit + 0.54, (u, _, m, f) => {
    m.position.copy(up(s[at], high))
    m.rotation.set(pi / 2, s.yaw, i * 0.63 + u * 0.92, 'YXZ')
    m.scale.setScalar(size * (1 - i * 0.31) * (0.27 + 0.73 * smooth(u, 0, 0.33)))
    Object.assign(f, { k: u, spin: -3, alpha: 0.81 * fade(u, 0.15, 0.81), fan: 3 })
    f.tone.set(i === 1 ? red : amber)
  })
}
function foxBite(s) {
  gather(s, { hand: 'off', size: 0.39 })
  const start = s.wind * 0.67
  for (const id of ['fox-mask', 'fox-teeth', 'fox-bite']) {
    const lower = id === 'fox-bite'
    s.prop(id, start, s.hit + 0.58, (u, age, m) => {
      const lunge = smooth(age, start, s.hit)
      const closed = smooth(age, s.hit - 0.16, s.hit + 0.03)
      const y = 0.19 + 0.82 * lunge + (lower ? -0.17 : 0.21)
      placement(m.position, s, s.to, 2.47 - lunge, y, 0.27)
      m.rotation.set((lower ? 0.71 : -0.36) * (1 - closed), s.yaw - pi * 0.59, -0.07, 'YXZ')
      m.scale.setScalar(1.59 * fade(u, 0.32, 0.76))
    })
  }
  boom(s, s.to, s.radius, { tone: '#f6c1a5', dome: 0, dirt: 0.51 })
}
function raise(s, item, scale) {
  const blade = item === 'red-scythe'
  s.prop(item, 0, s.hit + 0.31, (u, age, m) => {
    const stroke = smooth(age, 0.29 * s.wind, s.hit)
    const finish = smooth(age, s.hit, s.hit + 0.28)
    const size = scale * fade(u, 0.36, 0.73)
    const side = s.step % 2 ? 1 : -1
    const dy = s.hand.y - s.feet.y
    // Keep the bottom edge of the heavy head just above the ground.
    const drop = Math.asin(Math.min(0.7, Math.max(-0.6, (dy / Math.max(size, 0.13) - 0.46) / 1.03)))
    const pitch = blade ? -0.11 : -1.33 * (1 - stroke) + drop * stroke - 0.63 * finish
    m.position.copy(s.hand)
    m.rotation.set(pitch, s.yaw + side * (0.84 - 1.2 * stroke), blade ? 1.43 : 0, 'YXZ')
    m.scale.setScalar(size)
  })
  aura(s, 'hand', 0.21, red, 0, s.wind)
}

function detonate(s, radius, scale = 1) {
  boom(s, s.to, radius, { tone: '#ff572d', edge: '#ffef93', dirt: 0.41, flash: 0.66, dome: scale })
  flame(s, { radius, alpha: 0.69 })
  sparks(s, '#ffdc8c', 'burst', radius * 0.9, 0.92, 0.68)
}

export const effects = {
  fuseKick(s) {
    strike(s, { height: [0.45, 1.03, 1.44][s.step], tilt: [0.1, -0.39, 1.21][s.step] })
    iron(s, s.step === 1 ? 'heel' : 'toe', 0.44)
    if (s.step === 2) detonate(s, 1.3, 0.46)
  },
  sparkShot(s) {
    volley(s, { size: 0.19, high: 1.13 })
    detonate(s, s.radius)
  },
  jetStep(s) {
    for (const at of ['heel', 'toe']) flame(s, { at, from: 0.04, until: s.hit, radius: 0.77 })
    dash(s, amber, 0.45, 2)
    detonate(s, s.radius, 0.54)
  },
  blastWheel(s) {
    for (let i = 0; i < 2; i++) {
      swing(s, { tone: i ? amber : red, back: !!i, r: 2.43 + i * 0.84,
        y: 0.66 + i * 0.54, tilt: i ? -0.66 : 0.56, from: s.wind * (0.17 + i * 0.36), to: s.hit + i * 0.23 })
    }
    trail(s, amber)
    detonate(s, s.radius, 0.47)
  },
  chainDetonation(s) {
    aura(s, 'eye', 0.32, amber, 0, s.wind, 1)
    for (let i = 0; i < 5; i++) {
      const a = i * pi * 0.4
      const point = placement(new Vector3(), s, s.to, Math.sin(a) * 3.5, 0, Math.cos(a) * 3.5)
      boom(s, point, 2.53, { t: s.hit + i * 0.062, tone: i % 2 ? red : amber, crater: 0, dirt: 0, flash: 0.17 })
    }
    detonate(s, s.radius, 0.45)
  },
  scrapper(s) {
    strike(s, { reach: 0.81, height: [1.25, 1.11, 1.41][s.step] })
  },
  lowBlow(s) {
    swing(s, { r: 1.6, tilt: 1.32, y: 0.72, from: s.wind * 0.48, to: s.hit + 0.15 })
    shock(s, s.color, 1.1, 0.83)
    sparks(s, amber, 'burst', 0.9, 0.7, 0.73)
  },
  bodyCheck(s) {
    trail(s, '#ffeaba')
    shock(s, s.color, 1.71, 1.17)
    sparks(s, '#b68970', 'burst', 1.84, 0.41, 0.11)
  },
  alleyCounter(s) {
    for (const back of [false, true]) swing(s, { back, r: 1.63, tilt: back ? 0.67 : -0.41,
      y: back ? 1.31 : 1, from: s.wind * (back ? 0.59 : 0.23), to: s.hit + (back ? 0.25 : 0.06) })
    shock(s, amber, 1.39, 1.22)
  },
  lastTrain(s) {
    dash(s, s.color, 1.18, 2)
    swing(s, { r: 2.41, y: 1.35, tilt: -1.23, from: s.wind * 0.71, to: s.hit + 0.17 })
    boom(s, s.to, s.radius, { dome: 0, crater: 0, flash: 0.34, dirt: 0.53 })
  },
  ripper(s) {
    strike(s, { tilt: s.step === 2 ? 0.16 : undefined, reach: 1.39 })
    iron(s)
    sparks(s, amber, 'burst', 0.94, 0.44, 0.82)
  },
  ripRun(s) { iron(s, 'tip'); dash(s, amber, 1.04, 4); cut(s, 2, 0.72, 1.73) },
  lineHook(s) { iron(s, 'tip'); bind(s, { count: 2, width: 0.049, wave: 0.44, tone: '#56576a', edge: amber }) },
  crossRev(s) { cut(s, 2, 1.03, 2.17); iron(s, 'off'); iron(s, 'hand') },
  whirlwindSaw(s) {
    iron(s, 'off'); iron(s, 'hand'); iron(s, 'tip')
    whirlwind(s, amber, 1.13, 7)
    boom(s, s.to, s.radius, { dirt: 0.39, dome: 0.12 })
  },
  impulse(s) {
    aura(s, 'hand', 0.069, red)
    spray(s, { width: 0.046 })
    pressure(s, '#fff6db', 1.21, 3)
    shock(s, red, 1.79, 1.11)
  },
  command(s) { ringEye(s, 'eye', 0, 0, 0.43); ringEye(s, 'to', s.wind * 0.63, 1.19, 1.37) },
  reins(s) {
    ringEye(s, 'to', 0.21, 1.28, 1.41)
    for (const hand of ['hand', 'off']) bind(s, { count: 3, hand, width: 0.047, edge: amber, wave: 1.7 })
  },
  crush(s) {
    seal(s, red, 'to', s.radius)
    for (let i = 0; i < 2; i++) s.put('sigil', s.wind * 0.34, s.hit + 0.16, (u, age, m, f) => {
      const push = smooth(age, s.wind, s.hit)
      placement(m.position, s, s.to, 0, 1.19 + (i ? 4.25 : -1.04) * (1 - push), 0)
      m.scale.setScalar(s.radius * (0.91 - 0.67 * push))
      Object.assign(f, { k: u, alpha: fade(u), fan: 6, spin: (i ? -1 : 1) * 4.2 })
      f.tone.set(s.color)
    })
    boom(s, s.to, s.radius, { dome: 0.34, dirt: 0.85 })
  },
  mallet(s) {
    raise(s, 'red-mallet', s.attack.size ?? 0.81)
    strike(s, { reach: s.attack.size ?? 1.08, tilt: s.attack.slot ? 1.46 : undefined })
    if (s.attack.slot) boom(s, s.to, s.radius, { dome: 0.28 })
  },
  reap(s) { raise(s, 'red-scythe', 1); whirlwind(s, red, 1.23, 3) },
  lancet(s) {
    s.hold('red-spear', 0, s.wind, false, false, 1.96)
    throwTool(s, 'red-spear', { turns: 0, rise: 0.38, height: 0.96 })
    sparks(s, red, 'shards')
  },
  lances(s) {
    gather(s, { size: 0.39 })
    for (let i = 0; i < s.attack.count; i++) {
      const a = i * 2.4, d = s.radius * Math.sqrt(i / s.attack.count) * 0.76
      const hit = s.hit + i * 0.023 - 0.14
      s.prop('red-spear', hit - 0.58, hit + 0.54, (u, age, m) => {
        const t = smooth(age, hit - 0.58, hit)
        placement(m.position, s, s.to, d * Math.sin(a), 1.17 + (1 - t) * 8.9, d * Math.cos(a))
        m.rotation.set(pi * 0.48 + i * 0.023, a, 0, 'YXZ')
        m.scale.setScalar(1.31 * fade(u, 0.13, 0.72))
      })
    }
    sparks(s, s.color, 'shards', 5.1, 0.78)
    shock(s, red, s.radius, 0.07)
  },
  foxBite,
  premonition(s) { ringEye(s, 'eye', 0, 0, 0.61); strike(s, { reach: 1.71 }); dash(s, s.color, 0.86, 2) },
  nail(s) { aura(s, 'tip', 0.21, s.color); strike(s, { reach: 1.83 }); sparks(s, red, 'shards') },
  sentence(s) {
    seal(s, s.color, 'to', s.radius, 0, s.end, 3)
    for (let i = 0; i < 3; i++) s.put('tether', 0.31 + i * 0.16, s.hit + 0.38, (u, age, m, f) => {
      const angle = i * pi * 2 / 3
      const t = smooth(age, s.wind, s.hit)
      placement(m.position, s, s.to, 3.2 * Math.sin(angle), 3.9, 3.2 * Math.cos(angle))
      aim.lerpVectors(m.position, up(s.to, 0.63), t)
      span(m, f, m.position, aim, 0.134, 0.081)
      Object.assign(f, { k: u, alpha: fade(u, 0.13, 0.84), spin: 0, sway: 0 })
      f.tone.set('#21182b')
      f.edge.set(red)
    })
    sparks(s, red)
  },
  pupSaw(s) {
    iron(s, 'tip', 0.53)
    strike(s, { height: 0.31, reach: s.attack.slot ? 1.16 : 0.67 })
    if (s.attack.slot) dash(s, s.color, 0.31, 2)
  },
  revCall(s) { iron(s, 'tip'); pressure(s, s.color, 0.31, 4); sparks(s, s.color, 'burst', 2.67, 0.29) },
  rescue(s) { trail(s, amber); mend(s, amber) },
  contract(s) {
    mend(s, '#ffb75c')
    for (let i = 0; i < 3; i++) aura(s, 'eye', 0.32 + i * 0.18, red, i * 0.23, 0.58 + i * 0.23, 0.64)
  },
  secondHand(s) { s.hold('hunter-sidearm', 0, s.hit + 0.27, true, false, 1.58); spray(s, { width: 0.032 }) },
  evasion(s) { cut(s, 2, 0.74, 1.29); dash(s, s.color, 0.68, 2) },
  palmPrint(s) {
    strike(s, { reach: 1.31 })
    grasp(s, 'ghost-hand', { start: 0, at: effectHand(s), lift: 0, high: 0, size: 1.64,
      distance: -0.13, curl: 0.28, around: pi, end: s.hit + 0.25 })
  },
  ghostGrab(s) {
    const end = new Vector3()
    s.put('tether', 0.06, s.hit + 0.58, (u, age, m, f) => {
      const t = smooth(age, 0.08, s.hit) * (1 - smooth(age, s.hit + 0.17, s.hit + 0.62))
      placement(end, s, s.to, 0, 1.27 - 0.21 * (1 - t), -0.84 - 5.4 * (1 - t))
      span(m, f, s.hand, end, 0.21 * fade(u, 0.29, 0.78))
      Object.assign(f, { k: u, alpha: fade(u) * 0.78, spin: 7, sway: 0.27, core: 1 })
      f.tone.set('#579789')
      f.edge.set('#bbffef')
    })
    grasp(s, 'ghost-hand', { around: pi, distance: 0.84, drift: 5.4, lift: 0.21, high: 1.27 })
  },
  cover(s) {
    guard(s, s.color, 1.71)
    grasp(s, 'ghost-hand', { at: 'feet', distance: 1.41, pitch: -1.51, curl: 0.11, size: 5.48, high: 0.51 })
  },
  clutch(s) {
    bind(s, { width: 0.093, count: 3 })
    grasp(s, 'ghost-hand', { around: pi / 2, distance: 1.05, drift: 1.76, count: 2 })
  },
  apparition(s) {
    whirl(s, s.color)
    grasp(s, 'ghost-hand', { distance: 2.38, drift: 0.69, count: s.attack.count, high: 0.36,
      pitch: -1.13, size: 5.86, end: s.end, lift: 2.06 })
    sparks(s, s.color)
  },
  thrownKnife(s) {
    s.hold('field-knife', 0, s.wind, true)
    throwTool(s, 'field-knife', { turns: 2, rise: 0.52, size: 1.38 })
    sparks(s, s.color)
  },
  drill(s) { cut(s, 3, 0.83, 1.44); iron(s, 'tip') },
}
