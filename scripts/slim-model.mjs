// Slims a Morphora GLB for the game: no morphs, one merged cloth mesh, fewer
// triangles. The textured head and body keep their authored shape and picture.
// A second, coarse index over the same corners serves people far away.
//   node scripts/slim-model.mjs <in.glb> <out.glb> [triangles] [far triangles]
//        [--coat] marks the coat and measures it, for the woven patterns in
//                 src/shared/weave.js
//        [--drop=Name] leaves out the mesh with that name
import { Buffer } from 'node:buffer'
import { readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'
import { Line3, Matrix4, Quaternion, Ray, Vector3 } from 'three'
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js'

const flags = process.argv.filter((a) => a.startsWith('--'))
const [, , input, output, goal = '30000', distant = '0'] = process.argv.filter(
  (a) => !a.startsWith('--'),
)
const drop = flags.find((a) => a.startsWith('--drop='))?.slice(7)
const file = readFileSync(input)
const long = file.readUInt32LE(12)
const json = JSON.parse(file.subarray(20, 20 + long).toString())
const bin = file.subarray(28 + long)
const kinds = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
}
const wide = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }

/** Any accessor as plain numbers, with normalized integers scaled to 0..1. */
function read(id) {
  const a = json.accessors[id]
  if (a.sparse) throw new Error('Sparse accessors are not supported')
  const v = json.bufferViews[a.bufferView]
  const Kind = kinds[a.componentType]
  const n = wide[a.type]
  const step = v.byteStride || n * Kind.BYTES_PER_ELEMENT
  const out = new Float64Array(a.count * n)
  const start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
  const top = a.normalized
    ? 2 ** (8 * Kind.BYTES_PER_ELEMENT - (Kind.name.startsWith('U') ? 0 : 1)) - 1
    : 1
  for (let i = 0; i < a.count; i++) {
    const row = bin.subarray(start + i * step, start + i * step + n * Kind.BYTES_PER_ELEMENT)
    const values = new Kind(Uint8Array.from(row).buffer)
    for (let j = 0; j < n; j++) out[i * n + j] = values[j] / top
  }
  return out
}

// Hair and earrings may hang from a bone without a skin of their own. Bind
// every corner of such a mesh to that bone, in the pose the skin was bound in.
const parent = new Map()
json.nodes.forEach((n, i) => n.children?.forEach((c) => parent.set(c, i)))
function world(i) {
  const {
    matrix,
    translation = [0, 0, 0],
    rotation = [0, 0, 0, 1],
    scale = [1, 1, 1],
  } = json.nodes[i]
  const own = matrix
    ? new Matrix4().fromArray(matrix)
    : new Matrix4().compose(
        new Vector3(...translation),
        new Quaternion(...rotation),
        new Vector3(...scale),
      )
  return parent.has(i) ? world(parent.get(i)).multiply(own) : own
}
function hang(i, part) {
  const joints = json.skins[0].joints
  let bone = parent.get(i)
  while (bone !== undefined && !joints.includes(bone)) bone = parent.get(bone)
  if (bone === undefined) throw new Error('Mesh without a bone: ' + json.nodes[i].name)
  const k = joints.indexOf(bone)
  const inverse = new Matrix4().fromArray(read(json.skins[0].inverseBindMatrices), k * 16)
  const to = world(bone).multiply(inverse).invert().multiply(world(i))
  const count = part.position.length / 3
  const v = new Vector3()
  for (let n = 0; n < count; n++) {
    v.fromArray(part.position, n * 3)
      .applyMatrix4(to)
      .toArray(part.position, n * 3)
    if (part.normal)
      v.fromArray(part.normal, n * 3)
        .transformDirection(to)
        .toArray(part.normal, n * 3)
  }
  part.skin = 0
  part.joints = new Float64Array(count * 4)
  part.weights = new Float64Array(count * 4)
  for (let n = 0; n < count; n++) {
    part.joints[n * 4] = k
    part.weights[n * 4] = 1
  }
}

const parts = []
for (const [at, node] of json.nodes.entries()) {
  if (node.mesh === undefined || node.name === drop) continue
  for (const p of json.meshes[node.mesh].primitives) {
    const m = json.materials[p.material]
    const get = (name) => (p.attributes[name] === undefined ? null : read(p.attributes[name]))
    const position = get('POSITION')
    parts.push({
      name: m.name,
      material: m,
      skin: node.skin,
      textured: m.pbrMetallicRoughness?.baseColorTexture !== undefined,
      position,
      normal: get('NORMAL'),
      uv: get('TEXCOORD_0'),
      color: get('COLOR_0'),
      colorSize:
        p.attributes.COLOR_0 === undefined ? 0 : wide[json.accessors[p.attributes.COLOR_0].type],
      joints: get('JOINTS_0'),
      weights: get('WEIGHTS_0'),
      index:
        p.indices === undefined
          ? Uint32Array.from({ length: position.length / 3 }, (_, i) => i)
          : Uint32Array.from(read(p.indices)),
    })
    if (node.skin === undefined) hang(at, parts.at(-1))
  }
}
// Garments may only merge when their skins bind the same bones the same way.
const bind = (s) =>
  [
    json.skins[s].joints.join(),
    Array.from(read(json.skins[s].inverseBindMatrices), (v) => v.toFixed(4)).join(),
  ].join('|')
const first = bind(parts[0].skin)
const odd = parts.filter((p) => bind(p.skin) !== first)
if (odd.length) throw new Error('Different binds: ' + odd.map((p) => p.name))

/**
 * Garments are closed shells a millimetre or two thick. When a leg swings, the
 * lining cuts through the cloth over it. Cloth is drawn from both sides, so the
 * lining below the waist can go: a face turned to the body, its opposite close
 * behind it. Shoulders keep both, since their seams show the inside.
 */
const spine = json.skins[parts[0].skin].joints.map((j) =>
  new Vector3().setFromMatrixPosition(world(j)),
)
const limb = json.skins[parts[0].skin].joints.map((j) => {
  const next = json.nodes[j].children?.find((c) => json.skins[parts[0].skin].joints.includes(c))
  return next === undefined ? null : new Vector3().setFromMatrixPosition(world(next))
})
const waist =
  spine[json.skins[parts[0].skin].joints.findIndex((j) => json.nodes[j].name === 'Hips')].y
function unline(p) {
  const thick = 0.006,
    cell = 0.012
  const n = p.index.length / 3
  const corner = (i) => new Vector3().fromArray(p.position, p.index[i] * 3)
  const faces = [],
    grid = new Map()
  const at = (v) => [v.x, v.y, v.z].map((c) => Math.floor(c / cell))
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [corner(i * 3), corner(i * 3 + 1), corner(i * 3 + 2)]
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    faces.push({ a, b, c, normal, mid: a.clone().add(b).add(c).divideScalar(3) })
    const low = at(a.clone().min(b).min(c)),
      high = at(a.clone().max(b).max(c))
    for (let x = low[0]; x <= high[0]; x++)
      for (let y = low[1]; y <= high[1]; y++)
        for (let z = low[2]; z <= high[2]; z++) {
          const key = x + ',' + y + ',' + z
          if (!grid.has(key)) grid.set(key, [])
          grid.get(key).push(i)
        }
  }
  const hit = new Vector3(),
    near = new Vector3(),
    back = new Vector3(),
    ray = new Ray()
  const lining = faces.map(({ normal, mid }, i) => {
    if (mid.y > waist) return false
    // Away from the bone that carries most of this face means outside.
    const v = p.index[i * 3]
    let most = 0
    for (let k = 1; k < 4; k++) if (p.weights[v * 4 + k] > p.weights[v * 4 + most]) most = k
    const bone = p.joints[v * 4 + most]
    if (limb[bone]) new Line3(spine[bone], limb[bone]).closestPointToPoint(mid, true, near)
    else near.copy(spine[bone])
    if (normal.dot(back.copy(mid).sub(near)) >= 0) return false
    ray.set(mid, back.copy(normal).negate())
    const [x, y, z] = at(mid)
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++)
          for (const j of grid.get(`${x + dx},${y + dy},${z + dz}`) ?? []) {
            const f = faces[j]
            if (j === i || f.normal.dot(normal) > -0.6) continue
            if (ray.intersectTriangle(f.a, f.b, f.c, false, hit) && hit.distanceTo(mid) < thick)
              return true
          }
    return false
  })
  p.index = p.index.filter((_, i) => !lining[Math.floor(i / 3)])
}

/**
 * Where every corner of the coat lies on the cloth: what it belongs to, how far
 * up or along, and which way round. The angle is kept as sine and cosine, so
 * it has no seam. The coat is told from the shirt under it by its colour.
 */
function measure(p) {
  const { joints } = json.skins[p.skin]
  const binds = read(json.skins[p.skin].inverseBindMatrices)
  const n = p.position.length / 3
  const tally = new Map()
  const tone = (i) => [0, 1, 2].map((j) => p.color[i * p.colorSize + j])
  for (let i = 0; i < n; i++) {
    const key = tone(i).map((v) => v.toFixed(2))
    if (Math.max(...key) > 0.05) tally.set(key.join(), (tally.get(key.join()) ?? 0) + 1)
  }
  const [most] = [...tally].sort((a, b) => b[1] - a[1])[0]
  const base = new Vector3(...most.split(',').map(Number)).normalize()
  p.coat = new Float64Array(n * 4)
  const v = new Vector3(),
    c = new Vector3()
  for (let i = 0; i < n; i++) {
    c.set(...tone(i))
    if (Math.max(...c) < 0.05 || c.normalize().dot(base) < 0.93) continue
    v.fromArray(p.position, i * 3)
    const arm = { Left: 0, Right: 0 }
    for (let k = 0; k < 4; k++) {
      const { name } = json.nodes[joints[p.joints[i * 4 + k]]]
      const [, side] = /^(Left|Right)(Upper|Lower)Arm$/.exec(name) ?? []
      if (side) arm[side] += p.weights[i * 4 + k]
    }
    const side = arm.Left > 0.5 ? 'Left' : arm.Right > 0.5 ? 'Right' : null
    let up = v.y
    if (side) {
      const at = joints.findIndex((j) => json.nodes[j].name === side + 'UpperArm')
      v.applyMatrix4(new Matrix4().fromArray(binds, at * 16))
      up = -v.y
    }
    const r = Math.hypot(v.x, v.z) || 1
    p.coat.set([side ? 1 : 0.5, Math.max(0, up) / 2, v.x / r / 2 + 0.5, v.z / r / 2 + 0.5], i * 4)
  }
}

await MeshoptSimplifier.ready
const before = parts.reduce((n, p) => n + p.index.length / 3, 0)
for (const p of parts) if (/outfit_design_(top|bottom)/.test(p.name)) unline(p)
if (flags.includes('--coat'))
  for (const p of parts) if (/outfit_design_top/.test(p.name)) measure(p)
const single = parts.reduce((n, p) => n + p.index.length / 3, 0)
const fixed = parts.filter((p) => p.textured).reduce((n, p) => n + p.index.length / 3, 0)
const ratio = Math.min(1, Math.max(0.08, (Number(goal) - fixed) / Math.max(1, single - fixed)))
const report = []
for (const p of parts) {
  const from = p.index.length / 3
  if (!p.textured && ratio < 1) {
    // Small pieces such as rings and nails keep more of their few triangles.
    const target = Math.max(
      Math.min(p.index.length, 900),
      Math.floor((p.index.length * ratio) / 3) * 3,
    )
    const count = p.position.length / 3
    const extra = new Float32Array(count * 6)
    for (let i = 0; i < count; i++)
      for (let j = 0; j < 3; j++) {
        extra[i * 6 + j] = p.normal ? p.normal[i * 3 + j] : 0
        extra[i * 6 + 3 + j] = p.color ? p.color[i * p.colorSize + j] : 1
      }
    const [index, error] = MeshoptSimplifier.simplifyWithAttributes(
      p.index,
      Float32Array.from(p.position),
      3,
      extra,
      6,
      [0.4, 0.4, 0.4, 0.9, 0.9, 0.9],
      null,
      target,
      // A coat lies close over a skirt. Neither may stray through the other.
      /outfit_design_(top|bottom)/.test(p.name) ? 0.0007 : 0.006,
      ['LockBorder'],
    )
    p.index = index
    p.error = error
  }
  report.push(`${p.name} ${from}→${p.index.length / 3}${p.error ? ' e' + p.error.toFixed(4) : ''}`)
}

const far = Number(distant)
if (far) {
  const total = parts.reduce((n, p) => n + p.index.length / 3, 0)
  for (const p of parts) {
    const count = p.position.length / 3
    const extra = new Float32Array(count * 5)
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 3; j++) extra[i * 5 + j] = p.color ? p.color[i * p.colorSize + j] : 1
      for (let j = 0; j < 2; j++) extra[i * 5 + 3 + j] = p.textured && p.uv ? p.uv[i * 2 + j] : 0
    }
    const target = Math.floor((p.index.length * Math.min(1, far / total)) / 3) * 3
    p.far = MeshoptSimplifier.simplifyWithAttributes(
      Uint32Array.from(p.index),
      Float32Array.from(p.position),
      3,
      extra,
      5,
      [0.3, 0.3, 0.3, 0.5, 0.5],
      null,
      target,
      0.05,
      [],
    )[0]
  }
}

const chunks = []
let size = 0
const out = {
  asset: { version: '2.0', generator: 'anime-world slim' },
  extensionsUsed: ['KHR_mesh_quantization'],
  extensionsRequired: ['KHR_mesh_quantization'],
  scene: 0,
  scenes: [{ nodes: [] }],
  nodes: [],
  meshes: [],
  materials: [],
  skins: [],
  accessors: [],
  bufferViews: [],
  buffers: [{}],
}
function view(array, more = {}) {
  const b = Buffer.from(array.buffer, array.byteOffset, array.byteLength)
  const pad = (4 - (b.length % 4)) % 4
  out.bufferViews.push({ buffer: 0, byteOffset: size, byteLength: b.length, ...more })
  chunks.push(b, Buffer.alloc(pad))
  size += b.length + pad
  return out.bufferViews.length - 1
}
function accessor(array, type, more = {}, stride) {
  const componentType = Number(Object.keys(kinds).find((k) => kinds[k] === array.constructor))
  const target = type === 'MAT4' ? {} : { target: more.index ? 34963 : 34962 }
  delete more.index
  out.accessors.push({
    bufferView: view(array, { ...target, ...(stride && { byteStride: stride }) }),
    componentType,
    type,
    count: stride ? array.byteLength / stride : array.length / wide[type],
    ...more,
  })
  return out.accessors.length - 1
}

/** Merge parts into one primitive, keeping only the vertices still in use. */
function merge(list, textured) {
  const map = [],
    index = [],
    coarse = []
  for (const p of list) {
    const seen = new Map()
    for (const i of p.index) {
      if (!seen.has(i)) {
        seen.set(i, map.length)
        map.push([p, i])
      }
      index.push(seen.get(i))
    }
    for (const i of p.far ?? []) coarse.push(seen.get(i))
  }
  const n = map.length
  const position = new Float32Array(n * 3),
    normal = new Int8Array(n * 4),
    color = new Uint8Array(n * 4)
  const joints = new Uint8Array(n * 4),
    weights = new Uint8Array(n * 4),
    uv = new Float32Array(n * 2)
  const min = [1e9, 1e9, 1e9],
    max = [-1e9, -1e9, -1e9]
  map.forEach(([p, i], k) => {
    const pbr = p.material.pbrMetallicRoughness ?? {}
    const tint = pbr.baseColorFactor ?? [1, 1, 1, 1]
    for (let j = 0; j < 3; j++) {
      const v = (position[k * 3 + j] = p.position[i * 3 + j])
      min[j] = Math.min(min[j], position[k * 3 + j])
      max[j] = Math.max(max[j], v)
      normal[k * 4 + j] = Math.round(127 * (p.normal?.[i * 3 + j] ?? 0))
      const c = (p.color ? p.color[i * p.colorSize + j] : 1) * (textured ? 1 : tint[j])
      // Square root keeps dark cloth smooth in eight bits. The loader undoes it.
      color[k * 4 + j] = Math.round(255 * (textured ? c : Math.sqrt(Math.min(1, c))))
    }
    // Alpha is the width of the ink line. Faces and loose hair take none.
    color[k * 4 + 3] = /face|scar|nail|hair/i.test(p.name) ? 0 : 255
    const w = [0, 1, 2, 3].map((j) => Math.round(255 * p.weights[i * 4 + j]))
    w[w.indexOf(Math.max(...w))] += 255 - w.reduce((a, b) => a + b, 0)
    for (let j = 0; j < 4; j++) {
      joints[k * 4 + j] = w[j] ? p.joints[i * 4 + j] : 0
      weights[k * 4 + j] = w[j]
    }
    if (p.uv) uv.set([p.uv[i * 2], p.uv[i * 2 + 1]], k * 2)
  })
  const attributes = {
    POSITION: accessor(position, 'VEC3', { min: min.map(Math.fround), max: max.map(Math.fround) }),
    NORMAL: accessor(normal, 'VEC3', { normalized: true }, 4),
    COLOR_0: accessor(color, 'VEC4', { normalized: true }),
    JOINTS_0: accessor(joints, 'VEC4'),
    WEIGHTS_0: accessor(weights, 'VEC4', { normalized: true }),
  }
  if (textured) attributes.TEXCOORD_0 = accessor(uv, 'VEC2')
  if (list.some((p) => p.coat)) {
    const coat = new Uint16Array(n * 4)
    map.forEach(([p, i], k) => {
      if (p.coat)
        for (let j = 0; j < 4; j++) coat[k * 4 + j] = Math.round(65535 * p.coat[i * 4 + j])
    })
    attributes._COAT = accessor(coat, 'VEC4', { normalized: true })
  }
  const Kind = n < 65536 ? Uint16Array : Uint32Array
  const sets = [index, coarse].filter((l) => l.length)
  return sets.map((l) => ({
    attributes,
    indices: accessor(Kind.from(l), 'SCALAR', { index: true }),
  }))
}

for (const node of json.nodes) {
  const { name, matrix, translation, rotation, scale, children } = node
  out.nodes.push(
    Object.fromEntries(
      Object.entries({ name, matrix, translation, rotation, scale, children }).filter(([, v]) => v),
    ),
  )
}
out.scenes[0].nodes = json.scenes[json.scene ?? 0].nodes
const skin = json.skins[parts[0].skin]
out.skins.push({
  joints: skin.joints,
  skeleton: skin.skeleton,
  inverseBindMatrices: accessor(Float32Array.from(read(skin.inverseBindMatrices)), 'MAT4'),
})
const sets = [[parts.filter((p) => !p.textured), false]]
for (const p of parts.filter((p) => p.textured)) sets.push([[p], true])
sets.forEach(([list, textured], i) => {
  if (!list.length) return
  const m = list[0].material
  const pbr = {
    metallicFactor: 0,
    roughnessFactor: textured ? (m.pbrMetallicRoughness.roughnessFactor ?? 1) : 1,
  }
  if (textured) {
    pbr.baseColorTexture = { index: m.pbrMetallicRoughness.baseColorTexture.index }
    if (m.pbrMetallicRoughness.baseColorFactor)
      pbr.baseColorFactor = m.pbrMetallicRoughness.baseColorFactor
  }
  out.materials.push({
    name: textured ? m.name : 'cloth',
    doubleSided: textured ? !!m.doubleSided : true,
    pbrMetallicRoughness: pbr,
  })
  merge(list, textured).forEach((shape, distance) => {
    const tail = distance ? '-far' : ''
    out.meshes.push({
      name: (textured ? m.name : 'cloth') + tail,
      primitives: [{ ...shape, material: out.materials.length - 1 }],
    })
    out.nodes.push({
      name: (textured ? 'skin' + i : 'cloth') + tail,
      mesh: out.meshes.length - 1,
      skin: 0,
    })
    out.scenes[0].nodes.push(out.nodes.length - 1)
  })
})
if (json.images?.length) {
  out.textures = json.textures
  out.samplers = json.samplers
  out.images = json.images.map((image) => {
    const v = json.bufferViews[image.bufferView]
    const bytes = Uint8Array.from(
      bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength),
    )
    return { mimeType: image.mimeType, bufferView: view(bytes) }
  })
}
out.buffers[0].byteLength = size
let text = Buffer.from(JSON.stringify(out))
text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)])
const head = Buffer.alloc(20),
  tail = Buffer.alloc(8)
head.write('glTF')
head.writeUInt32LE(2, 4)
head.writeUInt32LE(28 + text.length + size, 8)
head.writeUInt32LE(text.length, 12)
head.write('JSON', 16)
tail.writeUInt32LE(size)
tail.write('BIN\0', 4)
writeFileSync(output, Buffer.concat([head, text, tail, ...chunks]))
const coarse = parts.reduce((n, p) => n + (p.far?.length ?? 0) / 3, 0)
const after = parts.reduce((n, p) => n + p.index.length / 3, 0)
process.stdout.write(
  `${input.split('/').pop()} ${before}→${single} without lining→${after} tris (${coarse} far), ${(file.length / 1e6).toFixed(1)}→${((28 + text.length + size) / 1e6).toFixed(1)} MB\n  ${report.join('\n  ')}` +
    '\n',
)
