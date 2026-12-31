import { Vector3 } from 'three/webgpu'
import { broadleaf } from '../../black-clover/maps/trees.js'

// Both levels grow from the same twigs. Keep the folded sprays near the
// lens and use masked leaf clusters on the same boughs further out.
export function autumnCrowns() {
  const tones = [0x45542b, 0xb8692d, 0xf6ac39]
  return [broadleaf('oak', 22, 0, tones), broadleaf('oak', 22, 1, tones)]
}

export function pairCrowns(near, far, matrices) {
  const trees = matrices.map((matrix) => ({
    matrix,
    centre: new Vector3(0, 6, 0).applyMatrix4(matrix),
    close: false,
  }))
  near.name = 'Autumn oak sprays'
  far.name = 'Autumn oak clusters'
  // Keep the original cell bounds for both meshes, including when empty.
  // Only the main view partitions the batch, so reflections and shadows
  // draw the same trees without changing the buffers between passes.
  near.computeBoundingBox()
  near.count = 0
  near.userData.updateCrowns = (eye) => {
    let changed = false
    for (const tree of trees) {
      const limit = tree.close ? 26 : 22
      const close = tree.centre.distanceToSquared(eye) < limit * limit
      if (tree.close !== close) changed = true
      tree.close = close
    }
    if (!changed) return
    near.count = far.count = 0
    for (const { matrix, close } of trees) {
      const mesh = close ? near : far
      mesh.setMatrixAt(mesh.count++, matrix)
    }
    near.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true
  }
}
