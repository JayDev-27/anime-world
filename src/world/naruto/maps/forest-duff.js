import { DoubleSide, MeshLambertNodeMaterial } from 'three/webgpu'
import { color, geometry, tau } from './build.js'
import { pathDistance, radius, roadside, stream, trail, trees } from './exam-ground.js'
import { random } from './route.js'

// The forest's one-metre lattice duplicates the perimeter of adjacent tiles.
// Bake the same root occlusion on both copies, including trees in the next
// tile. This is diffuse colour only. Sun shadows still follow the live light.
export function shadeRoots({ position, color }, trunks) {
  const stride = Math.sqrt(position.count)
  const x0 = position.getX(0),
    z0 = position.getZ(0)
  for (const { x, z, r } of trunks) {
    const reach = 2.45 * r + 1.1
    const u = x - x0,
      v = z - z0
    if (u < -reach || v < -reach || u >= stride + reach || v >= stride + reach) continue
    for (let j = Math.max(0, Math.ceil(v - reach)); j <= v + reach && j < stride; j++)
      for (let i = Math.max(0, Math.ceil(u - reach)); i <= u + reach && i < stride; i++) {
        const d = ((i - u) ** 2 + (j - v) ** 2) / (reach * reach)
        if (d >= 1) continue
        const k = j * stride + i,
          shade = (1 - d) ** 2
        color.setXYZ(
          k,
          color.getX(k) * (1 - 0.72 * shade),
          color.getY(k) * (1 - 0.61 * shade),
          color.getZ(k) * (1 - 0.34 * shade),
        )
      }
  }
}

// Match the NW–SE triangle split in forestFloor, including the small height
// variations in the render mesh that the walking surface omits.
export function tileHeight(position, u, v) {
  const stride = Math.sqrt(position.count)
  const i = Math.floor(u),
    j = Math.floor(v),
    k = j * stride + i
  const a = u - i,
    b = v - j
  return (
    position.getY(k) * (1 - Math.max(a, b)) +
    position.getY(k + stride + 1) * Math.min(a, b) +
    position.getY(k + (a > b ? 1 : stride)) * Math.abs(a - b)
  )
}

export function forestDuff(b) {
  const trunks = roadside.concat(trees)
  const material = new MeshLambertNodeMaterial({ vertexColors: true, side: DoubleSide })
  const scatter = []
  // Only floor meshes exist at this point. Build at most one extra batch
  // per tile along the walking routes. No new textures or animation loops.
  for (const floor of b.scene.children.slice()) {
    const attrs = floor.geometry.attributes
    shadeRoots(attrs, trunks)
    const pos = attrs.position,
      side = Math.sqrt(pos.count) - 1
    const x0 = pos.getX(0),
      z0 = pos.getZ(0)
    const rng = random(Math.imul(x0, 733) ^ Math.imul(z0, 971))
    const p = [],
      idx = [],
      tint = []
    for (let j = 0; j < 220; j++) {
      const u = 1.4 + (side - 2.8) * rng(),
        v = 1.4 + (side - 2.8) * rng()
      const x = x0 + u,
        z = z0 + v
      const inner = radius(x, z) < 102
      if (inner && (z > 171 || Math.abs(z - stream(x)) < 5)) continue
      const d = inner ? Math.abs(x - trail(z)) * 0.66 : pathDistance(x, z)
      if (d < 1.12 || d > 3.25) continue
      const count = 3 + Math.floor(10 * rng())
      for (let n = 0; n < count; n++) {
        const cx = u + (rng() - 0.5) * 1.9,
          cz = v + (rng() - 0.5) * 1.9
        const a = rng() * tau,
          dx = Math.cos(a),
          dz = Math.sin(a),
          r = 0.048 + 0.078 * rng()
        const pigment = color(
          [0x9f6238, 0xc69345, 0x7f6338, 0x9b953f, 0x643927][n % 5],
          0.61 + 0.6 * rng(),
        )
        const start = p.length / 3
        for (const [along, across, curl, gain] of outline) {
          const X = cx + r * (along * dx - across * dz),
            Z = cz + r * (along * dz + across * dx)
          p.push(x0 + X, tileHeight(pos, X, Z) + 0.006 + curl * r, z0 + Z)
          tint.push(pigment.r * gain, pigment.g * gain, pigment.b * gain)
        }
        for (let k = 0; k < 4; k++) idx.push(start + 4, start + k, start + ((k + 1) % 4))
      }
    }
    if (!idx.length) continue
    const g = geometry(p, idx, null, tint)
    g.computeBoundingSphere()
    scatter.push(b.mesh(g, material, false))
  }
  return (eye) => {
    for (const mesh of scatter)
      mesh.visible = mesh.geometry.boundingSphere.distanceToPoint(eye) < 42 * b.ranges.view
  }
}
const outline = [
  [-1, 0, 0.11, 0.53],
  [0, 0.45, 0.17, 1.15],
  [1, 0, 0.24, 1.21],
  [-0.18, -0.44, 0.05, 0.65],
  [0, 0, 0, 0.82],
]
