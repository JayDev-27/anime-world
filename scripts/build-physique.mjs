// Gives a finished body its own build: wider bones, heavier limbs, and muscles
// that are really there. Morphora's own sliders are morph targets, and
// slim-model.mjs leaves morphs out. Run this last, once, on a fresh slim file.
//   node scripts/build-physique.mjs <in.glb> <out.glb> <inosuke|stone>
import { Buffer } from 'node:buffer'
import { readFileSync, writeFileSync } from 'node:fs'
import { argv, stdout } from 'node:process'
import { Matrix4, Vector3 } from 'three'

// Bones: [across, front to back] about the bone, or one number for all three
// axes. `shoulder` and `stance` move the joints out from the middle.
const builds = {
  inosuke: {
    shoulder: 1.13,
    stance: 1.06,
    reach: 1,
    girth: {
      Hips: [1.02, 1.04],
      Spine: [1.02, 1.04],
      Chest: [1.1, 1.1],
      UpperChest: [1.12, 1.12],
      Shoulder: [1.05, 1.1],
      Neck: [1.42, 1.32],
      UpperArm: [1.34, 1.34],
      LowerArm: [1.3, 1.3],
      Hand: 1.12,
      UpperLeg: [1.08, 1.08],
      LowerLeg: [1.16, 1.16],
      Foot: [1.08, 1.05],
    },
    muscle: 1,
    bare: true,
  },
  stone: {
    shoulder: 1.42,
    stance: 1.36,
    reach: 1.05,
    girth: {
      Hips: [1.26, 1.32],
      Spine: [1.3, 1.36],
      Chest: [1.36, 1.42],
      UpperChest: [1.38, 1.46],
      Shoulder: [1.3, 1.42],
      Neck: [1.75, 1.55],
      UpperArm: [1.78, 1.78],
      LowerArm: [1.74, 1.74],
      Hand: 1.42,
      UpperLeg: [1.42, 1.42],
      LowerLeg: [1.52, 1.52],
      Foot: [1.36, 1.24],
    },
    muscle: 0.5,
    bare: false,
  },
}
const [, , input, output, id] = argv
const build = builds[id]
if (!build) throw new Error('No build for ' + id)

const file = readFileSync(input)
const long = file.readUInt32LE(12)
const json = JSON.parse(file.subarray(20, 20 + long).toString())
if (json.asset.extras?.physique) throw new Error('This body already has its build: ' + input)
const bin = file.subarray(28 + long)
const kinds = {
  5120: Int8Array,
  5121: Uint8Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
}
const wide = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }
function read(at) {
  const a = json.accessors[at],
    v = json.bufferViews[a.bufferView],
    n = wide[a.type]
  const Kind = kinds[a.componentType]
  const step = v.byteStride || n * Kind.BYTES_PER_ELEMENT,
    start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
  const out = new Float64Array(a.count * n)
  for (let i = 0; i < a.count; i++) {
    const row = Uint8Array.from(
      bin.subarray(start + i * step, start + i * step + n * Kind.BYTES_PER_ELEMENT),
    )
    out.set(new Kind(row.buffer), i * n)
  }
  return out
}

/* The skeleton ---------------------------------------------------------- */

const skin = json.skins[0]
const names = skin.joints.map((j) => json.nodes[j].name)
const binds = read(skin.inverseBindMatrices)
const bind = names.map((_, i) => new Matrix4().fromArray(binds, i * 16).invert())
const was = bind.map((m) => new Vector3().setFromMatrixPosition(m))
const parent = names.map((_, i) =>
  skin.joints.findIndex((j) => json.nodes[j].children?.includes(skin.joints[i])),
)
const kin = (i) => {
  const name = names[i].replace(/^(Left|Right)/, '')
  if (/^[LR](Thumb|Index|Middle|Ring|Little)\d/.test(names[i])) return 'Hand'
  return name === 'Toes' ? 'Foot' : name
}
const now = was.map((v) => v.clone())
names.forEach((name, i) => {
  const kind = kin(i)
  if (/Leg|Foot/.test(kind)) now[i].x = was[i].x * build.stance
  else if (kind === 'Shoulder') now[i].x = was[i].x * (1 + (build.shoulder - 1) * 0.5)
  else if (kind === 'UpperArm') now[i].x = was[i].x * build.shoulder
  else if (kind === 'LowerArm' || kind === 'Hand') {
    const grow = /Hand$|LowerArm/.test(name) ? build.reach : build.girth.Hand
    now[i].copy(was[i]).sub(was[parent[i]]).multiplyScalar(grow).add(now[parent[i]])
  }
})

/** Where a point goes when it follows one bone. */
function follow(i, p, out) {
  const g = build.girth[kin(i)] ?? 1
  const [x, y, z] = typeof g === 'number' ? [g, g, g] : [g[0], 1, g[1]]
  const reach = kin(i) === 'UpperArm' || kin(i) === 'LowerArm' ? build.reach : 1
  return out.set(
    now[i].x + (p.x - was[i].x) * x,
    now[i].y + (p.y - was[i].y) * y * reach,
    now[i].z + (p.z - was[i].z) * z,
  )
}

/* The muscles ------------------------------------------------------------ */

const bell = (d, s) => Math.exp(-((d / s) ** 2))
const step = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** A pad with a full middle and a firm edge. `edge` near 0 is a hard edge. */
const pad = (x, y, w, h, edge = 0.4) =>
  1 - step(1 - edge, 1 + edge * 0.25, Math.hypot(x / w, y / h))
const block = (x, y, w, h, e = 0.45) =>
  1 - step(1 - e, 1 + e * 0.2, ((x / w) ** 4 + (y / h) ** 4) ** 0.25)

/** Height in metres over the plain chest, for one half seen from the front. */
function front(x, y, fine) {
  // The lower edge of the chest climbs towards the armpit.
  const px = x - 0.075,
    py = y - 1.207 - 0.12 * px
  let h = 0.0195 * pad(px, py, 0.072, py < 0 ? 0.05 : 0.066, py < 0 ? 0.46 : 0.75)
  h -= 0.006 * bell(x, 0.009) * step(1.135, 1.18, y) * step(1.29, 1.25, y)
  if (!fine) return h
  // Collar bones, and the hollow between them.
  const ridge = 1.283 + 0.06 * x
  h += 0.006 * bell(y - ridge, 0.0075) * step(0.008, 0.03, x) * step(0.16, 0.12, x)
  h -= 0.004 * bell(y - ridge + 0.017, 0.009) * step(0.02, 0.05, x) * step(0.15, 0.1, x)
  h -= 0.005 * bell(x, 0.012) * bell(y - 1.287, 0.013)
  // Three pairs of abdominals and the long pair below the navel.
  for (const [cy, w, tall, up] of [
    [1.131, 0.027, 0.0205, 0.0082],
    [1.086, 0.0275, 0.0205, 0.0088],
    [1.041, 0.0265, 0.0205, 0.0082],
    [0.982, 0.0245, 0.0365, 0.006],
  ])
    h += up * block(x - 0.0305, y - cy - 0.1 * (x - 0.03), w, tall)
  h -= 0.0045 * bell(x, 0.0055) * step(0.95, 1.0, y) * step(1.16, 1.14, y)
  h -= 0.006 * bell(x, 0.0055) * bell(y - 1.013, 0.0065)
  h -= 0.0042 * bell(x - 0.0635, 0.007) * step(0.94, 0.98, y) * step(1.15, 1.12, y)
  // Ribs under the arm, then the flank and the line down to the hip.
  for (let i = 0; i < 4; i++)
    h +=
      0.0055 *
      pad(x - 0.098 + i * 0.004, y - 1.15 + i * 0.027 - 0.55 * (x - 0.098), 0.02, 0.0125, 0.7)
  h += 0.007 * pad(x - 0.09, y - 1.01, 0.024, 0.05, 0.8)
  h -= 0.0055 * bell(y - 0.955 - 0.75 * (x - 0.07), 0.0085) * step(0.035, 0.06, x)
  return h
}
function rear(x, y, fine) {
  let h = 0.012 * pad(x - 0.078, y - 1.215, 0.056, 0.05, 0.7)
  h += 0.012 * pad(x - 0.09, y - 1.125 + 0.4 * (x - 0.09), 0.05, 0.078, 0.8)
  h -= 0.009 * bell(x, 0.013) * step(0.93, 0.98, y) * step(1.3, 1.24, y)
  if (!fine) return h
  h += 0.01 * pad(x - 0.032, y - 1.262, 0.05, 0.056, 0.8)
  h += 0.0085 * pad(x - 0.031, y - 1.02, 0.021, 0.085, 0.7)
  h -= 0.0045 * bell(y - 1.168 + 0.5 * (x - 0.06), 0.009) * step(0.02, 0.05, x)
  h -= 0.005 * bell(x - 0.036, 0.008) * step(1.16, 1.2, y) * step(1.26, 1.23, y)
  return h
}
/** Around an arm: `ahead` is 1 at the front, `out` is 1 away from the body. */
function limb(y, ahead, out) {
  // Three heads of the shoulder, ending in a point halfway down.
  let h = 0.015 * pad(y - 1.232, 0, 0.066, 1, 0.75) * (0.65 + 0.35 * out)
  h -= 0.0042 * bell(y - 1.166 + 0.016 * Math.abs(ahead), 0.0085) * step(-0.5, 0.2, out)
  h += 0.0125 * pad(y - 1.106, 0, 0.056, 1, 0.8) * Math.max(0, ahead) ** 1.4
  h += 0.0125 * pad(y - 1.128, 0, 0.066, 1, 0.8) * Math.max(0, -ahead) ** 1.4
  h -= 0.0045 * bell(ahead, 0.2) * step(1.03, 1.07, y) * step(1.18, 1.14, y)
  h += 0.0085 * pad(y - 0.94, 0, 0.066, 1, 0.9) * (0.6 + 0.4 * out)
  h += 0.004 * pad(y - 0.93, 0, 0.05, 1, 0.9) * Math.max(0, ahead)
  h -= 0.003 * bell(ahead - 0.45, 0.16) * step(0.85, 0.9, y) * step(1.0, 0.96, y)
  return h
}
const armAt = (y) =>
  y > 0.996 ? 0.172 + ((1.253 - y) / 0.257) * 0.035 : 0.207 + ((0.996 - y) / 0.237) * 0.024

/** Total height at a point of the plain body, blended between chest and arm. */
function height(x, y, z, arm, fine) {
  const side = Math.abs(x)
  // Round the flank the two halves share one height.
  const face = step(-0.02, 0.03, z)
  // The arm lies against the ribs. Leave that fold plain, so neither side
  // pushes through the other.
  const fold = step(0.158, 0.118, side) * (1 - arm)
  let torso = 0
  if (arm < 1) {
    // Follow the skin round the ribs, so nothing stretches at the side.
    const round = side
    torso = face * front(round, y, fine) + (1 - face) * rear(round, y, fine)
    torso =
      torso * fold + 0.012 * pad(y - 1.14, 0, 0.07, 1, 0.9) * step(0.09, 0.115, side) * (1 - arm)
  }
  if (!arm) return torso
  const u = side - armAt(y),
    r = Math.hypot(u, z) || 1
  return torso + limb(y, z / r, u / r) * arm * step(-0.75, 0.05, u / r)
}

/* The meshes ------------------------------------------------------------- */

const limbBone = names.map((n) =>
  /(Upper|Lower)Arm$|Hand$|^[LR](Thumb|Index|Middle|Ring|Little)/.test(n),
)
const headBone = names.map((n) => /^(Head|Hair|Jaw|LeftEye|RightEye)$/.test(n))

/** Split long edges on the bare torso and arms, bulging each split by its normals. */
function refine(m, longest) {
  const { position: P, normal: M } = m
  const cut = new Map()
  const at = (i) => new Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])
  const nor = (i) => new Vector3(M[i * 4], M[i * 4 + 1], M[i * 4 + 2]).normalize()
  const middle = (a, b) => {
    const key = a < b ? a + ',' + b : b + ',' + a
    if (cut.has(key)) return cut.get(key)
    const p = at(a),
      q = at(b)
    // The front of the chest carries the finest relief.
    const fine = p.z + q.z > 0.06 && Math.abs(p.x + q.x) < 0.27 && p.y + q.y < 2.56
    // The line under the chest is the sharpest of all.
    const line = fine && p.y + q.y > 2.28 && p.y + q.y < 2.4
    const least = (line ? 0.45 : fine ? 0.68 : 1.7) * longest
    if (p.distanceTo(q) < least || Math.min(p.y, q.y) < 0.8 || Math.max(p.y, q.y) > 1.345) {
      cut.set(key, -1)
      return -1
    }
    const n = nor(a),
      o = nor(b),
      mid = p.clone().add(q).multiplyScalar(0.5)
    // Phong tessellation: average the projections on both tangent planes.
    const e = n.clone().multiplyScalar(-mid.clone().sub(p).dot(n))
    const f = o.clone().multiplyScalar(-mid.clone().sub(q).dot(o))
    mid.addScaledVector(e.add(f), 0.375)
    const i = P.length / 3
    P.push(mid.x, mid.y, mid.z)
    n.add(o).normalize()
    M.push(n.x * 127, n.y * 127, n.z * 127, 0)
    for (let k = 0; k < 4; k++) m.color.push((m.color[a * 4 + k] + m.color[b * 4 + k]) / 2)
    for (let k = 0; k < 2; k++) m.uv.push((m.uv[a * 2 + k] + m.uv[b * 2 + k]) / 2)
    const weight = new Map()
    for (const v of [a, b])
      for (let k = 0; k < 4; k++)
        if (m.weights[v * 4 + k])
          weight.set(
            m.joints[v * 4 + k],
            (weight.get(m.joints[v * 4 + k]) ?? 0) + m.weights[v * 4 + k] / 2,
          )
    const top = [...weight].sort((v, w) => w[1] - v[1]).slice(0, 4)
    const sum = top.reduce((v, w) => v + w[1], 0)
    for (let k = 0; k < 4; k++) {
      m.joints.push(top[k]?.[0] ?? 0)
      m.weights.push(top[k] ? (top[k][1] * 255) / sum : 0)
    }
    cut.set(key, i)
    return i
  }
  const next = []
  for (let t = 0; t < m.index.length; t += 3) {
    let v = m.index.slice(t, t + 3)
    let e = [middle(v[0], v[1]), middle(v[1], v[2]), middle(v[2], v[0])]
    const n = e.filter((i) => i >= 0).length
    if (n === 3) next.push(v[0], e[0], e[2], e[0], v[1], e[1], e[2], e[1], v[2], e[0], e[1], e[2])
    else if (n === 0) next.push(...v)
    else {
      // Turn the corner so that the first edge is split and the last one is not.
      while (e[0] < 0 || e[2] >= 0) {
        v = [v[1], v[2], v[0]]
        e = [e[1], e[2], e[0]]
      }
      if (n === 1) next.push(v[0], e[0], v[2], e[0], v[1], v[2])
      else next.push(e[0], v[1], e[1], v[0], e[0], e[1], v[0], e[1], v[2])
    }
  }
  const grown = next.length > m.index.length
  m.index = next
  return grown
}

const done = new Map()
function shape(primitive, textured) {
  const bare = textured && build.bare
  const get = (name) => Array.from(read(primitive.attributes[name]))
  const three = get('NORMAL')
  const m = {
    position: get('POSITION'),
    // Four numbers a corner, as the file stores them.
    normal: Array.from({ length: (three.length / 3) * 4 }, (_, i) =>
      i % 4 < 3 ? three[(i >> 2) * 3 + (i % 4)] : 0,
    ),
    color: get('COLOR_0'),
    joints: get('JOINTS_0'),
    weights: get('WEIGHTS_0'),
    index: Array.from(read(primitive.indices)),
  }
  if (primitive.attributes.TEXCOORD_0 !== undefined) m.uv = get('TEXCOORD_0')
  if (bare) for (let i = 0; i < 5 && refine(m, 0.0092); i++);
  const n = m.position.length / 3
  const p = new Vector3(),
    to = new Vector3(),
    sum = new Vector3(),
    out = new Vector3()
  const before = Float64Array.from(m.position)
  const free = new Float64Array(n),
    rise = new Float64Array(n),
    dip = new Float64Array(n),
    away = new Float64Array(n * 3)
  for (let i = 0; i < n; i++) {
    p.fromArray(before, i * 3)
    let arm = 0,
      head = 0
    sum.set(0, 0, 0)
    for (let k = 0; k < 4; k++) {
      const w = m.weights[i * 4 + k] / 255,
        j = m.joints[i * 4 + k]
      if (!w) continue
      if (limbBone[j]) arm += w
      if (headBone[j]) head += w
      sum.addScaledVector(follow(j, p, to), w)
    }
    free[i] = head
    const body = (1 - head) * step(0.92, 0.95, p.y + arm) * step(1.335, 1.3, p.y)
    if (body) {
      const h = (x, y) => height(x, y, p.z, Math.min(1, arm), build.bare)
      const u = Math.abs(p.x) - armAt(p.y)
      out.set(p.x * 0.55, 0, p.z || 0.001).normalize()
      if (arm > 0) {
        to.set(Math.sign(p.x) * u, 0, p.z).normalize()
        out.lerp(to, Math.min(1, arm)).normalize()
      }
      // Cloth hangs from the chest and does not follow every fibre.
      rise[i] = h(p.x, p.y) * build.muscle * body
      out.toArray(away, i * 3)
      // Skin that a coat covers stays well inside it.
      if (textured && !bare) sum.addScaledVector(out, -0.014 * step(1.325, 1.31, p.y))
      if (bare) {
        // Paint a soft shadow into every furrow, as the drawn series does.
        const e = 0.0065
        const round = (h(p.x + e, p.y) + h(p.x - e, p.y) + h(p.x, p.y + e) + h(p.x, p.y - e)) / 4
        if ((arm > 0.02 && arm < 0.98 && p.y < 1.235) || (p.z > 0.02 && !arm))
          m.color[i * 4 + 3] = 0
        dip[i] = Math.min(1, Math.max(0, (round - h(p.x, p.y)) / 0.0015)) * body
      }
    }
    sum.toArray(m.position, i * 3)
  }
  // New normals from the new surface, shared across texture seams. The face
  // keeps the ones it was authored with.
  const weld = new Map(),
    group = new Int32Array(n)
  for (let i = 0; i < n; i++) {
    const key = [0, 1, 2].map((k) => Math.round(before[i * 3 + k] * 2e4)).join()
    if (!weld.has(key)) weld.set(key, weld.size)
    group[i] = weld.get(key)
  }
  // Even the relief out along the edges, so no ridge steps from corner to corner.
  const even = (values, rounds) => {
    for (; rounds--;) {
      const total = new Float64Array(weld.size),
        count = new Float64Array(weld.size)
      for (let t = 0; t < m.index.length; t++) {
        const a = group[m.index[t]],
          b = m.index[t % 3 === 2 ? t - 2 : t + 1]
        total[a] += values[b]
        count[a]++
      }
      for (let i = 0; i < n; i++)
        if (count[group[i]]) values[i] = (values[i] + total[group[i]] / count[group[i]]) / 2
    }
  }
  if (bare) {
    even(rise, 1)
    even(dip, 2)
  }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) m.position[i * 3 + k] += away[i * 3 + k] * rise[i]
    if (!dip[i]) continue
    for (const [k, dark] of [0.72, 0.5, 0.45].entries())
      m.color[i * 4 + k] *= 1 - (1 - dark) * dip[i]
    // The outline shell would push through a furrow.
    if (dip[i] > 0.08) m.color[i * 4 + 3] = 0
  }
  const face = (list, points) => {
    const total = Array.from({ length: weld.size }, () => new Vector3())
    const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()]
    for (let t = 0; t < list.length; t += 3) {
      a.fromArray(points, list[t] * 3)
      b.fromArray(points, list[t + 1] * 3).sub(a)
      c.fromArray(points, list[t + 2] * 3).sub(a)
      b.cross(c)
      for (let k = 0; k < 3; k++) total[group[list[t + k]]].add(b)
    }
    return total.map((v) => v.normalize())
  }
  const fresh = face(m.index, m.position)
  if (bare)
    for (let k = 0; k < 3; k++) {
      const part = Float64Array.from(group, (g) => fresh[g].getComponent(k))
      even(part, 6)
      group.forEach((g, i) => fresh[g].setComponent(k, part[i]))
    }
  const old = face(m.index, before)
  for (let i = 0; i < n; i++) {
    const own = to.fromArray(m.normal, i * 4).normalize()
    if (bare) own.lerp(fresh[group[i]], 1 - free[i])
    // Cloth has two sides and folds: turn its own normals by the change.
    else own.add(fresh[group[i]]).sub(old[group[i]])
    own.normalize()
    for (let k = 0; k < 3; k++) m.normal[i * 4 + k] = own.getComponent(k) * 127
  }
  return m
}

/* The file --------------------------------------------------------------- */

const chunks = []
let size = 0
function keep(array, more = {}) {
  const b = Buffer.from(array.buffer, array.byteOffset, array.byteLength)
  const fill = (4 - (b.length % 4)) % 4
  views.push({ buffer: 0, byteOffset: size, byteLength: b.length, ...more })
  chunks.push(b, Buffer.alloc(fill))
  size += b.length + fill
  return views.length - 1
}
const views = [],
  accessors = []
function put(Kind, list, type, normalized, index) {
  const whole = Kind !== Float32Array
  const array = Kind.from(list, whole ? (v) => Math.round(v) : (v) => v)
  const n = wide[type]
  const a = {
    bufferView: keep(array, type === 'MAT4' ? {} : { target: index ? 34963 : 34962 }),
    componentType: Number(Object.keys(kinds).find((k) => kinds[k] === Kind)),
    type,
    count: array.length / n,
    ...(normalized && { normalized }),
  }
  accessors.push(a)
  return accessors.length - 1
}
const report = []
for (const mesh of json.meshes)
  for (const primitive of mesh.primitives) {
    const textured = primitive.attributes.TEXCOORD_0 !== undefined
    const key = primitive.attributes.POSITION
    const from = json.accessors[primitive.indices].count / 3
    if (!done.has(key)) {
      const m = shape(primitive, textured)
      const n = m.position.length / 3
      const range = (pick) =>
        [0, 1, 2].map((k) => {
          let v = m.position[k]
          for (let i = 1; i < n; i++) v = pick(v, m.position[i * 3 + k])
          return Math.fround(v)
        })
      const attributes = { POSITION: put(Float32Array, m.position, 'VEC3') }
      Object.assign(accessors.at(-1), { min: range(Math.min), max: range(Math.max) })
      // Normals keep a fourth byte, so every corner starts on a word.
      attributes.NORMAL = put(Int8Array, m.normal, 'VEC4', true)
      Object.assign(accessors.at(-1), { type: 'VEC3' })
      views.at(-1).byteStride = 4
      attributes.COLOR_0 = put(Uint8Array, m.color, 'VEC4', true)
      attributes.JOINTS_0 = put(Uint8Array, m.joints, 'VEC4')
      attributes.WEIGHTS_0 = put(Uint8Array, m.weights, 'VEC4', true)
      if (m.uv) attributes.TEXCOORD_0 = put(Float32Array, m.uv, 'VEC2')
      const coat = primitive.attributes._COAT
      if (coat !== undefined) attributes._COAT = put(Uint16Array, read(coat), 'VEC4', true)
      done.set(key, { attributes, n })
      primitive.fresh = m.index
    }
    const { attributes, n } = done.get(key)
    const list = primitive.fresh ?? read(primitive.indices)
    delete primitive.fresh
    primitive.attributes = attributes
    primitive.indices = put(n < 65536 ? Uint16Array : Uint32Array, list, 'SCALAR', false, true)
    report.push(`${mesh.name} ${from}→${list.length / 3}`)
  }
const local = new Matrix4()
now.forEach((v, i) => {
  bind[i].setPosition(v)
  if (parent[i] < 0) return
  const move = v.clone().sub(now[parent[i]]).sub(was[i].clone().sub(was[parent[i]]))
  if (move.lengthSq() < 1e-12) return
  // The same shift, in the axes and scale of the bone above.
  local.copy(bind[parent[i]]).setPosition(0, 0, 0).invert()
  move.applyMatrix4(local)
  const node = json.nodes[skin.joints[i]]
  node.translation = (node.translation ?? [0, 0, 0]).map((t, k) => t + move.getComponent(k))
})
skin.inverseBindMatrices = put(
  Float32Array,
  bind.flatMap((m) => m.clone().invert().elements),
  'MAT4',
)
for (const image of json.images ?? []) {
  const v = json.bufferViews[image.bufferView]
  image.bufferView = keep(Uint8Array.from(bin.subarray(v.byteOffset, v.byteOffset + v.byteLength)))
}
json.accessors = accessors
json.bufferViews = views
json.buffers = [{ byteLength: size }]
json.asset.extras = { physique: id }
let text = Buffer.from(JSON.stringify(json))
text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
const top = Buffer.alloc(20),
  tail = Buffer.alloc(8)
top.write('glTF')
top.writeUInt32LE(2, 4)
top.writeUInt32LE(28 + text.length + size, 8)
top.writeUInt32LE(text.length, 12)
top.write('JSON', 16)
tail.writeUInt32LE(size)
tail.write('BIN\0', 4)
writeFileSync(output, Buffer.concat([top, text, tail, ...chunks]))
stdout.write(`${id}: ${report.join(', ')}, ${((28 + text.length + size) / 1e6).toFixed(1)} MB\n`)
