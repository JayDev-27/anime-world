import * as T from 'three'
export function stairwell() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x221516)
  const parts = [],
    cube = new T.BoxGeometry()
  const dummy = new T.Object3D()
  function block(color, x, y, z, w, h, d, tilt = 0) {
    dummy.position.set(x, y, z)
    dummy.rotation.z = tilt
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    parts.push([dummy.matrix.clone(), new T.Color(color)])
  }
  const cedar = 0x70422d,
    black = 0x321c19,
    bronze = 0xda9553
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 0.27,
      y = (i + 1) * 0.2
    block(i % 2 ? cedar : 0x875136, x, y / 2 - 0.025, 0, 0.27, y, 1.95)
    block(black, x - 0.014, y - 0.025, 0, 0.297, 0.05, 1.98)
    block(bronze, x - 0.149, y - 0.014, 0, 0.024, 0.026, 1.98)
    if (i % 2 === 0)
      for (const sign of [-1, 1]) {
        block(black, x, y + 0.485, sign * 0.92, 0.058, 0.97, 0.058)
        block(bronze, x, y + 0.79, sign * 0.92, 0.069, 0.06, 0.069)
      }
  }
  for (const sign of [-1, 1]) {
    block(cedar, 3.18 * sign, sign === 1 ? 3.1 : -0.1, 0, 2.04, 0.2, 2.14)
    block(cedar, 0, 2.66, sign * 0.92, 5.46, 0.092, 0.104, Math.atan2(0.2, 0.27))
  }
  block(0xeba966, 0, 3, -1.12, 12, 10, 0.08)
  for (let i = -12; i <= 12; i++)
    block(i % 4 ? cedar : black, i * 0.46, 3, -1.04, i % 4 ? 0.034 : 0.125, 10, 0.108)
  for (let i = 0; i < 24; i++) block(black, 0, i * 0.34, -1.047, 12, 0.031, 0.082)
  for (const x of [-3.3, 0, 3.3]) {
    const h = 4 + 0.56 * x
    block(black, x, h + 1.83, -0.61, 0.028, 3.2, 0.028)
    block(0xffce7d, x, h, -0.61, 0.39, 0.54, 0.4)
    for (const s of [-1, 1]) {
      block(black, x, h + 0.27 * s, -0.61, 0.45, 0.06, 0.46)
      block(cedar, x + 0.18 * s, h, -0.4, 0.026, 0.54, 0.026)
    }
    const glow = new T.PointLight(0xffaf4a, 4, 4)
    glow.position.set(x, h, 0.01)
    scene.add(glow)
  }
  const material = new T.MeshLambertMaterial()
  const mesh = new T.InstancedMesh(cube, material, parts.length)
  parts.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color)
  })
  scene.add(mesh, new T.HemisphereLight(0xffedce, 0xffbea6, 1.7))
  return {
    scene,
    dispose() {
      mesh.dispose()
      cube.dispose()
      material.dispose()
    },
  }
}
