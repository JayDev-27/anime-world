import { boom, clamp, fade, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, dash, flame, placement, seal, shock, sparks, strike, volley } from '../../../shared/combat/cast-strokes.js'
import { ridge, veil } from '../../../shared/combat/cast-elements.js'
import { marksman, mend, throwTool } from '../../../shared/combat/cast-common.js'

function automail(s) {
  s.hold('automail-edge', 0, s.hit + 0.28, false, false, pi / 2)
  arcs(s, 'hand', s.color, 0.59, 0.01, s.wind + 0.11)
  strike(s, { reach: 1.12 })
}
function transmute(s, at = 'to', tone = s.color, size = s.radius) {
  seal(s, tone, at, size, 0.05, s.hit + 0.61, 3)
  arcs(s, 'hand', tone, 0.71)
  arcs(s, 'off', tone, 0.65)
  arcs(s, at, tone, size * 0.86, s.hit - 0.24, s.hit + 0.34)
}
function wall(s, ring = false) {
  transmute(s)
  for (let i = -3; i <= 3; i++) {
    const angle = i * pi * 2 / 7
    const side = ring ? 1.52 * Math.sin(angle) : i * 0.79
    const reach = ring ? 1.52 * Math.cos(angle) : 0.55 - Math.abs(i) * 0.17
    s.prop('stone-buttress', s.wind * 0.61 + Math.abs(i) * 0.027, s.end, (u, _, m) => {
      placement(m.position, s, s.to, side, -0.04, reach)
      m.rotation.y = s.yaw + (ring ? angle : 0.113 * i)
      const h = (2.47 - 0.29 * Math.abs(i)) * (ring ? 0.81 : 1)
      m.scale.set(ring ? 1.36 : 0.94, Math.max(0.01, h * fade(u, 0.21, 0.76)), 0.98)
    })
  }
  sparks(s, s.color, 'rubble', s.radius, 0.61, 0.13)
}
function change(s) {
  transmute(s)
  ridge(s, { count: 13, height: 2.5, radial: true, width: 1.17 })
  boom(s, s.to, s.radius, { dome: 0.18, dirt: 0.83 })
}
function shatter(s) {
  arcs(s, 'hand', s.color, 0.83)
  arcs(s, 'to', s.color, s.radius, s.hit - 0.14)
  boom(s, s.to, s.radius, { dome: 0.12, dirt: 1.2 })
}
function ignition(s, pos, delay, radius) {
  const t = s.hit + delay
  const key = 'point' + pos
  s[key] = s.at(s.span, pos)
  flame(s, { radius, at: key, from: t - 0.06, until: Math.min(t + 0.81, s.end) })
  boom(s, s[key], radius, { t, dome: 0.41, dirt: 0.07, crater: 0 })
}
export const effects = {
  automail,
  charge(s) { automail(s); dash(s, s.color, 1.04, 2) },
  earthSpears(s) {
    arcs(s, s.attack.hand || 'hand', s.color, 0.71)
    seal(s, s.color, 'from', 1.34, s.wind * 0.45, s.hit + 0.3, 3)
    ridge(s, { tone: '#8d9da4', count: 14, height: 2.87, width: 0.87 })
    sparks(s, s.color)
  },
  stonewall: (s) => wall(s),
  cage: (s) => wall(s, true),
  transmutation: change,
  gauntlet(s) {
    const high = s.attack.high || 1.41
    strike(s, { height: high, reach: 1.21 })
    if (s.step === 2) sparks(s, '#f9d592', 'burst', 1.63, 0.58, high)
  },
  wrench(s) {
    throwTool(s, 'repair-wrench', { turns: 2, rise: 1.4, roll: 0.25 })
    sparks(s, s.color, 'burst', 1.82)
    shock(s)
  },
  maintenance(s) {
    mend(s)
    for (const hand of ['hand', 'off']) aura(s, hand, 0.11, '#ffe098')
    sparks(s, '#ffdc67', 'shards', 1.26, 0.97)
  },
  filings(s) {
    swing(s, { r: 1.54, from: 0.15, to: s.hit + 0.23 })
    sparks(s, '#c4dbef', 'shards', 2.31)
    shock(s, s.color, 1.26)
  },
  spark(s) {
    const basic = !s.attack.slot
    const size = basic ? 0.85 + s.step * 0.16 : 2.14
    aura(s, 'hand', 0.127, '#fada82')
    s.put('burst', s.wind, s.hit + 0.11, (u, age, m, f) => {
      const t = clamp((age - s.wind) / (s.hit - s.wind || 0.01))
      m.position.lerpVectors(s.release ?? s.hand, s.to, t).y += 0.6 * t
      Object.assign(f, { k: u, spread: 0.27, size: 0.053, rise: 0.34, alpha: fade(u) })
      f.tone.set('#ffe97e')
    })
    ignition(s, 0, 0, size)
  },
  curtain(s) {
    aura(s, 'hand', 0.135, '#ffdb74')
    for (let i = -2; i <= 2; i++) ignition(s, 0.83 * i, 0.06 * Math.abs(i), 1.14)
  },
  crossfire(s) {
    // The igniting wave races along the ground before the staggered bursts.
    aura(s, 'hand', 0.16, '#ffd574')
    volley(s, { tone: '#ffb660', count: 5, size: 0.095, rise: 0.28, spread: 0.56, high: 0.22 })
    for (let i = 0; i < 5; i++) ignition(s, (i - 2) * 0.9, i * 0.083, 1.15 + 0.19 * i)
  },
  firestorm(s) {
    aura(s, 'hand', 0.23, '#fffaab')
    for (let i = -1; i <= 1; i++) ignition(s, i * 1.61, 0.08 * (i + 1), 2.1 + 0.5 * i)
    flame(s, { radius: 3.7, from: s.hit, until: s.end })
    boom(s, s.to, s.radius, { t: s.hit + 0.21, dirt: 0.26 })
  },
  sidearm: marksman,
  breakTouch(s) { trail(s, s.color); shatter(s) },
  shatter,
  assembly(s) {
    shatter(s)
    arcs(s, 'off', '#a2e6ff', 0.89, s.wind * 0.59, s.hit + 0.32)
    ridge(s, { radial: true, tone: '#a2e6ff', count: 9, height: 2.4 })
  },
  sense(s) {
    aura(s, 'eye', 0.12, s.color)
    seal(s, s.color, 'to', s.radius, 0.06, s.end, 4)
    for (let i = 0; i < 3; i++)
      s.put('ring', s.wind * 0.29 + i * 0.08, s.end, (u, _, m, f) => {
        m.position.copy(s.to).y += (i + 1) * 0.31
        m.scale.setScalar(0.6 + 1.62 * (1 - smooth(u, 0.01, 0.38)))
        f.k = u
        f.alpha = fade(u)
        f.tone.set(s.color)
      })
  },
  royal(s) { veil(s, s.color); dash(s, '#ffca63', 1.08, 2) },
  rockShot(s) {
    transmute(s, 'feet', '#8ad5e7', 1.07)
    volley(s, { tone: '#948677', size: 0.66, piece: 'rock', rise: 0.51 })
    sparks(s, '#857c6b', 'rubble', 1.94)
  },
  stones(s) {
    transmute(s, 'feet', '#aee2ff', 1.78)
    volley(s, { piece: 'rock', tone: '#978c78', count: 7, size: 0.39, spread: 0.88, rise: 1.03 })
    boom(s, s.to, s.radius, { dirt: 0.73 })
  },
  strongArm(s) { change(s); sparks(s, '#ffc678', 'burst', 3.42, 0.85) },
}
