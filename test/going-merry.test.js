import test from 'node:test'
import assert from 'node:assert/strict'
import {
  aground,
  berths,
  deckAt,
  decks,
  deep,
  helm,
  outline,
  steer,
  toShip,
  toWorld,
  walkDeck,
} from '../src/world/one-piece/maps/merry-plan.js'
import { walkable } from '../src/world/one-piece/maps/route.js'

const sail = (ship, seconds, input) => {
  for (let t = 0; t < seconds; t += 1 / 60) steer(ship, input, 1 / 60)
}
const afloat = () => ({ x: -45, z: 200, yaw: Math.PI / 2, speed: 0, rudder: 0 })

test('ship and world coordinates agree in both directions', () => {
  const ship = { x: 31, z: -7, yaw: 1.1 }
  const { x, z } = toWorld(ship, 2.5, -6)
  const { u, v } = toShip(ship, x, z)
  assert.ok(Math.abs(u - 2.5) < 1e-9 && Math.abs(v + 6) < 1e-9)
})
test('both berths put the starboard gangway beside a walkable quay', () => {
  for (const berth of berths) {
    assert.ok(walkable(berth.shore.x, berth.shore.z), berth.name)
    const { u, v } = toShip(berth, berth.shore.x, berth.shore.z)
    assert.ok(u > outline(0) && u < 9, berth.name + ' ' + u)
    assert.ok(Math.abs(v) < 0.2)
  }
})
test('the traveler can climb from the gangway to the helm and the bow', () => {
  const p = { u: 2.35, v: 0 }
  const go = (u, v) => {
    for (let i = 0; i < 400; i++) {
      const du = u - p.u,
        dv = v - p.v,
        d = Math.hypot(du, dv)
      if (d < 0.05) return
      walkDeck(p, (du / d) * 0.04, (dv / d) * 0.04)
    }
    assert.fail('Stopped at ' + [p.u, p.v] + ' on the way to ' + [u, v])
  }
  assert.equal(deckAt(p.u, p.v), decks.main)
  go(2.5, 0.8)
  go(2.5, 3)
  assert.equal(deckAt(p.u, p.v), decks.aft)
  go(helm.u, helm.v)
  go(-2.5, 3)
  go(-2.5, 0.4)
  go(-2.4, -1.3)
  go(-2.4, -4)
  assert.equal(deckAt(p.u, p.v), decks.fore)
  go(0, -7)
})
test('nobody walks over the rail, through the mast or off a raised deck', () => {
  assert.equal(deckAt(4.2, 0), null)
  assert.equal(deckAt(0, -0.6), null)
  assert.equal(deckAt(0, 6), null)
  const p = { u: 0, v: -3.7 }
  walkDeck(p, 0, 2)
  assert.equal(deckAt(p.u, p.v), decks.fore)
})
test('sails gather way, the rudder turns her and she coasts to a stop', () => {
  const ship = afloat()
  sail(ship, 6, { throttle: 1, turn: 0 })
  assert.ok(ship.speed > 12 && ship.x < -90)
  const yaw = ship.yaw
  sail(ship, 2, { throttle: 1, turn: 1 })
  assert.ok(ship.yaw < yaw - 0.4)
  sail(ship, 25, { throttle: 0, turn: 0 })
  assert.ok(Math.abs(ship.speed) < 0.05)
})
test('she never runs ashore, whatever the heading', () => {
  for (let i = 0; i < 24; i++) {
    const ship = { ...afloat(), yaw: (i / 24) * Math.PI * 2 }
    sail(ship, 70, { throttle: 1, turn: 0, boost: true })
    assert.equal(aground(ship), 0)
  }
})
test('open water joins the two ports without an invisible wall', () => {
  const route = [
    [-45, 125],
    [120, 230],
    [430, 235],
    [700, 230],
    [860, 190],
    [905, 90],
    [840, 45],
  ]
  for (let i = 1; i < route.length; i++)
    for (let t = 0; t <= 1; t += 0.01) {
      const x = route[i - 1][0] + (route[i][0] - route[i - 1][0]) * t,
        z = route[i - 1][1] + (route[i][1] - route[i - 1][1]) * t
      assert.ok(deep(x, z), 'Blocked at ' + [x, z])
    }
})
