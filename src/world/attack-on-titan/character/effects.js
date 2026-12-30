import { Vector3 } from 'three'
import { boom, clamp, fade, pi, smooth, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, dash, placement, shock, span, sparks, strike, whirlwind } from '../../../shared/combat/cast-strokes.js'
import { pressure, ridge } from '../../../shared/combat/cast-elements.js'
import { lightning, mend, throwTool } from '../../../shared/combat/cast-common.js'

const start = new Vector3(), point = new Vector3()
const steel = '#a9bac5', steam = '#cedee1'

function vent(s, at, t0, t1, size = 1, tone = steam, y = 0.33, alpha = 0.36) {
  s.put('blackflame', t0, t1, (u, _, m, f) => {
    m.position.copy(s[at]).y += y
    Object.assign(f, { rise: 2.05 * size, spread: 0.99 * size, size: 0.73 * size,
      seed: s.seed + 1, alpha: alpha * fade(u, 0.1, 0.53) })
    f.tone.set(tone)
    f.edge.set(tone)
  })
}
function gear(s, size = 1) {
  for (const side of [-1, 1]) {
    const end = s.at(s.span, 0.26 * side)
    end.y += 0.39 * size
    s.put('tether', 0.01, s.hit, (u, _, m, f) => {
      placement(start, s, s.feet, side * 0.32, 0.94 * s.scale, -0.047)
      point.lerpVectors(start, end, smooth(u, 0, 0.21))
      span(m, f, start, point, 0.012)
      Object.assign(f, { alpha: fade(u, 0.081, 0.76), k: u, hot: 0.22,
        sway: 0.025 * Math.sin(u * 13), rise: -0.093 * (1 - u) })
      f.tone.set('#56616b')
      f.edge.set('#d2e6ee')
    })
    s.put('burst', 0.02, s.wind * 0.7, (u, _, m, f) => {
      placement(m.position, s, s.feet, side * 0.27, 0.87 * s.scale, -0.16 - 0.86 * u)
      Object.assign(f, { k: u, spread: 0.47, rise: 0.23, size: 0.084, alpha: fade(u) * 0.53 })
      f.tone.set(steam)
    })
  }
  vent(s, 'from', s.wind * 0.11, s.hit + 0.18, 0.71, steam, 0.49, 0.25)
}
function hook(s) { gear(s); dash(s, s.color, 1.17, 3) }
function salvo(s) {
  const n = s.attack.count || 1
  if (n > 2) vent(s, 'feet', 0.09, s.wind, 0.51, steam, 0.76, 0.33)
  for (let j = 0; j < n; j++) {
    const offset = (j - (n - 1) / 2) * (n === 2 ? 0.73 : 1.25)
    const end = s.hit + j * 0.056
    const point = s.at(s.span, offset)
    throwTool(s, 'thunder-spear', { origin: j % 2 ? 'off' : 'hand', turns: 0, height: 0.79,
      side: offset * 0.29, offset, rise: 0.22, from: s.wind + 0.055 * j, end })
    boom(s, point, s.radius * (n > 2 ? 0.44 : 0.89), { t: end, tone: '#ffac44', dirt: 0.59 })
  }
  vent(s, 'from', s.wind - 0.09, s.wind + 0.63, 0.69, steam, 1.13)
}
function transform(s) {
  const { form } = s.attack
  const annie = form === 'female', colossal = form === 'colossal', armor = form === 'armored'
  const start = s.wind - 0.036
  const until = s.end - 0.056
  const size = Math.max(0.64, Math.min(colossal ? 6.75 : 4.25, s.span * (colossal ? 0.57 : 0.48)))
  const origin = s.at(Math.max(0.49, s.span - size * (colossal ? 0.48 : 1.11)))
  s.shift = origin
  s.fadeBody(start, until - 0.1)
  arcs(s, 'feet', '#ffda76', 2.13, 0, s.wind + 0.25)
  vent(s, 'shift', start - 0.11, s.hit + 0.24, 2.7, steam, 0.13, 0.5)
  boom(s, origin, 2.51, { t: start, dome: 0.59, dirt: 0.48 })
  s.prop(annie ? 'giant' : 'titan-' + form, start, until, (u, age, m) => {
    const t = clamp((age - start) / (s.hit - start))
    const vanish = smooth(age, until - 0.61, until)
    const hit = smooth(t, armor ? 0.21 : 0.62, 0.99) * (1 - 0.57 * smooth(age, s.hit + 0.14, until))
    const k = size * (0.08 + 0.92 * smooth(t, 0.02, 0.37)) * (1 - 0.97 * vanish)
    m.rotation.y = s.yaw
    m.position.copy(origin)
    if (annie) {
      const scale = k * 0.139
      m.userData.move(age, 1, hit, t * 1.04 + Math.max(0, age - s.hit) * 0.61)
      placement(m.position, s, origin, scale, 0, -7.4 * scale)
      m.scale.setScalar(scale)
    } else {
      const rush = armor ? 0.66 : colossal ? 0 : 0.21
      m.position.addScaledVector(s.dir, size * hit * rush)
      m.userData.pose(age, hit)
      m.scale.setScalar(k)
    }
  })
  if (colossal) lightning(s, '#ffac4c', 6, 15, 0.127)
  boom(s, s.to, s.radius, { tone: s.color, dirt: 1.3, dome: colossal ? 0.68 : 0.33 })
  vent(s, 'shift', until - 0.91, s.end, 2.74, steam, 0.04, 0.46)
}
function signal(s) {
  const point = s.to.clone().setY(s.to.y + 2.51)
  s.marker = point
  s.put('orb', s.wind * 0.64, s.hit + 0.48, (u, age, m, f) => {
    const t = smooth(age, s.wind, s.hit)
    m.position.lerpVectors(s.release ?? s.hand, point, t)
    m.position.y += Math.sin(t * pi) * 1.58
    m.scale.setScalar(0.042 + 0.098 * smooth(age, s.wind, s.wind + 0.1))
    Object.assign(f, { k: u, seed: 3, alpha: fade(u) })
    f.tone.set(s.color)
  })
  vent(s, 'marker', s.hit - 0.09, s.end, 1.53, s.color, 0, 0.68)
  sparks(s, s.color, 'burst', 1.3, 0.55, 2.56)
}

export const effects = {
  blades: (s) => strike(s, { tone: steel, edge: s.color, reach: 1.21 }),
  hook, flare: signal, spear: salvo, salvo, shift: transform,
  harden(s) {
    arcs(s, 'hand', s.color, 0.74)
    ridge(s, { width: 0.86, height: 2.63, count: 10, radial: !s.attack.fly })
    sparks(s, s.color, 'shards')
  },
  roar(s) {
    vent(s, 'eye', s.wind * 0.13, s.wind + 0.1, 0.28, steam, -0.09, 0.48)
    s.releaseSocket = 'eye'
    pressure(s, s.color, 1.4, 6)
    vent(s, 'to', s.wind, s.end, 1.66)
  },
  scarf(s) { gear(s); trail(s, s.color); strike(s, { reach: 1.49 }) },
  rush(s) { gear(s); whirlwind(s, s.color, 1.28, 7); if (s.attack.mend) mend(s) },
  rescue(s) { gear(s); mend(s) },
  steam(s) {
    vent(s, 'feet', 0, s.end, 2.26)
    pressure(s, steam, 0.83)
  },
  nape(s) {
    gear(s)
    trail(s, steel)
    for (const k of [-1, 1]) swing(s, { tilt: 0.73 * k, r: 2.31, y: 1.81,
      from: s.wind * 0.51, to: s.hit + 0.22, back: k > 0 })
    shock(s, s.color, 1.38, 1.68)
  },
  reel(s) { gear(s); whirlwind(s, s.color, 0.94, 6) },
  spiral(s) { gear(s, 1.5); whirlwind(s, s.color, 1.33, 9); sparks(s, s.color, 'shards', 2.71) },
  rally(s) { signal(s); mend(s) },
  charge(s) {
    gear(s)
    dash(s, '#dce7ba', 0.88, 4)
    for (const k of [-1, 1]) {
      const key = 'side' + k
      s[key] = s.at(s.span * 0.71, k * 1.65)
      vent(s, key, 0.15, s.end, 1.53, '#dfc495', 0.02, 0.38)
    }
    sparks(s, '#cfb882', 'rubble', 3.15)
  },
  boost(s) { gear(s, 0.72); dash(s, steam, 1.21, 2) },
  heel(s) { trail(s, s.color); strike(s, { height: 1.6, tilt: 0.44, reach: 1.29 }) },
}
