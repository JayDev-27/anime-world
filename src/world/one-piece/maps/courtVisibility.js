import { Frustum, Matrix4 } from 'three'
import { barracks, courtX } from './precinct.js'

// Only solid masonry can occlude. Keep the recessed walks and the parapets
// outside these cores, even when looking down from the panorama.
const offices = barracks.map((b) => {
  const recess = b.walk?.depth ?? 0
  return {
    x: b.x - ((b.walk?.side ?? 0) * recess) / 2,
    z: b.z,
    width: (b.w - recess) / 2 - 0.09,
    depth: b.d / 2 - 0.09,
    top: 2.54 + b.h - 0.09,
  }
})

export function screened(eye, box) {
  const { x, z } = eye
  const dx = box.x - x,
    dz = box.z - z,
    len = dx * dx + dz * dz
  if (len < 24 * 24 || eye.y < 2.54 || eye.y > 28) return false
  // At one common point along every ray to the batch, require the
  // *entire* projected volume to lie inside a single solid building.
  for (const b of offices) {
    const u = b.x - x,
      v = b.z - z
    const t = (u * dx + v * dz) / len
    if (
      t <= 0 ||
      t >= 1 ||
      Math.abs(u - dx * t) + box.w * t >= b.width ||
      Math.abs(v - dz * t) + box.d * t >= b.depth
    )
      continue
    if (eye.y + (box.top - eye.y) * t < b.top && eye.y + (box.base - eye.y) * t > 2.61) return true
  }
  return false
}

// No sea exists inside the circular falls. For an eye and batch well inside
// the lip, their entire reflected segment lies over dry ground or the abyss.
// Leave a margin for wave distortion at the edge.
export function insideLip(x, z, w = 0, d = 0) {
  return (Math.abs(x) + w) ** 2 + (Math.abs(z + 128) + d) ** 2 < 124 ** 2
}

export function courtVisibility() {
  const clip = new Frustum(),
    vp = new Matrix4(),
    offset = new Matrix4().makeTranslation(courtX, 0, 0)
  return (camera) => {
    camera.updateMatrixWorld()
    clip.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(offset),
      camera.coordinateSystem,
    )
    return clip
  }
}
