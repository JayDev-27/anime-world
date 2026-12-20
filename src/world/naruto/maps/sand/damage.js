import * as T from 'three'
import { landings } from './links.js'
import { hasSteps } from './steps.js'

// A batch can contain several buildings. Keep the original slot ordering for LOD.
const protectedRoofs = new Set(landings)
export const vulnerable = (a) =>
  a.kind === undefined &&
  !protectedRoofs.has(a) &&
  !hasSteps(a) &&
  (a.ward !== undefined ||
    a.venue?.lot === 4 ||
    a.venue?.lot === 3 ||
    a.venue?.lot === 1)
export function structures() {
  const parts = new Map(),
    broken = new Set()
  let revision = 0
  function bind(a, mesh, i) {
    if (!a || !vulnerable(a)) return
    if (!parts.has(a.id)) parts.set(a.id, [])
    parts.get(a.id).push({ mesh, i })
  }
  function toggle(id, down) {
    if (!parts.has(id) || broken.has(id) === down) return false
    if (down) broken.add(id)
    else broken.delete(id)
    for (const slot of parts.get(id)) {
      const { mesh, i } = slot
      if (i === undefined) {
        mesh.visible = !down
        continue
      }
      if (down) {
        slot.original = new T.Matrix4()
        mesh.getMatrixAt(i, slot.original)
        mesh.setMatrixAt(i, hidden)
      } else {
        mesh.setMatrixAt(i, slot.original)
        delete slot.original
      }
      mesh.instanceMatrix.needsUpdate = true
    }
    revision++
    return true
  }
  const tilt = new T.Matrix4(),
    center = new T.Matrix4(),
    pose = new T.Matrix4()
  function sink(a, age, side) {
    for (const { mesh, i, original } of parts.get(a.id)) {
      if (!original) continue
      const e = original.elements
      const t = Math.min(
        1,
        Math.max(0, (age - 0.29 * (1 - Math.min(1, e[13] / a.h))) / 1.04),
      )
      if (t >= 1) {
        mesh.setMatrixAt(i, hidden)
        mesh.instanceMatrix.needsUpdate = true
        continue
      }
      const fall = t * t
      const angle = side * fall * (0.32 + 0.42 * Math.sin(e[12] * 4 + e[14]))
      tilt.makeRotationZ(angle)
      center.makeTranslation(-a.x, 0, -a.z)
      pose
        .makeTranslation(a.x, a.h * (-1.8 * fall), a.z)
        .multiply(tilt)
        .multiply(center)
        .multiply(original)
      mesh.setMatrixAt(i, pose)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  const hidden = new T.Matrix4().makeTranslation(0, -10000, 0)
  return {
    settled() {
      revision++
    },
    bind,
    broken,
    toggle,
    sink,
    get revision() {
      return revision
    },
  }
}
