import { Vector3 } from 'three'
import { clamp, fade, pi, smooth, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, placement, seal, shock, span, sparks, up } from '../../../shared/combat/cast-strokes.js'
import { veil } from '../../../shared/combat/cast-elements.js'
import { throwTool } from '../../../shared/combat/cast-common.js'
import { trace } from '../../../shared/combat/cast-flight.js'

const loose = new Vector3(), a = new Vector3(), b = new Vector3()
function bow(s) {
  s.bowTop = s.off.clone()
  s.bowBottom = s.off.clone()
  for (const tip of [s.bowTop, s.bowBottom])
    s.put('tether', 0, s.wind + 0.21, (u, age, m, f) => {
      const t = 1 - smooth(age, s.wind - 0.032, s.wind + 0.055)
      loose.lerpVectors(s.bowTop, s.bowBottom, 0.5).lerp(s.hand, t)
      span(m, f, tip, loose, 0.0061)
      Object.assign(f, { k: u, alpha: fade(u, 0.09, 0.73), sway: 0.002, spin: 0 })
      f.tone.set(s.color)
    })
  s.put('tether', 0.04, s.wind + 0.04, (u, _, m, f) => {
    span(m, f, s.hand, b.copy(s.off).addScaledVector(s.dir, 0.31), 0.021)
    Object.assign(f, { k: u, alpha: fade(u, 0.07, 0.92), sway: 0, core: 1 })
    f.tone.set(s.color)
  })
  aura(s, 'off', 0.127, s.color, 0.02, s.wind + 0.12)
}

function arrow(s, i, count, high = false) {
  const angle = i * 2.39996, r = count === 1 ? 0 : 0.76 * s.radius * Math.sqrt(i / count)
  const offset = r * Math.cos(angle), depth = r * Math.sin(angle)
  const start = s.wind + i * (high ? 0.008 : 0.016), end = s.hit + i * 0.006
  const aim = placement(new Vector3(), s, s.to, offset, high ? 0.03 : 0.94, depth)
  function point(v, t) {
    v.lerpVectors(s.release ?? s.off, aim, t)
    return placement(v, s, v, offset * Math.sin(t * pi) * 0.71,
      Math.sin(t * pi) * (high ? 3.94 + 1.23 * Math.sin(i * 11) : 0.09), 0)
  }
  s.put('tether', start, end + 0.095, (u, age, m, f) => {
    const t = clamp((age - start) / (end - start))
    span(m, f, point(a, Math.max(0, t - (high ? 0.11 : 0.31))), point(b, t), high ? 0.024 : 0.042)
    Object.assign(f, { k: u, alpha: fade(u, 0.08, 0.59), core: 1, sway: 0, spin: 18 })
    f.tone.set(s.color)
    f.edge.set('#dfffff')
  })
}
export const quincy = {
  arrows(s) {
    bow(s)
    const n = s.step === 2 ? 2 : 1
    for (let i = 0; i < n; i++) arrow(s, i, n)
    sparks(s, s.color, 'shards', 1.34, 0.51, 0.92)
    shock(s, s.color, 1.08)
  },
  quincyStep(s) {
    trail(s, s.color)
    veil(s, s.color)
    trace(s, [0, 1.4, -1.19], [0, 0.51, 1.31])
    sparks(s, s.color, 'shards')
  },
  schneider(s) {
    bow(s)
    arcs(s, 'off', s.color, 0.61)
    throwTool(s, 'quincy-blade', { origin: 'off', turns: 0, rise: 0.06 })
    trace(s, [0, 1.09, -s.span * 0.71], [0, 1, 1.73], { width: 0.048, sway: 0.051 })
    sparks(s, s.color, 'shards')
  },
  lightRain(s) {
    bow(s)
    for (let i = 0; i < 23; i++) arrow(s, i, 23, true)
    seal(s, s.color, 'to', s.radius, s.wind, s.end, 6)
    sparks(s, s.color, 'shards', s.radius, 0.6)
  },
  sprenger(s) {
    bow(s)
    const radius = s.radius * 0.81
    const at = (i, r = radius) => [r * Math.sin(i * pi * 0.4), 0.14, r * Math.cos(i * pi * 0.4)]
    for (let i = 0; i < 5; i++) {
      const start = i * 0.098
      const p = at(i)
      const target = s.at(s.span + p[2], p[0])
      s.prop('quincy-blade', start, s.hit + 0.43, (u, _, m) => {
        m.position.copy(up(target, 0.89 + 3.77 * (1 - smooth(u, 0, 0.31))))
        m.rotation.x = pi / 2
        m.scale.setScalar(fade(u, 0.14, 0.87))
      })
      trace(s, p, at(i + 2), { from: start + 0.38, until: s.hit + 0.69, width: 0.036 })
    }
    seal(s, s.color, 'to', radius * 1.32, s.wind * 0.65, s.end, 5)
    shock(s, s.color, s.radius, 0.17)
    sparks(s, s.color, 'shards', s.radius, 1.41)
  },
}
