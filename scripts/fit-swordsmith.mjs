// Offline only. Source path and approved foundation digest from Morphora's
// canonical-inheritance.standard.json. Never edit the upstream GLB.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const bytes = readFileSync('references/demon-slayer/alex_body.glb')
const hash = createHash('sha256').update(bytes).digest('hex')
assert.equal(hash, '5ef142680d4a3085b182e2996fb19767035a79c9ce681cf0ecd4f1eedd882266')
const end = 20 + bytes.readUInt32LE(12)
const gltf = JSON.parse(bytes.toString('utf8', 20, end))
const { nodes, meshes, skins } = gltf
assert.equal(skins[0].joints.length, 62)
const body = meshes[0].primitives[0]
function read(i) {
  const a = gltf.accessors[i],
    view = gltf.bufferViews[a.bufferView]
  const Type = a.componentType === 5123 ? Uint16Array : Float32Array
  return new Type(
    bytes.buffer,
    bytes.byteOffset + end + 8 + view.byteOffset + (a.byteOffset || 0),
    a.count * (a.type === 'VEC4' ? 4 : 3),
  )
}
const points = read(body.attributes.POSITION),
  bones = read(body.attributes.JOINTS_0)
const deltas = body.targets.map((t) => read(t.POSITION))
const joint = (name) => nodes.find((n) => n.name === name)
const arm = joint('LeftUpperArm')
const mm = (v) => Math.round(v * 10000) / 10000
const lengths = {
  thigh: -joint('LeftLowerLeg').translation[1],
  shin: mm(-joint('LeftFoot').translation[1]),
  arm: mm(arm.scale[1] * Math.hypot(...joint('LeftLowerArm').translation)),
  forearm: mm(arm.scale[1] * Math.hypot(...joint('LeftHand').translation)),
  shoulder: joint('LeftShoulder').translation[0] + arm.translation[0],
}
const torso = new Set(
  skins[0].joints.flatMap((n, i) =>
    ['Hips', 'Spine', 'Chest', 'UpperChest', 'LeftShoulder', 'RightShoulder'].includes(
      nodes[n].name,
    )
      ? [i]
      : [],
  ),
)
// Retain the full source mesh, skeleton and binding offline. Transfer only
// fitted half-width and depth by height to the instanced cloth generator.
function measure(weights) {
  const profile = []
  for (const height of [0.925, 0.981, 1.037, 1.373]) {
    let width = 0,
      depth = 0
    for (let i = 0; i < points.length / 3; i++) {
      if (Math.abs(points[3 * i + 1] - height) > 0.029 || !torso.has(bones[4 * i])) continue
      let x = points[3 * i],
        z = points[3 * i + 2]
      for (let k = 0; k < weights.length; k++) {
        x += deltas[k][3 * i] * weights[k]
        z += deltas[k][3 * i + 2] * weights[k]
      }
      width = Math.max(width, Math.abs(x))
      depth = Math.max(depth, Math.abs(z))
    }
    assert.ok(width > 0 && depth > 0)
    profile.push([height, mm(width), mm(depth)])
  }
  return { weights, profile }
}
const fits = [
  [0.08, 0.16, 0.2, 0.18, 0.08, 0.11],
  [0.31, 0.52, 0.55, 0.42, 0.23, 0.16],
  [0.45, 0.68, 0.64, 0.61, 0.55, 0.38],
  [0.18, 0.32, 0.37, 0.29, 0.16, 0.22],
].map(measure)
const data = { hash, lengths, channels: meshes[0].extras.targetNames, fits }
writeFileSync(
  'src/world/demon-slayer/character/alex-fit.json',
  JSON.stringify(data, null, 2) + '\n',
)

// Export the skeleton dimensions, never baked vertex or image buffers.
const rig = skins[0].joints.map((j) => {
  const { name, translation = [0, 0, 0], scale = [1, 1, 1], rotation } = nodes[j]
  assert.equal(rotation, undefined)
  assert.equal(scale[0], scale[1])
  assert.equal(scale[0], scale[2])
  return [name, nodes.findIndex((n) => n.children?.includes(j)), ...translation.map(mm), scale[0]]
})
writeFileSync('src/world/demon-slayer/character/alex-joints.json', JSON.stringify(rig) + '\n')
