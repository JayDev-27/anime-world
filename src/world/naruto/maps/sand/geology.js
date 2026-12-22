import { frontier } from './frontier.js'
import { sandstone } from './strata.js'
import { surface } from './surface.js'
import * as T from 'three'
import {
  rim,
  tau,
  polar,
  gap,
  roads,
  city,
  avenues,
  dome,
  plazaRadius,
} from './basin.js'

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
function ridge(scene, material, n, curve, phase = 0) {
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
      u = phase + t * (n === 42 ? 3.5 : n === 520 ? 17 : 94)
    const erosion =
      Math.sin(u * 2.8) + 0.6 * Math.sin(u * 8.7) + 0.3 * Math.sin(u * 19)
    const height = Math.max(
      39,
      81 +
        26 * Math.sin(u * 0.23) +
        19 * Math.sin(u * 0.43) +
        13 * Math.sin(u * 1.2) +
        6 * erosion +
        13 * Math.max(0, Math.sin(u * 2.1)) ** 4 -
        31 * Math.max(0, Math.cos(u * 0.8)) ** 8,
    )
    for (let j = 0; j < profile.length; j++) {
      const [depth, level] = profile[j],
        weight = Math.sin((j / 18) * Math.PI)
      const d =
        depth +
        weight *
          (erosion * 7 +
            Math.sin(0.7 * j + u * 3) * 4 +
            7 * Math.sin(j * 0.3 + u * 0.86))
      const fluting = erosion * 2.5 + Math.sin(j * 0.75 + u * 4) * 1.7
      const [x, z, h] = curve(
        t,
        n === 520 ? depth * 0.49 + weight * fluting : d,
      )
      pos.push(
        x,
        level < 0
          ? -6
          : h *
              (level * height +
                weight * (4 * Math.sin(u + j * 0.24) + 4 * Math.sin(u * 0.53))),
        z,
      )
      const c = new T.Color(pigments[j]).multiplyScalar(
        (0.91 + 0.093 * erosion) * (j === 2 || j === 5 || j === 8 ? 0.72 : 1),
      )
      col.push(c.r, c.g, c.b)
      if (i < n && j < profile.length - 1) {
        const a = i * profile.length + j,
          b = a + profile.length
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }
  // Close both exposed sections with a buried return, even at the pass mouth.
  for (const end of [0, n]) {
    const base = pos.length / 3
    for (let j = 0; j < profile.length; j++) {
      const top = end * profile.length + j
      pos.push(pos[top * 3], -7, pos[top * 3 + 2])
      col.push(0.37, 0.19, 0.09)
      if (j) idx.push(top - 1, top, base + j, top - 1, base + j, base + j - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new T.Mesh(g, material)
  m.castShadow = n === 520
  m.receiveShadow = true
  scene.add(m)
}
export function geology(scene) {
  const material = sandstone()
  ridge(scene, material, 880, (t, d) => {
    const a = 0.009 + t * (tau - 0.018)
    return [...polar(a, rim(a) + d), 1]
  })
  for (const s of [-1, 1])
    ridge(
      scene,
      material,
      520,
      (t, d) => {
        const z = 53 + 260 * t
        return [
          s * (gap(z) + 0.35 + Math.max(0, d)),
          z,
          Math.min(1, 0.06 + t * 9, 0.018 + (1 - t) * (s > 0 ? 4.75 : 7.9)),
        ]
      },
      s > 0 ? 4.2 : 0,
    )
  // Short offset spurs interrupt the rim silhouette and expose separate beds.
  for (let i = 1; i < 27; i++) {
    const start = (i * tau) / 27,
      span = 0.035 + 0.05 * (1 + Math.cos(i * 4))
    ridge(scene, material, 42, (t, d) => {
      const a = start + span * t
      return [
        ...polar(a, rim(a) + 0.53 * d + 3 * Math.sin(i)),
        Math.sin(t * Math.PI) ** 0.68 * (0.64 + 0.39 * Math.sin(i * 5) ** 2),
      ]
    })
  }
  const finish = surface()
  const paths = [],
    faces = []
  for (const trail of roads.filter((r) => r.kind !== 'primary'))
    trail.forEach(([x, z], i) => {
      const [u, v] = trail[Math.max(i - 1, 0)],
        [a, b] = trail[Math.min(i + 1, trail.length - 1)]
      // Widen only the rendered shoulder. Never move lots or route samples.
      const target = trail.kind === 'connector' ? trail.width : 1.85
      let shoulder = target
      for (const lot of city) {
        if (Math.abs(lot.x - x) > 38 || Math.abs(lot.z - z) > 38) continue
        shoulder = Math.min(
          shoulder,
          Math.hypot(lot.x - x, lot.z - z) - lot.r - 0.65,
        )
      }
      const width =
          Math.max(trail.width, shoulder) /
          Math.max(0.01, Math.hypot(a - u, b - v)),
        j = paths.length / 3
      for (const side of [-1, 1])
        paths.push(
          x + side * (b - v) * width,
          0.008,
          z - side * (a - u) * width,
        )
      if (i) faces.push(j - 2, j, j - 1, j - 1, j, j + 1)
    })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(paths, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const street = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ color: 0xe7cda2, side: T.DoubleSide }),
  )
  street.receiveShadow = true
  finish(street)
  scene.add(street)
  civicSurface(scene, finish)
  return frontier(scene, finish)
}

// One lit mesh for the government court, compacted lanes and stone margins.
function civicSurface(scene, finish) {
  const vertices = [],
    colors = [],
    faces = []
  const vertex = (x, y, z, color) => {
    vertices.push(x, y, z)
    colors.push(...new T.Color(color).toArray())
  }
  function strip(a, x1, x2, d1, d2, h, color) {
    const i = vertices.length / 3
    for (const d of [d1, d2])
      for (const x of [x1, x2])
        vertex(
          dome.x + x * Math.cos(a) + d * Math.sin(a),
          h,
          dome.z + d * Math.cos(a) - x * Math.sin(a),
          color,
        )
    faces.push(i, i + 2, i + 1, i + 1, i + 2, i + 3)
  }
  for (const road of avenues) {
    const { width: w, angle: a } = road
    const [x, z] = road.at(-1)
    const length = Math.hypot(x - dome.x, z - dome.z)
    strip(a, -w, w, plazaRadius - 1, length, 0.012, 0xffe9b9)
    for (const side of [-1, 1]) {
      const edge = side * (w - 1.65)
      strip(a, edge - 1.65, edge + 1.65, plazaRadius, length, 0.015, 0x9f6346)
      for (let d = plazaRadius; d < length; d += 3)
        strip(
          a,
          edge - 1.53,
          edge + 1.53,
          d,
          Math.min(d + 2.94, length),
          0.018,
          d % 2 ? 0xd4a371 : 0xe2b887,
        )
      strip(
        a,
        side * (w - 3.7) - 0.19,
        side * (w - 3.7) + 0.19,
        plazaRadius,
        length,
        0.019,
        0x935037,
      )
    }
  }
  for (let i = 0; i < 128; i++) {
    for (const [inner, outer, c] of [
      [dome.r - 1, 36, 0xe0b880],
      [36, 37, 0xb16749],
      [37, 51, 0xffe9b9],
      [51, 52, 0xb16749],
      [52, plazaRadius, 0xe8c28d],
    ]) {
      const j = vertices.length / 3
      for (const n of [i, i + 1])
        for (const r of [inner, outer]) {
          const [x, z] = polar((n * tau) / 128, r)
          vertex(x, 0.023, z, c)
        }
      faces.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const plaza = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true }),
  )
  plaza.receiveShadow = true
  finish(plaza, true)
  scene.add(plaza)
}
