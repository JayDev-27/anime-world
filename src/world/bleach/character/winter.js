import { Vector3 } from 'three'
import { clamp, fade, gather, petals, pi, smooth, trail } from '../../../shared/combat/strokes.js'
import { aura, beam, pillar, placement, seal, shock, sparks, strike, up } from '../../../shared/combat/cast-strokes.js'
import { fall, field, ridge } from '../../../shared/combat/cast-elements.js'
import { whirl } from '../../../shared/combat/cast-common.js'
import { stream, trace } from '../../../shared/combat/cast-flight.js'

const white = '#fbfdff', ice = '#81c4f1', head = new Vector3()
function flower(s, base, height, size, delay = 0) {
  for (let i = 0; i < 6; i++) {
    const angle = i * pi / 3
    s.put('crystal', s.hit - 0.14 + delay, s.end, (u, _, m, f) => {
      m.position.copy(up(base, height))
      m.rotation.set(pi * 0.19, s.yaw + u * 0.23, angle, 'YXZ')
      const grow = fade(u, 0.28, 0.81)
      m.scale.set(0.23, 1.43, 0.29).multiplyScalar(Math.max(0.001, size * grow))
      Object.assign(f, { k: grow, alpha: fade(u, 0.15, 0.79), seed: i })
      f.tone.set(i % 2 ? s.color : ice)
    })
  }
}
function dragon(s, from = s.wind - 0.19, winged = false) {
  s.put('water', from, s.hit + 0.39, (u, age, m, f) => {
    const t = clamp((age - from) / (s.hit - from))
    const h = winged ? 4.18 : 1.63
    if (winged) placement(m.position, s, s.feet, 0.1, h - 0.69, -0.94)
    else m.position.copy(s.release ?? s.tip)
    head.copy(up(s.to, 0.66 + h * Math.sin(t * pi)))
    m.lookAt(head)
    Object.assign(f, { k: 1.12, len: Math.max(0.11, m.position.distanceTo(head) * t),
      size: (winged ? 0.98 : 0.68) * smooth(u, 0, 0.26), sway: 0.76, alpha: fade(u, 0.16, 0.75) })
    f.tone.set('#2c88ae')
    f.edge.set('#edffff')
  })
  sparks(s, s.color, 'shards')
  shock(s, ice, s.radius * 0.73)
}
export const winter = {
  whiteCut(s) {
    aura(s, 'tip', 0.137, s.color, 0, s.hit + 0.23)
    strike(s, { reach: 1.18 })
    sparks(s, ice, 'shards', 1.15, 0.68, 0.97)
  },
  moonIce(s) {
    seal(s, s.color, 'to', s.radius, 0, s.end, 6)
    pillar(s, { height: 8.14, width: s.radius * 0.59, alpha: 0.48, from: s.hit - 0.26 })
    ridge(s, { count: 7, width: 0.47, height: 3.31, radial: true })
  },
  snowGust(s) {
    stream(s, { size: 0.21, edge: white, spread: 1.73 })
    beam(s, { tone: ice, edge: white, width: 0.17 })
    ridge(s, { count: 8, wall: true, height: 2.24, width: 0.81 })
  },
  whiteBlade(s) {
    trail(s, ice)
    aura(s, 'tip', 0.21, s.color)
    beam(s, { hand: 'tip', from: s.wind * 0.31, until: s.hit + 0.21, width: 0.074 })
    ridge(s, { height: 1.45, width: 0.56, count: 7 })
  },
  frozenBloom(s) {
    gather(s, { hand: 'tip', size: 0.39 })
    field(s, { count: 6, high: 0.08 })
    flower(s, s.to, 1.94, 2.54)
    ridge(s, { height: 4.61, radial: true, width: 0.95, count: 12 })
    petals(s, s.to, s.radius, s.hit, { tone: white, edge: ice, high: 1.9 })
  },
  iceDragon(s) {
    gather(s, { hand: 'tip', size: 0.23 })
    dragon(s)
    ridge(s, { height: 1.46, width: 0.56, count: 8 })
  },
  iceCross(s) {
    trail(s, s.color)
    aura(s, 'tip', 0.23, white)
    for (const a of [0, pi / 2]) {
      const x = 1.71 * Math.sin(a), y = 1.71 * Math.cos(a)
      trace(s, [-x, 1.41 - y, 0], [x, 1.41 + y, 0], { from: s.wind * 0.54, width: 0.17, edge: white })
    }
    shock(s, s.color, 2.47)
    sparks(s, s.color, 'shards')
  },
  iceFlowers(s) {
    fall(s, { count: 14, kind: 'crystal', rock: ice, size: 0.64, from: 7.91 })
    for (let i = -2; i <= 2; i++) flower(s, s.at(s.span + Math.cos(i * 4), i * 1.74),
      1.36 + i * 0.29, 0.79, Math.abs(i) * 0.084)
    whirl(s, ice)
  },
  iceWings(s) {
    s.prop('glacier-wings', 0.03, s.end, (u, age, m) => {
      placement(m.position, s, s.eye, 0, -0.18, -0.31)
      m.rotation.y = s.yaw
      m.scale.setScalar(fade(u, 0.23, 0.87))
      m.pose(fade(u, 0.28, 0.72), age * 5.6)
    })
    dragon(s, s.wind - 0.12, true)
    ridge(s, { height: 3.72, radial: true, width: 1.28, count: 9 })
    seal(s, s.color, 'to', s.radius, s.wind * 0.63, s.end, 6)
  },
}
