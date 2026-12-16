import * as T from 'three'
import { random } from './route.js'

// One local model shared by the five settings. Keep small ingredients out of
// the main street batches so they can disappear together outside the stall.
export function servings(b, z) {
  const group = new T.Group()
  group.position.set(5.91, 1.205, z)
  const rng = random(882)
  const clay = new T.MeshStandardMaterial({ roughness: 0.35 })
  const glaze = clay.clone()
  glaze.roughness = 0.19
  const bowl = new T.LatheGeometry(
    [
      [0.001, 0.005],
      [0.086, 0.005],
      [0.089, 0.024],
      [0.124, 0.04],
      [0.173, 0.083],
      [0.206, 0.143],
      [0.216, 0.165],
      [0.216, 0.17],
      [0.206, 0.17],
      [0.194, 0.14],
      [0.159, 0.092],
      [0.09, 0.04],
      [0.001, 0.035],
    ].map((v) => new T.Vector2(...v)),
    56,
  )
  const circle = new T.TorusGeometry(1, 0.02, 6, 56)
  const batches = new Map()
  const dummy = new T.Object3D()
  function add(shape, tint, x, y, u, w, h, d, ry = 0, rx = 0, rz = 0) {
    if (!batches.has(shape)) batches.set(shape, [])
    dummy.position.set(x, y, u)
    dummy.rotation.set(rx, ry, rz, 'YXZ')
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    batches.get(shape).push([dummy.matrix.clone(), new T.Color(tint)])
  }
  const { ball, box, drum } = b.shapes
  add(bowl, 0xffefcf, 0, 0, 0, 1, 1, 1)
  for (const [r, y] of [
    [0.215, 0.166],
    [0.201, 0.133],
    [0.186, 0.106],
    [0.093, 0.026],
  ])
    add(circle, 0xa52f20, 0, y, 0, r, r, r, 0, Math.PI / 2)
  for (let j = 0; j < 52; j++) {
    const a = (j * Math.PI) / 26
    add(
      box,
      0xb13a28,
      0.195 * Math.sin(a),
      0.12,
      0.195 * Math.cos(a),
      0.011,
      0.017,
      0.007,
      a,
      0,
      0.58,
    )
  }
  add(drum, 0x9e4516, 0, 0.146, 0, 0.398, 0.012, 0.398)
  for (let j = 0; j < 18; j++) {
    const u = rng() * 0.077,
      v = rng() * 0.074
    const points = []
    for (let k = 0; k < 26; k++) {
      const a = k * 0.55 + j
      points.push(
        new T.Vector3(
          (0.088 + u) * Math.sin(a),
          0.151 + 0.006 * Math.cos(a * 2 + j),
          (0.088 + v) * Math.cos(a),
        ),
      )
    }
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(points), 44, 0.0033, 5, false)
    add(g, j % 3 ? 0xffce66 : 0xe7ae45, 0, 0, 0, 1, 1, 1)
  }
  for (const s of [-1, 1]) {
    const u = 0.104 + s * 0.039
    add(ball, 0xffe6b8, -0.066, 0.168, u, 0.105, 0.043, 0.076, 0.3, 0.14)
    add(ball, 0xea7e12, -0.074, 0.187, u, 0.049, 0.016, 0.046, 0.3, 0.14)
    add(ball, 0xd79567, 0.053, 0.164, -0.058 + s * 0.041, 0.155, 0.035, 0.111, 0.4, 0.1)
    add(ball, 0x964223, 0.053, 0.177, -0.058 + s * 0.041, 0.121, 0.013, 0.082, 0.4, 0.1)
    add(
      box,
      0x223b24,
      0.136 + s * 0.023,
      0.222,
      -0.032 + s * 0.046,
      0.008,
      0.147,
      0.088,
      0.41,
      0,
      -0.32,
    )
  }
  for (let i = 0; i < 54; i++) {
    const a = i * 2.4,
      r = 0.063 * Math.sqrt(rng())
    add(
      box,
      i % 3 ? 0x55912b : 0x98b948,
      -0.037 + Math.sin(a) * r,
      0.185 + 0.026 * rng() - 0.2 * r,
      -0.024 + Math.cos(a) * r,
      0.008,
      0.011,
      0.025,
      a,
      0.58,
      rng(),
    )
  }
  // Tea, ceramic spoon and lacquered chopsticks.
  add(drum, 0x49727b, 0.024, 0.026, 0.322, 0.109, 0.112, 0.109)
  add(drum, 0x602d13, 0.024, 0.082, 0.322, 0.098, 0.003, 0.098)
  add(ball, 0xe4dfce, -0.142, -0.011, -0.266, 0.103, 0.042, 0.071)
  add(box, 0xfff7e0, -0.023, 0.009, -0.266, 0.189, 0.016, 0.027, 0, 0, 0.14)
  for (const s of [-1, 1]) add(box, 0x5b291a, -0.244, -0.014, s * 0.021, 0.009, 0.009, 0.286, 0.12)
  for (const [shape, items] of batches) {
    const mesh = new T.InstancedMesh(shape, shape === drum ? glaze : clay, items.length * 5)
    const matrix = new T.Matrix4()
    let i = 0
    for (let seat = -2; seat <= 2; seat++)
      for (const [m, color] of items) {
        mesh.setMatrixAt(i, matrix.makeTranslation(0, 0, seat * 1.29).multiply(m))
        mesh.setColorAt(i++, color)
      }
    mesh.receiveShadow = true
    group.add(mesh)
  }
  const lod = new T.LOD()
  lod.position.copy(group.position)
  group.position.set(0, 0, 0)
  lod.addLevel(group, 0)
  lod.addLevel(new T.Group(), 21)
  b.scene.add(lod)
}
