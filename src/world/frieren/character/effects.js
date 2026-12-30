import { boom, fade, petals, pi } from '../../../shared/combat/strokes.js'
import { aura, dash, pillar, seal, shock, sparks } from '../../../shared/combat/cast-strokes.js'
import { field, rail, veil } from '../../../shared/combat/cast-elements.js'
import { guard, lightning, mend, spray } from '../../../shared/combat/cast-common.js'

function aperture(s, size) {
  s.put('sigil', 0, s.hit + 0.22, (u, _, m, f) => {
    m.position.copy(s.release ?? s.tip).addScaledVector(s.dir, 0.21)
    m.rotation.set(pi / 2, s.yaw, 0, 'YXZ')
    m.scale.setScalar(size * (0.1 + 0.9 * fade(u, 0.36, 0.67)))
    Object.assign(f, { k: u, fan: 4, spin: 4, alpha: 0.92 * fade(u, 0.19, 0.75) })
    f.tone.set(s.color)
  })
}

export const effects = {
  zoltraak(s) {
    aperture(s, s.attack.size ? 1.17 : 0.84)
    rail(s, s.color, '#fafbff', s.attack.size || 0.16)
  },
  needles(s) {
    aura(s, 'tip', 0.109, s.color)
    spray(s, { count: 1 + s.step, spread: 0.18, width: 0.045 })
  },
  barrage(s) {
    aperture(s, 0.69)
    aura(s, 'tip', 0.23, s.color)
    spray(s, { count: 11, width: 0.078, spread: 0.22 })
  },
  wardSlice(s) { guard(s, s.color, 1.38) },
  quiet(s) { veil(s, s.color); sparks(s, s.color, 'burst', 1.7) },
  thundercloud(s) {
    seal(s, s.color, 'to', s.radius, 0.04, s.hit + 0.51, 7)
    lightning(s, s.color, 8, 16, 0.13)
    boom(s, s.to, s.radius, { dome: 0.24, dirt: 0.45 })
  },
  thunderAxe(s) {
    dash(s, '#ff9750', 1.25, 2)
    lightning(s, s.color, 3, 6.8, 0.16)
    boom(s, s.to, s.radius, { dirt: 1.17 })
  },
  heroPass(s) {
    dash(s, s.color, 1.32, 6)
    petals(s, s.to, s.radius, s.wind * 0.82, { tone: '#5686d7', edge: '#cedaff', high: 0.64 })
  },
  unseal(s) {
    seal(s, '#9c7fee', 'to', 1.49, 0, s.hit + 0.08, 4)
    shock(s, s.color, 1.34)
    sparks(s, s.color, 'shards', 2.27)
    mend(s)
  },
  grace(s) {
    mend(s)
    pillar(s, { height: 5.31, width: 1.1, alpha: 0.49 })
  },
  sanctuary(s) {
    field(s, { high: 0.09, count: 6 })
    for (let i = 0; i < 6; i++) {
      const angle = i * pi / 3
      s.put('cells', s.wind * 0.49 + i * 0.05, s.end, (u, _, m, f) => {
        m.position.copy(s.to)
        m.position.x += 3.42 * Math.sin(angle)
        m.position.z += 3.42 * Math.cos(angle)
        m.position.y += 2.01
        m.rotation.set(pi / 2, angle, 0, 'YXZ')
        m.scale.setScalar(2.62)
        Object.assign(f, { k: u, alpha: 0.57 * fade(u) })
        f.tone.set(s.color)
      })
    }
  },
}
