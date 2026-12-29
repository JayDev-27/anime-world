import * as T from 'three/webgpu'
import { sculpt, tone } from '../cast/sculpt.js'
import { fade, pi, smooth } from './strokes.js'
import { placement } from './cast-strokes.js'

// A summoned hand is one skin. The fingers open at the base and close
// progressively at the knuckles. The wrist points along local +Z.
export function reachingHand(color, transparent = false) {
  const root = new T.Group()
  const bones = []
  const { part, finish } = sculpt(bones)
  function joint(parent, x, y, z) {
    const bone = new T.Bone()
    bone.position.set(x, y, z).multiplyScalar(0.001)
    parent.add(bone)
    bones.push(bone)
    return bone
  }
  const wrist = joint(root, 0, 0, 0)
  const palm = part(wrist)
  palm.tube(color, [[0, 0, -220, 89, 71], [0, 0, -46, 81, 57],
    [0, 0, 57, 118, 61], [0, 3, 143, 147, 58], [0, 4, 198, 136, 46],
    [0, 5, 216, 87, 26]], 1, 20, { axis: [1, 0, 0], square: 0.79 })
  palm.ball(tone(color, 0.91), [-58, -33, 66], [67, 49, 93], [-0.13, -0.51, 0])
  const fingers = []
  const sizes = [
    [-94, -18, 41, 82, 56, 47, 39, -1.03],
    [-97, 0, 189, 91, 67, 49, 35, -0.29],
    [-28, 1, 201, 101, 72, 55, 36, -0.058],
    [42, 1, 193, 92, 61, 49, 33, 0.17],
    [104, -1, 165, 73, 54, 42, 31, 0.36],
  ]
  for (const [i, [x, y, z, a, b, c, r, yaw]] of sizes.entries()) {
    const base = joint(wrist, x, y, z)
    const mid = joint(base, 0, 0, a)
    const tip = joint(mid, 0, 0, b)
    fingers.push({ base, mid, tip, yaw })
    if (i) palm.tube(tone(color, 0.84), [[0.5 * x, 53, 48, 3], [x, 53, z - 54, 6], [x, 33, z, 2]])
    for (const [pivot, length, width] of [[base, a, r], [mid, b, r * 0.91], [tip, c, r * 0.81]]) {
      const p = part(pivot)
      const last = pivot === tip
      p.ball(tone(color, 0.93), [0, 0, 2], [width, width * 1.03, width], null, 10)
      p.tube(color, [[0, 0, 0, width], [0, 0, length * 0.76, width * 0.92],
        [0, 0, length, width * 0.89]], 1, 10, { axis: [1, 0, 0] })
      if (last) {
        p.ball(color, [0, 0, length], [width * 0.89, width * 0.83, width * 0.93], null, 10)
        p.ball(tone(color, 1.28), [0, width * 0.79, length * 0.84],
          [width * 0.66, width * 0.21, width * 0.81], [0.08, 0, 0], 10)
      }
    }
  }
  const material = new T.MeshLambertNodeMaterial({ vertexColors: true,
    transparent, depthWrite: !transparent, emissive: transparent ? 0x204a44 : 0x120906 })
  const mesh = new T.SkinnedMesh(finish(), material)
  root.add(mesh)
  root.updateMatrixWorld(true)
  mesh.bind(new T.Skeleton(bones))
  mesh.renderOrder = 8
  root.fold = (v, alpha) => {
    if (transparent) material.opacity = alpha * 0.81
    for (const [i, { base, mid, tip, yaw }] of fingers.entries()) {
      const thumb = i === 0
      base.rotation.set(thumb ? 0.35 + 0.76 * v : 0.92 * v - 0.07,
        yaw * (1 - (thumb ? 0.65 : 0.92) * v), thumb ? 0.83 : 0, 'YXZ')
      mid.rotation.set(thumb ? 0.35 : 1.45 * v + 0.08, thumb ? 0.91 * v : 0, 0)
      tip.rotation.x = 0.12 + v * (thumb ? 0.64 : 1.02)
    }
  }
  return root
}

export function grasp(s, id, { at = 'to', count = 1, distance = 1.2, high = 0.97,
  size = 3.23, lift = 1.35, curl = 1, start = 0.08, end = s.hit + 0.62,
  around = 0, pitch = 0, twist = 0, drift = 0, side = 0, reach = 0 } = {}) {
  for (let i = 0; i < count; i++) {
    const angle = around + 2 * pi * i / count
    const x = Math.sin(angle), z = Math.cos(angle)
    const from = start + i / count * s.wind * 0.32
    s.prop(id, from, end, (u, age, m) => {
      const approach = smooth(age, from, s.hit)
      const depart = smooth(age, s.hit + 0.17, end)
      const extension = approach * (1 - depart)
      const weight = fade(u, 0.31, 0.75)
      const r = distance + drift * (1 - extension)
      placement(m.position, s, s[at], side + x * r, high - lift * (1 - extension), reach + z * r)
      m.rotation.set(pitch + (1 - extension) * 0.86, s.yaw + angle + pi, twist, 'YXZ')
      m.scale.setScalar(size * (0.08 + 0.92 * weight))
      m.fold(curl * smooth(age, s.hit - 0.23, s.hit + 0.11) * (1 - depart), weight)
    })
  }
}
