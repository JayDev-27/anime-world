import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Author in millimetres in the upright bind pose, bake into a single indexed
// skin. A bone's local axes always follow the character (+Z forward).
export const sides = [-1, 1]
export const tau = Math.PI * 2
// WebGPU or clone paths can leave merged geometries with different typed arrays
// on matching attributes (e.g. skinIndex Uint16 vs Uint32). Align before merge.
export function alignAttributes(first, second) {
  for (const key of Object.keys(first.attributes)) {
    const a = first.attributes[key]
    const b = second.attributes[key]
    if (!a || !b || a.array.constructor === b.array.constructor) continue
    const Ctor = a.array.BYTES_PER_ELEMENT >= b.array.BYTES_PER_ELEMENT ? a.array.constructor : b.array.constructor
    if (a.array.constructor !== Ctor)
      first.setAttribute(key, new T.BufferAttribute(new Ctor(a.array), a.itemSize, a.normalized))
    if (b.array.constructor !== Ctor)
      second.setAttribute(key, new T.BufferAttribute(new Ctor(b.array), b.itemSize, b.normalized))
  }
}
const { sin, cos, sign, abs } = Math
const V = T.Vector3
const hues = new Map()
function linear(c) {
  if (c.isColor) return c
  if (!hues.has(c)) hues.set(c, new T.Color(c))
  return hues.get(c)
}
export const tone = (c, factor) => linear(c).clone().multiplyScalar(factor)
export const mix = (a, b, blend) => linear(a).clone().lerp(linear(b), blend)
const power = (v, e) => sign(v) * abs(v) ** e
const tmp = new V()
const spin = new T.Quaternion()

export function sculpt(bones, emissive) {
  const radiance = emissive && []
  let hair = false
  const loops = [], fittings = new Map()
  const position = [], color = [], uv = [], ink = [], joints = [], weights = [], index = []
  // Only immutable primitives are cached, and only during one build.
  const primitives = new Map()
  function part(bone, at = 0, scales = [1, 1, 1], offset = [0, 0, 0], skin) {
    const origin = bone.getWorldPosition(new V()).multiplyScalar(1000)
    const joint = bones.indexOf(bone)
    const [sx, sy, sz] = scales
    const [ox, oy, oz] = offset
    const start = () => position.length / 3
    function vertex(x, y, z, shade, edge = 1, u = 0, v = 0, strandT) {
      const c = linear(shade)
      position.push(
        (origin.x + x * sx + ox) / 1000,
        (origin.y + (y - at) * sy + oy) / 1000,
        (origin.z + z * sz + oz) / 1000,
      )
      color.push(c.r, c.g, c.b)
      if (radiance) radiance.push(typeof shade === 'number' ? emissive[shade] || 0 : 0)
      uv.push(u, v)
      ink.push(edge)
      const other = skin?.(x, y, z, strandT, u)
      if (other?.length === 8) {
        for (let i = 0; i < 8; i += 2) {
          joints.push(bones.indexOf(other[i]))
          weights.push(other[i + 1])
        }
      } else {
        const weight = other ? other[1] : 0
        joints.push(joint, other ? bones.indexOf(other[0]) : 0, 0, 0)
        weights.push(1 - weight, weight, 0, 0)
      }
    }
    function link(first, n, m, capped = true, wrap = true) {
      for (let a = 0; a < m - 1; a++) {
        for (let b = 0; b < n - (wrap ? 0 : 1); b++) {
          const i = first + a * n + b
          const j = b === n - 1 ? i + 1 - n : i + 1
          index.push(i, j, i + n, j, j + n, i + n)
        }
      }
      if (capped) {
        const end = first + (m - 1) * n
        for (let k = 1; k < n - 1; k++)
          index.push(first, first + k + 1, first + k, end, end + k, end + k + 1)
      }
    }
    function solid(geom, c, [x, y, z], [rx, ry, rz], rot, edge, strandT) {
      const p = geom.attributes.position
      const first = start()
      if (rot) spin.setFromEuler(new T.Euler(...rot))
      for (let i = 0; i < p.count; i++) {
        tmp.set(rx * p.getX(i), ry * p.getY(i), rz * p.getZ(i))
        if (rot) tmp.applyQuaternion(spin)
        vertex(x + tmp.x, y + tmp.y, z + tmp.z, c, edge, 0, 0, strandT)
      }
      if (geom.index) for (const i of geom.index.array) index.push(first + i)
      else for (let i = 0; i < p.count; i++) index.push(first + i)
    }
    function ball(c, center, radii, rot, n = 12, edge = 0.8, strandT) {
      if (!primitives.has(n)) primitives.set(n, new T.SphereGeometry(1, n, Math.ceil(n / 2)))
      solid(primitives.get(n), c, center, radii, rot, edge, strandT)
    }
    function box(c, center, size, bevel = 0, rot, edge = 1) {
      const key = bevel ? size.join() + ':' + bevel : 'box'
      if (!primitives.has(key)) primitives.set(key, bevel ?
        new RoundedBoxGeometry(...size, 1, bevel) : new T.BoxGeometry(1, 1, 1))
      solid(primitives.get(key), c, center, bevel ? [1, 1, 1] : size, rot, edge)
    }
    // Section controls are height, radii, centre offset and optional shade.
    // Exponents below one square off the corners of armor and shoe lasts.
    function loft(c, rings, n = 20, { square = 1, folds = 0, seam = 0, edge = 1, turn = 0, cap = true } = {}) {
      const first = start()
      const rows = rings[0][0] > rings.at(-1)[0] ? rings.slice().reverse() : rings
      for (const [y, rx, rz = rx, x = 0, z = 0, shade = c] of rows) {
        for (let j = 0; j < n; j++) {
          const a = tau * j / n + turn
          const pleat = folds ? cos(a * folds + 0.004 * y) : 0
          const radius = 1 + seam * pleat
          const paint = folds ? tone(shade, 0.94 + 0.085 * pleat) : shade
          vertex(x + rx * radius * power(sin(a), square), y, z + rz * radius * power(cos(a), square), paint, edge)
        }
      }
      link(first, n, rows.length, cap)
    }
    // Parallel transport keeps the broad side of a ribbon continuous
    // through near-vertical paths and curved locks of hair.
    function tube(c, path, radius = 2, n = 8, { edge = 0.65, axis, lock = false, cap = true, square = 1, fibers, hairline = false } = {}) {
      const points = path.map(([x, y, z]) => new V(x, y, z))
      const looped = !cap && points.length > 3 && points[0].distanceToSquared(points.at(-1)) < 1e-5
      const first = start()
      const w = new V(), d = new V(), normal = new V()
      for (let i = 0; i < points.length; i++) {
        const q = points[i]
        if (looped && (i === 0 || i === points.length - 1))
          normal.subVectors(points[1], points.at(-2)).normalize()
        else normal.subVectors(points[Math.min(points.length - 1, i + 1)], points[Math.max(i - 1, 0)]).normalize()
        if (i === 0 || (looped && axis)) {
          if (axis) w.fromArray(axis)
          else w.set(normal.y, -normal.x, 0)
        }
        w.addScaledVector(normal, -w.dot(normal))
        if (w.lengthSq() < 1e-6) w.set(1, 0, 0).addScaledVector(normal, -normal.x)
        if (w.lengthSq() < 1e-6) w.set(0, 1, 0)
        w.normalize()
        d.crossVectors(w, normal).normalize()
        const [, , , rx = radius, rz = rx, shade = c] = path[i]
        for (let j = 0; j < n; j++) {
          const a = tau * j / n
          tmp.copy(q).addScaledVector(w, rx * power(sin(a), square)).addScaledVector(d, rz * power(cos(a), square))
          const light = lock ? (i === 0 ? 0.68 : 1) * (0.77 + 0.36 * abs(cos(a)) + 0.08 * sin(2 * a)) : 1
          if (fibers !== undefined) {
            // Across and along a swept lock, continuous around the seam.
            // Negative UVs stay in the white margin of the face texture.
            const t = i / (points.length - 1)
            const side = sin(a)
            const tint = light * (0.93 + 0.13 * sin(5 * a + fibers) + 0.08 * t) * (1 - 0.24 * side ** 6)
            vertex(tmp.x, tmp.y, tmp.z, tone(shade, tint), edge,
              -1.5 - 0.49 * side, 0.9 * t + 0.05 + 0.049 * sin(fibers), t)
          } else vertex(tmp.x, tmp.y, tmp.z, lock ? tone(shade, light) : shade, edge, 0, 0,
            hairline ? i / (points.length - 1) : undefined)
        }
      }
      link(first, n, path.length, cap)
    }
    function lock(c, path, axis, n = 8, fibers) {
      const curve = []
      for (let j = 0; j < path.length; j++) {
        const a = path[j], b = path[j + 1]
        curve.push(a)
        if (!b || path.length < 3) continue
        const left = path[j - 1] || a, right = path[j + 2] || b
        const pt = [0, 1, 2].map((k) => (9 * (a[k] + b[k]) - left[k] - right[k]) / 16)
        curve.push([...pt, ((a[3] ?? 0.55) + (b[3] ?? 0.55)) / 2,
          ((a[4] ?? a[3] ?? 0.55) + (b[4] ?? b[3] ?? 0.55)) / 2, a[5]])
      }
      tube(c, curve, 0.55, n, { edge: 0.82, axis, lock: true, fibers })
    }
    let strand = 0
    // Reserve (-1, -0.5] for the smooth cap below the strands. It can
    // change color with charged hair without picking up a painted streak.
    function undercoat(first) {
      for (let i = first; i < start(); i++) uv[i * 2] = -0.75
    }
    function tress(c, path, axis, n = 10) {
      hair = true
      lock(c, path, axis, n, ++strand * 2.4)
    }
    function loop(c, [x, y, z], rx, ry, radius, plane = 'xy', n = 28, corners = 7) {
      const path = []
      for (let j = 0; j <= n; j++) {
        const a = tau * j / n
        const u = rx * cos(a), v = ry * sin(a)
        path.push(plane === 'xy' ? [x + u, y + v, z] :
          plane === 'yz' ? [x, y + u, z + v] : [x + u, y, z + v])
      }
      tube(c, path, radius, corners, { axis: plane === 'xy' ? [0, 0, 1] :
        plane === 'yz' ? [1, 0, 0] : [0, 1, 0], cap: false })
    }
    function hand(hand, c, s, curl, sign) {
      const first = start()
      const { open, grip, indices } = hand
      const value = (i) => (open[i] + (grip[i] - open[i]) * curl) / 10
      for (let i = 0; i < open.length; i += 3)
        vertex(s * value(i), value(i + 1), value(i + 2), c, 0.47)
      if (sign) for (const [key, gesture] of Object.entries(sign))
        fold(first, (x, y, z, i) => gesture(i, open, grip, s), key)
      for (let i = 0; i < indices.length; i += 3)
        index.push(first + indices[i], first + indices[i + (s === 1 ? 1 : 2)], first + indices[i + (s === 1 ? 2 : 1)])
    }
    // Record one pitch of a moving chain. Consecutive links share the
    // same topology and skin weights, including through the end turns.
    function cycle(count, make) {
      const first = start()
      let stride
      for (let i = 0; i < count; i++) {
        const last = start()
        make(i / count)
        if (!stride) stride = start() - last
        if (stride !== start() - last) throw new Error('Different vertex counts along a chain')
      }
      loops.push({ first, stride, count })
    }
    // A cloth or armor panel changes shape in bind space before the
    // moving bone is applied, so its raised edge still follows the head.
    function fold(first, shape, key = 'fold') {
      if (!fittings.has(key)) fittings.set(key, [])
      const list = fittings.get(key)
      const base = [origin.x + ox, origin.y + oy - at * sy, origin.z + oz]
      const scale = [sx, sy, sz]
      for (let i = first; i < start(); i++) {
        const local = base.map((u, j) => (position[i * 3 + j] * 1000 - u) / scale[j])
        const xyz = shape(...local, i - first).map((u, j) => (base[j] + u * scale[j]) / 1000)
        list.push([i, ...xyz])
      }
    }
    // Indices address vertices in this one shared skinned geometry.
    function triangle(a, b, c) { index.push(a, b, c) }
    return { vertex, triangle, link, start, cycle, fold, ball, box, loft, tube, lock, tress, undercoat, loop, hand }
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (radiance) g.setAttribute('radiance', new T.Float32BufferAttribute(radiance, 1))
    g.setAttribute('lineWidth', new T.Float32BufferAttribute(ink, 1))
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    g.userData.hair = hair
    g.setIndex(index)
    g.computeVertexNormals()
    if (loops.length) {
      g.userData.crank = true
      for (const name of ['position', 'normal']) {
        const base = g.getAttribute(name)
        const target = base.clone()
        for (const { first, stride, count } of loops) {
          for (let i = 0; i < count * stride; i++) {
            target.copyAt(first + i, base, first + ((i + stride) % (count * stride)))
          }
        }
        g.morphAttributes[name] = [target]
      }
    }
    // Each pose has a matching normal target so the outline and the lit
    // knuckles follow the moving fingers. Folds and signs can play together.
    if (fittings.size) {
      const base = g.getAttribute('position'), normal = g.getAttribute('normal')
      const poses = g.morphAttributes.position ??= []
      const directions = g.morphAttributes.normal ??= []
      g.userData.layers = {}
      for (const [key, points] of fittings) {
        g.userData.layers[key] = poses.length
        const target = base.clone()
        for (const [i, x, y, z] of points) target.setXYZ(i, x, y, z)
        g.setAttribute('position', target)
        g.deleteAttribute('normal')
        g.computeVertexNormals()
        poses.push(target)
        directions.push(g.getAttribute('normal'))
      }
      g.setAttribute('position', base)
      g.setAttribute('normal', normal)
      for (const [name, targets] of Object.entries(g.morphAttributes)) {
        const src = g.getAttribute(name).array
        for (const { array } of targets)
          for (let i = 0; i < array.length; i++) array[i] -= src[i]
      }
      g.morphTargetsRelative = true
    }
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  }
  return { part, finish }
}
