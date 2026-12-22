import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
const root = 'references/demon-slayer/morphora/'
const sat = (x) => Math.max(0, Math.min(1, x))
for (const name of ['trousers', 'charcoal']) {
  const [width, depth] = name === 'trousers' ? [0.119, 0.142] : [0.017, 0.042]
  const src = root + 'relax-' + name + '/variant'
  const bytes = readFileSync(src + '.glb')
  const end = 20 + bytes.readUInt32LE(12)
  const doc = JSON.parse(bytes.toString('utf8', 20, end))
  const bin = bytes.subarray(end + 8)
  const attrs = doc.meshes[0].primitives[0].attributes
  const a = doc.accessors[attrs.POSITION]
  const view = (id, i) => {
    const acc = doc.accessors[id],
      v = doc.bufferViews[acc.bufferView]
    assert.equal(acc.componentType, 5126)
    return new Float32Array(
      bin.buffer,
      bin.byteOffset + v.byteOffset + (acc.byteOffset ?? 0) + i * (v.byteStride ?? 12),
      3,
    )
  }
  a.min = [Infinity, Infinity, Infinity]
  a.max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < a.count; i++) {
    const p = view(attrs.POSITION, i),
      normal = view(attrs.NORMAL, i)
    const [x, y, z] = p
    // Add ease around the seat, taper toward the cuffs. Keep the inseams apart.
    const bottom = name === 'trousers'
    const seat = sat((y - 0.51) / 0.18)
    const taper = bottom ? 0.26 + 0.74 * seat : sat((1.46 - y) / 0.13)
    const sx = 1 + width * taper
    const sz = 1 + depth * taper
    p[0] = x * sx
    p[2] = z * sz
    const slope = bottom
      ? seat > 0 && seat < 1
        ? 0.74 / 0.18
        : 0
      : taper > 0 && taper < 1
        ? -1 / 0.13
        : 0
    normal[0] /= sx
    normal[2] /= sz
    normal[1] -= slope * (normal[0] * x * width + normal[2] * z * depth)
    const length = Math.hypot(...normal)
    for (let k = 0; k < 3; k++) {
      normal[k] /= length
      a.min[k] = Math.min(a.min[k], p[k])
      a.max[k] = Math.max(a.max[k], p[k])
    }
  }
  const js = JSON.stringify(doc)
  const json = Buffer.from(js + ' '.repeat((4 - (Buffer.byteLength(js) % 4)) % 4))
  const glb = Buffer.concat([bytes.subarray(0, 20), json, bytes.subarray(end)])
  glb.writeUInt32LE(glb.length, 8)
  glb.writeUInt32LE(json.length, 12)
  const folder = root + 'ease-' + name
  mkdirSync(folder, { recursive: true })
  const meta = JSON.parse(readFileSync(src + '.json'))
  meta.version = '1.0.2'
  writeFileSync(folder + '/variant.json', JSON.stringify(meta, null, 2))
  writeFileSync(folder + '/variant.glb', glb)
}
