import test from 'node:test'
import assert from 'node:assert/strict'
import { blocking, lines, roles, speaking } from '../src/story/canon/blocking.js'
import { goals, points, position, resolveGoal, sets, stageOf, stepBack } from '../src/story/canon/places.js'
import { crew, sites, speaker, goals as scoutGoals } from '../src/world/attack-on-titan/maps/canon/sites.js'
import { paradisLines } from '../src/world/attack-on-titan/maps/canon/script.js'
import { world as island } from '../src/world/attack-on-titan/maps/journeys.js'
import { route, sideTasks } from '../src/story/canon/route.js'
import { designs } from '../src/world/naruto/character/canon/cast.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { traversal } from '../src/world/naruto/maps/sand/collision.js'
import { world } from '../src/world/naruto/maps/journeys.js'
import { roamMotion } from '../src/shared/roam-motion.js'

const built = traversal({ broken: new Set() }, plan())
const scripted = new Set(['mc', 'naruto', 'sakura', 'kakashi', 'itachi', 'resident-sumi', ...Object.keys(designs)])
test('every story line and every encounter has an actor, a stage and a route', () => {
  const used = new Set()
  for (const beat of route) {
    const { id, mode } = beat
    if (beat.region === 'titan') {
      assert.ok(sites[id], id)
      const members = crew[id]
      assert.equal(new Set(members).size, members.length)
      assert.ok(members.length)
      if (mode === 'scene') {
        assert.ok(paradisLines[id].length > 0)
        for (const [who, what] of paradisLines[id]) {
          assert.ok(what.length && members.includes(speaker(who)), id + ' – ' + who)
        }
      }
      if (mode === 'field') assert.ok(scoutGoals({ id, tasks: [] }, island.floor).length, id)
      continue
    }
    assert.ok(sets[stageOf[id]], id)
    const actors = roles({ id, tasks: [] })
    for (const name of actors) {
      assert.ok(scripted.has(name), name)
      used.add(name)
    }
    if (mode === 'scene') {
      assert.ok(actors.length > 0 && lines[id].length > 0)
      assert.equal(actors.length, new Set(actors).size)
      for (const [i, [who, what]] of lines[id].entries()) {
        assert.ok(what.length)
        const name = speaking(id, who, i, 1)
        assert.ok(actors.includes(name), id + ' – ' + name)
      }
    }
    if (mode === 'field') assert.ok(goals({ id, tasks: [] }).length)
  }
  assert.deepEqual(Object.keys(lines).sort(), Object.keys(blocking).sort())
  assert.deepEqual([...used].sort(), [...scripted].sort())
})

test('every step on the battle floor has ground and headroom', () => {
  for (const [name, p] of Object.entries(sets)) {
    const rain = !!p.y
    const floor = rain ? world.floor : built.sample
    for (let u = -p.radius; u <= p.radius; u += 0.5) for (let v = -p.radius; v <= p.radius; v += 0.5) {
      if (Math.hypot(u, v) > p.radius) continue
      const x = u + p.x, z = v + p.z, y = floor(x, z, p.y)
      const hint = [name, x, z, y].join(' ')
      assert.ok(Math.abs(y - p.y) < 0.11, hint)
      if (rain) {
        assert.ok(world.obstacle(x, z, 0.32, y) <= y + 0.44, hint)
        assert.ok(world.ceiling(x, z, y) >= y + 1.78, hint)
      } else assert.equal(built.blocked(x, z, y), false, hint)
    }
  }
})

test('objectives and approaches are outside static geometry, including beneath layered decks', () => {
  for (const [tag, data] of Object.entries(points)) {
    const floor = data.y ? world.floor : built.sample
    const p = resolveGoal(tag, floor)
    for (const distance of [0, 0.5, 1, 1.5, 2, 2.4, 2.5, 3.5]) {
      const { x, z, y } = stepBack(p, distance, floor)
      if (data.y) {
        assert.ok(world.obstacle(x, z, 0.32, y) < y + 0.44, tag)
        assert.ok(world.ceiling(x, z, y) >= y + 1.78, tag)
        assert.ok(Math.abs(y - data.y) < 0.05)
      } else assert.ok(!built.blocked(x, z, y), tag)
    }
  }
})

test('the tower rescue can be completed on foot within the time limit', () => {
  const m = roamMotion(world)
  const start = position('collapse', world.floor)
  m.place(start.x, start.z, 0, start.y)
  let frames = 0
  for (const [x, z] of [[268, 67], [249, 67]]) {
    const distance = () => Math.hypot(m.body.x - x, m.body.z - z)
    while (distance() > 0.09 && frames++ < 60 * 20) {
      m.move(1 / 60, { dx: (x - m.body.x) / distance(), dz: (z - m.body.z) / distance(), swing: { held: false, x: 0, z: 0 } })
      assert.ok(!m.body.swim && !m.body.flying)
    }
    assert.ok(distance() < 0.1, JSON.stringify(m.body))
  }
  assert.ok(frames < 60 * 20)
})

test('optional conversations stay accessible and grounded seals wait for the boots', () => {
  assert.equal(goals({ id: 'wind', tasks: sideTasks.wind }).length, 11)
  assert.deepEqual(goals({ id: 'insulation', tasks: [] }), ['boots'])
  assert.deepEqual(goals({ id: 'insulation', tasks: ['boots'] }), ['north', 'south'])
  assert.deepEqual(goals({ id: 'factions', tasks: ['petal'] }), ['ledger', 'memo'])
})
