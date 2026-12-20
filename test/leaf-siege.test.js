import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance,
  clearGround,
  cycle,
  duel,
  invoke,
  target,
} from '../src/world/naruto/character/duel.js'
import { blossomSpray } from '../src/world/naruto/maps/blossoms.js'
import { wardHouse } from '../src/world/naruto/maps/ward.js'
import * as T from 'three'

test('fire primes a single storm strike, removing both footprints and interrupting attacks', () => {
  const s = duel()
  assert.equal(clearGround(s, -5, -6), false)
  assert.ok(invoke(s, 1))
  assert.equal(invoke(s, 2), false)
  advance(s, 1.3)
  assert.ok(s.cloud > 0)
  assert.equal(invoke(s, 1), false)
  assert.ok(invoke(s, 2))
  advance(s, 0.65)
  assert.equal(s.cloud, 0)
  assert.equal(s.boss.hp, 163)
  assert.equal(s.events.filter((e) => e.kind === 'collapse').length, 2)
  assert.equal(clearGround(s, -5, -6), true)
  assert.ok(s.stun > 0)
  advance(s, 0.1)
  assert.deepEqual(s.events, [])
  assert.ok(duel().wards.every((w) => w.hp === 58))
})
test('targeting cycles only through standing wards and the boss', () => {
  const s = duel()
  cycle(s)
  assert.equal(target(s), s.wards[0])
  s.wards[1].hp = 0
  cycle(s)
  assert.equal(target(s), s.boss)
  invoke(s, 3)
  advance(s, 1.8)
  assert.equal(s.wards[0].hp, 0)
  assert.equal(invoke(s, 3), false)
})
test('warnings lock the location, jump and strafe dodge, inactivity loses', () => {
  for (const mode of ['idle', 'jump', 'move']) {
    const s = duel()
    advance(s, 3.05)
    assert.ok(s.warning)
    advance(s, 0.48, { jump: mode === 'jump', x: mode === 'move' ? 1 : 0 })
    assert.equal(s.player.hp, mode === 'idle' ? 81 : 100)
    advance(s, 25)
    assert.equal(s.result, 'Defeat')
    assert.equal(invoke(s, 0), false)
  }
})
test('elemental traits are distinct and combat resolves at fast and slow frame intervals', () => {
  const ids = ['naruto', 'sasuke', 'kakashi', 'sakura', 'itachi']
  assert.equal(new Set(ids.map((id) => duel(id).skills[0].trait)).size, 5)
  for (const id of ids) {
    const s = duel(id)
    s.player.hp = 60
    invoke(s, 0)
    advance(s, 0.8)
    if (id === 'sakura') assert.equal(s.player.hp, 67)
    if (id === 'itachi') assert.ok(s.scorch > 0)
    if (id === 'kakashi') assert.ok(s.wards.every((w) => w.hp < 58))
  }
  for (const hz of [15, 60, 120]) {
    const s = duel()
    for (const i of [1, 2, 3, 0, 0, 0, 0, 0]) {
      invoke(s, i)
      for (let j = 0; j < Math.ceil(1.8 * hz); j++) advance(s, 1 / hz)
    }
    assert.equal(s.result, 'Victory')
    assert.equal(s.boss.hp, 0)
  }
})
test('collapse settles to stable instance matrices and restores on replay', () => {
  const root = new T.Group(),
    mat = new T.MeshBasicMaterial()
  const step = wardHouse(root, 5, { wood: mat, plaster: mat, tile: mat, rock: mat })
  const batch = root.children[0].children.find((m) => m.isInstancedMesh)
  step(0, 58)
  const original = batch.instanceMatrix.array.slice()
  step(1, 0)
  assert.notDeepEqual(batch.instanceMatrix.array, original)
  step(2.2, 0)
  const revision = batch.instanceMatrix.version
  step(4, 0)
  assert.equal(batch.instanceMatrix.version, revision)
  step(0, 58)
  assert.deepEqual(batch.instanceMatrix.array, original)
})
test('flower sprays are deterministic and have finite unit normals', () => {
  const a = blossomSpray(),
    b = blossomSpray()
  assert.deepEqual(a.attributes.position.array, b.attributes.position.array)
  const normal = new T.Vector3()
  for (let i = 0; i < a.attributes.normal.count; i++)
    assert.ok(normal.fromBufferAttribute(a.attributes.normal, i).length() > 0.99)
  a.dispose()
  b.dispose()
})

test('scarab absorbs damage while kite adds damage over time', () => {
  const shield = duel('reed')
  const fire = duel('gale')
  for (const s of [shield, fire]) {
    invoke(s, 3)
    advance(s, 2)
  }
  assert.equal(shield.shield, 15)
  assert.ok(fire.boss.hp < shield.boss.hp)
  advance(shield, 4)
  assert.equal(shield.player.hp, 96)
  assert.equal(shield.shield, 0)
})
