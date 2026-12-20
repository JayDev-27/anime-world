import assert from 'node:assert/strict'
import test from 'node:test'
import { beats, journal, ringIds, uniqueRings } from '../src/story/quest.js'
import { encounter } from '../src/story/battle.js'
import { performer, perform } from '../src/world/naruto/character/ensemble.js'
const start = (data = null) => {
  let record = JSON.stringify(data)
  const storage = {
    getItem: () => record,
    setItem: (k, v) => {
      record = v
    },
  }
  return () => journal(storage, 'female')
}
test('the duel leads to two rewards, then a separate ring assignment and one-time side missions', () => {
  const load = start()
  const log = load()
  for (const beat of beats) {
    if (beat.id === 'duel') assert.deepEqual(load().data.bonds, {})
    if (beat.id === 'unlocks')
      assert.deepEqual(load().data.bonds, { naruto: 2, annie: 2, sakura: 1, kakashi: 1 })
    log.advance(beat.id)
  }
  for (const id of ['sakura', 'sasuke', 'kakashi', 'itachi']) {
    for (let i = 0; i < 6; i++) log.bond(id)
    assert.equal(log.activate(id, 0), false)
  }
  assert.equal(log.investigate('cemetery'), false)
  for (const site of ['clan', 'cemetery', 'field', 'swing']) {
    assert.ok(log.investigate(site))
    assert.equal(load().investigate(site), false)
  }
  assert.deepEqual(Object.values(log.data.bonds), [2, 2, 2, 2, 2, 2])
  assert.ok(log.activate('annie', 20))
  assert.equal(load().activate('naruto', 100), false)
  assert.equal(load().expire(30020), true)
})
test('both leads reach a single ring and invalid ring IDs cannot complete the ten', () => {
  for (const clue of ['river', 'memorial']) {
    const load = start({ version: 2, step: 'explore' })
    assert.equal(load().investigate('forest-road'), false)
    assert.ok(load().investigate(clue))
    assert.equal(load().investigate(clue), false)
    assert.ok(load().investigate('forest-road'))
    assert.equal(load().investigate('forest-road'), false)
    assert.deepEqual(load().data.rings, ['leaf'])
  }
  assert.equal(uniqueRings([...ringIds.slice(1), 'bad', 'realm-2']).length, 9)
  assert.deepEqual(uniqueRings([...ringIds].reverse()), ringIds)
})
test('pre-episode exploration retains earned affinity and can rejoin at the expanded questioning', () => {
  const load = start({ version: 1, step: 'explore', bonds: { kakashi: 3 } })
  assert.ok(load().resume())
  const save = load()
  assert.equal(save.data.step, 'face-0')
  while (save.advance(save.data.step)) assert.ok(save.saved)
  assert.equal(load().data.bonds.kakashi, 3)
})
test('boss rejects early hits, exposes a weak point and lets the player finish without a kill', () => {
  const fight = encounter('titan')
  const { state: s } = fight
  fight.act('art')
  assert.equal(s.hp, s.max)
  const keys = new Set(['KeyW', 'KeyF'])
  for (let i = 0; i < 1800 && !s.done; i++) {
    fight.step(1 / 60, keys)
    if (fight.weak() && i % 21 === 0) fight.act('attack')
  }
  assert.ok(s.done)
  assert.equal(s.health, 100)
  assert.ok(s.goals.has('combo'))
})
test('a lost battle is retryable and dodge evades a timed hit', () => {
  const fight = encounter('titan')
  for (let i = 0; i < 300; i++) fight.step(0.1, new Set())
  assert.ok(fight.state.failed)
  const retry = encounter('titan')
  for (let i = 0; i < 15; i++) retry.step(0.1, new Set())
  retry.act('dodge')
  retry.step(0.1, new Set())
  assert.equal(retry.state.health, 100)
})
test('the witness responds to the testimony cue and mouth settles during silence', () => {
  const model = performer('Hinata')
  const cue = { age: 0.24, speaker: 'Hinata', line: 'Confirmed', beat: { id: 'witness' } }
  for (let i = 0; i < 15; i++) {
    model.animate(1 / 60)
    perform(model, i / 60, cue)
  }
  const lips = model.actor.getObjectByName('lips')
  assert.ok(lips.scale.y > 0.35)
  assert.ok(model.rig.head.rotation.x > 0.1)
  for (let i = 0; i < 45; i++) perform(model, 1, { ...cue, speaker: 'MC' })
  assert.ok(lips.scale.y < 0.14)
  model.dispose()
})
