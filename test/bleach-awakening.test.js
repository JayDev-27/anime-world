import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCast } from '../src/shared/cast/roster.js'
import { mounted } from '../src/shared/cast/anchors.js'
import { finalGetsuga } from '../src/world/bleach/character/awakening.js'

test('Final Getsuga follows the live skin and restores both passes and the blade', async () => {
  const library = await loadCast('bleach')
  const model = library.create('ichigo-kurosaki', false, true)
  const { actor, tip, rig } = model
  const body = actor.getObjectByName('Costume')
  const ink = actor.getObjectByName('Ink')
  const original = body.geometry
  const source = original.attributes.position.array.slice()
  let bind
  for (const x of [0, -170]) {
    actor.position.set(x, x ? 55 : 0, x ? 308 : 0)
    actor.rotation.y = x / 35
    rig.head.rotation.y = x / 322
    rig.limbs[0].arm.rotation.x = x / 100
    const form = finalGetsuga(mounted(actor))
    const g = body.geometry
    assert.equal(ink.geometry, g)
    assert.notEqual(g, original)
    assert.equal(model.tip, undefined)
    assert.ok(g.index.count / 3 < 81000)
    const { position, skinWeight, skinIndex, uv } = g.attributes
    if (bind) assert.deepEqual(position.array, bind)
    bind = position.array.slice()
    let face = 0, trailing = 0
    for (let i = 0; i < position.count; i++) {
      if (uv.getX(i) > 0) face++
      if (uv.getX(i) < -1 && position.getY(i) < 0.9) trailing++
      const sum = skinWeight.getX(i) + skinWeight.getY(i) + skinWeight.getZ(i) + skinWeight.getW(i)
      assert.ok(Math.abs(sum - 1) < 1e-5)
      assert.ok(!rig.limbs.some((l) => l.held === body.skeleton.bones[skinIndex.getX(i)]))
    }
    assert.ok(face > 1000 && trailing > 100)
    for (let slot = -1; slot <= 4; slot++) {
      form.update(slot + 2, 1 / 30, slot, 0.5)
      assert.ok(position.array.every(Number.isFinite))
      assert.notDeepEqual(position.array, bind)
    }
    let released = 0
    g.addEventListener('dispose', () => released++)
    form.dispose()
    form.dispose()
    assert.equal(released, 1)
    assert.equal(model.tip, tip)
    assert.equal(body.geometry, original)
    assert.equal(ink.geometry, original)
    assert.deepEqual(original.attributes.position.array, source)
  }
  model.dispose()
})
