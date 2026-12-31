import { travelerAvatar } from '../../../shared/traveler.js'
import { rescue } from '../maps/rescue.js'
import { bindModel } from '../../../shared/morphora.js'
import * as T from 'three'
import fits from '../../../shared/measurements.json' with { type: 'json' }

export function rescueActor() {
  const root = new T.Group(),
    fit = fits.sailor
  root.name = 'Luffy · castaway'
  function joint(parent, x, y, z = 0) {
    const bone = new T.Group()
    bone.position.set(x, y, z)
    parent.add(bone)
    return bone
  }
  const body = joint(root, 0, fit.hip),
    head = joint(body, 0, 0.611)
  const arms = []
  for (const s of [-1, 1]) {
    const arm = joint(body, s * fit.shoulder, 0.41),
      elbow = joint(arm, 0, -fit.upper)
    const leg = joint(body, s * 0.087, -0.022),
      knee = joint(leg, 0, -fit.thigh)
    arms.push({ s, arm, elbow, leg, knee })
  }
  const avatar = bindModel(
    'sailor',
    {
      root,
      hips: body,
      head,
      limbs: arms.map(({ s, arm, elbow, leg, knee }) => ({
        s,
        arm,
        fore: elbow,
        thigh: leg,
        knee,
      })),
    },
    fit.hip,
  )
  // Ease between struggling, resting and waving instead of snapping.
  const moving = [body, head, ...arms.flatMap((a) => [a.arm, a.elbow, a.leg, a.knee])]
  const before = moving.map(() => new T.Quaternion())
  let last
  function ease(dt) {
    const k = 1 - Math.exp(-dt * 11)
    moving.forEach((bone, i) => {
      if (last !== undefined) bone.quaternion.copy(before[i].slerp(bone.quaternion, k))
      before[i].copy(bone.quaternion)
    })
  }
  return {
    root,
    update(t, action, walk = 0) {
      const step = Math.PI * 2 * walk
      const stride = Math.sin(Math.PI * walk)
      const panic = action === 'struggle',
        wave = action === 'wave',
        phase = t * 5.4
      body.position.y = fit.hip + (panic ? 0.075 * Math.sin(phase) : 0.007 * Math.sin(2 * t))
      body.position.y += 0.042 * Math.sin(step) ** 2
      body.rotation.set(
        panic ? -0.24 : wave ? 0 : 0.18,
        0,
        panic ? 0.17 * Math.sin(phase) : 0.018 * Math.sin(2 * t),
      )
      head.rotation.set(panic ? -0.27 : wave ? -0.06 : 0.15, Math.sin(t * 1.8) * 0.27, 0)
      for (const { s, arm, elbow, leg, knee } of arms) {
        const stroke = s * Math.sin(phase)
        arm.rotation.z =
          s * (panic ? 1.68 + 0.94 * stroke : wave && s < 0 ? 2.4 + 0.22 * stroke : 0.19)
        arm.rotation.x = panic ? 0.63 * Math.cos(phase) * s : -0.16
        elbow.rotation.x = panic ? -0.75 : wave ? -0.24 : -1.08
        elbow.rotation.z = wave && s < 0 ? -0.54 + 0.37 * Math.sin(t * 7) : 0
        leg.rotation.x = panic ? -0.45 + 0.54 * stroke : s * 0.46 * Math.sin(step)
        knee.rotation.x = panic
          ? 0.67 + 0.54 * stroke
          : 0.03 + stride * 0.65 * Math.max(0, s * Math.cos(step))
      }
      if (last !== t) ease(Math.max(0, t - (last ?? t)))
      last = t
    },
    dispose() {
      avatar?.dispose()
      root.removeFromParent()
    },
  }
}

// The subtitles name the traveler. Keep that body through the voyage even
// when Luffy is the selected party member. The shore avatar stays offstage.
export function oceanRescue(scene, clock, p, slot, merry) {
  const traveler = travelerAvatar(slot)
  const trip = rescue(scene, clock, rescueActor(), p, slot, merry)
  return {
    subjects: [...traveler.subjects, ...trip.subjects],
    get heading() { return trip.heading },
    action: trip.action,
    frame(dt, camera, swimmer, direction, pitch, steady) {
      return trip.frame(dt, camera, traveler, swimmer, direction, pitch, steady)
    },
    dispose() {
      traveler.dispose()
      trip.dispose()
    },
  }
}
