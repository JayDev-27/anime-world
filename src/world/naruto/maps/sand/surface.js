import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { city, center } from './basin.js'
import { random } from '../route.js'

// One metre per texel, evaluated only once. The same contact field covers
// adjoining pavement, plaza and sand, including outside the live shadow map.
export function contactField() {
  const size = 1280,
    data = new Uint8Array(size * size)
  for (const { x, z, r, h } of city) {
    const cx = x + size / 2,
      cz = z - center + size / 2
    for (let j = Math.floor(cz - r - h * 0.6 - 6); j < cz + r + 6; j++)
      for (let i = Math.floor(cx - r - h * 0.9 - 6); i < cx + r + 6; i++) {
        const u = i - cx,
          v = j - cz,
          t = Math.min(h, Math.max(0, -(u * 0.89 + v * 0.59) / 1.14))
        const contact = Math.max(
          0,
          1 - Math.max(0, Math.sqrt(u * u + v * v) - r + 0.6) / 5,
        )
        const shade = Math.min(
          1,
          Math.max(0, (r * 0.89 - Math.hypot(u + 0.89 * t, v + 0.59 * t)) / 2),
        )
        const p = i + j * size
        data[p] = Math.max(data[p], Math.round(148 * contact + 94 * shade))
      }
  }
  return data
}
export function surface() {
  const rand = random(831)
  function map(data, size, wrap) {
    const m = new T.DataTexture(data, size, size, T.RedFormat)
    if (wrap) m.wrapS = m.wrapT = T.RepeatWrapping
    m.generateMipmaps = true
    m.minFilter = T.LinearMipMapLinearFilter
    m.magFilter = T.LinearFilter
    m.needsUpdate = true
    return m
  }
  const field = map(contactField(), 1280, false)
  const sand = map(
    Uint8Array.from({ length: 128 * 128 }, () => rand() * 256),
    128,
    true,
  )
  return (mesh, lane = false) => {
    const mat = mesh.material
    mat.customProgramCacheKey = () => (lane ? 'suna-lane' : 'suna-sand')
    if(!lane) nodes.pavementGround(mat, {contacts: { value: field }, grit: { value: sand }})
else nodes.pavementLane(mat, {contacts: { value: field }, grit: { value: sand }})
  }
}
