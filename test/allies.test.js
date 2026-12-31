import test from 'node:test'
import assert from 'node:assert/strict'
import {
  activeAlly,
  allies,
  cleanParty,
  party,
  placed,
  setAlly,
  setParty,
  travelers,
  unlocked,
} from '../src/shared/allies.js'
import { fighters } from '../src/shared/cast/techniques.js'
import { leaveRealm } from '../src/shared/realm-life.js'
import { trackCampaign } from '../src/story/record.ts'

const save =
  (male = {}, female = {}) =>
  (id) => ({
    data: { bonds: id === 'male' ? male : female },
  })

test('everyone is free to play outside the story', () => {
  assert.deepEqual([...unlocked(save())].sort(), allies.map((a) => a.id).sort())
  for (const { id } of allies) {
    setAlly(id)
    assert.equal(activeAlly(), id)
  }
  setAlly('nobody')
  assert.equal(activeAlly(), null)
})
test('the story decides who can be played in the story', () => {
  const open = (read) => [...unlocked(read, true)].sort()
  assert.deepEqual(open(save()), [])
  assert.deepEqual(open(save({ naruto: 2, sakura: 1 })), ['naruto'])
  assert.deepEqual(open(save({ naruto: 2 }, { itachi: 3 })), ['itachi', 'naruto'])
  assert.deepEqual(
    open(() => {
      throw new Error('blocked')
    }),
    [],
  )
})
test('the campaign locks people and hands them back when it ends', () => {
  setParty(['itachi', 'kakashi'])
  setAlly('kakashi')
  const book = { data: { step: 'training', bonds: { naruto: 2 } } }
  trackCampaign('male', book)
  assert.equal(activeAlly(), null)
  assert.ok(party().includes('naruto') && !party().includes('itachi'))
  assert.deepEqual(setParty(['kakashi', 'female']), ['female'])
  // The ring search after the episode is free play.
  book.data.step = 'explore'
  assert.equal(activeAlly(), 'kakashi')
  assert.ok(party().includes('itachi'))
  book.data.step = 'training'
  globalThis.document = {}
  globalThis.window = new globalThis.EventTarget()
  leaveRealm()
  delete globalThis.document
  delete globalThis.window
  assert.equal(activeAlly(), 'kakashi')
  setAlly(null)
})
test('every ally says who they are and how they join', () => {
  const original = [...travelers, ...allies.filter((a) => !a.realm)]
  assert.equal(new Set(original.map((a) => a.id)).size, 20)
  assert.equal(fighters.length, 129)
  assert.deepEqual(allies.filter((a) => a.realm), fighters)
  assert.equal(new Set([...travelers, ...allies].map((a) => a.id)).size, 20 + fighters.length)
  for (const a of allies)
    for (const k of ['name', 'home', 'note', 'hint', 'skill']) assert.ok(a[k], a.id + ' ' + k)
})
test('a party holds one to four people who are free to join', () => {
  const open = ['naruto', 'annie', 'sasuke-uchiha', 'kakashi']
  assert.deepEqual(cleanParty(null, []), ['male', 'female'])
  assert.deepEqual(cleanParty(null, open), ['male', 'female', 'naruto', 'annie'])
  // Neither traveler has to come along.
  assert.deepEqual(cleanParty(open, open), open)
  assert.deepEqual(cleanParty(['itachi', 'naruto', 'naruto', 'nobody'], open), ['naruto'])
  assert.deepEqual(cleanParty(['itachi'], open), ['male', 'female', 'naruto', 'annie'])
  assert.equal(cleanParty(['male', 'female', ...open], open).length, 4)
})
test('a phone shows and picks two people', () => {
  const open = ['naruto', 'annie', 'sasuke-uchiha', 'kakashi']
  assert.deepEqual(cleanParty(null, open, 2), ['male', 'female'])
  assert.deepEqual(cleanParty(['sasuke-uchiha', 'kakashi', 'naruto'], open, 2), ['sasuke-uchiha', 'kakashi'])
  assert.deepEqual(placed(['a', 'b'], 'c', 3, 2), ['a', 'c'])
  assert.deepEqual(placed(['a'], 'b', 1, 2), ['a', 'b'])
})
test('placing someone in a slot swaps, replaces or fills it', () => {
  assert.deepEqual(placed(['a', 'b', 'c', 'd'], 'e', 1), ['a', 'e', 'c', 'd'])
  assert.deepEqual(placed(['a', 'b', 'c', 'd'], 'd', 0), ['d', 'b', 'c', 'a'])
  assert.deepEqual(placed(['a', 'b'], 'c', 3), ['a', 'b', 'c'])
  assert.deepEqual(placed(['a', 'b'], 'a', 3), ['b', 'a'])
  assert.deepEqual(placed(['a'], 'a', 0), ['a'])
})
test('a saved party never contains someone unknown', () => {
  assert.deepEqual(setParty(['nobody', 'female']), ['female'])
  assert.deepEqual(party(), ['female'])
  setParty([])
})

test('a single Sasuke keeps his party slot, story bond and active session', () => {
  assert.deepEqual(allies.filter(a => a.name.startsWith('Sasuke')).map(a => a.id), ['sasuke-uchiha'])
  const open = unlocked(save({ sasuke: 2 }), true)
  assert.deepEqual([...open], ['sasuke-uchiha'])
  assert.deepEqual(cleanParty(['sasuke', 'sasuke-uchiha', 'male'], open), ['sasuke-uchiha', 'male'])
  assert.deepEqual(cleanParty(['sasuke', 'female'], unlocked(save({ sasuke: 1 }), true)), ['female'])
  assert.equal(setAlly('sasuke'), 'sasuke-uchiha')
  assert.equal(activeAlly(), 'sasuke-uchiha')
  setAlly(null)
})
