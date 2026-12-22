import * as T from 'three'
import { geometry, workshop } from './build.js'
import { random } from './route.js'

// Short sprays of five-lobed flowers. Each petal folds along the centre line.
// Geometry is shared by the near orchard cells and the arena trees.
export function blossomSpray() {
  const p = [],
    c = [],
    idx = []
  const rng = random(712)
  for (let j = 0; j < 16; j++) {
    const angle = j * 2.4,
      reach = 0.16 + 0.75 * rng()
    const x = reach * Math.cos(angle),
      y = 0.43 * rng(),
      z = reach * Math.sin(angle)
    const tilt = rng() * 2.5,
      r = 0.049 + 0.078 * rng()
    for (let k = 0; k < 5; k++) {
      const a = angle + k * Math.PI * 0.4
      const start = p.length / 3
      for (const [u, v, h] of [
        [0, 0, 0],
        [0.65, 0.44, 0.26],
        [1, 0, 0.29],
        [0.65, -0.44, 0.26],
        [0.54, 0, 0.05],
      ]) {
        const d = (u * Math.sin(a) + v * Math.cos(a)) * r
        p.push(
          x + (u * Math.cos(a) - v * Math.sin(a)) * r,
          y + d * Math.sin(tilt) + h * r,
          z + d * Math.cos(tilt),
        )
        c.push(1, 0.21 + 0.74 * u, 0.33 + 0.59 * u)
      }
      for (let n = 0; n < 4; n++) idx.push(start + n, start + ((n + 1) % 4), start + 4)
    }
  }
  return geometry(p, idx, null, c)
}

export function arenaOrchard(root, b) {
  const kit = workshop(root, b)
  for (const side of [-1, 1]) {
    const x = side * 10,
      z = -11
    const fork = [x - side * 0.6, 2.8, z]
    kit.beam(0x64443a, [x, -0.12, z], fork, 0.77, 'trunk')
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4 + side
      const tip = [x + Math.cos(a) * 2.1, 4.6 + 0.33 * j, z + Math.sin(a) * 1.7]
      const elbow = [x + Math.cos(a) * 1.6, 3.4 + 0.24 * j, z + Math.sin(a) * 0.9]
      kit.beam(0x624238, fork, elbow, 0.32, 'trunk')
      kit.beam(0x54312d, elbow, tip, 0.17, 'trunk')
      kit.part('near', 'leaf', j % 2 ? 0xf292a9 : 0xffd2c2, ...tip, 2.22, 1.77, 2.35, a)
      for (let k = 0; k < 5; k++) {
        const t = a + k * 1.26
        kit.part(
          'flowers',
          'leaf',
          0xffdfef,
          tip[0] + Math.cos(t) * 1.53,
          tip[1] + 0.68,
          tip[2] + Math.sin(t) * 1.67,
          0.78,
          1,
          0.81,
          t,
        )
      }
    }
  }
  kit.finish()
  kit.refine(new T.Vector3(0, 1, 5))
  const petals = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 3),
    new T.MeshLambertMaterial({ color: 0xffb7be }),
    110,
  )
  root.add(petals)
  petals.frustumCulled = false
  const obj = new T.Object3D()
  return (t, gust) => {
    for (let i = 0; i < petals.count; i++) {
      const a = t + i * 24.12,
        y = 8 - ((t * 0.86 + i * 5.23) % 8)
      obj.position.set(
        (i % 2 ? 1 : -1) * (10 - y * 0.62) + Math.cos(a * 0.77) * (1 + gust * 2.5),
        y,
        -11 + (8 - y) * 2.5 + Math.sin(i) * 4,
      )
      obj.rotation.set(a * 3, a * 2, a)
      obj.scale.set(0.058, 0.009, 0.031)
      obj.updateMatrix()
      petals.setMatrixAt(i, obj.matrix)
    }
    petals.instanceMatrix.needsUpdate = true
  }
}
