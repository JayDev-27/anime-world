import { resident } from '../character/people.js'
import { lanternray } from './lanternray.js'
import * as T from 'three'
import { kit, cream, gold, iron, green, brick, pi } from './kit.js'

export function harbour(scene) {
  const group = new T.Group()
  scene.add(group)
  const hulls = []
  for (const center of [-60, 0, 60])
    for (const s of [-1, 1]) {
      const hull = new T.Group()
      const k = kit(hull)
      const { box, beam, post, finish } = k
      const enamel = s < 0 ? green : brick
      for (let i = -9; i <= 9; i++) {
        const w = 1.59 * (1 - 0.94 * (i / 9) ** 2)
        const h = 0.29 + 0.33 * (i / 9) ** 4
        box(0x724433, 0, h - 0.21, i * 0.27, w, 0.39, 0.29)
        for (const side of [-1, 1]) {
          box(enamel, side * w * 0.5, h, i * 0.27, 0.136, 0.49, 0.32)
          box(gold, side * w * 0.5, h + 0.25, i * 0.27, 0.156, 0.053, 0.32)
        }
      }
      for (const side of [-1, 1]) {
        for (const z of [-0.96, 0.96]) post(iron, side * 0.65, 1.06, z, 0.061, 1.73, 0.061)
        beam(cream, [side * 0.65, 1.89, -0.96], [side * 0.65, 1.89, 0.96], 0.084)
        // Seated commuters and cargo.
        const x = 0.302 * side
        box(0x864826, 0, 0.53, side * 0.6, 1.35, 0.11, 0.31)
        resident(
          k,
          side > 0 ? 'sailor' : 'passenger',
          center + 95 + s * 2 + side,
          x,
          0.45,
          -0.62,
          true,
        )
        box(0xac6e42, x, 0.76, 0.68, 0.51, 0.39, 0.48)
        box(gold, x, 0.76, 0.68, 0.063, 0.401, 0.492)
      }
      for (let i = -4; i <= 4; i++)
        box(
          i % 2 ? cream : enamel,
          i * 0.169,
          2.11 - 0.17 * (i / 4) ** 2,
          0,
          0.184,
          0.09,
          2.45,
          0,
          0,
          -0.12 * i,
        )
      finish()
      hull.traverse((o) => {
        o.castShadow = false
      })
      group.add(hull)
      hulls.push({ hull, center, s })
    }
  // Loose rays keep to the centre of each channel, between the two hull lanes.
  const rays = [-60, 0, 60].map((center, i) => {
    const ray = lanternray({ tint: [0xe0705a, 0x3f8f9c, 0xd99a45][i] })
    ray.root.scale.setScalar(0.92)
    group.add(ray.root)
    return { ...ray, center, phase: i * 2.1 }
  })
  const birds = new T.InstancedMesh(
    new T.ConeGeometry(0.13, 1, 5),
    new T.MeshLambertMaterial({ color: 0xfffbeb }),
    64,
  )
  birds.frustumCulled = false
  group.add(birds)
  const m = new T.Matrix4()
  return (t, show, wakes, swimmer, dt) => {
    group.visible = show
    if (!show) return
    for (const [i, boat] of hulls.entries()) {
      const { hull, center, s } = boat
      boat.angle ??= t * 0.087 + center * 0.13 + s * 1.7
      const offset = (center ? 5.16 : 4.96) * s
      const next = 37.5 + Math.sin(boat.angle + dt * 0.087) * 32
      const blocked =
        swimmer && Math.abs(swimmer.x - center - offset) < 1.26 && Math.abs(swimmer.z - next) < 3.2
      if (!blocked) boat.angle += dt * 0.087
      const angle = boat.angle
      wakes[i].set(center + offset, 37.5 + Math.sin(angle) * 32, blocked ? 0 : Math.cos(angle), 0)
      hull.position.set(
        center + offset,
        0.046 * Math.sin(t * 3 + angle),
        37.5 + Math.sin(angle) * 32,
      )
      hull.rotation.y = Math.cos(angle) > 0 ? 0 : pi
      hull.rotation.z = 0.04 * Math.cos(t * 2.1 + center)
    }
    for (const { root, pose, center, phase } of rays) {
      const a = t * 0.11 + phase
      root.position.set(center + 0.7 * Math.sin(a * 3), 0.02, 37.5 + Math.sin(a) * 30)
      root.rotation.y = Math.atan2(-2.1 * Math.cos(a * 3), -30 * Math.cos(a))
      pose(t + phase, 0.4 + 0.6 * Math.abs(Math.cos(a)))
    }
    for (let i = 0; i < 32; i++) {
      const a = t * 0.119 + i * 5.73,
        r = 17 + (i % 5) * 6
      const x = r * Math.sin(a) + ((i % 4) - 2) * 46,
        z = 68 + Math.cos(a) * r
      const y = 17 + Math.sin(a * 2) * 3 + (i % 7) * 1.4
      for (let j = 0; j < 2; j++) {
        const s = j * 2 - 1,
          b = 0.35 * Math.sin(t * 6 + i) + 0.15
        m.makeRotationY(a).multiply(wing.makeRotationZ(s * (pi / 2 - b)))
        m.setPosition(
          x - s * 0.46 * Math.cos(a),
          y + 0.43 * Math.sin(b),
          z + s * 0.46 * Math.sin(a),
        )
        birds.setMatrixAt(i * 2 + j, m)
      }
    }
    birds.instanceMatrix.needsUpdate = true
  }
}
const wing = new T.Matrix4()
