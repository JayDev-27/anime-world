import * as T from 'three'
import { finishes, texels } from './texels.ts'
export { noise, fbm } from './texels.ts'

// Cache just the seven 8-bit height/colour fields (4.75 MiB). The GPU
// textures, sampler state and RGBA uploads belong to the current scene.
const fields = new Map()
let preparing
export function prepareSurfaces() {
  if (preparing || typeof Worker === 'undefined') return preparing
  preparing = new Promise((resolve) => {
    let worker, timer
    function finish() {
      clearTimeout(timer)
      worker?.terminate()
      resolve()
    }
    try {
      worker = new Worker(new URL('./surface-worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = ({ data: { kind, data } }) => {
        fields.set(kind, data)
        if (fields.size === finishes.length) finish()
      }
      worker.onerror = finish
      worker.onmessageerror = finish
      // Workers may be disabled by the host. Missing fields can still be
      // generated synchronously with identical seeds.
      timer = setTimeout(finish, 5000)
    } catch {
      finish()
    }
  })
  return preparing
}

export function surface(kind) {
  if (!fields.has(kind)) fields.set(kind, texels(kind))
  const values = fields.get(kind)
  const size = Math.sqrt(values.length)
  const data = new Uint8Array(values.length * 4)
  for (let i = 0; i < values.length; i++) {
    const off = i * 4
    data[off] = data[off + 1] = data[off + 2] = values[i]
    data[off + 3] = 255
  }
  const texture = new T.DataTexture(data, size, size)
  texture.name = 'Surface · ' + kind
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = 16
  texture.needsUpdate = true
  return texture
}
