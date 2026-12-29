import { falls } from './enies/layout.js'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { random } from '../../../shared/math.js'

// Droplets leave the lip in groups, arc into the basin and stretch as
// they fall. Only the clock changes. One draw covers the entire rim.
export function rimSpray(clock) {
  const rng = random(37159)
  const groupCount = 650,
    drops = 8
  const mesh = new T.InstancedBufferGeometry()
  const shard = new T.OctahedronGeometry(1)
  mesh.setAttribute('position', shard.getAttribute('position'))
  const seeds = new Float32Array(groupCount * drops * 4)
  for (let i = 0; i < groupCount; i++) {
    const angle = ((i + rng()) * 2 * Math.PI) / groupCount
    const start = rng(),
      speed = rng()
    for (let j = 0; j < drops; j++) {
      const base = (i * drops + j) * 4
      seeds[base] = angle + 0.007 * (rng() - 0.5)
      seeds[base + 1] = start + rng() * 0.045
      seeds[base + 2] = 0.74 * speed + 0.26 * rng()
      seeds[base + 3] = rng()
    }
  }
  mesh.instanceCount = groupCount * drops
  mesh.setAttribute('splash', new T.InstancedBufferAttribute(seeds, 4))
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, -9, 0), 155)
  const material = nodes.spray({uniforms: { time: clock },})
  const spray = new T.Mesh(mesh, material)
  spray.position.z = falls.z
  return spray
}
