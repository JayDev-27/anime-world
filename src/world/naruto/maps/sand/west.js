import * as T from 'three'
import { random } from '../route.js'

const columns = [
  [-19, 178, 3.7],
  [-19, 186, 2.2],
  [-24, 178, 5],
  [-24, 186, 4.4],
  [-31, 178, 1.4],
  [-31, 186, 3.7],
]
export function drift(x, z) {
  const edge = Math.min(1, Math.max(0, (Math.abs(z - 182) - 5) / 15))
  return (
    Math.min(1, Math.max(0, (Math.abs(x) - 5) / 10)) *
    Math.min(1, Math.max(0, Math.min(z - 164, 217 - z, 72 - Math.abs(x)) / 7)) *
    edge *
    edge *
    (1.35 +
      0.6 * Math.sin(x * 0.28 + z * 0.12) +
      0.6 * Math.sin(x * 0.19 - z * 0.34))
  )
}
export function apron(x, z) {
  const dz = Math.abs(z - 182)
  if (x < -38 && x > -61 && dz < 10) {
    if (x < -57 || dz > (x < -46 ? 5 : 2)) return Infinity
    if (x < -54 && dz < 1.4) return Infinity
  }
  if (x > 36 && x < 42 && dz < 3.3) return Infinity
  if (columns.some(([cx, cz]) => (cx - x) ** 2 + (cz - z) ** 2 < 1.14))
    return Infinity
  return drift(x, z)
}

export function west(k, scene) {
  const rand = random(1019)
  const rock = 0xaa6846,
    wood = 0x5c3426
  const dune = new T.PlaneGeometry(146, 54, 146, 54).rotateX(-Math.PI / 2)
  const p = dune.attributes.position
  for (let i = 0; i < p.count; i++)
    p.setY(i, drift(p.getX(i), p.getZ(i) + 190) + 0.008)
  dune.computeVertexNormals()
  const sand = new T.Mesh(dune, new T.MeshLambertMaterial({ color: 0xeac08a }))
  sand.position.z = 370
  sand.receiveShadow = true
  scene.add(sand)
  for (const [x, z, h] of columns) {
    k.box(rock, x, 0.21, z, 2, 0.42, 2)
    k.post(0xe0a56b, x, h / 2, z, 1.36, h, 1.36)
    for (let i = 0.5; i < h; i += 0.82) k.post(rock, x, i, z, 1.42, 0.07, 1.42)
    k.box(0xcd8c51, x, h, z, 1.87, 0.4, 1.87, 0, 0.08)
  }
  k.box(rock, -24, 4.87, 182, 1.75, 0.61, 9.7, 0, -0.076)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      k.box(
        0xce8b56,
        -20 - j * 1.5,
        0.12,
        182 + s * 4,
        1.48,
        0.5 + rand(),
        1.12,
        0,
        0,
        0.14 * rand(),
      )
    for (let j = 0; j < 12; j++) {
      const x = -39 - j * 1.7
      const width = x < -46 ? 5 : 2
      k.post(rock, x, 2.9, 182 + s * (width + 2), 4.3, 8 + rand() * 4, 4.3)
      k.ball(0xca8850, x, 6, 182 + s * 4, 6, 7 + rand() * 4, 7)
    }
  }
  for (const side of [-1, 1]) {
    k.box(rock, -51.5, 2.5, 182 + side * 7.5, 12, 6, 4.9)
    k.box(rock, -42, 2.5, 182 + side * 5.5, 8, 6, 6.8)
  }
  k.box(rock, -59, 3, 182, 4, 12, 19)
  k.box(0x754532, -49, 6.4, 182, 22, 4, 15)
  for (let i = 0; i < 36; i++) {
    const x = -38 - rand() * 21
    k.ball(0xc48450, x, 9, 182 + (rand() - 0.5) * 13, 7, 5 + rand() * 6, 6)
    k.part(
      'cone',
      rock,
      x,
      4.12,
      182 + rand() * 3 - 1.5,
      0.55,
      rand() * 2 + 0.5,
      0.55,
      0,
      Math.PI,
    )
  }
  k.box(wood, -55, 0.53, 182, 1.32, 1.06, 2)
  for (const s of [-1, 1])
    k.box(0xc48135, -55, 0.54, 182 + 0.75 * s, 1.4, 1.14, 0.11)
  for (let j = 0; j < 3; j++) {
    const x = -41 - j * 6
    k.post(wood, x, 0.75, 183.6, 0.13, 1.5, 0.13)
    k.part('glass', 0xffac45, x, 1.68, 183.6, 0.38, 0.56, 0.38)
  }
  const glow = new T.PointLight(0xffad53, 17, 12)
  glow.position.set(-52, 2.3, 363)
  scene.add(glow)
  for (let j = 0; j < 120; j++) {
    const x = rand() * 120 - 60,
      z = 190 + rand() * 19
    for (let n = -2; n <= 2; n++)
      k.part(
        'cone',
        0x908047,
        x,
        drift(x, z) + 0.17,
        z,
        0.15,
        0.35 + rand() * 0.37,
        0.16,
        n,
        0,
        n * 0.51,
      )
  }
}
