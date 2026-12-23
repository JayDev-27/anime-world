import { loadRig } from '../scripts/headless-models.mjs'
import { URLSearchParams } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { realms, destinations, passageURL, crosses } from '../src/shared/realm-path.js'
import { arch } from '../src/shared/realm-arch.js'
import { wayfarer } from '../src/world/naruto/character/wayfarer.js'
import { Box3 } from 'three'

await Promise.all(['male', 'female'].map(loadRig))

test('every open gate can reach every other stop with either traveler', () => {
  assert.equal(destinations('leaf')[0], 'ocean')
  assert.equal(destinations('water')[0], 'sand')
  for (const key of Object.keys(realms)) {
    const next = destinations(key)
    assert.deepEqual(new Set(next), new Set(Object.keys(realms).filter((id) => id !== key)))
    for (const dst of next)
      for (const slot of ['male', 'female']) {
        const q = new URLSearchParams(passageURL(dst, slot))
        assert.equal(q.get('gate'), dst)
        assert.equal(q.get('traveler'), slot)
        assert.ok(!q.has('resume'))
        assert.equal(q.has('play'), dst === 'leaf')
      }
  }
  assert.throws(() => passageURL('constructor', 'male'), RangeError)
})
test('the plane accepts real crossings and rejects side passes, flight and warps', () => {
  const point = (z, x = 0, y = 0) => ({ x, y, z })
  assert.ok(crosses(point(-0.5), point(0.25)))
  assert.ok(crosses(point(0.5), point(0)))
  assert.ok(!crosses(point(0), point(-0.5)))
  assert.ok(!crosses(null, point(0)))
  assert.ok(!crosses(point(1), point(0.5)))
  assert.ok(!crosses(point(-0.5, 2.9), point(0.3, 2.9)))
  assert.ok(!crosses(point(-0.5, 0, 5), point(0.5, 0, 5)))
  assert.ok(!crosses(point(6), point(-0.1)))
})
test('seven gate motifs share a bounded batch count and finite geometry', () => {
  for (const id of Object.keys(realms)) {
    const gate = arch(id)
    gate.select(destinations(id)[0])
    gate.tick(5, 20, false)
    let draws = 0
    gate.root.traverse((o) => {
      if (!o.geometry) return
      draws++
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
      o.geometry.dispose()
      o.material.dispose()
    })
    assert.equal(draws, 6)
  }
})
test('V2 traveler silhouettes retain ground contact and a finite pose during travel', () => {
  for (const slot of ['male', 'female']) {
    const hero = wayfarer(slot)
    assert.ok(hero.actor.getObjectByProperty('isSkinnedMesh', true))
    const bounds = new Box3().setFromObject(hero.actor, true)
    assert.ok(Math.abs(bounds.min.y) < 0.04)
    assert.ok(bounds.max.y > 1.65 && bounds.max.y < 1.9)
    for (let i = 0; i < 90; i++) hero.animate(1 / 60, 5, i > 60, -1, { water: { damp: 0.3 } })
    hero.actor.updateMatrixWorld()
    hero.actor.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
})
