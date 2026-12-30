import * as T from 'three/webgpu'
import { castModel } from '../../../shared/cast/model.js'
import { cast } from './reference-cast.js'

// The town uses short dialogue keys. Keep them separate from gallery
// identities and shared crowd styles, including for the two new posts.
const models = new Map(cast.map((d) => [d.id.split('-')[0], d]))
export const squadMember = (id) => models.get(id)?.id
export const squadKey = (id) => models.has(id) ? 'squad:' + id : undefined

// Solve the two segments against the floor. These elbows and wrists
// have a different reach from the generic exercise pose.
function pressUp({ hips, limbs }) {
  const cycle = (Math.PI / 2 - hips.rotation.x - 0.07) / 0.17
  const slope = 0.13 + 0.205 * cycle
  hips.rotation.x = Math.PI / 2 - slope
  hips.position.y = 0.145 + 0.945 * Math.sin(slope)
  for (const { s, arm, fore, hand } of limbs) {
    const a = -fore.position.y, b = -hand.position.y
    const height = hips.position.y + arm.position.y * Math.sin(slope) - 0.048
    const d = Math.min(a + b - 0.001, height)
    const u = Math.acos((a * a + d * d - b * b) / (2 * a * d))
    const v = Math.acos((b * b + d * d - a * a) / (2 * b * d))
    arm.rotation.set(u - hips.rotation.x, 0, 0)
    fore.rotation.set(-v - u, 0, 0)
    hand.rotation.set(v - Math.PI / 2 + 0.078, -s * Math.PI / 2, 0)
  }
}

export function squadModel(id) {
  const design = models.get(id)
  if (!design) return
  // The captain leaves his scabbard beside the seat. It would otherwise
  // go straight through the throne back when he leans on it.
  const model = castModel(id === 'yami' ? { ...design, seated: true } : design)
  const { hip, head, body, limbs, skirt } = model.rig
  const actor = new T.Group()
  actor.add(model.actor)
  const bones = {
    hips: hip, head, chest: body,
    limbs: limbs.map((limb) => ({ ...limb, fore: limb.elbow, knee: limb.shin })),
  }
  return {
    actor, bones, height: model.size,
    drive(...args) {
      hip.rotation.set(0, 0, 0)
      model.animate(...args)
    },
    show(level) {
      actor.visible = !!level
      model.distance(level !== 1, false)
    },
    finishPose() {
      if (id === 'asta' && hip.rotation.x > 1.2) pressUp(bones)
      if (limbs[0].thigh.rotation.x > -1.4) return
      if (id === 'yami') hip.position.y += 0.02
      if (id !== 'vanessa') return
      hip.position.y += 0.006
      // Drape over the bent lap, without pulling the rear panel up.
      const bend = Math.max(0, -limbs[0].thigh.rotation.x)
      skirt[0].position.set(0, 0.46 * (1 - Math.cos(bend)), 0.49 * Math.sin(bend))
    },
    dispose() {
      actor.removeFromParent()
      model.dispose()
    },
  }
}
