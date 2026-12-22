import * as T from 'three'
import { houses } from './route.js'

// The street stream supplies the transformed extents of the same boards and
// cloth it draws. Keep the backing boxes between cell changes.
export function airspace(broken) {
  const boxes = []
  let count = 0
  const unit = new T.Box3(
    new T.Vector3(-0.5, -0.5, -0.5),
    new T.Vector3(0.5, 0.5, 0.5),
  )
  function add(matrix, wind) {
    const box = (boxes[count] ??= new T.Box3())
    box.copy(unit).applyMatrix4(matrix).expandByScalar(wind)
    count++
  }
  function ceiling(x, z, r) {
    let top = Infinity
    for (let i = 0; i < count; i++) {
      const { min, max } = boxes[i]
      if (x + r >= min.x && x - r <= max.x && z + r >= min.z && z - r <= max.z)
        top = Math.min(top, min.y)
    }
    for (const a of houses) {
      if (broken?.has(a.id)) continue
      if (
        Math.abs(z - a.z) <= r + 2.6 &&
        Math.abs(x - a.x + a.entry * (a.r + 1)) <= r + 1.56
      )
        top = Math.min(top, 2.98)
    }
    for (const v of [35, 14, -7])
      if (Math.abs(z - v) < r + 0.52 && Math.abs(x) < r + 9)
        top = Math.min(top, 3.96)
    return top
  }
  return {
    add,
    ceiling,
    reset() {
      count = 0
    },
  }
}
