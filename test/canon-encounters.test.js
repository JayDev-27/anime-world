import test from 'node:test'
import assert from 'node:assert/strict'
import { encounter, encounterActors, fights, inZone, six } from '../src/story/canon/encounters.js'
import { encounters, enemies } from '../src/world/attack-on-titan/maps/canon/combat.js'
import { route } from '../src/story/canon/route.js'
import { kits } from '../src/shared/combat/kits.js'

const center = { x: 220, y: 4.03, z: 110 }
const data = id => ({ id, tasks: ['boots', 'north', 'south'] })
const run = (fight, time, player = center, rate = 60) => {
  for (let i = 0; i < time * rate; i++) fight.step(1 / rate, player)
}
const fresh = (id, log) => encounter(data(id), center, (event, payload) => {
  if (log) log.push([event, payload.id, payload.phase, payload.skill])
})

test('every combat checkpoint resolves all phase actors and has a defensive rule', () => {
  assert.deepEqual(route.filter(r => r.mode === 'fight').map(r => r.id),
    [...Object.keys(fights), ...Object.keys(encounters).filter(k => k !== 'patrol')])
  for (const waves of Object.values(encounters)) {
    assert.ok(waves.length)
    for (const id of waves.flat()) {
      const foe = enemies[id]
      assert.ok(foe.attack && foe.hp > 0 && foe.height && foe.damage && foe.radius)
    }
  }
  for (const [id, spec] of Object.entries(fights)) {
    const models = encounterActors(id)
    for (const [name, enemies, hp, rule, attack, hint] of spec.phases) {
      assert.ok(name && rule && attack && hint && hp)
      for (const t of [enemies].flat()) assert.ok(models.includes(t))
    }
  }
})

test('physical immunity, off-axis aim and retreat before Recall unlocks', () => {
  const fight = fresh('intruder'), state = fight.state
  const foe = state.targets[0]
  assert.equal(fight.target(center, 1), undefined)
  assert.equal(fight.target(center, 3.4, Math.PI), foe)
  assert.equal(fight.strike(foe, 2, 0), 0)
  assert.equal(fight.strike(foe, 3, 1), 0)
  run(fight, 2.45)
  assert.ok(state.open)
  assert.equal(fight.strike({ ...foe, x: foe.x + 9 }, 2, 0), 0)
  for (let i = 0; i < 7; i++) fight.strike(foe, 2, 0)
  assert.ok(state.won)
  assert.equal(fight.recall(), false)
})

test('rivals turn on each other and only the exposed rival can break the formation', () => {
  const fight = fresh('rivals')
  run(fight, 2.5)
  const { exposed, targets } = fight.state
  assert.ok(exposed.hp < exposed.max)
  assert.equal(fight.strike(targets.find(t => t !== exposed), 0.25, 0), 0)
  assert.equal(fight.strike(exposed, 0.25, 1), 1)
  assert.ok(fight.state.won)
  assert.equal(fight.state.remaining, 2)
})

test('leaving the arena or flying cannot run down a survival timer or land hits', () => {
  const fight = fresh('king')
  const away = { ...center, y: 40 }
  run(fight, 14, away)
  assert.equal(fight.state.progress, 0)
  run(fight, 8.52)
  assert.equal(fight.state.phase, 1)
  run(fight, 1.5)
  assert.ok(fight.state.open)
  run(fight, 1, { ...center, x: 410 })
  assert.equal(fight.strike(fight.state.targets[0], 1, 2), 0)
  const ready = fight.state.open
  run(fight, 0.5, away)
  assert.equal(fight.state.open, ready)
  run(fight, 0.5)
  assert.ok(ready > fight.state.open)
})

test('a line attack and a circular danger area use their visible footprints', () => {
  const h = { x: 0, z: 0, line: true, angle: Math.PI / 2, length: 9, r: 1.25 }
  assert.ok(inZone(h, { x: 5, z: 1 }))
  assert.ok(!inZone(h, { x: -2, z: 0 }))
  assert.ok(!inZone(h, { x: 9.9, z: 0 }))
  assert.ok(!inZone({ ...h, line: false }, { x: 2, z: 0.9 }))
  assert.ok(inZone({ ...h, line: false }, { x: 1, z: 0.9 }))
})

test('Naraka can be interrupted and Preta resists every power', () => {
  const fight = fresh('paths')
  const [,,,,preta, naraka] = fight.state.targets
  for (let i = 1; i <= 4; i++) assert.equal(fight.strike(preta, 0.2, i), 0)
  assert.equal(fight.strike(preta, 0.2, 0), 1)
  run(fight, 7.4)
  const heal = fight.state.warnings.find(w => w.skill === 'mend')
  assert.ok(heal && !heal.canceled)
  fight.strike(naraka, 0.2, 0)
  assert.ok(heal.canceled)
})

test('the relay will not start before all three prerequisites', () => {
  for (const tasks of [[], ['north', 'south'], ['boots', 'north'], ['boots', 'south']])
    assert.throws(() => encounter({ id: 'lightning', tasks }, center))
})

test('standing still can lose the fight and a retry starts cleanly', () => {
  const fight = fresh('intruder')
  run(fight, 60)
  assert.equal(fight.state.hp, 0)
  assert.equal(fight.state.failed, true)
  assert.equal(fight.recall(), false)
  assert.equal(fight.strike(fight.state.targets[0], 1, 2), 0)
  const retry = fresh('intruder')
  assert.equal(retry.state.hp, 100)
  assert.equal(retry.state.warnings.length, 0)
  assert.ok(retry.state.time === 0 && !retry.state.failed)
})

test('frame cadence does not change hit timing, positions or health', () => {
  let baseline
  for (const rate of [30, 60, 90, 120, 144]) {
    const fight = fresh('paths')
    run(fight, 9, center, rate)
    const { hp, targets, warnings, age } = fight.state
    const sample = { hp, targets, warnings, age }
    baseline ??= sample
    assert.deepEqual(sample, baseline)
  }
})

// A hit schedule exercises the real quick and area radii for each traveler.
// Keyboard, collision and projectile travel get a separate browser exercise.
for (const traveler of ['male', 'female']) {
  for (const id of Object.keys(fights)) test(traveler + ' · ' + id + ' can complete all phases', () => {
    const log = [], fight = fresh(id, log)
    const { state } = fight, kit = kits[traveler]
    const available = kit.map(() => 0)
    for (let i = 0; i < 180 && !state.failed && !state.won && !state.ready; i++) {
      run(fight, 0.5)
      const foe = state.exposed ?? fight.target(center)
      if (!foe || state.survival || state.ready || state.won) continue
      const rule = state.rule
      if (['clash', 'water', 'thunder', 'counter', 'shear', 'conduct', 'armor', 'dome'].includes(rule) && !state.open) continue
      const slot = foe.id === 'preta' ? 0 : available.findIndex((t, j) => j && t <= state.time)
      const attack = kit[Math.max(slot, 0)]
      if (slot > 0) available[slot] = state.time + attack.cool
      fight.strike(foe, attack.radius, Math.max(0, slot))
    }
    if (fights[id].visitor) {
      assert.ok(state.ready, JSON.stringify([id, state.rule, state.hp, state.targets]))
      assert.ok(!state.won)
      assert.equal(fight.recall(), true)
    }
    assert.ok(state.won, JSON.stringify([id, state.rule, state.hp, state.targets]))
    assert.equal(fight.recall(), false)
    assert.equal(state.warnings.length, 0)
    assert.equal(log.filter(([e]) => e === 'won').length, 1)
    assert.equal(log.filter(([e]) => e === 'phase').length, fights[id].phases.length)
    if (id === 'paths') assert.deepEqual(log.filter(([e]) => e === 'body').map(([, t]) => t).sort(), [...six].sort())
    if (id === 'kisame') assert.ok(log.some(([e, t]) => e === 'ally' && t === 'itachi'))
    if (id === 'soul') assert.ok(log.some(([e]) => e === 'interrupt'))
  })
}
