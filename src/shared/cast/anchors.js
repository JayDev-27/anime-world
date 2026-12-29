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

export function locate(root, shot) {
  const model = mounted(root)
  if (!model) return false
  const { rig, size, focusZ, eye } = model
  for (const side of rig.limbs) {
    const target = side.s < 0 ? shot.hand : shot.off
    ;(side.held || side.hand || side.elbow).getWorldPosition(target)
    side.foot.getWorldPosition(side.s < 0 ? shot.heel : shot.toe)
  }
  rig.head.localToWorld(shot.eye.copy(model.eyeOffset))
  shot.scale = size
  shot.faceHeight = eye
  shot.snout = focusZ
  return true
}
