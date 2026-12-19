import * as T from 'three'
import { rim, tau, polar, gap, relief, roads } from './basin.js'

// A continuous cross section folds back on itself under the two ledges.
const profile = [
  [0, -0.06],
  [7, 0.12],
  [11, 0.18],
  [10, 0.22],
  [14, 0.27],
  [19, 0.46],
  [17, 0.52],
  [22, 0.56],
  [28, 0.77],
  [26, 0.84],
  [31, 0.97],
  [38, 1],
  [51, 0.98],
  [58, 0.84],
  [69, 0.75],
  [74, 0.58],
  [80, 0.43],
  [94, 0.17],
  [101, -0.06],
]
function ridge(scene, n, curve) {
  const pos = [],
    col = [],
    idx = []
  const pigments = [
    0xb28765, 0xdebb91, 0xd4ab84, 0xae8565, 0xe8c6a0, 0xc39670, 0xa3795b,
    0xe3b68a, 0xcc9e74, 0xb38662, 0xe4bb90, 0xf4d6ac, 0xe7c598, 0xc8a27e,
    0xe0b489, 0xbc967b, 0xe9c8a1, 0xd6ad88, 0xb18768,
  ]
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = t * 115
    const erosion =
      Math.sin(u * 2.8) + 0.6 * Math.sin(u * 8.7) + 0.3 * Math.sin(u * 19)
    const height =
      80 + 9 * Math.sin(u * 0.43) + 6 * Math.sin(u * 1.2) + 3 * erosion
    for (let j = 0; j < profile.length; j++) {
      const [depth, level] = profile[j],
        weight = Math.sin((j / 18) * Math.PI)
      const d = depth + weight * (erosion * 5 + Math.sin(0.7 * j + u * 3) * 2)
      const [x, z, h] = curve(t, d)
      pos.push(
        x,
        h *
          (level * height +
            weight * (1.3 * Math.sin(u + j * 0.24) + 2 * Math.sin(u * 0.53))),
        z,
      )
      const c = new T.Color(pigments[j]).multiplyScalar(0.95 + 0.09 * erosion)
      col.push(c.r, c.g, c.b)
      if (i < n && j < profile.length - 1) {
        const a = i * profile.length + j,
          b = a + profile.length
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  m.receiveShadow = true
  scene.add(m)
}
export function geology(scene) {
  ridge(scene, 880, (t, d) => {
    const a = 0.009 + t * (tau - 0.018)
    return [...polar(a, rim(a) + d), 1]
  })
  for (const s of [-1, 1])
    ridge(scene, 145, (t, d) => {
      const z = 53 + 260 * t
      return [
        s * (gap(z) + 0.45 + d),
        z,
        Math.min(1, 0.05 + t * 10, (1 - t) * 12 + 0.02),
      ]
    })
  const terrain = new T.PlaneGeometry(3000, 3000, 360, 360).rotateX(
    -Math.PI / 2,
  )
  const p = terrain.attributes.position,
    colors = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i) - 500,
      y = relief(x, z)
    p.setXYZ(i, x, y - 0.014, z)
    const c = new T.Color(0xe8cfaa).multiplyScalar(
      1 + 0.045 * Math.sin(x * 0.04 + z * 0.03) + y * 0.01,
    )
    colors.push(c.r, c.g, c.b)
  }
  terrain.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  terrain.computeVertexNormals()
  const sand = new T.Mesh(
    terrain,
    new T.MeshLambertMaterial({ vertexColors: true }),
  )
  sand.receiveShadow = true
  scene.add(sand)
  const paths = [],
    faces = []
  for (const trail of roads)
    trail.forEach(([x, z], i) => {
      const [u, v] = trail[Math.max(i - 1, 0)],
        [a, b] = trail[Math.min(i + 1, trail.length - 1)]
      const width = 4.3 / Math.hypot(a - u, b - v),
        j = paths.length / 3
      for (const side of [-1, 1])
        paths.push(
          x + side * (b - v) * width,
          0.008,
          z - side * (a - u) * width,
        )
      if (i) faces.push(j - 2, j - 1, j, j - 1, j, j + 1)
    })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(paths, 3))
  geo.setIndex(faces)
  scene.add(
    new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color: 0xf3e1bd, side: T.DoubleSide }),
    ),
  )
}
