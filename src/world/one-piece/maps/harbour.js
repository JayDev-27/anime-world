import { resident } from '../character/people.js'
import { yagaraBull, yagaraVariants } from './yagara.js'
import * as T from 'three'
import { kit, pi } from './kit.js'

export function harbour(scene) {
  const group = new T.Group()
  scene.add(group)
  // Water Seven has no small canal boats — Yagara Bulls swim every lane instead.
  const bulls = []
  let idx = 0
  for (const center of [-60, 0, 60])
    for (const s of [-1, 1]) {
      const variant = yagaraVariants[idx % yagaraVariants.length]
      const bull = yagaraBull({ variant, saddle: true })
      const riderWrap = new T.Group()
      // Face the seated commuter forward (-z) behind the Yagara Bull's reins.
      riderWrap.rotation.y = pi
      const rk = kit(riderWrap)
      // Inside the rotated group, z = +0.08 lands directly on the plush front bucket seat.
      resident(rk, s > 0 ? 'sailor' : 'passenger', center + 95 + s * 2, 0, 0.24, 0.08, true)
      rk.finish()
      bull.root.add(riderWrap)
      bull.root.scale.setScalar(0.95)
      bull.root.traverse((o) => {
        o.castShadow = false
      })
      group.add(bull.root)
      bulls.push({ ...bull, center, s, phase: idx * 1.37 })
      idx++
    }
  // Free-swimming Yagara Bulls glide along the centre of each channel.
  const swimmers = [-60, 0, 60].map((center, i) => {
    const bull = yagaraBull({ variant: yagaraVariants[(i + 1) % yagaraVariants.length], saddle: true })
    bull.root.scale.setScalar(0.9)
    group.add(bull.root)
    return { ...bull, center, phase: i * 2.1 }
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
    for (const [i, bull] of bulls.entries()) {
      const { root, pose, center, s, phase } = bull
      bull.angle ??= t * 0.087 + center * 0.13 + s * 1.7
      const offset = (center ? 5.16 : 4.96) * s
      const next = 37.5 + Math.sin(bull.angle + dt * 0.087) * 32
      const blocked =
        swimmer && Math.abs(swimmer.x - center - offset) < 1.26 && Math.abs(swimmer.z - next) < 3.2
      if (!blocked) bull.angle += dt * 0.087
      const angle = bull.angle
      const vz = Math.cos(angle)
      wakes[i].set(center + offset, 37.5 + Math.sin(angle) * 32, blocked ? 0 : vz, 0)
      root.position.set(
        center + offset,
        0.04 * Math.sin(t * 2.4 + angle),
        37.5 + Math.sin(angle) * 32,
      )
      // Yagara Bull faces local -z; rotate to pi when travelling toward +z.
      root.rotation.y = vz > 0 ? pi : 0
      root.rotation.z = 0.03 * Math.cos(t * 1.8 + center)
      pose(t + phase, blocked ? 0.15 : 0.45 + 0.55 * Math.abs(vz))
    }
    for (const { root, pose, center, phase } of swimmers) {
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
