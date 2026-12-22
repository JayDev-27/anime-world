import {particleMesh} from '../../../render/materials.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'

// A single burst at water contact, then alternating arcs on each pull.
// The GPU keeps the droplets in world units at every device pixel ratio.
export function shorelineSplash(scene, clock, swimmer) {
  const count = 168
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3))
  const mat = nodes.droplets({transparent: true,depthWrite: false,uniforms: { time: clock, swimmer: { value: swimmer }, scale: { value: 1 } },})
  const spray = particleMesh(geo, mat)
  spray.frustumCulled = false
  spray.renderOrder = 3
  spray.onBeforeRender = (renderer) => {
    mat.uniforms.scale.value = renderer.domElement.height
  }
  scene.add(spray)
  return spray
}
