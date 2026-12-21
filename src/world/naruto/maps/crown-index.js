import * as T from 'three'

// Fold identical crown corners once when constructing the shared LODs.
// Compare every shader attribute, including the blade fold and side normal.
// A position hash alone would weld the creases and flatten the highlights.
export function indexCrown(g) {
  const attributes = Object.entries(g.attributes)
  const count = g.attributes.position.count
  const bits = attributes.map(
    ([, a]) => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length),
  )
  const heads = new Int32Array(2 ** Math.ceil(Math.log2(count * 2))).fill(-1)
  const next = new Int32Array(count)
  const remap = new Uint32Array(count)
  const unique = []
  const pos = bits[0]
  function same(a, b) {
    for (const data of bits)
      if (data[a] !== data[b] || data[a + 1] !== data[b + 1] || data[a + 2] !== data[b + 2])
        return false
    return true
  }
  for (let i = 0; i < count; i++) {
    const j = i * 3
    const hash =
      Math.imul(pos[j], 73856093) ^
      Math.imul(pos[j + 1], 19349663) ^
      Math.imul(pos[j + 2], 83492791)
    const slot = (hash ^ (hash >>> 16)) & (heads.length - 1)
    let k = heads[slot]
    while (k !== -1 && !same(j, k * 3)) k = next[k]
    if (k !== -1) remap[i] = remap[k]
    else {
      next[i] = heads[slot]
      heads[slot] = i
      remap[i] = unique.length
      unique.push(i)
    }
  }
  for (const [key, attr] of attributes) {
    const packed = new Float32Array(unique.length * 3)
    for (let i = 0; i < unique.length; i++)
      for (let j = 0; j < 3; j++) packed[i * 3 + j] = attr.array[unique[i] * 3 + j]
    g.setAttribute(key, new T.BufferAttribute(packed, 3))
  }
  const Index = unique.length > 65535 ? Uint32Array : Uint16Array
  g.setIndex(
    new T.BufferAttribute(
      g.index ? Index.from(g.index.array, (i) => remap[i]) : new Index(remap),
      1,
    ),
  )
  return g
}
