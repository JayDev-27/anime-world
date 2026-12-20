import { PlaneGeometry } from 'three'

export function tile(offset = 0) {
  const mesh = new PlaneGeometry(64, 64, 96, 96).rotateX(-Math.PI / 2)
  const pos = mesh.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offset
    const z = pos.getZ(i)
    const river = x - 5 * Math.sin(z / 5)
    const height = (1 - Math.exp(-(river ** 2) / 50)) *
      (5 + 2 * Math.sin(x / 3) + 2 * Math.cos(z / 3) + Math.sin(x + z))
    pos.setY(i, height)
  }
  mesh.computeVertexNormals()
  return mesh
}
