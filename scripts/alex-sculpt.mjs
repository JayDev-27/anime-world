import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const digest = (b) => createHash('sha256').update(b).digest('hex')
// A local rest-pose sculpt on the export copy. Keep the bind, indices,
// UVs and all six source morph channels available for further editing.
export function sculpt(body, bin, cfg, dye) {
  const style = cfg.slots.head.sculpt
  const seed = parseInt(digest(cfg.characterId).slice(2, 6), 16)
  const hairPalette = [
    [0.11, 0.125, 0.21],
    [0.37, 0.145, 0.075],
    [0.115, 0.23, 0.24],
    [0.28, 0.125, 0.27],
    [0.44, 0.28, 0.16],
    [0.085, 0.07, 0.075],
  ]
  const tint = dye ?? hairPalette[seed % hairPalette.length]
  const falloff = (t) => Math.exp(-t * t)
  const clamp = (x) => Math.min(1, Math.max(0, x))
  for (const [i, mesh] of body.meshes.entries()) {
    const attr = mesh.primitives[0].attributes
    const a = body.accessors[attr.POSITION]
    const values = (id, size) => {
      const acc = body.accessors[id],
        view = body.bufferViews[acc.bufferView]
      assert.equal(acc.componentType, 5126)
      return new Float32Array(
        bin.buffer,
        bin.byteOffset + view.byteOffset + (acc.byteOffset ?? 0),
        acc.count * size,
      )
    }
    const positions = values(attr.POSITION, 3),
      colors = values(attr.COLOR_0, 4)
    a.min = [Infinity, Infinity, Infinity]
    a.max = [-Infinity, -Infinity, -Infinity]
    for (let j = 0; j < a.count; j++) {
      const k = 3 * j,
        x = positions[k],
        y = positions[k + 1],
        z = positions[k + 2]
      if (i === 1) {
        const fringe = clamp((0.16 - y) * 9) * clamp((z - 0.025) * 16)
        const nape = clamp((0.103 - y) * 9) * clamp((-z - 0.023) * 19)
        positions[k] += (seed % 2 ? 1 : -1) * fringe * 0.017
        positions[k + 1] -= nape * (seed % 7) * 0.014
        positions[k + 1] += 0.009 * (seed % 4) * clamp((y - 0.13) * 9)
        const value = colors[4 * j] / 0.19
        const light = 1 + 0.29 * falloff((y - 0.15 - 1.3 * x * x) * 118)
        for (let c = 0; c < 3; c++) colors[4 * j + c] = clamp(value * tint[c] * light)
      } else if (y > 1.4) {
        const front = clamp(z * 16)
        const cheek = front * falloff((y - 1.51) * 34)
        const jaw = front * falloff((y - 1.472) * 30)
        const eye = front * falloff((y - 1.55) * 48) * falloff((Math.abs(x) - 0.038) * 38)
        positions[k] += x * (style.jawWidth * jaw * 0.63 + style.cheekVolume * cheek * 0.42)
        positions[k + 1] +=
          0.042 * style.chinHeight * jaw + style.eyeTilt * eye * (Math.abs(x) - 0.038)
        positions[k + 2] += 0.019 * style.cheekVolume * cheek
        const blush = cheek * falloff((Math.abs(x) - 0.051) * 44)
        colors[4 * j + 1] *= 1 - 0.13 * blush
        colors[4 * j + 2] *= 1 - 0.09 * blush
      } else if (y < 0.14) {
        // Indigo tabi and a narrow contrasting binding.
        const trim = y > 0.113 && y < 0.124
        colors.set(trim ? [0.81, 0.61, 0.38, 1] : [0.045, 0.066, 0.126, 1], 4 * j)
      }
      for (let c = 0; c < 3; c++) {
        a.min[c] = Math.min(a.min[c], positions[k + c])
        a.max[c] = Math.max(a.max[c], positions[k + c])
      }
    }
  }
}
export function encode(doc, blocks) {
  const bin = Buffer.concat(blocks)
  doc.buffers[0].byteLength = bin.length
  let js = JSON.stringify(doc)
  js += ' '.repeat((4 - (Buffer.byteLength(js) % 4)) % 4)
  const len = Buffer.byteLength(js)
  const buf = Buffer.alloc(28 + len + bin.length)
  buf.write('glTF')
  buf.writeUInt32LE(2, 4)
  buf.writeUInt32LE(buf.length, 8)
  buf.writeUInt32LE(len, 12)
  buf.write('JSON', 16)
  buf.write(js, 20)
  buf.writeUInt32LE(bin.length, 20 + len)
  buf.write('BIN', 24 + len)
  bin.copy(buf, 28 + len)
  return buf
}
