import * as T from 'three'
import { geometry, tau } from './build.js'
import { random } from './route.js'

export function air(scene) {
  const rng = random(959)
  const leaves = new T.InstancedMesh(
    geometry(
      [-0.075, 0, 0, 0, 0.012, 0.041, 0.066, 0, 0, 0, 0, -0.041, 0, 0.032, 0],
      [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4],
    ),
    new T.MeshLambertMaterial({ side: T.DoubleSide }),
    135,
  )
  leaves.frustumCulled = false
  const obj = new T.Object3D(),
    reflect = new T.Vector3(-1, 1, 1)
  const seeds = Array.from({ length: leaves.count }, (_, i) => {
    leaves.setColorAt(i, new T.Color([0x7c9a34, 0xd69b24, 0xc67c32, 0xeab449][i % 4]))
    return [rng() * 111 - 41, rng() * tau, rng() * 9]
  })
  scene.add(leaves)
  // Two hinged wings per distant bird, on slightly offset paths.
  const flock = new T.InstancedMesh(
    geometry([0, 0, 0, 0.28, 0, -0.68, 1.29, 0, -0.85, 0.61, 0.04, -0.31], [0, 1, 3, 1, 2, 3]),
    new T.MeshBasicMaterial({ color: 0x30302b, side: T.DoubleSide }),
    18,
  )
  flock.frustumCulled = false
  scene.add(flock)
  return (t) => {
    seeds.forEach(([z, a, y0], i) => {
      const y = 9 - ((y0 + t * 0.65) % 9),
        phase = a + t
      obj.position.set(
        4.4 - y + 0.78 * Math.sin(phase * 1.34),
        y + 0.08 * Math.sin(phase * 3),
        z + 1.5 * Math.cos(phase * 0.81),
      )
      obj.rotation.set(phase * 1.5, phase * 0.97, a + Math.cos(phase * 2))
      obj.updateMatrix()
      leaves.setMatrixAt(i, obj.matrix)
    })
    leaves.instanceMatrix.needsUpdate = true
    for (let i = 0; i < flock.count; i++) {
      const j = i >> 1,
        side = i % 2 === 0 ? -1 : 1
      const phi = t * 0.066 + j * 0.049
      const flap = Math.sin(t * 4.3 + j * 0.54) * 0.58
      const x = 69 * Math.cos(phi),
        z = -50 + 49 * Math.sin(phi)
      obj.position.set(x, 44 + Math.sin(j * 47) * 3 + Math.cos(phi * 2) * 7, z + j * 0.91)
      obj.rotation.set(0, -phi, side * flap, 'YXZ')
      obj.updateMatrix()
      if (side === -1) obj.matrix.scale(reflect)
      flock.setMatrixAt(i, obj.matrix)
    }
    flock.instanceMatrix.needsUpdate = true
  }
}
