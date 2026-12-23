import * as T from 'three/webgpu'

// Grows one seamless skin around overlapping shapes, so a shoulder flows into
// a chest without a joint. Shapes are ellipsoids and tapered limbs. Each has a
// `soft` radius: how far it melts into what is already there.

const inverse = new T.Quaternion(),
  euler = new T.Euler()

export function lump([x, y, z], [a, b, c], { turn = [0, 0, 0], soft = 0.2, cut = false } = {}) {
  const m = new T.Matrix4().makeRotationFromQuaternion(
    inverse.setFromEuler(euler.set(...turn)).invert(),
  ).elements
  const small = Math.min(a, b, c)
  return {
    soft,
    cut,
    at: [x, y, z],
    r: Math.max(a, b, c),
    d(px, py, pz) {
      const u = px - x,
        v = py - y,
        w = pz - z
      const i = (m[0] * u + m[4] * v + m[8] * w) / a,
        j = (m[1] * u + m[5] * v + m[9] * w) / b,
        k = (m[2] * u + m[6] * v + m[10] * w) / c
      const k0 = Math.sqrt(i * i + j * j + k * k)
      const k1 = Math.sqrt((i / a) ** 2 + (j / b) ** 2 + (k / c) ** 2)
      return k1 < 1e-6 ? -small : (k0 * (k0 - 1)) / k1
    },
  }
}
export function limb(from, to, ra, rb, { soft = 0.12 } = {}) {
  const [x, y, z] = from
  const u = to[0] - x,
    v = to[1] - y,
    w = to[2] - z
  const size = u * u + v * v + w * w
  return {
    soft,
    at: [x + u / 2, y + v / 2, z + w / 2],
    r: Math.sqrt(size) / 2 + Math.max(ra, rb),
    d(px, py, pz) {
      const a = px - x,
        b = py - y,
        c = pz - z
      const t = Math.min(1, Math.max(0, (a * u + b * v + c * w) / size))
      return Math.hypot(a - t * u, b - t * v, c - t * w) - ra - t * (rb - ra)
    },
  }
}

export function solid(all) {
  // Cuts are hollowed out last, such as the opening of an eye.
  const parts = all.filter((p) => !p.cut),
    cuts = all.filter((p) => p.cut)
  function distance(x, y, z) {
    let d = 1e3
    for (const p of parts) {
      const [a, b, c] = p.at
      const near = Math.sqrt((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) - p.r
      if (near > d + p.soft) continue
      const e = p.d(x, y, z)
      const h = Math.max(0, p.soft - Math.abs(d - e)) / (p.soft || 1)
      d = Math.min(d, e) - h * h * p.soft * 0.25
    }
    for (const p of cuts) {
      const [a, b, c] = p.at
      if (Math.abs(x - a) + Math.abs(y - b) + Math.abs(z - c) > p.r * 2 + p.soft + 0.2) continue
      const e = -p.d(x, y, z)
      const h = Math.max(0, p.soft - Math.abs(d - e)) / (p.soft || 1)
      d = Math.max(d, e) + h * h * p.soft * 0.25
    }
    return d
  }
  /** The same skin with only the shapes that matter within `r` of a point. */
  function near(x, y, z, r, d = distance(x, y, z)) {
    return solid(
      all.filter((p) => {
        const [a, b, c] = p.at
        const gap = Math.sqrt((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) - p.r - r
        return gap < (p.cut ? p.soft + 0.2 : Math.max(0, d) + r + p.soft)
      }),
    )
  }
  const e = 0.004
  const normal = (p, out = new T.Vector3()) =>
    out
      .set(
        distance(p.x + e, p.y, p.z) - distance(p.x - e, p.y, p.z),
        distance(p.x, p.y + e, p.z) - distance(p.x, p.y - e, p.z),
        distance(p.x, p.y, p.z + e) - distance(p.x, p.y, p.z - e),
      )
      .normalize()
  const n = new T.Vector3()
  /** Move a point onto the skin, or `lift` above it. */
  function settle(p, lift = 0, steps = 4) {
    for (let i = 0; i < steps; i++) p.addScaledVector(normal(p, n), lift - distance(p.x, p.y, p.z))
    return p
  }
  /** Naive surface nets. Only blocks that the skin can cross are sampled. */
  function mesh(min, max, cell) {
    const size = min.map((v, i) => Math.ceil((max[i] - v) / cell / 4) * 4 + 1)
    const [nx, ny, nz] = size
    const at = (i, j, k) => i + nx * (j + ny * k)
    const field = new Float32Array(nx * ny * nz).fill(NaN)
    const read = (i, j, k) => field[at(i, j, k)]
    const ids = new Int32Array(nx * ny * nz).fill(-1)
    const spot = new T.Vector3()
    const points = [],
      normals = [],
      cells = []
    const c = new Float64Array(8)
    for (let k = 0; k < nz - 1; k += 4)
      for (let j = 0; j < ny - 1; j += 4)
        for (let i = 0; i < nx - 1; i += 4) {
          const middle = [i, j, k].map((v, q) => min[q] + (v + 2) * cell)
          const mid = distance(...middle)
          if (Math.abs(mid) > cell * 5) continue
          const local = near(...middle, cell * 5, mid)
          const read = (i, j, k) => {
            const q = at(i, j, k)
            if (Number.isNaN(field[q]))
              field[q] = local.distance(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell)
            return field[q]
          }
          for (let w = k; w < k + 4; w++)
            for (let v = j; v < j + 4; v++)
              for (let u = i; u < i + 4; u++) {
                let inside = 0
                for (let q = 0; q < 8; q++) {
                  c[q] = read(u + (q & 1), v + ((q >> 1) & 1), w + (q >> 2))
                  if (c[q] < 0) inside++
                }
                if (!inside || inside === 8) continue
                let x = 0,
                  y = 0,
                  z = 0,
                  count = 0
                for (let q = 0; q < 8; q++)
                  for (const bit of [1, 2, 4]) {
                    if (q & bit) continue
                    const a = c[q],
                      b = c[q | bit]
                    if (a < 0 === b < 0) continue
                    const t = a / (a - b)
                    x += (q & 1) + (bit === 1 ? t : 0)
                    y += ((q >> 1) & 1) + (bit === 2 ? t : 0)
                    z += (q >> 2) + (bit === 4 ? t : 0)
                    count++
                  }
                ids[at(u, v, w)] = points.length / 3
                cells.push(u, v, w)
                spot.set(
                  min[0] + (u + x / count) * cell,
                  min[1] + (v + y / count) * cell,
                  min[2] + (w + z / count) * cell,
                )
                local.settle(spot, 0, 1)
                points.push(...spot)
                normals.push(...local.normal(spot))
              }
        }
    const index = []
    const quad = (a, b, c1, d, flip) => {
      if (a < 0 || b < 0 || c1 < 0 || d < 0) return
      if (flip) index.push(a, c1, b, a, d, c1)
      else index.push(a, b, c1, a, c1, d)
    }
    for (let q = 0; q < cells.length; q += 3) {
      const [i, j, k] = [cells[q], cells[q + 1], cells[q + 2]]
      if (!i || !j || !k) continue
      const o = read(i, j, k) < 0
      const id = (a, b, d) => ids[at(i - a, j - b, k - d)]
      if (o !== read(i + 1, j, k) < 0) quad(id(0, 0, 0), id(0, 1, 0), id(0, 1, 1), id(0, 0, 1), !o)
      if (o !== read(i, j + 1, k) < 0) quad(id(0, 0, 0), id(0, 0, 1), id(1, 0, 1), id(1, 0, 0), !o)
      if (o !== read(i, j, k + 1) < 0) quad(id(0, 0, 0), id(1, 0, 0), id(1, 1, 0), id(0, 1, 0), !o)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    g.setIndex(index)
    return g
  }
  return { distance, near, normal, settle, mesh }
}
