import test from 'node:test'
import assert from 'node:assert/strict'
import { chapterModel, designs } from '../src/world/naruto/character/canon/cast.js'
import { paths } from '../src/world/naruto/character/canon/paths.js'

test('Story actors keep distinct identities and both stages of each reveal', () => {
  const expected = [
    'crocodile', 'mahito', 'mahito-coat', 'mahito-spirit', 'sasori-core', 'hiruko', 'third',
    'kisame', 'deva', 'asura', 'human', 'animal', 'preta', 'naraka', 'nagato', 'konan',
    'tobi', 'obito', 'black-zetsu', 'white-zetsu', 'enel', 'temari', 'kankuro', 'chiyo', 'ebizo', 'baki',
    'gaara', 'jiraiya', 'sasori', 'nagato-hurt',
  ]
  assert.deepEqual(Object.keys(designs).sort(), expected.sort())
  assert.equal(new Set(paths.map(d => d.id)).size, 6)
  assert.equal(designs['mahito-coat'].cm, designs.mahito.cm)
  assert.equal(designs.tobi.cm, designs.obito.cm)
  assert.equal(designs.sasori.cm, designs['sasori-core'].cm)
  assert.equal(designs.nagato.cm, designs['nagato-hurt'].cm)
  assert.throws(() => chapterModel('__proto__'), RangeError)
})

test('Encounter rigs deform in motion, meet the ground and fit the close-detail budget', () => {
  for (const [id, design] of Object.entries(designs)) {
    const model = chapterModel(id)
    const mesh = model.actor.getObjectByName('Costume')
    assert.ok(model.triangles <= 81000 && model.triangles > 8000, id + ' ' + model.triangles)
    const { geometry, skeleton } = mesh
    const { skinWeight, skinIndex, position } = geometry.attributes
    assert.ok(geometry.index.array.every(i => i >= 0 && i < position.count), id)
    for (const a of Object.values(geometry.attributes)) {
      assert.equal(a.count, position.count, id)
      assert.ok(a.array.every(Number.isFinite), id)
    }
    assert.ok(skinIndex.array.every(i => i < skeleton.bones.length), id)
    for (let j = 0; j < skinWeight.count; j++) {
      const sum = skinWeight.getX(j) + skinWeight.getY(j) + skinWeight.getZ(j) + skinWeight.getW(j)
      if (Math.abs(sum - 1) > 1e-5) assert.fail(id + ' vertex ' + j + ' sums to ' + sum)
    }
    model.actor.updateMatrixWorld(true)
    mesh.computeBoundingBox()
    assert.ok(Math.abs(mesh.boundingBox.min.y * model.size) < 0.013, id)
    const eyes = model.rig.head.localToWorld(model.eyeOffset.clone()).y
    assert.ok(Math.abs(eyes - model.eye) < 0.053, id)
    if (design.seated) assert.ok(eyes > 1.09 && eyes < 1.31, id)
    model.expression?.focus(true)
    for (let i = 0; i < 20; i++) {
      model.animate(1 / 60, design.seated ? 0 : 4.5, false)
      model.expression?.articulate?.(i / 60, 0.14, 0.2)
    }
    model.actor.updateMatrixWorld(true)
    assert.ok(skeleton.bones.every(b => b.matrixWorld.elements.every(Number.isFinite)), id)
    const ext = model.rig.attachments
    if (id === 'konan' || id === 'sasori-core') assert.equal(ext.length, 2)
    if (id === 'asura') assert.equal(ext.length, 4)
    if (id === 'tobi') assert.equal(model.rig.jaw, null)
    if (id === 'obito') assert.ok(model.rig.jaw)
    model.dispose()
    assert.equal(model.actor.parent, null)
  }
})
