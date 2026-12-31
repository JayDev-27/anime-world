import { Vector3 } from 'three'
import { boom, smooth } from '../../../shared/combat/strokes.js'
import { aura, flame, placement, shock, sparks } from '../../../shared/combat/cast-strokes.js'
import { pressure } from '../../../shared/combat/cast-elements.js'

const axis = new Vector3(0, 0, 1)
const heat = '#ff6529',
  steam = '#d9f7ff'

// Keep the new wrist on the grip-to-contact axis, even when aiming up a stair.
// The extending part is an opaque, tapered forearm with a fully articulated hand.
export function stretch(
  s,
  hand,
  {
    size = 0.63,
    side = 0,
    high = 1.17,
    at = s.hit,
    start = s.wind * 0.78,
    returnTime = 0.21,
    armor = false,
    open = false,
    arc = 0,
  } = {},
) {
  const target = new Vector3(),
    delta = new Vector3()
  const end = at + returnTime
  s.prop(armor ? 'rubber-haki' : 'rubber-hand', start, end, (_, age, m) => {
    const out = smooth(age, start, at)
    const reach = out * (1 - smooth(age, at + 0.021, end))
    const scale = size * (0.08 + 0.92 * reach)
    placement(target, s, s.to, side, high, 0)
    target.y += arc * Math.sin(Math.PI * reach)
    delta.subVectors(target, s[hand])
    const length = Math.max(0.001, delta.length() * reach - 0.19 * scale)
    m.quaternion.setFromUnitVectors(axis, delta.normalize())
    m.position.copy(s[hand]).addScaledVector(delta, length)
    m.scale.setScalar(scale)
    if (s.ember) s.ember.copy(m.position)
    m.fold(open ? 0.09 : 1.05, 1)
    const fore = m.fore
    fore.morphTargetInfluences[0] = Math.min(1, Math.max(0, (1 - 0.76 / scale) / 0.91))
    fore.scale.set(1, 1, length / scale)
    fore.position.z = -length / (2 * scale)
  })
}

export const rubberEffects = {
  gumPistol(s) {
    const hand = s.step === 1 ? 'off' : 'hand'
    stretch(s, hand, { high: s.step === 2 ? 1.52 : 1.16, size: s.step === 2 ? 0.86 : 0.65 })
    shock(s, '#ffe9b8', s.step === 2 ? 1.14 : 0.74, 1.15)
    sparks(s, '#ffbc6e', 'burst', 1.17, 0.62, 1.12)
  },
  gumGatling(s) {
    for (let j = 0; j < 8; j++) {
      const at = s.wind + (s.hit - s.wind) * (0.18 + (0.82 * j) / 7)
      stretch(s, j % 2 ? 'off' : 'hand', {
        at,
        start: at - 0.138,
        side: (j % 2 ? 1 : -1) * (0.19 + 0.23 * Math.sin(j * 3.6)),
        high: 1.2 + 0.42 * Math.cos(j * 2.4),
        returnTime: 0.123,
        size: 0.73,
      })
      if (j % 2) sparks(s, '#fff1c8', 'burst', 1.24, 0.57, 1.02, at)
    }
    pressure(s, steam, 1.23, 3)
  },
  jetBazooka(s) {
    for (const hand of ['hand', 'off']) {
      aura(s, hand, 0.21, steam, 0.03, s.wind)
      stretch(s, hand, { side: hand === 'hand' ? -0.19 : 0.19, open: true, size: 0.86 })
    }
    pressure(s, steam, 1.28, 5)
    boom(s, s.to, s.radius, { dirt: 0.26, dome: 0.083 })
  },
  redHawk(s) {
    s.ember = s.hand.clone()
    stretch(s, 'hand', { armor: true, size: 1.29, arc: 0.23 })
    flame(s, { at: 'hand', radius: 0.75, high: -0.15, from: 0.08, until: s.wind + 0.12 })
    flame(s, {
      at: 'ember',
      tone: heat,
      from: s.wind * 0.81,
      until: s.hit + 0.16,
      high: -0.32,
      radius: 1.17,
    })
    flame(s, { tone: heat, radius: s.radius * 0.73, high: 0.24 })
    sparks(s, '#ffbd34', 'burst', s.radius, 1.04, 0.96)
    shock(s, heat, s.radius, 1.22)
  },
  elephantGun(s) {
    stretch(s, 'hand', {
      armor: true,
      size: 5.6,
      high: 1.04,
      start: s.wind * 0.48,
      returnTime: 0.36,
      arc: 2.25,
    })
    pressure(s, '#fc8d65', 1.05, 4)
    boom(s, s.to, s.radius, { dirt: 1.11, dome: 0.18 })
    sparks(s, '#ff4938', 'shards', s.radius, 0.74, 0.97)
  },
}
