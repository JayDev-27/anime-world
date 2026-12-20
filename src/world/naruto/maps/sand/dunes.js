import { grow, well } from './oasis.js'
import * as T from 'three'
import { relief } from './basin.js'
import { kit } from './kit.js'

export const waystations = [
  ['Amber Well', -260, 505],
  ['Salt Arch', 428, 469],
  ['Lost Caravan', 805, 205],
  ['North Beacon', -40, -1460],
  ['Western Watch', -995, -415],
  ['Clay Steps', -721, 403],
]
export function momentum(speed, dt, x, z, yaw, active) {
  if (!active || !relief(x, z)) return 0
  const slope = relief(x, z) - relief(x - Math.sin(yaw), z - Math.cos(yaw))
  return T.MathUtils.clamp(speed + dt * (slope * 40 - 2), 0, 20)
}
export function outposts(scene) {
  const group = new T.Group(),
    k = kit(group, 64)
  scene.add(group)
  let clock
  grow(k)
  for (const [i, [name, x, z]] of waystations.entries()) {
    k.origin(x, relief(x, z), z)
    const offset = i === 0 ? -5 : 0
    k.sign(name, offset, 3.1, 2.13, 5, 1)
    for (const s of [-1, 1]) {
      k.post(0x59372c, offset + s * 2, 1, 2, 0.21, 6, 0.21)
      for (let j = 0; j < 5; j++) {
        const u = s * (6 + k.rand() * 4)
        k.part(
          'ball',
          0xc78e61,
          u,
          relief(x + u, z + j * 3) - relief(x, z) - 0.5,
          j * 3,
          6,
          3 + k.rand() * 4,
          5,
        )
      }
    }
    if (i === 0) {
      clock = well(k, group, x, z)
    } else if (i % 2) {
      for (const s of [-1, 1]) k.post(0xcd956f, s * 4, 3, -2, 3.5, 11, 3.5)
      k.part('arch', 0xcd956f, 0, 8, -2, 8, 9, 30)
    } else {
      for (let n = 0; n < 4; n++)
        k.box(0x995c3d, n * 1.4 - 2, 0.1, -2, 1.36, 2, 2)
      k.part('cone', 0xa9472d, 0, 3.6, -2, 9, 6, 9)
    }
  }
  k.finish()
  const trail = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.16),
    new T.MeshBasicMaterial({ color: 0xffda94 }),
    24,
  )
  scene.add(trail)
  trail.frustumCulled = false
  const pose = new T.Matrix4()
  let i = 0
  trail.count = 0
  return (x, y, z, speed) => {
    clock.value = performance.now() * 0.001
    if (!speed) {
      trail.count = 0
      i = 0
      return
    }
    trail.setMatrixAt(
      i++ % 24,
      pose.makeTranslation(x + 0.31 * Math.sin(i * 3), y + 0.21, z),
    )
    trail.count = Math.min(i, 24)
    trail.instanceMatrix.needsUpdate = true
  }
}
