import { Buffer } from 'node:buffer'

// A moving triangle for the browser import test. No runtime dependency.
export function fixture(name) {
  const binary = Buffer.from(
    new Float32Array([-0.35, 0, 0, 0.35, 0, 0, 0, 1, 0, 0, 0.5, 1, 0, 0, 0, 0, 0.12, 0, 0, 0, 0]).buffer,
  )
  const description = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
    materials: [{ doubleSided: true }],
    buffers: [{ byteLength: binary.byteLength }],
    bufferViews: [
      [0, 36],
      [36, 12],
      [48, 36],
    ].map(([byteOffset, byteLength]) => ({ buffer: 0, byteOffset, byteLength })),
    accessors: [
      { type: 'VEC3', min: [-0.35, 0, 0], max: [0.35, 1, 0] },
      { type: 'SCALAR', min: [0], max: [1] },
      { type: 'VEC3' },
    ].map((a, bufferView) => ({ ...a, componentType: 5126, count: 3, bufferView })),
    animations: ['Idle', 'Run'].map((name) => ({
      name,
      samplers: [{ input: 1, output: 2 }],
      channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }],
    })),
  }
  const json = JSON.stringify(description)
  const data = Buffer.from(json.padEnd(Math.ceil(json.length / 4) * 4))
  const chunk = (...values) => Buffer.from(new Uint32Array(values).buffer)
  const buffer = Buffer.concat([
    chunk(0x46546c67, 2, 28 + data.length + binary.length, data.length, 0x4e4f534a),
    data,
    chunk(binary.length, 0x004e4942),
    binary,
  ])
  return { name: name + '.glb', mimeType: 'model/gltf-binary', buffer }
}
