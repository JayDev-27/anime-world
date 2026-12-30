import { Vector3 } from 'three'
import { boom, fade, gather, swing, trail } from '../../../shared/combat/strokes.js'
import { arcs, aura, beam, dash, flame, pillar, seal, shock, span, sparks, strike, volley,
  whirlwind } from '../../../shared/combat/cast-strokes.js'
import { field, rail, veil } from '../../../shared/combat/cast-elements.js'
import { auraBurst, crescent, lightning, sphere, whirl } from '../../../shared/combat/cast-common.js'

const up = new Vector3(), down = new Vector3()

function sunlight(s) {
  // Each droplet focuses into its own column. The first lens is directly
  // overhead. Successive ones fan out in a golden-angle spiral.
  for (let j = 0; j < 13; j++) {
    const a = j * 2.39996, r = Math.sqrt(j / 13) * s.radius * 0.78
    const floor = s.to.clone()
    floor.x += Math.cos(a) * r
    floor.z += Math.sin(a) * r
    const height = 3.95 + 2.11 * (1 + Math.sin(j + 0.82))
    const t = s.hit + (j % 5) * 0.061
    s.put('orb', s.wind * (0.15 + (j % 3) * 0.19), t + 0.23, (u, _, m, f) => {
      m.position.copy(floor)
      m.position.y += height
      m.scale.set(0.27, 0.108, 0.27).multiplyScalar(fade(u, 0.42, 0.67))
      Object.assign(f, { k: u, alpha: fade(u), hollow: 0.56, seed: j })
      f.tone.set('#70ddff')
    })
    s.put('tether', t - 0.29, t + 0.31, (u, _, m, f) => {
      up.copy(floor).y += height
      down.lerpVectors(up, floor, Math.min(1, u * 2.27))
      span(m, f, up, down, 0.043 * fade(u))
      Object.assign(f, { k: u, sway: 0, alpha: fade(u), hot: 0.86 })
      f.tone.set('#fffce3')
      f.edge.set(s.color)
    })
  }
  sparks(s, '#ffe59a', 'burst', s.radius, 0.53)
}
function tempest(s) {
  lightning(s, s.color, 7, 10.3, 0.135)
  whirl(s)
  for (let j = 0; j < 8; j++)
    s.put('slash', s.wind * 0.51 + 0.092 * j, s.end, (u, _, m, f) => {
      m.position.copy(s.to)
      m.position.y += (j + 1) * 0.41 + u * 0.71
      m.rotation.set(0.13, -u * 6.4 + j * 1.96, 0)
      m.scale.setScalar((1.13 + j * 0.31) * fade(u, 0.22, 0.71))
      Object.assign(f, { k: 0.31 + u * 0.57, alpha: fade(u) })
      f.tone.set(j % 2 ? '#546ec5' : s.color)
    })
}

export const effects = {
  sunlight, tempest,
  consume(s) {
    whirl(s)
    sphere(s)
    s.put('burst', 0.11, s.hit + 0.14, (u, _, m, f) => {
      m.position.copy(s.to).y += 1.35
      Object.assign(f, { k: u, inward: 1, spread: s.radius * 1.37, size: 0.23, alpha: fade(u) })
      f.tone.set('#aa75ff')
    })
    shock(s, '#9966ff', s.radius * 0.87)
  },
  roar(s) {
    beam(s, { hand: 'eye', width: 0.31, nerves: true })
    lightning(s, '#d975fc', 3)
  },
  chaos(s) {
    crescent(s, s.color, -0.41)
    crescent(s, '#ac72ca', 1.12, 1.14, 0.113)
    arcs(s, 'hand', s.color, 1.41)
  },
  verdict(s) {
    trail(s, s.color)
    lightning(s, s.color, 6)
    boom(s, s.to, s.radius, { dome: 0.29, dirt: 1.21 })
  },
  emberBlade(s) {
    strike(s, { reach: 1.13, edge: '#ffe58e' })
    flame(s, { at: 'hand', from: 0, until: s.hit + 0.26, radius: 0.49 })
  },
  smoulder(s) { veil(s, '#842438'); flame(s, { dark: true, radius: 1.35 }) },
  blackArc(s) {
    flame(s, { at: 'tip', dark: true, radius: 0.37, from: 0.05, until: s.wind + 0.04 })
    crescent(s, s.color, 0.31, 1.32)
    flame(s, { dark: true, radius: 1.91 })
  },
  firewall(s) {
    for (let i = -2; i <= 2; i++) {
      const angle = i * 0.56
      const key = 'post' + i
      s[key] = s.at(1.79 * Math.cos(angle), 1.79 * Math.sin(angle))
      flame(s, { dark: true, at: key, radius: 1.47, from: 0.04 + Math.abs(i) * 0.12, alpha: 0.66 })
    }
    shock(s, s.color, s.radius)
  },
  hellFlare(s) {
    sphere(s, { edge: '#280a23', until: s.hit + 0.3 })
    flame(s, { dark: true, radius: 3.7, edge: '#fee885' })
    boom(s, s.to, s.radius, { dome: 0.61, dirt: 0.44 })
  },
  chime(s) {
    seal(s, s.color, 'to', s.radius, 0, s.end, 5)
    for (let i = 0; i < 3; i++) shock(s, s.color, 1.5 + i * 0.43, 0.44 + i * 0.39)
  },
  overdrive(s) {
    seal(s, '#ff8fab', 'feet', 1.46, 0, s.hit, 5)
    seal(s, s.color, 'to', s.radius, 0.24, s.end, 7)
    pillar(s, { height: 8.65, width: 2.22 })
    sparks(s, '#ff9fce')
  },
  fists(s) { aura(s, s.step === 1 ? 'off' : 'hand', 0.21, s.color); strike(s) },
  clawDrive(s) { dash(s, s.color, 1.06, 4); sparks(s, s.color) },
  starShot(s) { volley(s, { size: 0.62 }); arcs(s, 'to', s.color, 1.9, s.hit); boom(s, s.to, s.radius) },
  awaken: (s) => auraBurst(s),
  nova(s) {
    aura(s, 'off', 0.46, '#f991dc')
    rail(s, s.color, '#fff3e8', 0.56, true)
    sparks(s, '#fd99cc', 'shards', 4.21)
  },
  paw(s) { strike(s, { reach: 1.33, height: s.step ? 1.14 : 0.52 }) },
  shadowPaw(s) { veil(s, s.color); whirl(s, '#6441a7', 0.031, 1.96) },
  hornStrike(s) { arcs(s, 'tip', s.color, 1.03); beam(s, { hand: 'tip', width: 0.094, nerves: true }) },
  windFang(s) { whirlwind(s, s.color, 0.83); arcs(s, 'eye', '#7e6af2', 1.29) },
  claws(s) {
    for (let j = -1; j <= 1; j++)
      swing(s, { r: 1.77, y: 1 + j * 0.127, tilt: s.step % 2 ? 0.77 : -0.75, back: !!(s.step % 2) })
    shock(s, s.color)
  },
  cinder(s) {
    gather(s, { size: 0.37 })
    volley(s, { size: 0.31, rise: 0.23 })
    flame(s, { dark: true, edge: '#c81b4d', radius: 1.47 })
  },
  temptation(s) { aura(s, 'eye', 0.11, s.color); seal(s, s.color, 'to', s.radius, 0, s.end, 3) },
  dream(s) { whirl(s); field(s, { count: 9, high: 0.38 }) },
  collapse(s) {
    sphere(s, { radius: 3.95, high: 2.21, edge: '#160823' })
    seal(s, s.color, 'to', s.radius, 0.07, s.hit + 0.31, 3)
    boom(s, s.to, s.radius, { dome: 0.55, dirt: 0.24 })
  },
}
