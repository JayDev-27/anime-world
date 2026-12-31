import { URL } from 'node:url'
// Offline fitting tool. Read the owner's bundled GLB as indexed primitives.
// Keep positions at 0.1 mm precision, with the original vertex tint and winding.
import { readFileSync, writeFileSync } from 'node:fs'
const bytes = readFileSync(new URL('./Luffy.glb', import.meta.url))
const end = 20 + bytes.readUInt32LE(12)
const model = JSON.parse(bytes.toString('utf8', 20, end))
function rows(key) {
  const a = model.accessors[key],
    v = model.bufferViews[a.bufferView]
  const C = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType]
  const dim = { VEC3: 3, VEC4: 4, SCALAR: 1 }[a.type]
  const array = new C(
    bytes.buffer,
    bytes.byteOffset + end + 8 + (v.byteOffset ?? 0) + (a.byteOffset ?? 0),
    dim * a.count,
  )
  return Array.from({ length: a.count }, (_, i) =>
    Array.from(array.subarray(i * dim, i * dim + dim)),
  )
}
function section(i) {
  const p = model.meshes[i].primitives[0],
    attrs = p.attributes
  const pos = rows(attrs.POSITION),
    colors = rows(attrs.COLOR_0)
  const faces = rows(p.indices).flat()
  return { pos, colors, faces }
}
function bake(i) {
  const { pos, colors, faces } = section(i)
  const vertices = pos.flatMap(([x, y, z], j) => [
    Math.round(x * 10000),
    Math.round(y * 10000),
    Math.round(z * 10000),
    colors[j].reduce(
      (c, v) =>
        c * 256 + Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)),
      0,
    ),
  ])
  // The input vest has a buttoned placket. Separate the front before opening
  // the two lapels. Leave every seam on the back and shoulders continuous.
  const index = []
  for (let k = 0; k < faces.length; k += 3) {
    const ids = faces.slice(k, k + 3)
    if (i === 2 && ids.reduce((a, id) => a + pos[id][0], 0) < 0) continue
    if (i === 2 && ids.every((id) => pos[id][2] > 0.046)) {
      const u = ids.map((id) => pos[id][0])
      if (Math.max(...u) < 0.014 && Math.min(...u) > -0.014) continue
      if (Math.min(...u) < 0 && Math.max(...u) >= 0) continue
    }
    index.push(...ids)
  }
  // Reindex the retained vertices. Unreferenced placket points would
  // otherwise contribute to silhouette bounds and have undefined normals.
  const used = Array.from(new Set(index))
  const ids = new Map(used.map((old, n) => [old, n]))
  return {
    vertices: used.flatMap((n) => vertices.slice(n * 4, n * 4 + 4)),
    index: index.map((n) => ids.get(n)),
  }
}
const fitted = { hair: bake(1), jacket: bake(2), hat: bake(5), sash: bake(6) }
writeFileSync(new URL('./captain-fit.json', import.meta.url), JSON.stringify(fitted) + '\n')
