import assert from 'node:assert/strict'
import test from 'node:test'
import { URLSearchParams } from 'node:url'
import { journal } from '../src/story/quest.js'
import { route, reached, sideTasks, returned, canRecall, affinity } from '../src/story/canon/route.js'
import { loadChapter, continuation, resumeRoute, current, keyFor, heldRings } from '../src/story/canon/save.js'
import { sandLines } from '../src/story/canon/sand-lines.js'
import { rainLines } from '../src/story/canon/rain-lines.js'

function history(slot = 'male', clue = 'memorial') {
  const store = new Map()
  const storage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, text) => {
      if (storage.fail === key) throw new Error('quota')
      store.set(key, text)
    },
  }
  const first = journal(storage, slot)
  while (first.advance(first.data.step)) assert.ok(first.saved)
  if (clue) {
    assert.ok(first.investigate(clue))
    assert.ok(first.investigate('forest-road'))
  }
  return { storage, first }
}

test('Every named checkpoint is unique and every scene has scripted lines', () => {
  assert.equal(new Set(route.map(r => r.id)).size, route.length)
  const lines = { ...sandLines, ...rainLines }
  assert.deepEqual(Object.keys(lines), route.filter(r => r.mode === 'scene').map(r => r.id))
  for (const panel of Object.values(lines)) {
    assert.ok(panel.length)
    for (const [name, text] of panel) assert.ok(name && text && !text.includes('http'))
  }
})

test('Both histories reach Rain with one interrupted ring trail and no duplicate returns', () => {
  for (const [slot, clue] of [['male', 'memorial'], ['female', 'river']]) {
    const { storage, first } = history(slot, clue)
    const record = storage.getItem('aw:arrival:' + slot)
    const query = new URLSearchParams('backend=webgl2&foo=unexpected')
    for (const step of route) {
      const url = new URLSearchParams(resumeRoute(slot, query, storage))
      assert.equal(url.get('traveler'), slot)
      assert.equal(url.get('backend'), 'webgl2')
      assert.equal(url.get('foo'), null)
      assert.equal(url.has('journey'), step.region === 'rain')
      const { book } = loadChapter(step.region, url, storage)
      assert.equal(book.beat.id, step.id)
      assert.ok(book.saved)
      if (step.id === 'factions' || step.id === 'insulation') assert.equal(book.next(step.id), false)
      if (step.id === 'insulation') assert.equal(book.mark('north'), false)
      for (const task of sideTasks[step.id] ?? []) {
        assert.ok(book.mark(task))
        assert.equal(book.mark(task), false)
      }
      assert.equal(heldRings(first.data, book.data).length, Number(step.id === 'storm'))
      for (const id of ['obito', 'tobi', 'sasori', 'kisame', 'deva', '__proto__'])
        assert.equal(canRecall(book.data, id, 0), false)
      for (const [id, match] of [['crocodile', 'king'], ['mahito', 'soul'], ['enel', 'lightning']]) {
        assert.equal(canRecall(book.data, id, 1), false)
        assert.equal(canRecall(book.data, id, 0), step.id === match)
      }
      if (step.id === 'end') {
        assert.deepEqual(returned(book.data), ['crocodile', 'mahito', 'enel'])
        assert.ok(Object.values(affinity(book.data)).every(v => v === 3))
      } else assert.ok(book.next(step.id))
      assert.equal(book.next(step.id), false)
      assert.equal(storage.getItem('aw:arrival:' + slot), record)
    }
    assert.equal(first.investigate('forest-road'), false)
    assert.equal(resumeRoute(slot === 'male' ? 'female' : 'male', query, storage), undefined)
  }
})

test('Neither realm gates nor casual visits nor an unfinished episode start a sequel', () => {
  const { first, storage } = history('male', null)
  const url = new URLSearchParams('realm=sand&traveler=male&canon=1')
  assert.equal(loadChapter('sand', url, storage), undefined)
  assert.equal(continuation('male', first.data, storage), undefined)
  first.investigate('river')
  first.investigate('forest-road')
  assert.equal(loadChapter('rain', url, storage), undefined)
  url.set('gate', 'sand')
  assert.equal(loadChapter('sand', url, storage), undefined)
  url.delete('gate')
  url.delete('canon')
  assert.equal(loadChapter('sand', url, storage), undefined)
  assert.equal(storage.getItem(keyFor('male')), null)
  assert.equal(continuation('unknown', first.data, storage), undefined)
  assert.equal(continuation('male', { ...first.data, legacy: true }, storage), undefined)
})

test('Use the last complete checkpoint on damaged primary, full disk and competing tabs', () => {
  const { first, storage } = history()
  const create = () => continuation('male', first.data, storage)
  const original = create()
  assert.ok(original.save())
  const other = create()
  original.next('storm')
  other.next('storm')
  assert.ok(other.stale)
  assert.equal(other.next('intruder'), false)
  assert.equal(create().beat.id, 'intruder')
  storage.fail = keyFor('male')
  original.next('intruder')
  assert.equal(original.saved, false)
  assert.equal(create().beat.id, 'intruder')
  storage.fail = undefined
  assert.ok(original.save())
  storage.setItem(keyFor('male'), '{"version":1')
  assert.equal(create().beat.id, 'intruder')
  assert.equal(reached(current('male', first.data, storage), 'lesson'), false)
  storage.setItem(keyFor('male'), JSON.stringify({ id: 'end', version: 1, tasks: [], revision: 97 }))
  assert.equal(create().beat.id, 'intruder')
})

test('Wind exploration is optional and an interrupted crossing can be retried', () => {
  const { first, storage } = history()
  const book = continuation('male', first.data, storage)
  while (book.beat.id !== 'border') assert.ok(book.next(book.beat.id))
  storage.fail = keyFor('male') + ':previous'
  assert.equal(book.next('border'), false)
  assert.equal(book.beat.region, 'sand')
  assert.equal(book.saved, false)
  storage.fail = undefined
  assert.equal(book.next('border'), true)
  assert.equal(current('male', first.data, storage).id, 'rain')
})
