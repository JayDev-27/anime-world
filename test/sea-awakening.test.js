import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3, Color } from 'three'
import { loadCast } from '../src/shared/cast/roster.js'
import { mount } from '../src/shared/cast/anchors.js'
import { prepareFighter, fighterModel } from '../src/shared/cast/playable.js'
import { gearFive } from '../src/world/one-piece/character/awakening.js'
import fit from '../src/world/one-piece/character/captain-fit.json' with { type: 'json' }

const id = 'monkey-d-luffy'
const gallery = await loadCast('water')
await prepareFighter(id)

for (const field of [false, true])
  test('the awakened captain fits the ' + (field ? 'mounted travel' : 'gallery') + ' rig', () => {
    const model = field ? fighterModel(id) : gallery.create(id)
    const { actor, rig } = model
    const root = field ? new Group() : actor
    const detach = field && mount(root, model)
    if (field) root.add(actor)
    const body = actor.getObjectByName('Costume')
    const ink = actor.getObjectByName('Ink')
    const base = body.geometry
    const rawColor = base.attributes.color.array.slice()
    const form = gearFive(root)
    try {
      assert.notEqual(base, body.geometry)
      assert.equal(body.geometry, ink.geometry)
      const { color, position, skinIndex } = body.geometry.attributes
      const old = base.attributes
      const before = new Color()
      const after = new Color()
      let brim = 0,
        jacket = 0,
        sash = 0,
        scar = 0
      for (let i = 0; i < position.count; i++) {
        before.fromBufferAttribute(old.color, i)
        after.fromBufferAttribute(color, i)
        const bone = body.skeleton.bones[old.skinIndex.getX(i)]
        if (bone === rig.head && body.skeleton.bones[skinIndex.getX(i)] === rig.body) {
          assert.ok(position.getZ(i) < -0.13 && position.getY(i) < 1.51)
          assert.ok(before.equals(after))
          brim++
        }
        if (bone === rig.body && before.getHex() === 0xd92432) {
          assert.ok(after.b > 0.68 && after.g > 0.63)
          jacket++
        }
        if (bone === rig.hip && before.getHex() === 0xffbf2a) {
          assert.ok(after.b > after.r && after.r > after.g)
          sash++
        }
        if (bone === rig.body && before.getHex() === 0xbd5142) {
          assert.ok(after.equals(before))
          scar++
        }
      }
      assert.equal(brim, fit.hat.vertices.length / 2 + 76 * 8)
      assert.ok(jacket > 100 && sash > 100 && scar > 100)
      const locks = actor.getObjectByName('Gear 5 · crown')
      const clouds = actor.getObjectsByProperty('name', 'Gear 5 · mantle')
      assert.equal(locks.parent, rig.head)
      assert.equal(clouds.length, 2)
      assert.equal(clouds[0].geometry, clouds[1].geometry)
      const heights = new Set()
      for (let slot = -1; slot <= 4; slot++) {
        model.animate(0.02, 3)
        form.update(1, 0.02, slot, 0.5)
        heights.add(clouds[0].position.y)
        root.updateMatrixWorld(true)
        for (const mesh of [locks, ...clouds]) {
          assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
          assert.ok(mesh.matrixWorld.elements.every(Number.isFinite))
        }
        assert.ok(
          rig.limbs.every((l) =>
            l.held.getWorldPosition(new Vector3()).toArray().every(Number.isFinite),
          ),
        )
      }
      assert.equal(heights.size, 6)
      let freed = 0
      for (const resource of [
        locks.material,
        locks.geometry,
        clouds[0].geometry,
        body.geometry,
      ])
        resource.addEventListener('dispose', () => freed++)
      form.dispose()
      form.dispose()
      assert.equal(freed, 4)
      assert.equal(body.geometry, base)
      assert.equal(ink.geometry, base)
      assert.deepEqual(rawColor, base.attributes.color.array)
      assert.equal(locks.parent, null)
      assert.ok(clouds.every((c) => !c.parent))
    } finally {
      form.dispose()
      if (detach) detach()
      model.dispose()
    }
  })

test('rapid reactivation cannot remove a newer form or affect an independent captain', () => {
  const a = gallery.create(id)
  const b = gallery.create(id)
  const original = a.actor.getObjectByName('Costume').geometry
  const other = b.actor.getObjectByName('Costume').geometry
  assert.equal(gearFive(new Group()), undefined)
  const first = gearFive(a.actor)
  const next = gearFive(a.actor)
  first.update(0.2, 0.1, 4, 0.5)
  first.dispose()
  assert.equal(a.actor.getObjectsByProperty('name', 'Gear 5 · crown').length, 1)
  assert.equal(b.actor.getObjectByName('Costume').geometry, other)
  assert.notEqual(a.actor.getObjectByName('Costume').geometry, original)
  next.dispose()
  assert.equal(a.actor.getObjectByName('Costume').geometry, original)
  a.dispose()
  b.dispose()
})
