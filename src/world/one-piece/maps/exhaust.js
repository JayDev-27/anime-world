import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'

// Each puff expands in view space. Instance depth is still tested against
// the chimney and station canopy, even in the reflected camera.
export function exhaust(group) {
  const count = 52
  const steam = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    nodes.exhaust({transparent: true,depthWrite: false,}),
    count,
  )
  steam.frustumCulled = false
  group.add(steam)
  const m = new T.Matrix4(),
    color = new T.Color()
  return (t, speed) => {
    for (let i = 0; i < count; i++) {
      const f = (i / count + t * 0.42) % 1
      const r = (0.62 + f * 4.38) * (0.95 + 0.23 * Math.sin(63 * f - t * 24 + i))
      m.makeScale(r, r, r).setPosition(
        8.91 - f * (4 + speed * 1.03) + 0.7 * f * Math.sin(23 * i),
        8.85 + f * (12 + 1.66 * Math.cos(i * 43)),
        f * (1.66 * Math.sin(i * 5) + Math.cos(12 * f + t)),
      )
      steam.setColorAt(i, color.setScalar(f))
      steam.setMatrixAt(i, m)
    }
    steam.instanceColor.needsUpdate = steam.instanceMatrix.needsUpdate = true
  }
}
