import test from 'node:test'
import assert from 'node:assert/strict'
import { everyone } from '../src/shared/allies.js'
import { kitFor } from '../src/shared/combat/kits.js'
import { characterFinder } from '../src/entry/cast-find.js'

const find = characterFinder(everyone, kitFor)
test('the roster can find every displayed name and each of their five attacks', () => {
  assert.deepEqual([...find(' ')], everyone.map(({ id }) => id))
  for (const { id, name } of everyone) {
    assert.ok(find(name).has(id), name)
    for (const move of kitFor(id)) assert.ok(find(move.name).has(id), name + ' ' + move.name)
  }
})

test('search combines move, series, place and name across accents and punctuation', () => {
  assert.deepEqual([...find('tōshirō BLEACH')], ['toshiro-hitsugaya'])
  assert.deepEqual([...find('Chidori Uchiha')], ['sasuke-uchiha'])
  assert.deepEqual([...find('seireitei chad')], ['yasutora-sado'])
  assert.deepEqual([...find('gojo jjk')], ['satoru-gojo'])
  assert.deepEqual(find('One-Piece'), find('water seven'))
  assert.deepEqual(find('Soul Society'), find('Bleach'))
  assert.equal(find('<missing move>').size, 0)
})
