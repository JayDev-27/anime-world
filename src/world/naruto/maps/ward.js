import * as T from 'three'
import { random } from './route.js'

// Pieces are also the intact building. Only a collapsing batch uploads new matrices.
export function wardHouse(root, x, materials) {
  const group = new T.Group()
  root.add(group)
  group.position.set(x, 0, -6)
  const seed = random(x < 0 ? 379 : 512),
    pieces = {}
  const box = (m, color, X, y, z, w, h, d, rx = 0, rz = 0) => {
    const a = seed() * Math.PI * 2
    ;(pieces[m] ??= []).push({
      color,
      x: X,
      y,
      z,
      w,
      h,
      d,
      rx,
      rz,
      vx: X * 1.3 + Math.cos(a) * 2,
      vz: z * 1.45 + Math.sin(a) * 2,
      up: seed() * 3.6,
      spin: seed() * 9 - 4.5,
      wait: seed() * 0.17 + y * 0.047,
      rest: 0.05 + seed() * 0.21,
    })
  }
  const wood = 0x693829,
    edge = 0xb44825,
    roof = x < 0 ? 0x304b61 : 0x80353b
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) box('rock', 0x78655c, i * 0.8, 0.15, j * 0.76, 0.79, 0.3, 0.75)
  for (let floor = 0; floor < 2; floor++) {
    const y = 0.3 + floor * 2.56,
      scale = 1 - floor * 0.13
    for (const side of [-1, 1]) {
      for (let k = -2; k <= 2; k++) {
        const a = k * 0.76 * scale
        box('wood', wood, side * 1.86 * scale, y + 1.16, a, 0.14, 2.32, 0.15)
        for (let r = 0; r < 3; r++) {
          box(
            'plaster',
            0xffdda5,
            side * 1.79 * scale,
            y + 0.39 + 0.77 * r,
            a,
            0.11,
            0.76,
            0.76 * scale,
          )
          box('plaster', 0xffdda5, a, y + 0.39 + 0.77 * r, -1.79 * scale, 0.76 * scale, 0.76, 0.11)
        }
        box('wood', wood, a, y + 1.16, 1.81 * scale, 0.12, 2.32, 0.15)
        box('wood', edge, a, y + 2.33, side * 1.81 * scale, 0.77 * scale, 0.24, 0.26)
      }
      for (let k = 0; k < 2; k++) {
        const a = side * (0.38 + 0.76 * k) * scale
        box('wood', wood, a, y + 0.42, 1.76 * scale, 0.76 * scale, 0.84, 0.13)
        box('lit', 0xffbf65, a, y + 1.55, 1.76 * scale, 0.75 * scale, 1.37, 0.1)
        for (let j = -1; j <= 1; j++)
          box('wood', wood, a + j * 0.18 * scale, y + 1.55, 1.83 * scale, 0.034, 1.37, 0.045)
        for (let j = 0; j < 4; j++)
          box('wood', wood, a, y + 0.88 + j * 0.39, 1.84 * scale, 0.76 * scale, 0.054, 0.05)
      }
      for (let k = -7; k <= 7; k++) {
        const X = k * 0.325 * scale,
          curve = 0.23 * (k / 7) ** 4
        for (let j = 0; j < 4; j++) {
          const z = (j + 0.5) * 0.57 * scale
          box(
            'tile',
            roof,
            X,
            y + 2.51 + curve + (3 - j) * (floor ? 0.21 : 0.071),
            side * z,
            0.324 * scale,
            0.145,
            0.65 * scale,
            side * (floor ? 0.39 : 0.13),
          )
        }
        box('wood', edge, X, y + 2.32 + curve, side * 2.18 * scale, 0.329 * scale, 0.19, 0.18)
      }
    }
  }
  const geometry = new T.BoxGeometry(),
    obj = new T.Object3D()
  const batches = Object.entries(pieces).map(([m, list]) => {
    const mesh = new T.InstancedMesh(
      geometry,
      m === 'lit' ? new T.MeshBasicMaterial() : materials[m],
      list.length,
    )
    group.add(mesh)
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    list.forEach((p, i) => mesh.setColorAt(i, new T.Color(p.color)))
    return { mesh, list }
  })
  const shadow = new T.Mesh(
    new T.PlaneGeometry(4.6, 4.4),
    new T.MeshBasicMaterial({
      color: 0x281b21,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.025
  group.add(shadow)
  let last = -1
  return (age, health) => {
    const time = Math.min(2, Math.max(0, age))
    if (time === last) return
    last = time
    shadow.material.opacity = 0.44 - 0.15 * time
    for (const { mesh, list } of batches) {
      list.forEach((p, i) => {
        const u = Math.max(0, time - p.wait),
          flight = (p.up + Math.sqrt(p.up * p.up + 25 * p.y)) / 12.5
        const t = Math.min(flight, u),
          settle = T.MathUtils.smoothstep(u, flight - 0.12, flight + 0.18)
        const kick = Math.min(1, t * 1.35)
        const y = Math.max(p.rest, p.y + p.up * t - 6.25 * t * t)
        obj.position.set(p.x + p.vx * kick, y + settle * 0.1, p.z + p.vz * kick)
        obj.rotation.set(
          (p.rx + t * p.spin) * (1 - settle),
          t * p.spin * 0.84,
          (p.rz + t * 3) * (1 - settle),
        )
        obj.scale.set(p.w, p.h * (1 - settle) + Math.min(0.21, p.h) * settle, p.d)
        obj.updateMatrix()
        mesh.setMatrixAt(i, obj.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.material.isMeshBasicMaterial) mesh.material.color.set(health ? 0xffecd7 : 0x43332f)
    }
  }
}
