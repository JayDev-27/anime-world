import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { random } from '../route.js'

// Static object-space strata. Derivative filtering suppresses distant shimmer.
export function sandstone() {
  const rand = random(461)
  const noise = new T.DataTexture(
    Uint8Array.from({ length: 256 * 256 }, () => rand() * 256),
    256,
    256,
    T.RedFormat,
  )
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.generateMipmaps = noise.needsUpdate = true
  const mat = new T.MeshLambertNodeMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  nodes.strata(mat, {beds: { value: noise }})
  return mat
}
