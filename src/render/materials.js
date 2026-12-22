import {
  Mesh,
  MeshBasicNodeMaterial,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  PlaneGeometry,
} from 'three/webgpu'
import * as N from 'three/tsl'

// Use a reference to the current draw rather than capturing an individual mesh.
// The same material can be used for a single prop and a whole instanced district.
export const matrixOf = N.Fn((builder) =>
  builder.object.isInstancedMesh ? N.referenceAttribute('instanceMatrix', 'mat4') : N.mat4(),
)
export const tintOf = N.Fn((builder) =>
  builder.object.instanceColor ? N.instanceColor : N.vec3(1),
)

// Keep the game-side time, weather and texture bindings live through scene changes.
export function unlitSurface({ uniforms = {}, fog = false, ...options }) {
  const material = new MeshBasicNodeMaterial({ fog, ...options })
  material.uniforms = uniforms
  return material
}

// WebGPU only supports single-pixel points. Expand each particle as a quad, sharing
// the source arrays so existing burst, wind and animation logic can stream updates.
export function particleMesh(source, material) {
  const geometry = new InstancedBufferGeometry().copy(new PlaneGeometry(2, 2))
  geometry.instanceCount = source.attributes.position.count
  for (const [name, attribute] of Object.entries(source.attributes)) {
    const buffer = attribute.isInstancedBufferAttribute
      ? attribute
      : new InstancedBufferAttribute(attribute.array, attribute.itemSize, attribute.normalized)
    source.setAttribute(name, buffer)
    geometry.setAttribute(name === 'position' ? 'particleCenter' : name, buffer)
  }
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  return mesh
}

export function softParticles(source, { size, ...options }) {
  const material = new MeshBasicNodeMaterial(options)
  material.size = size
  const center = N.modelViewMatrix.mul(N.vec4(N.attribute('particleCenter', 'vec3'), 1))
  material.vertexNode = N.cameraProjectionMatrix.mul(
    center.add(
      N.vec4(N.positionGeometry.xy.mul(N.reference('size', 'float', material)).mul(0.5), 0, 0),
    ),
  )
  return particleMesh(source, material)
}
