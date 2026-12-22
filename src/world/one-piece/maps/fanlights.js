import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
// A recessed fanlight, coloured glass and leadwork in one instanced reveal.
// Model the projecting sill, shutters and drip edge separately for shadows.
export function fanlights() {
  const m = new T.MeshLambertNodeMaterial()
  nodes.leadedGlass(m)
  return m
}
