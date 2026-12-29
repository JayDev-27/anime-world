// A realm solves its usual skeleton, but the visible actor may be a fitted
// guest. Always start a strike on that actor's real hand, paw or eye.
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
  const { held } = model.rig.limbs.find((l) => l.s < 0)
  held.rotation.set(rest + (forward - rest) * weight, 0, 0.25 - 0.16 * weight)
}

export function locate(root, shot) {
  const model = mounted(root)
  if (!model) return false
  const { rig, size, focusZ, eye } = model
  for (const side of rig.limbs) {
    const target = side.s < 0 ? shot.hand : shot.off
    ;(side.held || side.hand || side.elbow).getWorldPosition(target)
    side.foot.getWorldPosition(side.s < 0 ? shot.heel : shot.toe)
    if (side.s < 0 && side.held && model.tip)
      side.held.localToWorld(shot.tip.fromArray(model.tip))
  }
  rig.head.localToWorld(shot.eye.copy(model.eyeOffset))
  if (model.tip && !model.grip) rig.head.localToWorld(shot.tip.fromArray(model.tip))
  shot.scale = size
  shot.faceHeight = eye
  shot.snout = focusZ
  return true
}
