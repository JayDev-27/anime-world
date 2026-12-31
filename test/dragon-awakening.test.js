import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { loadCast } from '../src/shared/cast/roster.js'
import { prepareFighter, fighterModel } from '../src/shared/cast/playable.js'
import { mounted, mount } from '../src/shared/cast/anchors.js'
import { ultraInstinct } from '../src/world/dragon-ball/character/awakening.js'

const id = 'son-goku'
const gallery = await loadCast('dragon')
await prepareFighter(id)

for (const field of [true, false]) {
  test('Ultra Instinct returns the ' + (field ? 'mounted' : 'gallery') + ' fighter to his original skin', () => {
    const model = field ? fighterModel(id) : gallery.create(id)
    const { actor } = model
    const root = new Group()
    root.add(actor)
    const detach = mount(root, model)
    root.position.set(-14, 6, 78)
    root.rotation.y = 2
    model.animate(0.37, 1, false)
    const mesh = actor.getObjectByName('Costume')
    const ink = actor.getObjectByName('Ink')
    const original = mesh.geometry
    const base = original.attributes.position.array.slice()
    for (let cycle = 0; cycle < 2; cycle++) {
      const form = ultraInstinct(field ? mounted(root) : model)
      const g = mesh.geometry
      assert.equal(ink.geometry, g)
      assert.notEqual(g, original)
      assert.ok(g.boundingBox.max.y > original.boundingBox.max.y + 0.04)
      assert.ok(g.boundingBox.max.x < 0.4 && g.boundingBox.min.z > -0.35)
      const { position, color, uv, skinIndex } = g.attributes
      const rest = position.array.slice()
      for (let slot = -1; slot <= 4; slot++) form.update(slot + 2, 0.1, slot, 0.5)
      let moving = 0, silver = 0, chest = 0
      for (let i = 0; i < position.count; i++) {
        if (position.getY(i) !== rest[3 * i + 1]) {
          moving++
          assert.ok(uv.getX(i) < 0)
        }
        if (uv.getX(i) < 0 && color.getZ(i) > 0.6 && color.getX(i) > 0.34) silver++
        if (i >= base.length / 3 && mesh.skeleton.bones[skinIndex.getX(i)] === model.rig.body) {
          assert.ok(position.getY(i) > 0.94 && position.getY(i) < 1.45)
          chest++
        }
      }
      assert.ok(moving > 500 && silver > 500 && chest > 500)
      assert.ok(position.array.every(Number.isFinite))
      let disposed = 0
      g.addEventListener('dispose', () => disposed++)
      form.dispose()
      form.dispose()
      assert.equal(disposed, 1)
      assert.equal(mesh.geometry, original)
      assert.equal(ink.geometry, original)
      assert.deepEqual(original.attributes.position.array, base)
    }
    detach()
    model.dispose()
  })
}
