import * as T from 'three'
import { dressTraveler } from '../../../shared/wayfarer.js'
import measurements from '../../../shared/measurements.json' with { type: 'json' }
import { clips, strideDriver } from './stride.js'

export function wayfarer(slot, fitted = false) {
  const fit = measurements[slot]
  const actor = new T.Group()
  function joint(parent, x, y) {
    const obj = new T.Group()
    obj.position.set(x, y, 0)
    parent.add(obj)
    return obj
  }
  const hip = joint(actor, 0, fit.hip),
    body = joint(hip, 0, 0),
    head = joint(body, 0, 0.633)
  const limbs = [-1, 1].map((s) => {
    const arm = joint(body, s * fit.shoulder, 0.432),
      elbow = joint(arm, 0, -fit.upper)
    const thigh = joint(hip, s * 0.092, 0),
      shin = joint(thigh, 0, -fit.thigh),
      foot = joint(shin, 0, -fit.shin)
    return { s, arm, elbow, fore: elbow, thigh, shin, knee: shin, foot, tail: [] }
  })
  const mat = dressTraveler({ root: actor, hips: hip, chest: body, head, limbs }, slot, undefined, true, fitted)
  const rig = { hip, body, head, limbs }
  const pose = strideDriver({ ...rig, legLength: fit.thigh + fit.shin, hipHeight: fit.hip, pump: true })
  function animate(dt, speed, jump, clip, motion) {
    pose(dt, speed, jump, clip, motion)
    mat.wet(motion?.water?.damp ?? 0)
  }
  animate(0, 0, false)
  return { actor, rig, animate, dispose: mat.dispose, clips, name: actor.name, color: 0xe6ba67 }
}
