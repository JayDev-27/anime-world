import {
  Box3,
  Plane,
  Vector3,
  Vector4,
  type BufferAttribute,
  type Frustum,
  type Matrix4,
  type Sphere,
} from 'three/webgpu'

// Cover the real triangles in short strips. Adjacent patches share a row
// of vertices. A serpentine stream must never be approximated by its chord.
export function riverPatches(positions: BufferAttribute, columns: number) {
  const patches: Box3[] = []
  const p = new Vector3()
  const last = positions.count / columns - 1
  for (let row = 0; row < last; row += 16) {
    for (let col = 0; col < columns - 1; col += 8) {
      const box = new Box3()
      for (let j = row; j <= Math.min(row + 16, last); j++) {
        for (let i = col; i <= Math.min(col + 8, columns - 1); i++) {
          box.expandByPoint(p.fromBufferAttribute(positions, j * columns + i))
        }
      }
      // Vertical displacement .027 + .018 + .009, plus rounding margin.
      patches.push(box.expandByScalar(0.055))
    }
  }
  return patches
}

type Target = { width: number; height: number; scissor: Vector4; scissorTest: boolean }

// Compute a conservative interval for a homogeneous coordinate. When w
// straddles zero, the actual shader clamps the denominator to .001. Extend
// only the unbounded side, so bank-side shots keep a useful upper bound.
function lower(x: number, wMin: number, wMax: number) {
  return x / (x < 0 ? wMin : wMax)
}

export function riverWindow() {
  const center = new Vector3(),
    half = new Vector3()
  const planes = Array.from({ length: 4 }, () => new Plane())
  const crop = new Vector4()
  let active = false
  function fit(target: Target, patches: Box3[], view: Frustum, map: Matrix4, impulses: number) {
    active = false
    const { width, height } = target
    const m = map.elements
    let left = 1,
      right = -1,
      bottom = 1,
      top = -1
    for (const box of patches) {
      if (!view.intersectsBox(box)) continue
      box.getCenter(center)
      box.getSize(half).multiplyScalar(0.5)
      const x = m[0] * center.x + m[4] * center.y + m[8] * center.z + m[12]
      const y = m[1] * center.x + m[5] * center.y + m[9] * center.z + m[13]
      const w = m[3] * center.x + m[7] * center.y + m[11] * center.z + m[15]
      const dx = Math.abs(m[0]) * half.x + Math.abs(m[4]) * half.y + Math.abs(m[8]) * half.z
      const dy = Math.abs(m[1]) * half.x + Math.abs(m[5]) * half.y + Math.abs(m[9]) * half.z
      const dw = Math.abs(m[3]) * half.x + Math.abs(m[7]) * half.y + Math.abs(m[11]) * half.z
      const near = Math.max(0.001, w - dw),
        far = Math.max(0.001, w + dw)
      left = Math.min(left, lower(x - dx, near, far))
      right = Math.max(right, -lower(-x - dx, near, far))
      bottom = Math.min(bottom, lower(y - dy, near, far))
      top = Math.max(top, -lower(-y - dy, near, far))
    }
    if (right < left || top < bottom) return false
    // Two ripple-free slopes are bounded by .115 + .068 + .54*.26.
    // Each active impulse contributes at most .28 times its amplitude.
    // Reserve two extra texels for bilinear taps and raster rounding.
    const bound = 0.324 + 0.28 * impulses
    const x0 = Math.max(0, Math.floor(width * ((left + 1) * 0.5 - bound * 0.06)) - 2)
    const x1 = Math.min(width, Math.ceil(width * ((right + 1) * 0.5 + bound * 0.06)) + 2)
    const y0 = Math.max(0, Math.floor(height * ((1 - top) * 0.5 - bound * 0.107)) - 2)
    const y1 = Math.min(height, Math.ceil(height * ((1 - bottom) * 0.5 + bound * 0.107)) + 2)
    if (x0 >= x1 || y0 >= y1) return false
    crop.set(x0, y0, x1 - x0, y1 - y0)
    target.scissor.copy(crop)
    active = target.scissorTest = crop.z !== width || crop.w !== height
    if (active) {
      // Row inequalities in world space, with no change to the mirror's
      // actual projection or UV grid. Leave the oblique near plane alone.
      setPlane(planes[0], m, 0, 1, 1 - (2 * x0) / width)
      setPlane(planes[1], m, 0, -1, (2 * x1) / width - 1)
      setPlane(planes[2], m, 1, 1, (2 * y1) / height - 1)
      setPlane(planes[3], m, 1, -1, 1 - (2 * y0) / height)
    }
    return true
  }
  return {
    fit,
    outside(sphere: Sphere) {
      if (active)
        for (const plane of planes) {
          if (plane.distanceToPoint(sphere.center) < -sphere.radius - 0.1) return true
        }
      return false
    },
  }
}

function setPlane(plane: Plane, m: Matrix4['elements'], row: number, sign: number, w: number) {
  plane
    .setComponents(
      sign * m[row] + w * m[3],
      sign * m[row + 4] + w * m[7],
      sign * m[row + 8] + w * m[11],
      sign * m[row + 12] + w * m[15],
    )
    .normalize()
}
