import { test } from 'node:test'
import assert from 'node:assert/strict'
import { doors, furnish } from '../src/world/demon-slayer/maps/interiors.js'
import { dialogue, walkers, smithId } from '../src/world/demon-slayer/character/conversation.js'
import { climbing } from '../src/world/demon-slayer/character/climbing.js'
import { Object3D } from 'three'
test('all declared storeys are furnished and have an open arrival lane', () => {
  let count = 0
  for (const d of doors) {
    for (let i = 1; i < d.building.floors; i++) {
      const r = furnish(d, i)
      assert.equal(r.level, i)
      for (let z = 0; z <= r.spawn; z += 0.1) assert.ok(!r.blocked(0, z), r.name)
      r.dispose()
      count++
    }
    assert.throws(() => furnish(d, d.building.floors), RangeError)
  }
  assert.ok(count > 10)
})
test('ten unique conversations have reachable replies and exits', () => {
  const ids = [
    ...walkers,
    ...doors.filter((d) => d.building.kind === 'forge').map((d) => smithId(d.building)),
  ]
  assert.equal(new Set(ids).size, 10)
  for (const id of ids) {
    const start = dialogue(id)
    assert.equal(start.choices.length, 3)
    for (const c of start.choices.filter((c) => c.next)) {
      const other = dialogue(id, c.next)
      assert.notEqual(other.line, start.line)
      assert.ok(other.choices.some((c) => c.next === null))
    }
  }
})
test('ascending alternates lead knees and downhill motion remains finite', () => {
  const sample = (tread, direction) => {
    const limbs = [-1, 1].map((s) => ({
      s,
      ...Object.fromEntries(
        ['thigh', 'knee', 'arm', 'fore', 'foot'].map((k) => [k, new Object3D()]),
      ),
    }))
    const hips = new Object3D()
    hips.position.y = 0.89
    climbing({ limbs, hips, chest: new Object3D(), head: new Object3D() }, { direction, tread })
    return limbs.map((l) => l.knee.rotation.x)
  }
  assert.deepEqual(sample(0.5, 1), sample(1.5, 1).reverse())
  assert.ok(sample(0.5, -1).every(Number.isFinite))
})

test('only Jin has a readable ledger and all 64 rooms are accessible', () => {
  const found = []
  let count = 0
  for (const door of doors) {
    for (let i = 0; i < door.building.floors; i++) {
      count++
      const room = furnish(door, i)
      if (room.ledger) {
        const { x, z } = room.ledger
        found.push([smithId(door.building), i])
        assert.ok(room.blocked(x, z))
        for (let u = 0; u < x - 1.5; u += 0.1) assert.ok(!room.blocked(u, z))
        assert.ok(!room.blocked(x - 1.5, z))
      }
      room.dispose()
    }
  }
  assert.equal(count, 64)
  assert.deepEqual(found, [['jin', 1]])
})

test('the ledger changes Jin’s answer before Gen’s conclusion, scoped to one session', () => {
  const heard = new Set(['gen.first'])
  const initial = dialogue('gen').line
  assert.match(dialogue('jin', 'start', heard).line, /two strokes/)
  assert.match(dialogue('ledger').line, /dated tomorrow/)
  heard.add('ledger.start')
  assert.match(dialogue('jin', 'start', heard).line, /unsigned blade/)
  assert.equal(dialogue('gen', 'start', heard).line, initial)
  heard.add('jin.confirmed')
  assert.match(dialogue('gen', 'start', heard).line, /forge cold/)
  assert.equal(dialogue('gen').line, initial)
  assert.throws(() => dialogue('ledger', 'more'), RangeError)
})
