import { Quaternion, Vector3 } from 'three'
const steady = new Quaternion(), vertical = new Vector3(0, 1, 0)

// A realm solves its usual skeleton, but the visible actor may be a fitted
// guest. Always start a strike on that actor's real hand, paw or eye.
// A native shinobi uses the realm's own attack sockets. Expose its costume
// to the projection layer without replacing the realm's hand solver.
const draped = new WeakMap()
export function dressForm(root, model) {
  draped.set(root, model)
  return () => {
    if (draped.get(root) === model) draped.delete(root)
  }
}
export const formActor = root => fitted.get(root) ?? draped.get(root)
const fitted = new WeakMap()
export function mount(root, model) {
  fitted.set(root, model)
  return () => {
    if (fitted.get(root) === model) fitted.delete(root)
  }
}
export const mounted = (root) => fitted.get(root)

// The wrist has to roll separately from the arm. Leaving a long weapon in
// the walking grip points the gem over the caster's shoulder on a thrust.
export function rollGrip(model, weight = model?.gripWeight) {
  if (!model?.grip || !weight) return
  const [rest, forward] = model.grip
  for (const { s, held } of model.rig.limbs) {
    if (model.bowGrip) {
      if (s < 0) continue
      // Keep the bow vertical as the forearm rolls across the chest.
      steady.setFromAxisAngle(vertical, model.gripYaw ?? 0)
      held.parent.getWorldQuaternion(held.quaternion).invert().multiply(steady)
      steady.copy(held.quaternion)
      held.rotation.set(rest, 0, -0.25)
      held.quaternion.slerp(steady, weight)
      continue
    }
    if (s > 0 && !model.dualGrip) continue
    held.rotation.set(rest + (forward - rest) * weight, 0, -s * (0.25 - 0.16 * weight))
  }
}

// Extra sockets belong to the attack. Avoid allocating points for every
// actor or walking the scene graph in search of a named weapon each frame.
export function socket(shot, name, on, x, y, z) {
  shot.sockets ??= []
  const point = shot[name] = shot.from.clone()
  shot.sockets.push({ point, on, x, y, z })
}

export function locate(root, shot) {
  const model = mounted(root)
  if (!model) return false
  const { rig, size, focusZ, eye } = model
  if (!rig.limbs.length) {
    // Coordinates are in the 1.72 m bind figure's local space. Squash,
    // stride and flight are inherited from the creature's moving root.
    rig.head.localToWorld(shot.hand.set(-0.45, 0.76, 0.78))
    rig.head.localToWorld(shot.off.set(0.45, 0.76, 0.78))
    rig.head.localToWorld(shot.heel.set(-0.37, 0.12, 0.18))
    rig.head.localToWorld(shot.toe.set(0.37, 0.12, 0.18))
    shot.tip.copy(shot.hand)
    shot.otherTip.copy(shot.off)
  }
  for (const side of rig.limbs) {
    const target = side.s < 0 ? shot.hand : shot.off
    ;(side.held || side.hand || side.elbow).getWorldPosition(target)
    side.foot.getWorldPosition(side.s < 0 ? shot.heel : shot.toe)
    if (side.s < 0 && side.held && model.tip)
      side.held.localToWorld(shot.tip.fromArray(model.tip))
    if (side.s > 0 && model.bowGrip && shot.bowTop) {
      side.held.localToWorld(shot.bowTop.set(0, 0.542, -0.139))
      side.held.localToWorld(shot.bowBottom.set(0, -0.542, -0.139))
    }
    if (side.s > 0 && model.dualGrip && shot.otherTip) {
      const [x, y, z] = model.tip
      side.held.localToWorld(model.otherTip ? shot.otherTip.fromArray(model.otherTip) : shot.otherTip.set(-x, y, -z))
    }
  }
  if (shot.sockets) for (const { point, on, x, y, z } of shot.sockets) {
    const bone = on === 'head' ? rig.head : on === 'pack' ? rig.attachments[0] :
      rig.limbs.find(l => l.s === on).held
    // Head details use eye-line coordinates. Held props use the grip
    // origin. Do not count the head bone's neck-to-eye rise twice.
    bone.localToWorld(point.set(x, y + (on === 'head' ? model.eyeOffset.y : 0), z))
  }
  rig.head.localToWorld(shot.eye.copy(model.eyeOffset))
  if (model.tip && !model.grip) rig.head.localToWorld(shot.tip.fromArray(model.tip))
  if (shot.limbs) {
    for (const [i, v] of shot.limbs.entries()) {
      const tip = model.tipsOfArms?.[i]
      if (tip) rig.attachments[i].localToWorld(v.fromArray(tip))
      else rig.body.localToWorld(v.set(i % 2 ? 0.105 : -0.105, i < 2 ? 0.26 : 0.07, -0.122))
    }
  }
  shot.scale = size
  shot.faceHeight = eye
  shot.snout = focusZ
  return true
}
