import assert from 'node:assert/strict'
import test from 'node:test'
import { beats, chapter, dialogue, journal } from '../src/story/quest.js'
import { locomotion } from '../src/world/naruto/character/locomotion.js'
function memory() {
  const store = new Map()
  return { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) }
}
test('every beat reloads in order and plays the entire submitted script once', () => {
  const storage = memory(),
    lines = []
  for (const b of beats) {
    const save = journal(storage, 'male')
    assert.equal(save.data.step, b.id)
    if (b.line != null) lines.push(dialogue[chapter(save.index)][b.line])
    assert.equal(save.advance(b.id), b.id !== 'explore')
    assert.equal(save.advance(b.id), false)
  }
  assert.deepEqual(lines, dialogue.flat())
  assert.equal(lines.length, 49)
  assert.equal(journal(storage, 'female').data.step, 'wake')
})
test('Bookmark requires a bond, respects expiry across reload and never stacks forms', () => {
  const storage = memory(),
    save = journal(storage, 'male')
  assert.equal(save.activate('naruto', 0), false)
  for (const b of beats) save.advance(b.id)
  assert.equal(save.activate('sakura', 0), false)
  save.bond('sakura')
  assert.equal(save.activate('naruto', 0), true)
  const next = journal(storage, 'male')
  assert.equal(next.expire(29999), false)
  assert.equal(next.activate('sakura', 29999), false)
  assert.ok(next.expire(30000))
  assert.equal(next.activate('sakura', 39999), false)
  next.bond('sakura')
  assert.equal(next.activate('sakura', 40000), false)
  assert.ok(next.investigate('field'))
  next.bond('sakura')
  assert.ok(next.activate('sakura', 40000))
  assert.equal(next.data.until, 85000)
  assert.equal(next.data.bonds.sakura, 3)
})
test('failed writes leave the prior checkpoint intact', () => {
  const storage = memory(),
    save = journal(storage, 'male')
  save.advance('wake')
  storage.setItem = () => {
    throw Error('quota')
  }
  save.advance('investigate')
  assert.equal(save.saved, false)
  assert.equal(journal(storage, 'male').data.step, 'investigate')
})
test('borrowed movement skills revert without swapping the motor', () => {
  const m = locomotion()
  m.empower('sakura', false)
  m.jump()
  assert.ok(m.motion.vy > 9)
  m.reset()
  m.empower(null, false)
  m.jump()
  assert.equal(m.motion.vy, 7.1)
})
test('the numeric prototype checkpoint migrates to a durable story id', () => {
  const storage = memory()
  storage.setItem('aw:arrival:female', JSON.stringify({ version: 0, index: 6 }))
  assert.equal(journal(storage, 'female').data.step, 'approach')
  assert.equal(JSON.parse(storage.getItem('aw:arrival:female')).version, 2)
})
