import {particleMesh} from '../../../../render/materials.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { random } from '../route.js'

// A world-locked periodic volume. Fade particles at the wrap planes.
export function gusts(scene) {
  const rand = random(670)
  const geo = new T.BufferGeometry()
  const pos = new Float32Array(7200)
  for (let i = 0; i < pos.length; i++) pos[i] = rand()
  geo.setAttribute('position', new T.BufferAttribute(pos, 3))
  const flow = { value: 0 },
    density = { value: 0 },
    height = { value: 0 }
  const cloud = particleMesh(
    geo,
    nodes.sandCloud({transparent: true,depthWrite: false,uniforms: { flow, density, height, haze: { value: scene.fog.color } },}),
  )
  cloud.frustumCulled = false
  scene.add(cloud)
  return (dt, storm, camera) => {
    cloud.visible = storm > 0.02 && camera.position.y < 16
    flow.value += dt * (5 + storm * 10)
    density.value = storm
    height.value = innerHeight
  }
}
