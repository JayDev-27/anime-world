// Run against the pinned local references in docs/realm-crossings.md.
// Keep only rest lengths. No mesh, skin, animation tracks or images are packed.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
function measure(file) {
  const base =
    file === 'Luffy'
      ? 'src/world/one-piece/character/'
      : file === 'Rob_Lucci'
        ? 'references/'
        : 'src/shared/'
  const bytes = readFileSync(base + file + '.glb')
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF')
  const { nodes } = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
  const offset = (name) => nodes.find((n) => n.name === name).translation
  const length = (name) => Number(Math.hypot(...offset(name)).toFixed(4))
  return {
    hip: offset('Hips')[1],
    thigh: length('LeftLowerLeg'),
    shin: length('LeftFoot'),
    upper: length('LeftLowerArm'),
    fore: length('LeftHand'),
    shoulder: Number((offset('LeftShoulder')[0] + offset('LeftUpperArm')[0]).toFixed(4)),
  }
}
writeFileSync(
  'src/shared/measurements.json',
  JSON.stringify(
    {
      male: measure('male_base_v2'),
      female: measure('female_base_v2'),
      sailor: measure('Luffy'),
      agent: measure('Rob_Lucci'),
    },
    null,
    2,
  ) + '\n',
)
