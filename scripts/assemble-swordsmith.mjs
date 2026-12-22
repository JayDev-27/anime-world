import { sculpt, encode } from './alex-sculpt.mjs'
// Offline fittings only. Attach Morphora V1 garments without re-skinning
// the source body or resampling the original inverse bind matrices.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { validateBytes } from '../references/demon-slayer/morphora/node_modules/@morphora/styleguard/node_modules/gltf-validator/module.mjs'
import { practiceForm } from './swordsmith-form.mjs'
import alex from '../src/world/demon-slayer/character/alex-fit.json' with { type: 'json' }
const base = 'references/demon-slayer/morphora/'
const digest = (b) => createHash('sha256').update(b).digest('hex')
const json = (path) => JSON.parse(readFileSync(base + path, 'utf8'))
function read(file, hash) {
  const src = readFileSync(base + file + '.glb')
  assert.equal(digest(src), hash)
  const end = 20 + src.readUInt32LE(12)
  const doc = JSON.parse(src.toString('utf8', 20, end))
  return [doc, src.subarray(end + 8)]
}
function attach(body, blocks, { assetId, assetVersion }, morphs) {
  const jacket = assetId === 'alex_gakuran'
  const folder = (jacket ? 'relax-' : 'ease-') + assetId.slice(5) + '/'
  const report = jacket ? json(folder + 'inspection.json').report : json(folder + 'motion.log')
  assert.equal(report.assetVersion, assetVersion)
  const baseline = json(assetId + '-motion.log')
  const motion = (r) => r.checks.find((c) => c.ruleId === 'physics.motion').measuredValue
  const prior = motion(baseline),
    next = motion(report)
  assert.deepEqual(report.references, baseline.references)
  for (const field of ['clips', 'frames', 'modeledFrames']) assert.equal(next[field], prior[field])
  for (const field of [
    'skinFrames',
    'shortsFrames',
    'stretchFrames',
    'collapseFrames',
    'selfFrames',
    'maxEdgeRatio',
    'incompleteFrames',
  ])
    assert.ok(next[field] <= prior[field], assetId + ' regressed ' + field)
  assert.equal(report.assetId, assetId)
  assert.equal(report.technicalOutcome, 'PASS_TECHNICAL')
  const [doc, bin] = read(folder + 'variant', report.assetHash)
  assert.deepEqual(doc.skins[0].joints, body.skins[0].joints)
  const defaults = { translation: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }
  for (const j of body.skins[0].joints)
    for (const k of ['name', 'translation', 'rotation', 'scale'])
      assert.deepEqual(doc.nodes[j][k] ?? defaults[k], body.nodes[j][k] ?? defaults[k])
  const off = blocks.reduce((a, b) => a + b.length, 0)
  const first = body.bufferViews.length
  const index = body.accessors.length
  for (const view of doc.bufferViews)
    body.bufferViews.push({ ...view, byteOffset: off + (view.byteOffset ?? 0) })
  for (const a of doc.accessors) body.accessors.push({ ...a, bufferView: a.bufferView + first })
  const tex = body.textures.length
  for (const img of doc.images ?? [])
    body.images.push({ ...img, bufferView: img.bufferView + first })
  for (const t of doc.textures ?? [])
    body.textures.push({
      ...t,
      source: t.source + body.images.length - doc.images.length,
      sampler: t.sampler === undefined ? undefined : t.sampler + body.samplers.length,
    })
  body.samplers.push(...(doc.samplers ?? []))
  const material = body.materials.length
  for (const m of doc.materials) {
    const map = m.pbrMetallicRoughness.baseColorTexture
    if (map) map.index += tex
    body.materials.push(m)
  }
  assert.equal(doc.meshes.length, 1)
  const mesh = doc.meshes[0]
  mesh.weights = mesh.extras.targetNames.map((name) => morphs[name] ?? 0)
  for (const p of mesh.primitives) {
    p.material += material
    p.indices += index
    for (const attrs of [p.attributes, ...p.targets]) for (const key in attrs) attrs[key] += index
  }
  body.scenes[0].nodes.push(body.nodes.length)
  body.nodes.push({ ...doc.nodes.find((n) => n.mesh === 0), mesh: body.meshes.length, skin: 0 })
  body.meshes.push(mesh)
  blocks.push(bin)
}
mkdirSync(base + 'models', { recursive: true })
const checks = []
for (const file of readdirSync(base + 'cast').filter((n) => n.endsWith('.json'))) {
  const cfg = json('cast/' + file)
  const [body, bin] = read('../alex_body', alex.hash)
  sculpt(body, bin, cfg)
  const blocks = [bin]
  body.meshes[0].weights = body.meshes[0].extras.targetNames.map((n) => cfg.body.morphs[n])
  for (const slot of ['upperClothing', 'lowerClothing'])
    attach(body, blocks, cfg.slots[slot], cfg.body.morphs)
  // The studio preview uses the authored body height and a per-resident
  // cloth tint. Keep facial sculpt controls in the editable source sidecar.
  const scale = cfg.body.height / 1.7
  const scene = body.scenes[0]
  const root = scene.nodes.findIndex((n) => body.nodes[n].name === 'Root')
  assert.ok(root >= 0)
  scene.nodes[root] =
    body.nodes.push({
      name: cfg.characterId,
      scale: [scale, scale, scale],
      children: [scene.nodes[root]],
    }) - 1
  body.asset.copyright = 'Morphora contributors 2026, MIT'
  const hue = Number.parseInt(digest(cfg.characterId).slice(0, 2), 16) % 5
  body.materials[3].pbrMetallicRoughness.baseColorFactor = [
    [0.8, 0.56, 0.5, 1],
    [0.48, 0.74, 0.9, 1],
    [0.6, 0.91, 0.75, 1],
    [0.85, 0.66, 0.95, 1],
    [0.92, 0.8, 0.52, 1],
  ][hue]
  if (cfg.characterId === 'valley-rust' || cfg.characterId === 'valley-indigo')
    practiceForm(body, blocks, cfg.characterId === 'valley-rust' ? 1 : -1)
  const bytes = encode(body, blocks)
  const { issues } = await validateBytes(bytes, { maxIssues: 15 })
  assert.equal(
    issues.numWarnings + issues.numErrors,
    0,
    JSON.stringify(issues.messages.slice(0, 4)),
  )
  writeFileSync(base + 'models/' + cfg.characterId + '.glb', bytes)
  checks.push({
    id: cfg.characterId,
    sha256: digest(bytes),
    errors: issues.numErrors,
    warnings: issues.numWarnings,
  })
}
writeFileSync(base + 'models/validation.json', JSON.stringify(checks, null, 2))
