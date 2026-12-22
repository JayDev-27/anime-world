import { DataTexture, RedFormat, LinearFilter, LinearMipmapLinearFilter } from 'three/webgpu'

// Static woodland only. One scalar field for the valley, independent of streamed LODs.
// The border stays white so clamp-to-edge sampling never shades distant mountains.
const woodland = new WeakMap()
export const coverScale = 256
export const coverOrigin = 32
export function registerWoodland(scene, trunks) {
  woodland.set(scene, trunks)
}
export function forestCover(scene) {
  const n = 512,
    data = new Uint8Array(n * n).fill(255)
  for (const { x, z, r } of woodland.get(scene) ?? []) {
    const u = n * (0.5 + x / coverScale),
      v = n * (0.5 + (z - coverOrigin) / coverScale)
    const radius = (10 * r * n) / coverScale
    for (let j = Math.max(1, Math.floor(v - radius)); j < Math.min(n - 1, v + radius); j++) {
      for (let i = Math.max(1, Math.floor(u - radius)); i < Math.min(n - 1, u + radius); i++) {
        const d = ((i + 0.5 - u) ** 2 + (j + 0.5 - v) ** 2) / (radius * radius)
        if (d >= 1) continue
        const shade = 128 * (1 - d) ** 2 + 127 * Math.max(0, 1 - 8 * d) ** 2
        data[j * n + i] = Math.min(data[j * n + i], 255 - Math.round(shade))
      }
    }
  }
  const map = new DataTexture(data, n, n, RedFormat)
  map.name = 'Swordsmith • trunk and canopy coverage'
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.needsUpdate = true
  return map
}
