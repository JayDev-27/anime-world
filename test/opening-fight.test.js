import test from 'node:test'
import assert from 'node:assert/strict'
import { encounter } from '../src/story/battle.js'

const run = (fight, frames, keys = []) => {
  const held = new Set(keys)
  for (let i = 0; i < frames; i++) fight.step(1 / 60, held)
}

test('a click at the tutorial spawn closes the gap and damages on contact, not on press', () => {
  const fight = encounter('tutorial')
  const { state: s } = fight
  fight.act('attack')
  run(fight, 4)
  assert.equal(s.hp, 60)
  assert.ok(s.z < 4.45 && s.z > 3)
  run(fight, 9)
  assert.ok(s.hp < 60 && s.flash > 0)
  assert.ok(s.goals.has('attack'))
  assert.ok(s.z > s.enemyZ + 0.8)
  assert.equal(s.hp, 49)
  run(fight, 25)
  assert.equal(s.hp, 49)
})

test('buffer a single follow-up cut and never grant combo credit for missing', () => {
  const fight = encounter('tutorial')
  fight.act('attack')
  run(fight, 15)
  for (let tap = 0; tap < 4; tap++) fight.act('attack')
  run(fight, 40)
  assert.equal(fight.state.hp, 32)
  assert.ok(fight.state.goals.has('combo'))
  const miss = encounter('tutorial')
  run(miss, 30, ['KeyS', 'KeyD'])
  for (let tap = 0; tap < 2; tap++) {
    miss.act('attack')
    run(miss, 27)
  }
  assert.equal(miss.state.hp, 60)
  assert.equal(miss.state.goals.has('combo'), false)
})

test('the titan guard, dodges and ally damage never manufacture a finishing cut', () => {
  const fight = encounter('titan')
  fight.act('art')
  run(fight, 30)
  assert.equal(fight.state.hp, 150)
  assert.equal(fight.state.goals.has('attack'), false)
  run(fight, 72, ['KeyF'])
  fight.act('attack')
  run(fight, 13)
  assert.ok(fight.state.hp < 150)
  fight.state.hp = 2
  run(fight, 320, ['KeyF'])
  assert.equal(fight.state.hp, 1)
  assert.equal(fight.state.done, false)
})

test('movement eases in and out, cannot run in place against the melee stop', () => {
  const fight = encounter('tutorial')
  run(fight, 1, ['KeyW'])
  assert.ok(fight.state.speed > 0 && fight.state.speed < 3.6)
  run(fight, 72, ['KeyW'])
  assert.ok(fight.state.speed < 0.1)
  run(fight, 5, ['KeyD'])
  const previous = fight.state.speed
  run(fight, 1)
  assert.ok(fight.state.speed < previous && fight.state.speed > 0)
})
