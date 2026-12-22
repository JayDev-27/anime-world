import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emerge } from '../src/shared/emerge.js'
import { leafGate, sandGate, approachGate } from '../src/world/naruto/maps/crossroads.js'
import { landfalls, approach } from '../src/world/one-piece/maps/landfalls.js'
import { shrine, landing } from '../src/world/demon-slayer/maps/shrine.js'

// The rule for every portal, present and future: walk out of it, not into it.
test('every arrival leaves the portal behind the traveler and behind the camera', () => {
  const arrivals = [
    [leafGate, approachGate(leafGate)],
    [sandGate, approachGate(sandGate)],
    ...landfalls.map((gate) => [gate, approach(gate)]),
    [shrine, landing],
    [{ x: 3, z: -4, yaw: 1.1 }, emerge({ x: 3, z: -4, yaw: 1.1 })],
  ]
  for (const [gate, at] of arrivals) {
    const view = [-Math.sin(at.yaw), -Math.cos(at.yaw)]
    const away = [at.x - gate.x, at.z - gate.z]
    const distance = Math.hypot(...away)
    assert.ok((view[0] * away[0] + view[1] * away[1]) / distance > 0.999, gate.id)
    // The camera trails 4.2 m behind and must not stand inside the arch.
    assert.ok(distance > 5.8, gate.id)
  }
})
test('the Desert Village arrival looks towards the mountains', () => {
  assert.ok(Math.abs(approachGate(sandGate).yaw) < 1e-9)
})
