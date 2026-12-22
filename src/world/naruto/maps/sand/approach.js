import * as T from 'three'
import { random } from '../../../../shared/math.js'
import { drift } from './west.js'

// Pairs of light and dark tapered facets catch the lee side of each ripple.
export function approach(scene) {
  const rand = random(8621),
    positions = [],
    colors = []
  const tint = new T.Color()
  function vertex(x, z, color) {
    positions.push(x, drift(x, z - 180) + 0.016, z)
    colors.push(...tint.setHex(color).toArray())
  }
  for (let patch = 0; patch < 130; patch++) {
    const x = rand() * 28 - 14,
      z = 346 + rand() * 25
    for (let row = 0; row < 6; row++) {
      const length = 0.4 + rand() * 2.3
      const point = (t, side) => {
        const a = x + length * t
        const b =
          z +
          row * 0.16 +
          0.24 * Math.sin(a * 1.7 + z) +
          0.055 * side * Math.sin(t * Math.PI)
        return [a, b]
      }
      for (const side of [-1, 1]) {
        const col = side < 0 ? 0x995831 : 0xffdc94
        for (let i = 0; i < 8; i++) {
          const a = i / 8,
            b = (i + 1) / 8
          for (const [u, v] of [
            [a, 0],
            [a, side],
            [b, side],
            [b, side],
            [b, 0],
            [a, 0],
          ])
            vertex(...point(u, v), col)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const sand = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      vertexColors: true,
    }),
  )
  sand.material.forceSinglePass = true
  scene.add(sand)
  const chips = new T.InstancedMesh(
    new T.DodecahedronGeometry(),
    new T.MeshStandardMaterial(),
    450,
  )
  const pebble = new T.Object3D()
  for (let i = 0; i < chips.count; i++) {
    const x = (rand() > 0.5 ? 1 : -1) * (1.6 + rand() * 12),
      z = 347 + rand() * 24
    const size = 0.012 + rand() ** 4 * 0.16
    pebble.position.set(x, drift(x, z - 180), z)
    pebble.rotation.set(0.2, rand() * 6, 0.2)
    pebble.scale.set(size * 1.6, size * 0.68, size)
    pebble.updateMatrix()
    chips.setMatrixAt(i, pebble.matrix)
    chips.setColorAt(i, tint.setHex([0xba815a, 0xdca370, 0x97583c][i % 3]))
  }
  scene.add(chips)
}
