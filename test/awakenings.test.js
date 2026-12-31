import { strict as assert } from 'node:assert'
import test from 'node:test'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { awakenings, awakeningClock, formsFor } from '../src/shared/combat/awakenings.js'
import { awakenedKits } from '../src/shared/combat/cast-kits.js'
import { kitFor, kits, moveOf } from '../src/shared/combat/kits.js'
import { lengthOf } from '../src/shared/combat/poses.js'
import { effects } from '../src/shared/combat/effects.js'
import { sounds } from '../src/shared/foley.js'
import { stage } from '../src/shared/combat/stage.js'
import { untilAborted } from '../src/shared/realm-life.js'

test('the full awakening table is reachable without extra party members or a fifth power', () => {
  const ids = new Set()
  const all = new Set()
  assert.equal(Object.keys(awakenedKits).length, 24)
  assert.equal(formsFor('male').length, 7)
  assert.equal(formsFor('female'), formsFor('male'))
  assert.equal(formsFor('naruto').length, 4)
  assert.equal(formsFor('sasuke-uchiha').length, 3)
  assert.equal(formsFor('kakashi').length, 2)
  assert.equal(formsFor('unknown').length, 0)
  for (const f of awakenings) {
    assert.ok(!ids.has(f.id))
    ids.add(f.id)
    const hero = f.hero === 'traveler' ? 'male' : f.hero
    assert.ok(kits[hero] && formsFor(hero).includes(f), f.name)
    assert.ok(f.seconds > 0 && f.seconds <= 30 && f.note)
    const kit = kitFor(hero, f)
    assert.equal(kit.length, 5)
    const wrong = hero === 'naruto' ? 'gaara' : 'naruto'
    assert.equal(kitFor(wrong, f), kits[wrong])
    if (!f.moves) continue
    assert.equal(new Set(kit.map(a => a.icon)).size, 5, f.id)
    assert.equal(new Set(kit.map(a => a.effect)).size, 5, f.id)
    for (const [slot, a] of kit.entries()) {
      assert.equal(a.formId, f.id)
      assert.ok(!all.has(a.id))
      all.add(a.id)
      assert.equal(a.slot, slot)
      assert.ok(a.icon.startsWith('M') && a.note && a.name, a.id)
      assert.ok(a.damage > 1 && a.radius > 0 && a.range > 0 && a.cool > 0, a.id)
      for (const key of a.sound) assert.ok(sounds.includes(key), key)
      assert.equal(typeof effects[a.id], 'function', a.id)
      const poses = slot ? [a.move] : a.move
      assert.ok(slot || poses.length >= 3)
      for (const [i, key] of poses.entries()) {
        assert.equal(moveOf(a, i), key)
        assert.ok(lengthOf(key) >= a.wind + a.fly, a.id)
      }
    }
  }
  assert.equal(all.size, 120)
})

test('only one timed form survives, and expiry waits for a committed attack', () => {
  const clock = awakeningClock()
  clock.wear('naruto')
  assert.ok(!clock.request(-1, 0, false))
  assert.ok(!clock.request(9, 0, false))
  assert.ok(clock.request(2, 0, false))
  assert.equal(clock.active.name, 'Kurama Chakra Mode')
  assert.equal(clock.remaining(4), 26)
  assert.ok(!clock.request(2, 4, false))
  assert.equal(clock.remaining(4), 26)
  assert.ok(!clock.request(3, 23, true))
  assert.equal(clock.mode, 2)
  assert.ok(clock.tick(24, false))
  assert.equal(clock.active.id, 'six-paths')
  assert.ok(!clock.tick(55, true))
  assert.equal(clock.active.id, 'six-paths')
  assert.equal(clock.remaining(55), 0)
  assert.ok(clock.tick(55.1, false))
  assert.equal(clock.mode, 0)
  clock.request(4, 61)
  clock.request(3, 62, true)
  clock.wear('kakashi')
  assert.ok(!clock.tick(64, false))
  assert.equal(clock.active, undefined)
  clock.request(2, 66)
  assert.equal(clock.active.id, 'azure-susanoo')
  assert.ok(clock.tick(300, false))
  assert.equal(clock.remaining(300), 0)
})

test('every awakening projects a finite effect through wind-up, impact and recovery', () => {
  const scope = new globalThis.AbortController()
  const scene = new Scene(), camera = new PerspectiveCamera()
  const fx = untilAborted(scope.signal, () => stage(scene, false))
  const root = scene.getObjectByName('Combat effects')
  const from = new Vector3(2, 1.3, -5)
  try {
    for (const kit of Object.values(awakenedKits)) {
      for (const a of kit) {
        for (const step of a.slot ? [0] : a.move.keys()) {
          const to = from.clone().add(new Vector3(1.42, 0.1, a.fly ? 8 : 1.26))
          const run = fx.play(a, { from, to, step, yaw: 0.41, floor: () => 1.3 })
          let visible = 0
          for (let i = 0; i < Math.ceil((run.end + 0.3) * 30); i++) {
            fx.draw(1 / 30, camera)
            for (const child of root.children) {
              if (!child.visible) continue
              visible++
              child.updateMatrix()
              assert.ok(child.matrix.elements.every(Number.isFinite), a.id + ' at ' + i)
            }
          }
          assert.ok(visible > 0, a.id)
          fx.clear()
          assert.equal(root.children.length, 0, a.id)
        }
      }
    }
  } finally {
    scope.abort()
  }
})
