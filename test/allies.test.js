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

const save =
  (male = {}, female = {}) =>
  (id) => ({
    data: { bonds: id === 'male' ? male : female },
  })

test('the story decides who can be played', () => {
  assert.deepEqual([...unlocked(save())], [])
  assert.deepEqual([...unlocked(save({ naruto: 2, sakura: 1 }))], ['naruto'])
  assert.deepEqual([...unlocked(save({ naruto: 2 }, { itachi: 3 }))].sort(), ['itachi', 'naruto'])
  assert.deepEqual(
    [
      ...unlocked(() => {
        throw new Error('blocked')
      }),
    ],
    [],
  )
})
test('a locked character cannot be played', () => {
  setAlly('kakashi')
  assert.equal(activeAlly(), null)
})
test('every ally says who they are and how they join', () => {
  assert.equal(new Set([...travelers, ...allies].map((a) => a.id)).size, 8)
  for (const a of allies)
    for (const k of ['name', 'home', 'note', 'hint', 'skill']) assert.ok(a[k], a.id + ' ' + k)
})
test('a party holds one to four people who are free to join', () => {
  const open = ['naruto', 'annie', 'sasuke', 'kakashi']
  assert.deepEqual(cleanParty(null, []), ['male', 'female'])
  assert.deepEqual(cleanParty(null, open), ['male', 'female', 'naruto', 'annie'])
  // Neither traveler has to come along.
  assert.deepEqual(cleanParty(open, open), open)
  assert.deepEqual(cleanParty(['itachi', 'naruto', 'naruto', 'nobody'], open), ['naruto'])
  assert.deepEqual(cleanParty(['itachi'], open), ['male', 'female', 'naruto', 'annie'])
  assert.equal(cleanParty(['male', 'female', ...open], open).length, 4)
})
test('a phone shows and picks two people', () => {
  const open = ['naruto', 'annie', 'sasuke', 'kakashi']
  assert.deepEqual(cleanParty(null, open, 2), ['male', 'female'])
  assert.deepEqual(cleanParty(['sasuke', 'kakashi', 'naruto'], open, 2), ['sasuke', 'kakashi'])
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
test('a saved party never contains someone still locked', () => {
  assert.deepEqual(setParty(['kakashi', 'female']), ['female'])
  assert.deepEqual(party(), ['female'])
  setParty([])
})
