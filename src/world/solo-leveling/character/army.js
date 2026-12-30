import { rollGrip } from '../../../shared/cast/anchors.js'
import { fade, smooth, boom } from '../../../shared/combat/strokes.js'
import { strike, lengthOf } from '../../../shared/combat/poses.js'
import { placement, seal, pillar } from '../../../shared/combat/cast-strokes.js'
import { whirl } from '../../../shared/combat/cast-common.js'

// Start one stride outside each flank and converge toward the hit. The
// summoned actors have their own clips, elapsed time and contact planes.
// Only the initiating cast can change health or collect a reward.
export function arise(s) {
  seal(s, '#725dff', 'to', s.radius)
  whirl(s, s.color)
  const allies = [
    ['igris', -1, 'igris-basic-3', '#4bbcff', 0.02],
    ['beru', 1, 'beru-basic-2', '#ca82ff', 0.18],
  ]
  for (const [id, side, move, tone, delay] of allies) {
    const from = s.wind * (0.23 + delay)
    const length = lengthOf(move)
    const hit = s.hit + (delay - 0.1)
    const end = s.end - 0.34 + delay
    const spot = s.at(Math.max(0.72, s.span - 2.29), side * 2.41)
    s.put('blackflame', from, end, (u, _, m, f) => {
      m.position.copy(spot)
      Object.assign(f, { k: u, spread: 0.54, rise: 2.17, size: 0.66, seed: side + 3,
        alpha: fade(u) * (0.91 - 0.65 * smooth(u, 0.22, 0.48)) })
      f.tone.set(tone)
      f.edge.set('#171335')
    })
    s.summon(id, from, end, (model, rig, u, age, dt, floor) => {
      const { actor } = model
      const advance = smooth(age, s.wind * 0.92, hit)
      const arrive = smooth(age, from, s.wind * 0.97)
      const depart = smooth(age, hit + 0.51, end)
      const k = Math.max(0.001, arrive * (1 - depart))
      const t = Math.max(0, Math.min(length, age - hit + (id === 'igris' ? 0.18 : 0.16)))
      const speed = smooth(advance, 0, 0.22) * (1 - smooth(advance, 0.62, 1)) * 6.8
      model.animate(dt, speed)
      const action = strike(rig, move, t)
      rollGrip(model, action.weight)
      actor.rotation.set(0, s.yaw - side * (0.33 + 0.54 * advance), 0)
      const rise = id === 'beru' ? Math.sin(advance * Math.PI) * 0.81 : 0
      placement(actor.position, s, spot, -side * 1.51 * advance, 0, Math.min(1.71, s.span * 0.22) * advance)
      const { x, z } = actor.position
      actor.position.y = (floor?.(x, z, spot.y) ?? spot.y) + action.lift + rise
      actor.scale.set(model.size * (0.56 + 0.44 * k), model.size * k, model.size * (0.56 + 0.44 * k))
    })
  }
  pillar(s, { width: 1.37, height: 4.37, alpha: 0.39, from: s.hit, until: s.end - 0.17 })
  boom(s, s.to, s.radius * 0.63, { dome: 0.13, dirt: 0.24 })
}
