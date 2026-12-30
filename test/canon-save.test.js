import assert from 'node:assert/strict'
import test from 'node:test'
import { URLSearchParams } from 'node:url'
import { journal } from '../src/story/quest.js'
import { route, reached, sideTasks, returned, rescued, canRecall, affinity } from '../src/story/canon/route.js'
import { loadChapter, continuation, resumeRoute, current, keyFor, heldRings } from '../src/story/canon/save.js'
import { paradisLines } from '../src/world/attack-on-titan/maps/canon/script.js'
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
  const lines = { ...sandLines, ...rainLines, ...paradisLines }
  assert.deepEqual(Object.keys(lines), route.filter(r => r.mode === 'scene').map(r => r.id))
  for (const panel of Object.values(lines)) {
    assert.ok(panel.length)
    for (const [name, text] of panel) assert.ok(name && text && !text.includes('http'))
  }
})

test('Both histories reach Rain and Paradis with one interrupted ring trail and no duplicate returns', () => {
  for (const [slot, clue] of [['male', 'memorial'], ['female', 'river']]) {
    const { storage, first } = history(slot, clue)
    const record = storage.getItem('aw:arrival:' + slot)
    const query = new URLSearchParams('backend=webgl2&foo=unexpected')
    for (const step of route) {
      const url = new URLSearchParams(resumeRoute(slot, query, storage))
      assert.equal(url.get('traveler'), slot)
      assert.equal(url.get('backend'), 'webgl2')
      assert.equal(url.get('foo'), null)
      assert.equal(url.has('journey'), step.region !== 'sand')
      if (step.region === 'titan') {
        assert.equal(url.get('journey'), 'outer')
        assert.equal(url.get('realm'), 'attack-on-titan')
        assert.equal(url.get('stop'), 'paradis')
      }
      const { book } = loadChapter(step.region, url, storage)
      assert.equal(book.beat.id, step.id)
      assert.ok(book.saved)
      if (['factions','insulation','evacuate','camp','inspect','casework','pursuit'].includes(step.id)) assert.equal(book.next(step.id), false)
      if (step.id === 'insulation') assert.equal(book.mark('north'), false)
      for (const task of sideTasks[step.id] ?? []) {
        assert.ok(book.mark(task))
        assert.equal(book.mark(task), false)
      }
      assert.equal(heldRings(first.data, book.data).length, Number(step.id === 'storm' || reached(step, 'firstRing')))
      for (const id of ['obito', 'tobi', 'sasori', 'kisame', 'deva', '__proto__'])
        assert.equal(canRecall(book.data, id, 0), false)
      for (const [id, match] of [['crocodile', 'king'], ['mahito', 'soul'], ['enel', 'lightning']]) {
        assert.equal(canRecall(book.data, id, 1), false)
        assert.equal(canRecall(book.data, id, 0), step.id === match)
      }
      if (step.id === 'end' || step.id === 'vigil') {
        assert.deepEqual(returned(book.data), ['crocodile', 'mahito', 'enel'])
        assert.ok(Object.values(affinity(book.data)).every(v => v === 3))
      }
      for (const id of ['father','envy','wrath','pride']) {
        assert.equal(canRecall(book.data,id,1),false)
        assert.equal(canRecall(book.data,id,0),step.id==='sendBack')
      }
      if (step.id === 'onward') {
        assert.deepEqual(rescued(book.data), ['annie','reiner','bertholdt','pieck','porco','lara','zeke'])
        assert.deepEqual(returned(book.data), ['crocodile','mahito','enel','father','envy','wrath','pride'])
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

test('A completed v1 Rain save crosses once, even after a full disk and a stale tab', () => {
  const { first, storage } = history('female')
  const key = keyFor('female')
  const tasks = [...sideTasks.factions].reverse().concat(sideTasks.insulation)
  const old = { version:1, id:'end', revision:91, tasks }
  storage.setItem(key, JSON.stringify(old))
  const open = () => continuation('female', first.data, storage)
  const book = open(), other = open()
  const query = new URLSearchParams('traveler=female&canon=1')
  assert.equal(loadChapter('titan',query,storage), undefined)
  storage.fail = key
  assert.equal(book.next('end'),false)
  assert.deepEqual(open().data, old)
  storage.fail = undefined
  assert.ok(book.next('end'))
  assert.equal(other.next('end'),false)
  assert.equal(other.stale,true)
  assert.equal(loadChapter('rain',query,storage), undefined)
  assert.deepEqual(loadChapter('titan',query,storage).book.data,{...old,id:'arrival',revision:92})
  assert.deepEqual(JSON.parse(storage.getItem(key+':previous')),old)
  assert.equal(current('male',first.data,storage),undefined)
  const url = new URLSearchParams(resumeRoute('female',query,storage))
  assert.equal(url.get('realm'),'attack-on-titan')
  assert.equal(url.get('stop'),'paradis')
  assert.ok(book.next('arrival'))
  assert.ok(book.next('signal'))
  assert.equal(book.next('evacuate'),false)
  assert.ok(book.mark('beams'))
  assert.equal(book.mark('beams'),false)
  assert.equal(book.next('evacuate'),false)
  assert.ok(book.mark('cart'))
  assert.ok(book.next('evacuate'))
  assert.deepEqual(open().data.tasks,[...tasks,'beams','cart'])
  storage.setItem(key,JSON.stringify({...book.data,id:'vigil'}))
  // A corrupted checkpoint cannot silently skip the camp or investigation.
  assert.equal(open().data.id,'evacuate')
})

test('Wall Rose v1 saves still leave a choice, and the investigation survives a reload', () => {
  const { storage,first }=history()
  const key=keyFor('male')
  const tasks=[...sideTasks.factions,...sideTasks.insulation,...sideTasks.evacuate,
    'shepherd','supplies','patrol','testimony','footprint']
  storage.setItem(key,JSON.stringify({version:1,revision:57,id:'vigil',tasks}))
  const open=()=>continuation('male',first.data,storage)
  const b=open()
  assert.equal(b.beat.id,'vigil')
  assert.ok(b.next('vigil') && b.next('audience') && b.next('doubts'))
  assert.equal(b.beat.id,'casework')
  for(const clue of ['orders','markings','cadets']) assert.ok(b.mark(clue))
  const c=open()
  assert.deepEqual(c.data.tasks.slice(-3),['orders','markings','cadets'])
  assert.ok(!c.next('casework'))
  assert.ok(c.mark('research') && c.next('casework'))
  assert.ok(!c.mark('sealDoor'))
  assert.ok(c.mark('lantern'))
  const chase=open()
  assert.ok(!chase.mark('sealDoor'))
  assert.ok(chase.mark('stairwell') && chase.mark('sealDoor') && chase.next('pursuit'))
  assert.equal(open().beat.id,'impostor')
})

for (const stop of ['sendBack','claim','departure']) {
  test('An interrupted '+stop+' can be retried without a second reward', () => {
    const {storage,first}=history()
    const key=keyFor('male')
    const entry=storage.getItem('aw:arrival:male')
    const open=()=>continuation('male',first.data,storage)
    const b=open()
    while (b.beat.id!==stop) {
      for(const id of sideTasks[b.beat.id]??[]) assert.ok(b.mark(id))
      assert.ok(b.next(b.beat.id))
    }
    const original={...b.data,tasks:[...b.data.tasks]}
    for(const fail of [key+':previous',key]) {
      storage.fail=fail
      assert.ok(!b.next(stop))
      assert.equal(b.saved,false)
      assert.deepEqual(b.data,original)
      assert.deepEqual(open().data,original)
      assert.equal(heldRings(first.data,b.data).length,stop==='departure'?1:0)
    }
    storage.fail=undefined
    assert.ok(b.next(stop) && b.saved)
    assert.ok(!b.next(stop))
    const after=open()
    assert.deepEqual(after.data,b.data)
    assert.ok(!after.next(stop))
    assert.equal(returned(after.data).length,7)
    assert.deepEqual(heldRings(first.data,after.data),stop==='sendBack'?[]:['leaf'])
    assert.equal(storage.getItem('aw:arrival:male'),entry)
    assert.equal(current('female',first.data,storage),undefined)
  })
}
