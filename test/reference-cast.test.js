import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { galleries, loadCast } from '../src/shared/cast/roster.js'
import { realms } from '../src/shared/realm-path.js'
import templates from '../src/shared/cast/morphora.json' with { type: 'json' }

const referenceRoot = 'references/Character-References/'
const roster = [
  // Realm order, internal key, individual designs, equipment or body variants.
  [15, 'academy', 8, 0],
  [14, 'frieren', 8, 0],
  [13, 'tempest', 8, 1],
  [12, 'alchemy', 8, 0],
  [11, 'ghoul', 8, 1],
  [10, 'titan', 9, 1],
  [9, 'dragon', 8, 0],
  [8, 'chainsaw', 9, 2],
  [7, 'solo', 8, 2],
  [6, 'jjk', 10, 2],
  [5, 'bleach', 12, 3],
  [4, 'clover', 10, 5],
  [2, 'water', 10, 6],
  [1, 'leaf', 11, 6],
]
test('the character viewer starts with the newest realm, without changing the campaign', async () => {
  assert.deepEqual(galleries.map(({ number, id }) => [number, id]), roster.map(([n, id]) => [n, id]))
  await assert.rejects(loadCast('never-a-realm'), RangeError)
  const ids = new Set()
  const forms = new Set()
  for (const [, realm, count, alts] of roster) {
    assert.ok(realms[realm])
    const library = await loadCast(realm)
    assert.equal(library.cast.length, count)
    assert.equal(library.cast.filter((d) => d.alternate).length, alts, realm)
    assert.throws(() => library.create('never-a-character'), RangeError)
    for (const d of library.cast) {
      assert.match(d.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      assert.ok(!ids.has(d.id), d.id)
      ids.add(d.id)
      assert.ok(d.name && d.role && d.cm > 0)
      if (d.alternate) {
        assert.match(d.alternate.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        assert.ok(!forms.has(d.alternate.id))
        forms.add(d.alternate.id)
      }
    }
  }
  assert.equal(ids.size, 127)
  assert.equal(forms.size, 29)
  assert.equal(new Set([...ids, ...forms]).size, 156)
})

test('Morphora extraction has two different complete finger poses and valid indices', () => {
  for (const { hand, hip, knee, ankle, shoulder, eye } of Object.values(templates)) {
    assert.ok(eye > shoulder && shoulder > hip && hip > knee && knee > ankle)
    assert.notDeepEqual(hand.open, hand.grip)
    assert.equal(hand.open.length, hand.grip.length)
    assert.equal(hand.indices.length % 3, 0)
    assert.ok(hand.indices.length > 500)
    assert.ok(hand.indices.every((n) => n >= 0 && 3 * n < hand.open.length))
  }
})

// A developer with the supplied, untracked archive can also check the exact order.
for (const [n, realm] of roster) {
  test('reference archive order for ' + realm, { skip: !existsSync(referenceRoot) }, async () => {
    const dir = readdirSync(referenceRoot).find((f) => Number(f.slice(0, 2)) === n)
    const names = readdirSync(referenceRoot + dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort().map((entry) => entry.slice(3))
    // The supplied captain GLB and Reze's views inside the Makima/Aki
    // packs have no independent numbered folders in the original archive.
    if (realm === 'water') names.unshift('Monkey D. Luffy')
    if (realm === 'chainsaw' && !names.includes('Reze')) names.push('Reze')
    // Sand/Rain sources and a second figure within the Rock Lee archive.
    if (realm === 'leaf') names.push('Obito Uchiha', 'Kimimaro', 'Kabuto Yakushi')
    const { cast } = await loadCast(realm)
    assert.deepEqual(cast.map(({ name }) => name), names)
  })

  test(realm + ' forms retain the source identity with independently disposable rigs', async () => {
    const { cast, create } = await loadCast(realm)
    for (const d of cast) {
      if (!d.alternate) {
        assert.throws(() => create(d.id, true), /Unknown form/)
        continue
      }
      const one = create(d.id), other = create(d.id, true)
      assert.equal(other.name, one.name)
      assert.notEqual(one.id, other.id)
      assert.equal(other.cm, d.alternate.cm)
      const main = one.actor.getObjectByName('Costume')
      const alt = other.actor.getObjectByName('Costume')
      assert.notEqual(main.geometry, alt.geometry)
      assert.notEqual(main.skeleton, alt.skeleton)
      assert.ok(other.triangles > 1000 && other.triangles < 85000, other.id)
      one.dispose()
      for (const clip of [0, 1, 2, 0]) {
        for (let i = 0; i < 32; i++) other.animate(1 / 60, 0, false, clip)
        other.actor.updateMatrixWorld(true)
        alt.computeBoundingBox()
        assert.ok(alt.boundingBox.min.toArray().every(Number.isFinite))
        assert.ok(alt.boundingBox.max.toArray().every(Number.isFinite))
      }
      other.dispose()
    }
  })

  test(realm + ' models keep their proportions, skin weights and poses through a return trip', async () => {
    const { cast, create } = await loadCast(realm)
    for (const d of cast) {
      const m = create(d.id)
      const { actor, rig } = m
      const skin = actor.getObjectByName('Costume')
      const outline = actor.getObjectByName('Ink')
      assert.ok(skin.isSkinnedMesh && skin.skeleton === outline.skeleton, d.id)
      assert.equal(skin.geometry, outline.geometry)
      assert.ok(m.triangles > 2500 && m.triangles < 85000, d.id + ' triangle budget')
      assert.equal(actor.scale.x, d.cm / 172)
      assert.ok(m.eye > 0 && m.eye <= d.cm / 100)
      assert.equal(rig.limbs.length, 2)
      const g = skin.geometry
      assert.ok(g.index.array.every((i) => i < g.attributes.position.count))
      for (const [key, attribute] of Object.entries(g.attributes)) {
        assert.ok(attribute.array.every(Number.isFinite), d.id + ' ' + key)
        assert.equal(attribute.count, g.attributes.position.count)
      }
      assert.ok(g.attributes.skinIndex.array.every((n) => n < skin.skeleton.bones.length), d.id)
      const weights = g.attributes.skinWeight.array
      for (let i = 0; i < weights.length; i += 4) {
        const sum = weights[i] + weights[i + 1] + weights[i + 2] + weights[i + 3]
        if (Math.abs(sum - 1) > 0.00001) assert.fail(d.id + ' lost skin binding')
      }
      actor.updateMatrixWorld(true)
      skin.computeBoundingBox()
      assert.ok(Math.abs(skin.boundingBox.min.y) < 0.03, d.id + ' rest sole ' + skin.boundingBox.min.y)
      for (const clip of [1, 2, 0]) {
        for (let j = 0; j < 25; j++) m.animate(1 / 60, 0, false, clip)
        actor.updateMatrixWorld(true)
        assert.ok(skin.skeleton.bones.every((b) => b.matrixWorld.elements.every(Number.isFinite)))
      }
      m.distance(true, false)
      assert.ok(!outline.visible && !skin.castShadow)
      m.distance(false)
      assert.ok(outline.visible && skin.castShadow)
      let disposed = 0
      skin.skeleton.computeBoneTexture()
      for (const resource of [g, skin.skeleton.boneTexture, skin.material, outline.material])
        resource.addEventListener('dispose', () => disposed++)
      m.dispose()
      assert.equal(disposed, 4)
    }
  })
}
