import * as T from 'three/webgpu'
import { cells, leafage } from '../../../black-clover/maps/leafage.js'
import { Plant, cut } from '../../../black-clover/maps/trees.js'
import { canvas, vec } from '../core/math.js'

// Decode Clover's edge, light and leaf identity into ordinary RGBA. Keep its
// coverage-corrected mips and use the same colours for the skyline bake.
export function sprayMap(cell) {
  const levels = leafage().mipmaps.map(({ data, height }) => {
    const rgba = new Uint8ClampedArray(height * height * 4)
    for (let j = 0; j < height; j++)
      for (let i = 0; i < height; i++) {
        const k = (j * height + i) * 4
        const src = ((j * cells + cell) * height + i) * 4
        const light = Math.sqrt((data[src + 1] / 255 * 1.9 + 0.12) * 0.55) * 255
        const id = data[src + 2] / 255
        rgba[k] = light * (0.95 + 0.12 * id)
        rgba[k + 1] = light * (0.98 + 0.04 * id)
        rgba[k + 2] = light * (0.96 - 0.01 * id)
        rgba[k + 3] = data[src]
      }
    return { data: new Uint8Array(rgba.buffer), width: height, height }
  })
  const [base] = levels
  const map = new T.DataTexture(base.data, base.width, base.height)
  map.mipmaps = levels
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

export function stampCanvas(map) {
  const { data, width, height } = map.image
  const c = canvas(width)
  const pixels = c.createImageData(width, height)
  for (let j = 0; j < height; j++) {
    const start = j * width * 4
    pixels.data.set(data.subarray(start, start + width * 4), (height - 1 - j) * width * 4)
  }
  c.putImageData(pixels, 0, 0)
  return c.canvas
}

export function crownSprays(fir) {
  const plant = new Plant()
  return {
    add(tip, size, a, tilt, brightness) {
      const along = vec(Math.sin(a) * Math.sin(tilt), Math.cos(tilt), Math.cos(a) * Math.sin(tilt))
      const out = vec(Math.sin(a) * Math.cos(tilt), -Math.sin(tilt), Math.cos(a) * Math.cos(tilt))
      const length = size * (fir ? 0.65 : 1)
      const at = tip.clone().addScaledVector(along, -length * 0.5)
      const color = new T.Color(0.78 + tip.y * 0.34, 1, 1.36 - tip.y * 0.48).multiplyScalar(brightness)
      plant.spray(at, along, out, length, size * 1.12, out, color, fir ? cut.needle : cut.broad, {
        fine: false, fold: 0.21, droop: 0.08,
      })
    },
    build() {
      const g = plant.build()
      const { leaf, color } = g.attributes
      const uv = new T.BufferAttribute(new Float32Array(leaf.count * 2), 2)
      for (let i = 0; i < leaf.count; i++) {
        uv.setXY(i, leaf.getX(i) * 0.5 + 0.5, leaf.getY(i))
        const light = 0.69 + 0.62 * leaf.getY(i)
        color.setXYZ(i, color.getX(i) * light, color.getY(i) * light, color.getZ(i) * light)
      }
      g.deleteAttribute('leaf')
      g.deleteAttribute('sway')
      return g.setAttribute('uv', uv)
    },
  }
}
