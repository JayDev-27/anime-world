import * as T from 'three/webgpu'
import { sculpt } from '../cast/sculpt.js'

// Short-lived summons use one indexed skin, irrespective of the limb count.
// Describe the bind pose in local millimetres with forward along +Z. The
// movement callback must set the whole pose on each reuse of a pooled skin.
export function familiar(build, emissive = 0x171025) {
  return () => {
    const root = new T.Group()
    const bones = []
    const { part, finish } = sculpt(bones)
    function joint(parent, x = 0, y = 0, z = 0) {
      const bone = new T.Bone()
      bone.position.set(x * 0.001, y * 0.001, z * 0.001)
      ;(parent ?? root).add(bone)
      bones.push(bone)
      return bone
    }
    root.pose = build(joint, part)
    const material = new T.MeshLambertNodeMaterial({ vertexColors: true, emissive })
    const mesh = new T.SkinnedMesh(finish(), material)
    root.add(mesh)
    root.updateMatrixWorld(true)
    mesh.bind(new T.Skeleton(bones))
    return root
  }
}
