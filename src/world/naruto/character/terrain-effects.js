import { Vector3 } from 'three'
import { socket } from '../../../shared/cast/anchors.js'
import { sides, tau } from '../../../shared/cast/sculpt.js'
import { boom, clamp, fade, gather, pi, smooth } from '../../../shared/combat/strokes.js'
import { aura, placement, shock, span, sparks, strike, up } from '../../../shared/combat/cast-strokes.js'
import { stream, converge } from '../../../shared/combat/cast-flight.js'
import { throwTool, whirl } from '../../../shared/combat/cast-common.js'

const a = new Vector3(), b = new Vector3()
const ink = '#160e27', dusk = '#513674', dust = '#ba713e', sand = '#f3c88a'

function sewing(s, count, high, radius) {
  for (let i = 0; i < count; i++) {
    const angle = tau * i / count + 0.48, x = Math.sin(angle), z = Math.cos(angle)
    const start = s.wind + (s.hit - s.wind) * (0.11 + 0.39 * ((i * 3.712) % 1))
    const base = s.at(s.span + radius * z, radius * x)
    s.put('tendril', start, s.end, (u, age, m, f) => {
      const rise = smooth(age, start, s.hit) * (1 - smooth(u, 0.72, 1))
      const curl = 0.55 + 0.41 * Math.sin(tau * u + 0.3)
      placement(b, s, s.to, -x * curl, high * (0.81 + 0.31 * Math.sin(i * 7.9)), -z * curl)
      b.lerp(base, 1 - rise)
      span(m, f, base, b, 0.17 * rise, 0.074 * rise)
      Object.assign(f, { k: u, alpha: fade(u, 0.12, 0.92), spin: 6.7, sway: 0.37 * rise,
        rise: 0.47 * rise, seed: i })
      f.edge.set(ink)
      f.tone.set(dusk)
    })
  }
  shock(s, s.color, 0.89, 0.91)
}

export const nara = {
  knifeFlurry(s) {
    aura(s, 'tip', 0.121, '#8ab7fa', 0, s.wind + 0.13)
    strike(s, { reach: 0.87 })
  },
  shadowLine(s) {
    gather(s, { tone: dusk, hand: 'palms', size: 0.27 })
    const from = s.wind * 0.33
    let path
    s.prop('shadow-tape', from, s.end, (u, age, m) => {
      if (!path) {
        path = m
        m.fit(s)
      }
      m.position.copy(s.from)
      m.rotation.set(0, s.yaw, 0)
      m.pose(smooth(age, from, s.hit) * (1 - smooth(u, 0.84, 1)), fade(u, 0.07, 0.92))
    })
    sewing(s, 4, 1.34, 0.53)
  },
  shadowSpikes(s) {
    gather(s, { tone: s.color, hand: 'palms', size: 0.24 })
    sewing(s, 10, 3.47, 1.61)
    sparks(s, dusk, 'shards', 2.71, 0.96)
  },
  trapBlade(s) {
    aura(s, 'off', 0.18, '#89baff')
    throwTool(s, 'twin-knife', { size: 1.53, turns: 4.13, height: 0.13, rise: 0.34, roll: -1.13, origin: 'off' })
    sewing(s, 6, 0.64, 0.91)
    whirl(s, dusk, 0.023, 1.28)
  },
  shadowPetals(s) {
    nara.shadowLine(s)
    sewing(s, 13, 2.97, s.radius * 0.84)
    whirl(s, dusk, 0.041, s.radius)
  },
}

// Use the gourd's actual animated neck. Its opening moves with the shoulder
// until the last grains leave it. Both streams follow a separately curving
// path to their destination, then drain away from the origin.
function pour(s, width, high, two = true) {
  socket(s, 'gourd', 'pack', 0, 0.494, 0)
  const start = s.wind * 0.33, until = s.hit + 0.41
  for (const sign of two ? sides : [1]) {
    s.prop('dune-stream', start, until, (u, age, m) => {
      const t = smooth(age, start, s.hit)
      const drain = smooth(age, s.hit, until)
      placement(a, s, s.to, sign * (two ? 0.52 : 0.01), high, 0)
      b.lerpVectors(s.gourd, a, t)
      m.position.lerpVectors(s.gourd, a, drain)
      const span = m.position.distanceTo(b)
      m.visible = span > 0.01
      if (m.visible) {
        m.lookAt(b)
        m.rotateZ(sign * 0.41)
        m.pose(span, width * fade(u, 0.15, 0.79), u, sign * 0.5 * pi)
      }
    })
  }
  stream(s, { tone: dust, edge: sand, origin: 'gourd', size: width * 0.32,
    spread: width + 0.41, spin: 12, rise: 1.04, high, from: start, until })
}

// The shell follows a moving target until impact. A pair of counter-spun
// ridges traces the advancing edge even as the final mound collapses.
function pack(s, radius, height, crush = false) {
  const guard = s.attack.slot === 1
  s.prop(guard ? 'dune-wall' : 'dune-shell', s.wind * 0.31, s.end, (u, age, m) => {
    const rise = smooth(age, s.wind * 0.31, s.hit)
    const flatten = crush ? smooth(age, s.hit + 0.06, s.hit + 0.39) : 0
    const t = rise * (1 - smooth(u, 0.69, 1))
    if (guard) placement(m.position, s, s.feet, 0, 0, 0.23)
    else m.position.copy(s.to)
    m.pose(t, flatten)
    m.rotation.y += s.yaw
    m.scale.multiply(a.set(radius, height, radius))
  })
  for (const sign of sides) {
    const angle = sign * 1.03
    const at = guard ? s.feet : s.to
    s.put('helix', s.wind * 0.42, s.end, (u, age, m, f) => {
      const t = smooth(age, s.wind * 0.42, s.hit) * (1 - smooth(u, 0.64, 1))
      const k = crush ? 1 - 0.87 * smooth(age, s.hit, s.hit + 0.43) : 1
      placement(a, s, at, radius * sign, 0, 0.02)
      placement(b, s, at, guard ? sign * radius * 0.21 : 0.01, height * t * k, guard ? radius : 0.02)
      span(m, f, guard ? a : at, b, 0.13 * t, 0.071 * t)
      Object.assign(f, { k: u, spin: guard ? 2.89 : tau * 1.7, fan: 1.14, seed: angle,
        sway: radius * t * (guard ? 0.21 : 1.12), hot: 0, alpha: fade(u, 0.17, 0.87) })
      f.edge.set(dust)
      f.tone.set(sand)
    })
  }
}

export const desert = {
  sandKnives(s) {
    pour(s, 0.123, 0.96, false)
    converge(s, { tone: sand, edge: dust, kind: 'rock', count: 3 + s.step, radius: 0.89,
      high: 1.11, size: 0.16, lift: 0.56, twist: 0.61 })
    sparks(s, sand, 'rubble', 1.29, 0.38, 0.83)
  },
  sandGuard(s) {
    pour(s, 0.217, 1.03)
    pack(s, 1.35, 2.18)
    whirl(s, sand, 0.16, 1.49)
  },
  sandWrap(s) {
    pour(s, 0.25, 1.59)
    pack(s, 0.87, 2.43)
    sparks(s, sand, 'rubble', 1.32, 0.75, 1.68)
  },
  sandWave(s) {
    pour(s, 0.46, 1.53)
    const heights = Array.from({ length: 33 }, (_, i) => s.at(s.span * i / 32).y)
    s.prop('dune-crest', s.wind * 0.49, s.end, (u, age, m) => {
      const t = smooth(age, s.wind * 0.49, s.hit), l = t * 32, i = Math.min(31, Math.floor(l))
      m.position.lerpVectors(s.from, s.to, t)
      m.position.y = heights[i] + (heights[i + 1] - heights[i]) * (l - i)
      m.rotation.set(0, s.yaw, 0)
      m.pose(s.radius, u, t)
    })
    sparks(s, sand, 'rubble', s.radius, 2.81, 1.69)
    boom(s, s.to, s.radius, { tone: sand, dome: 0.19, crater: 0, flash: 0.23 })
  },
  sandBurial(s) {
    pour(s, 0.49, 2.04)
    pack(s, 3.79, 4.26, true)
    whirl(s, sand, 0.17, 5.09)
    s.put('burst', s.wind, s.end, (u, _, m, f) => {
      m.position.copy(up(s.to, 1.22))
      Object.assign(f, { k: clamp(u * 1.61), alpha: fade(u, 0.21, 0.61), inward: 1, spread: 5.79, size: 0.17 })
      f.tone.set(dust)
    })
    boom(s, s.to, s.radius, { tone: sand, dirt: 1.63, dome: 0.19, t: s.hit + 0.18 })
  },
}
