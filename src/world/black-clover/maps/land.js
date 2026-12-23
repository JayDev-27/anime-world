import * as T from 'three/webgpu'
import {
  coast,
  field,
  fields,
  giant,
  ground,
  lerp,
  noise,
  pitch,
  places,
  raw,
  smooth,
  span,
  way,
} from './plan.js'

const { hypot, max, min, abs } = Math
const paved = new Set(['capital', 'castle', 'kikka', 'colosseum', 'nean', 'dawn', 'tower'])
const row = span * 2 + 1
/** Masks for the ground shader: paved, trodden, ploughed, beach. */
export function cover(x, z, out = [0, 0, 0, 0]) {
  out[0] = out[1] = out[2] = out[3] = 0
  for (const [id, p] of Object.entries(places)) {
    const d = hypot(x - p.x, z - p.z) - p.r
    if (d > 6) continue
    if (paved.has(id)) out[0] = max(out[0], 1 - smooth(d, -4, 3))
    else if (id === 'kiten')
      out[0] = max(
        out[0],
        (1 - smooth(d, -16, -6)) * smooth(hypot(x - giant.x, z - giant.z), 15, 22),
      )
    else if (id === 'bulls')
      out[1] = max(out[1], 1 - smooth(d + 9 + 5 * noise(x * 0.09, z * 0.09), 0, 7))
  }
  const r = way(x, z)
  if (r.road) {
    const k = 1 - smooth(r.d, -0.9, 1.1)
    const town = hypot(x, z) < 200 || r.road.stair || (r.road.name === 'South road' && z > 268)
    out[town ? 0 : 1] = max(out[town ? 0 : 1], k)
  }
  // Raque is paved between its rows, and sand begins at the arcade.
  const beach = smooth(z, 334, 343) * (1 - smooth(ground(x, z), 2.9, 4.6))
  out[3] = z > 300 ? beach : 0
  // Elsewhere a narrower strip of sand follows the coast.
  if (z > coast(x) - 60) out[3] = max(out[3], 1 - smooth(ground(x, z), 2.1, 3.4))
  if (abs(x - 235) < 62 && z > 262 && z < 341)
    out[0] = max(out[0], 0.75 * (1 - smooth(abs(x - 235), 52, 62)))
  for (const f of fields)
    out[2] = max(
      out[2],
      (1 - smooth(abs(x - f.x), f.w / 2 - 2.4, f.w / 2 - 0.4)) *
        (1 - smooth(abs(z - f.z), f.d / 2 - 2.4, f.d / 2 - 0.4)),
    )
  // The arena floor of the Colosseum is raked sand.
  const ring = 1 - smooth(hypot(x - places.colosseum.x, z - places.colosseum.z), 23, 25.5)
  if (ring > 0) {
    out[3] = max(out[3], ring)
    out[0] *= 1 - ring
    out[1] *= 1 - ring
  }
  if (out[0] > 0.5) out[1] = 0
  return out
}
function tile(i0, j0, size, step) {
  const n = size / step,
    side = n + 1
  const xyz = [],
    normal = [],
    mask = [],
    index = []
  const at = (i, j) => field[min(row - 1, max(0, j)) * row + min(row - 1, max(0, i))]
  const m = [0, 0, 0, 0]
  const put = (i, j, drop) => {
    const x = (i - span) * pitch,
      z = (j - span) * pitch
    xyz.push(x, at(i, j) - drop, z)
    const a = at(i - 1, j) - at(i + 1, j),
      b = at(i, j - 1) - at(i, j + 1),
      l = hypot(a, 2 * pitch, b)
    normal.push(a / l, (2 * pitch) / l, b / l)
    mask.push(...cover(x, z, m))
  }
  for (let b = 0; b < side; b++) for (let a = 0; a < side; a++) put(i0 + a * step, j0 + b * step, 0)
  for (let b = 0; b < n; b++)
    for (let a = 0; a < n; a++) {
      const k = b * side + a
      // The same diagonal as `ground`, so feet meet what is drawn.
      index.push(k, k + side, k + side + 1, k, k + side + 1, k + 1)
    }
  // A skirt hides the step to a coarser neighbour.
  const rim = []
  for (let a = 0; a < n; a++) rim.push([a, 0])
  for (let b = 0; b < n; b++) rim.push([n, b])
  for (let a = n; a > 0; a--) rim.push([a, n])
  for (let b = n; b > 0; b--) rim.push([0, b])
  const base = xyz.length / 3
  for (const [a, b] of rim) put(i0 + a * step, j0 + b * step, step > 1 ? 7 : 3)
  for (let k = 0; k < rim.length; k++) {
    const next = (k + 1) % rim.length
    const [a, b] = rim[k],
      [c, d] = rim[next]
    index.push(b * side + a, d * side + c, base + next, b * side + a, base + next, base + k)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('cover', new T.Float32BufferAttribute(mask, 4))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}
/** The land in squares of 144 m. Far squares use every fourth sample. */
export function land(scene, material) {
  const size = 48
  const tiles = []
  for (let j = 0; j < span * 2; j += size)
    for (let i = 0; i < span * 2; i += size) {
      const mesh = new T.Mesh(tile(i, j, size, 4), material)
      mesh.receiveShadow = true
      mesh.matrixAutoUpdate = false
      scene.add(mesh)
      const x = (i + size / 2 - span) * pitch,
        z = (j + size / 2 - span) * pitch
      tiles.push({ mesh, i, j, x, z, far: mesh.geometry, near: null })
    }
  return ({ x, z }, all = false) => {
    let built = 0
    for (const t of tiles) {
      const d = max(abs(t.x - x), abs(t.z - z)) - 72
      const close = d < 170
      // One square per frame. The first frame brings the ones underfoot.
      if (close && !t.near && (all || built < 1)) {
        t.near = tile(t.i, t.j, size, 1)
        built++
      }
      t.mesh.geometry = close && t.near ? t.near : t.far
    }
  }
}
/** Everything past the border squares: hills, ranges and the sea floor. */
const half = span * pitch
export function beyond(x, z) {
  const out = max(abs(x), abs(z)) - half
  if (out <= 0) return ground(x, z)
  return max(-34, raw(x, z)) + crest(x, z) * inland(x, z) * smooth(out, 10, 300)
}
const inland = (x, z) => 1 - smooth(z, coast(x) - 260, coast(x) - 30)
export function water(scene, material) {
  const xs = [],
    zs = []
  for (let x = -864; x <= 864; x += 12) xs.push(x)
  for (let i = 1; i <= 26; i++) {
    const x = 864 + 40 * i + (i > 20 ? (i - 20) ** 2 * 60 : 0)
    xs.push(x)
    xs.unshift(-x)
  }
  for (let z = -300; z < 288; z += 12) zs.push(z)
  for (let z = 288; z < 480; z += 6) zs.push(z)
  for (let z = 480; z < 864; z += 48) zs.push(z)
  zs.push(900, 1200, 1900, 2800, 4000)
  const xyz = [],
    depth = [],
    index = []
  for (const z of zs)
    for (const x of xs) {
      xyz.push(x, 0, z)
      depth.push(z > 900 ? 14 : min(14, -beyond(x, z)))
    }
  const n = xs.length
  for (let j = 0; j + 1 < zs.length; j++)
    for (let i = 0; i + 1 < n; i++) {
      const k = j * n + i
      // No water is drawn under dry land.
      if (max(depth[k], depth[k + 1], depth[k + n], depth[k + n + 1]) < -1.5) continue
      index.push(k, k + n, k + n + 1, k, k + n + 1, k + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('depth', new T.Float32BufferAttribute(depth, 1))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, material)
  mesh.name = 'Southern sea'
  mesh.renderOrder = 5
  scene.add(mesh)
  return mesh
}
// Ridged noise: sharp crests, long spurs and broad valleys between them.
function crest(x, z) {
  let h = 26,
    weight = 1
  for (const [size, tall] of [
    [390, 128],
    [170, 70],
    [78, 38],
    [35, 19],
    [16, 9],
  ]) {
    const v = 1 - min(1, abs(noise(x / size + 7, z / size - 3)) * 2.1)
    h += v * v * tall * weight
    weight = 0.35 + 0.65 * v
  }
  return h
}
/**
 * Mountains beyond the border. The mesh starts under the last land square,
 * runs on from its height, and goes below the sea where the coast does.
 */
export function horizon(scene, material) {
  const xyz = [],
    index = []
  const n = 960,
    steps = 40
  const rings = Array.from({ length: steps }, (_, j) => j)
  for (const j of rings)
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const u = Math.sin(a),
        v = Math.cos(a)
      const wall = half / max(abs(u), abs(v))
      const t = max(0, (j - 1) / (steps - 2))
      const r = j ? lerp(wall, 1900, t ** 1.3) : wall * 0.985
      const x = u * r,
        z = v * r
      const y = j ? beyond(x * 1.0001, z * 1.0001) : ground(x, z) - 4
      // The last rings sink, so the back of the range is never an open edge.
      xyz.push(x, lerp(y, -40, smooth(t, 0.86, 1)) - (j === 1 ? 0.35 : 0), z)
    }
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = j * (n + 1) + i
      index.push(k, k + n + 1, k + n + 2, k, k + n + 2, k + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, material)
  mesh.name = 'Border ranges'
  mesh.frustumCulled = false
  scene.add(mesh)
  return mesh
}
