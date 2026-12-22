import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courts, lessons, lesson, point } from '../src/world/demon-slayer/character/practice.js'
import { dialogue } from '../src/world/demon-slayer/character/conversation.js'
import { blocked, ground, clear } from '../src/world/demon-slayer/maps/route.js'

test('all eight teachers give advice and teach replayable court drills', () => {
  assert.equal(courts.length, 8)
  for (const b of courts) {
    const task = lesson(b)
    const [name, , , , steps] = lessons[b.id]
    assert.ok(dialogue(b.id).name.startsWith(name))
    assert.ok(dialogue(b.id, 'more').line)
    task.tick(6, 0, 0, false)
    assert.equal(task.state.i, 0)
    for (const step of steps) {
      if (Array.isArray(step)) {
        const { x, z } = point(b, ...step)
        assert.deepEqual(task.state.target, { x, z })
        assert.ok(!blocked(x, z))
        task.tick(0.1, x, z, true)
        assert.ok(!task.state.done)
        task.tick(0.1, x, z, false)
      } else {
        const before = task.state.i
        task.tick(0.1, 0, 0, false, true)
        assert.equal(task.state.i, before)
        if (b.id === 'water') {
          task.tick(step * 0.8, 0, 0, false, true, true)
          assert.equal(task.state.i, before)
        }
        task.tick(step * 0.8, 0, 0, false, true)
      }
    }
    assert.ok(task.state.done)
    task.tick(10, 0, 0, false, true)
    assert.equal(task.state.i, steps.length)
    assert.equal(lesson(b).state.i, 0)
  }
})
test('bell trail is continuous, free of trees and stops at the bronze bell', () => {
  for (let x = -20; x < 56; x += 0.125) {
    assert.ok(!blocked(x, -120), String(x))
    assert.ok(!clear(x, -120, 0.33))
    assert.ok(Math.abs(ground(x, -120) - ground(x + 0.125, -120)) < 0.17)
  }
  assert.ok(blocked(58, -120))
  assert.equal(ground(58, -120), 49)
})
