import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'

export const tau = 2 * Math.PI
export const point = (p) => new T.Vector3(...p)
export const sides = [-1, 1]
export function joint(parent, x = 0, y = 0, z = 0, name = '') {
  const obj = new T.Group()
  obj.name = name
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}

// A rigid batch per animated joint. Details share vertex colours and do not
// cost a separate draw for each strand, finger or stitch.
export function studio(compact = false) {
  const cloth = new T.MeshLambertNodeMaterial({ side: T.DoubleSide, vertexColors: true })
  cloth.userData.chakra = { value: 0 }
  cloth.userData.moisture = { value: new T.Vector3() }
  const batches = new Map()
  function add(parent, tint, g, shade, flow) {
    let batch = batches.get(parent)
    if (!batch) {
      batch = { positions: [], normals: [], colors: [], indices: [] }
      batches.set(parent, batch)
    }
    const { positions, normals, colors, indices } = batch
    const start = positions.length / 3
    if (flow) {
      batch.locks ??= []
      batch.locks.push({ start, flow })
    }
    const c = new T.Color(tint)
    if (!g.attributes.normal) g.computeVertexNormals()
    const { position: p, normal: n } = g.attributes
    for (let i = 0; i < p.count; i++) {
      const k = shade ? shade(i, p.getX(i), p.getY(i), p.getZ(i)) : 1
      positions.push(p.getX(i), p.getY(i), p.getZ(i))
      normals.push(n.getX(i), n.getY(i), n.getZ(i))
      colors.push(c.r * k, c.g * k, c.b * k)
    }
    if (g.index) for (const i of g.index.array) indices.push(start + i)
    else for (let i = 0; i < p.count; i++) indices.push(start + i)
    g.dispose()
  }
  function bake() {
    const hair = [...batches.values()].some((batch) => batch.locks)
    nodes.clothLight(cloth, { ...cloth.userData, hair })
    for (const [parent, { positions, normals, colors, indices, locks }] of batches) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      g.setIndex(indices)
      // Every joint of a costume shares its material. Only actual hair
      // receives a nonzero coordinate in this two-byte stream.
      if (hair) {
        const comb = new Uint8Array((positions.length / 3) * 2)
        for (const { start, flow } of locks ?? []) comb.set(flow, start * 2)
        g.setAttribute('comb', new T.Uint8BufferAttribute(comb, 2, true))
      }
      const m = new T.Mesh(g, cloth)
      m.name = 'garment'
      m.receiveShadow = true
      parent.add(m)
    }
    batches.clear()
  }
  function ball(parent, tint, x, y, z, w, h, d, rz = 0, rx = 0, ry = 0) {
    add(
      parent,
      tint,
      new T.SphereGeometry(1, compact ? 10 : 20, compact ? 7 : 12)
        .scale(w, h, d)
        .rotateX(rx)
        .rotateZ(rz)
        .rotateY(ry)
        .translate(x, y, z),
    )
  }
  function seam(parent, tint, pts, r = 0.002, closed = false) {
    const path = new T.CatmullRomCurve3(pts.map(point), closed)
    add(parent, tint, new T.TubeGeometry(path, pts.length === 2 ? 1 : pts.length * 3, r, 7, closed))
  }
  function panel(parent, tint, cols, rows, sample, shade, comb = 0) {
    const flow = comb ? new Uint8Array((cols + 1) * (rows + 1) * 2) : null
    const p = [],
      ids = []
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const k = p.length / 3
        if (flow) {
          flow[k * 2] = Math.round(128 + 122 * Math.sin(tau * i / cols))
          flow[k * 2 + 1] = Math.round(255 * (comb > 0 ? j / rows : 1 - j / rows))
        }
        p.push(...sample(i / cols, j / rows, i, j))
        if (i && j) ids.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(ids)
    add(parent, tint, g, shade, flow)
  }
  function rings(parent, tint, levels, fold = 0, angle = 0, span = tau) {
    panel(
      parent,
      tint,
      compact ? 18 : 40,
      levels.length - 1,
      (u, v, i, j) => {
        const [y, w, d = w, z = 0, x = 0] = levels[j]
        const a = angle + span * u
        const f = 1 + fold * (0.7 * Math.cos(a * 9 + y * 15) + 0.39 * Math.sin(a * 14 - y * 18))
        return [x + w * Math.sin(a) * f, y, z + d * Math.cos(a) * f]
      },
      fold ? (i, x, y, z) => 0.95 + 0.06 * Math.cos(Math.atan2(x, z) * 9 + y * 15) : null,
    )
  }
  // Quadratic tapered locks, with curved flutes and a darker root.
  function strand(parent, tint, a, b, c, width, depth, axis) {
    lock(parent, tint, a, b, c, width, depth, axis, 1)
  }
  function lock(parent, tint, a, b, c, width, depth = width * 0.54, axis = [1, 0, 0], comb = 0) {
    const start = point(a),
      mid = point(b),
      end = point(c)
    const path = new T.QuadraticBezierCurve3(start, mid, end)
    const U = point(axis)
    const centers = []
    for (let j = 0; j <= 9; j++) {
      const t = j / 9,
        D = path.getTangent(t),
        B = new T.Vector3().crossVectors(D, U).normalize()
      centers.push([path.getPoint(t), new T.Vector3().crossVectors(B, D), B])
    }
    panel(
      parent,
      tint,
      12,
      9,
      (u, t, i, j) => {
        const [p, X, Z] = centers[j],
          r = Math.max(0.002, (1 - t ** 1.65) * (0.84 + 0.28 * Math.sin(t * 3)))
        return p
          .clone()
          .addScaledVector(X, r * width * Math.sin(tau * u))
          .addScaledVector(Z, r * depth * Math.cos(tau * u))
          .toArray()
      },
      (i) => {
        const j = Math.floor(i / 13),
          k = i % 13
        return (
          (0.61 + 0.41 * Math.sin(j * 0.29)) *
          (k === 2 || k === 8 ? 0.71 : k === 0 || k === 6 ? 1.13 : 1)
        )
      },
      comb,
    )
  }
  function patch(parent, tint, points, place) {
    const loop = points.map(([x, y]) => new T.Vector2(x, y))
    const g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        points.flatMap(([x, y]) => place(x, y)),
        3,
      ),
    )
    g.setIndex(T.ShapeUtils.triangulateShape(loop, []).flat())
    add(parent, tint, g)
  }
  return { add, ball, seam, rings, lock, strand, panel, patch, bake, cloth }
}
