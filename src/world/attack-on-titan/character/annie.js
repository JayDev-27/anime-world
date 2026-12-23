import * as nodes from './material-nodes.js'
import { anatomy } from './titan-body.js'
import { movement } from './titan-motion.js'
import { portrait } from './titan-face.js'
import { joint, studio } from '../../naruto/character/sculpt.js'

// The owner's film at 36.4 seconds supplies the frontal design. Positions
// are in metres. Local +Y runs along the articulated arm segments.
export function femaleTitan(root) {
  const titan = joint(root, -1, 0, 7.4, 'annie')
  const torso = joint(titan, 0, 4.45, 0)
  const head = joint(torso, 0, 3.59, 0.32)
  head.scale.set(0.916, 1.078, 1)
  const body = anatomy()
  const sculpt = studio()
  const { hair, eyes } = portrait(head, sculpt)
  body.wear(torso, 'torso', body.torso, 'torso')
  body.wear(head, 'skull', body.skull, 'face')
  const legs = [-1, 1].map((s) => {
    const leg = {
      s,
      thigh: joint(titan),
      shin: joint(titan),
      ankle: joint(titan, 0, 0, 0, 'ankle' + s),
      knee: joint(titan, 0, 0, 0, 'knee' + s),
    }
    body.wear(leg.thigh, 'thigh' + s, () => body.limb('thigh', s, 2.25))
    body.wear(leg.shin, 'shin' + s, () => body.limb('shin', s, 2.25))
    body.wear(leg.knee, 'knee', body.knee)
    body.wear(leg.ankle, 'foot' + s, () => body.foot(s))
    return leg
  })
  const fingers = []
  const arms = [-1, 1].map((s) => {
    const striking = s < 0
    const arm = {
      s,
      upper: joint(titan),
      lower: joint(titan),
      hand: joint(titan, 0, 0, 0, striking ? 'striking-fist' : 'guard-hand'),
      elbow: joint(titan),
    }
    body.wear(arm.upper, 'upper' + s, () => body.limb('upper', s, 2.12))
    body.wear(arm.lower, 'lower' + s, () => body.limb('lower', s, 2.12))
    body.wear(arm.elbow, 'elbow', body.elbow)
    if (striking) body.wear(arm.hand, 'fist', body.fist)
    else {
      const open = body.openHand((parent, ...at) => joint(parent ?? arm.hand, ...at))
      body.wear(arm.hand, 'hand', open.parts)
      for (const { base, tip, meat } of open.fingers) {
        for (const [bone, make] of meat) body.wear(bone, bone.name, make)
        fingers.push({ base, tip })
      }
    }
    return arm
  })
  sculpt.bake()
  // A warm edge from the burning street on the hair and eyes. Keep the
  // shared villager material unchanged.
  const paint = eyes.children.find((o) => o.isMesh).material
  paint.customProgramCacheKey = () => 'titan-fibres-v1'
  nodes.surfaceBands(paint)
  return movement({ titan, torso, head, hair, eyes, arms, legs, fingers })
}
