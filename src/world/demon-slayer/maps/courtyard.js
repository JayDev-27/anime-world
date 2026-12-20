import * as T from 'three'
import { buildings, ground, trail } from './route.js'

// Stone joints follow the grade. Reuse the same jointed paving for doorsteps.
export function courtyard(scene, paving) {
  const rng = T.MathUtils.seededRandom
  rng(5821)
  const part = new T.Object3D()
  const groups = new Map()
  const slab = new T.CylinderGeometry(1, 0.91, 1, 7)
  const tub = new T.CylinderGeometry(0.5, 0.47, 1, 16)
  const cube = new T.BoxGeometry()
  const globe = new T.DodecahedronGeometry(1, 1)
  function place(shape, tint, x, y, z, w, h, d, angle = 0, tilt = 0) {
    part.position.set(x, y, z)
    part.rotation.set(tilt, angle, 0)
    part.scale.set(w, h, d)
    part.updateMatrix()
    if (!groups.has(shape)) groups.set(shape, [])
    groups
      .get(shape)
      .push([part.matrix.clone(), new T.Color(tint).multiplyScalar(0.75 + 0.43 * rng())])
  }
  for (let i = 0; i < 23; i++)
    for (let j = -5; j <= 5; j++) {
      const z = -46.2 + i * 0.78,
        x = j * 0.91 + 0.15 * Math.sin(i)
      if (i > 6 && Math.abs(j) > 2 && rng() < 0.69) continue
      place(
        slab,
        rng() < 0.6 ? 0x777877 : 0x969181,
        x,
        0.013,
        z,
        0.49 + rng() * 0.11,
        0.044,
        0.44 + rng() * 0.09,
        rng(),
      )
    }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 55; i++) {
      const x = side * (3.61 + rng() * 1.15),
        z = -45 + rng() * 10
      const r = 0.15 + 0.55 * rng()
      place(globe, i % 4 ? 0x4a6437 : 0x848078, x, 0.13, z, r, r * (0.42 + rng()), r * 0.83, i)
    }
    for (let i = 0; i < 370; i++) {
      const z = 51 + 96 * rng(),
        x = trail(z) + side * (1.27 + rng() * 1.8)
      const r = 0.05 + rng() ** 3 * 0.35
      place(slab, z > 118 ? 0xdbdfdf : 0x938172, x, ground(x, z), z, r, r * 0.68, r * 0.76, i)
    }
  }
  for (const b of buildings) {
    const { x, z, yaw, w, d, y } = b
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (const j of [-1, 0, 1]) {
      const offset = d / 2 + 0.17
      place(
        slab,
        0x77736c,
        x + s * offset + j * c * 0.77,
        y + 0.092,
        z + c * offset - j * s * 0.77,
        0.44,
        0.16,
        0.42,
        j,
      )
    }
    if (b.kind === 'forge') continue
    const offset = d / 2 - 0.46,
      edge = (w / 2 - 1.24) * (rng() > 0.5 ? 1 : -1)
    const a = x + s * offset + edge * c,
      k = z + c * offset - edge * s
    place(tub, 0x885432, a, y + 0.75, k, 0.74, 0.8, 0.74)
    for (let i = 0; i < 16; i++) {
      const r = (i * Math.PI) / 8
      place(
        cube,
        0x9f7045,
        a + Math.sin(r) * 0.36,
        y + 0.765,
        k + Math.cos(r) * 0.36,
        0.133,
        0.81,
        0.033,
        r,
      )
    }
    for (const h of [0.48, 0.99]) place(tub, 0x403435, a, y + h, k, 0.79, 0.074, 0.79)
    for (let i = -2; i <= 2; i++)
      place(
        cube,
        0xb28252,
        a + i * 0.133,
        y + 1.162,
        k,
        0.13,
        0.031,
        Math.sqrt(0.51 - (i * 0.266) ** 2),
      )
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 7 - i; j++) {
      const x = 2.68 + (j + i * 0.5) * 0.235,
        y = 32.11 + i * 0.202
      place(tub, 0x53362c, x, y, 149.7, 0.23, 1, 0.23, 0, Math.PI / 2)
      place(tub, 0xc08f5f, x, y, 149.194, 0.197, 0.021, 0.197, 0, Math.PI / 2)
    }
  for (const [shape, list] of groups) {
    const mesh = new T.InstancedMesh(
      shape,
      shape === slab && paving
        ? paving
        : new T.MeshStandardMaterial({ roughness: 0.8, flatShading: true }),
      list.length,
    )
    list.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, c)
    })
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
}
