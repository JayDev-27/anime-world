import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js'
import { Buffer } from 'node:buffer'
import { Color, Vector3 } from 'three'
import {
  CharacterConfigSchema,
  createDefaultCharacterConfig,
} from '../references/demon-slayer/morphora/index.ts'
import { corps } from '../src/world/demon-slayer/character/corps.js'
import { appearance } from '../src/world/demon-slayer/character/alex-rig.js'
import fit from '../src/world/demon-slayer/character/alex-fit.json' with { type: 'json' }
import { sculpt, encode } from './alex-sculpt.mjs'

await MeshoptSimplifier.ready
const base = 'references/demon-slayer/'
const out = base + 'morphora/training/'
mkdirSync(out, { recursive: true })
const src = readFileSync(base + 'alex_body.glb')
assert.equal(createHash('sha256').update(src).digest('hex'), fit.hash)
const end = 20 + src.readUInt32LE(12)
// Jaw, cheek, chin and canthal slant from the supplied portrait studies.
const controls = {
  tanjiro: [-0.04, 0.16, -0.08, 0.12],
  nezuko: [-0.17, 0.22, -0.19, -0.07],
  inosuke: [-0.08, 0.06, -0.05, 0.1],
  zenitsu: [-0.08, 0.12, -0.09, -0.08],
  mist: [-0.12, 0.08, -0.06, 0.05],
  flame: [0.08, 0.01, 0.09, 0.18],
  love: [-0.14, 0.2, -0.14, -0.06],
  serpent: [-0.14, -0.08, 0.1, 0.15],
  stone: [0.3, 0.12, 0.18, 0.24],
  wind: [0.06, -0.09, 0.07, 0.16],
  water: [-0.05, -0.05, 0.11, 0.17],
  sound: [0.17, 0.02, 0.08, 0.17],
  butterfly: [-0.16, 0.1, -0.14, 0.12],
}
for (const [id, [name, height, hair]] of Object.entries(corps)) {
  const state = createDefaultCharacterConfig('male', 'male_lean')
  state.characterId = 'training-' + id
  state.name = name
  state.body.height = height
  state.body.morphs = appearance(id)
  const [jawWidth, cheekVolume, chinHeight, eyeTilt] = controls[id]
  state.slots.head = {
    assetId: jawWidth > 0.1 ? 'broad' : jawWidth < -0.1 ? 'heart' : 'softAngular',
    assetVersion: '1.0.0',
    sculpt: { jawWidth, cheekVolume, chinHeight, eyeTilt, browHeight: eyeTilt * 0.32 },
  }
  const cfg = CharacterConfigSchema.parse(state)
  const doc = JSON.parse(src.toString('utf8', 20, end)),
    bin = Buffer.from(src.subarray(end + 8))
  sculpt(doc, bin, cfg, new Color(hair).toArray())
  doc.meshes[0].weights = doc.meshes[0].extras.targetNames.map((n) => cfg.body.morphs[n])
  const meta = {
    schemaVersion: 1,
    id: cfg.characterId,
    name,
    category: 'body',
    version: '1.0.0',
    bodyTypes: ['male_lean'],
    skeleton: 'humanoid_v1',
    sockets: [],
    materialProfile: 'mixed',
    materialProfiles: { mat_body_skin: 'skin', mat_outfit_shorts: 'fabric', mat_hair_alex: 'hair' },
    physicsProfile: 'none',
    requiredMorphs: fit.channels,
    contributor: 'Anime World',
    source: 'Morphora Alex V1 · local study',
    license: 'MIT foundation, character study for local review',
  }
  // Retain every base vertex and morph delta. Only the working index
  // lists change between master and reduced review copies.
  const arr = (index, n) => {
    const a = doc.accessors[index],
      v = doc.bufferViews[a.bufferView]
    const Type =
      a.componentType === 5126 ? Float32Array : a.componentType === 5123 ? Uint16Array : Uint32Array
    return new Type(bin.buffer, bin.byteOffset + v.byteOffset + (a.byteOffset ?? 0), a.count * n)
  }
  function clean(simplify) {
    for (const m of doc.meshes)
      for (const p of m.primitives) {
        const a = doc.accessors[p.indices],
          indices = arr(p.indices, 1),
          positions = arr(p.attributes.POSITION, 3)
        const target = [11600, 940, 7340][p.material] * 3
        const input = simplify
          ? MeshoptSimplifier.simplify(indices, positions, 3, target, 0.08, ['Permissive'])[0]
          : indices
        let count = 0
        const x = new Vector3(),
          y = new Vector3(),
          z = new Vector3()
        for (let j = 0; j < input.length; j += 3) {
          x.fromArray(positions, input[j] * 3)
          y.fromArray(positions, input[j + 1] * 3)
          z.fromArray(positions, input[j + 2] * 3)
          if (y.sub(x).cross(z.sub(x)).lengthSq() < 1e-20) continue
          for (let k = 0; k < 3; k++) indices[count++] = input[j + k]
        }
        a.count = count
        delete a.min
        delete a.max
      }
  }
  clean(false)
  mkdirSync(base + 'morphora/masters', { recursive: true })
  writeFileSync(base + 'morphora/masters/' + id + '.glb', encode(doc, [bin]))
  writeFileSync(base + 'morphora/masters/' + id + '.json', JSON.stringify(meta, null, 2))
  clean(true)
  writeFileSync(out + id + '.glb', encode(doc, [bin]))
  writeFileSync(out + id + '.json', JSON.stringify(meta, null, 2))
  writeFileSync(out + id + '.config.json', JSON.stringify(cfg, null, 2))
}
