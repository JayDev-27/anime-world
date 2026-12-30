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
export function structures(scriptedSite) {
  const parts = new Map(),
    broken = new Set()
  let revision = 0
  function bind(a, mesh, i) {
    if (!a || (!vulnerable(a) && (!scriptedSite || scriptedSite !== a.id))) return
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
  const axis = new T.Vector3()
  function sink(a, age, normal) {
    axis.set(-normal.z, 0, normal.x)
    center.makeTranslation(-a.x, 0, -a.z)
    for (const { mesh, i, original } of parts.get(a.id)) {
      if (!original) continue
      const e = original.elements
      // The fracture travels from the contact point across the drum.
      const facing = T.MathUtils.clamp(
        ((e[12] - a.x) * normal.x + (e[14] - a.z) * normal.z) / a.r,
        -1,
        1,
      )
      const delay = 0.21 * (1 - facing) + 0.18 * Math.min(1, e[13] / a.h)
      const t = T.MathUtils.clamp((age - delay) / 1.19, 0, 1)
      if (t >= 1) {
        mesh.setMatrixAt(i, hidden)
        mesh.instanceMatrix.needsUpdate = true
        continue
      }
      const fall = t * t
      const kick = Math.sin(t * Math.PI) * Math.max(0, facing) * 1.36
      tilt.makeRotationAxis(
        axis,
        fall * (0.26 + 0.21 * Math.sin(e[12] * 4 + e[14])),
      )
      pose
        .makeTranslation(
          a.x + normal.x * kick,
          kick * 0.42 - a.h * 1.92 * fall,
          a.z + normal.z * kick,
        )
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
