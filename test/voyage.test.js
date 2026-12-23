import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Presentation, tickSeconds } from '../src/render/timeline.ts'
import { rescue } from '../src/world/one-piece/maps/rescue.js'

test('Luffy is drawn on the deck between ticks, not beside it', () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(),
    clock = { value: 0 },
    p = {}
  const cast = { root: new T.Group(), update() {} }
  const ship = new T.Group()
  const merry = { ship, animate() {}, sails() {}, moored() {} }
  const trip = rescue(scene, clock, cast, p, 'male', merry)
  const screen = new Presentation()
  Object.assign(p, { x: -23, z: 381.5 })
  trip.action()
  let gap = 0,
    fastest = 0,
    before
  const step = () => {
    clock.value += tickSeconds
    trip.frame(tickSeconds, camera, () => {}, new T.Vector4(), new T.Vector2(), 0, false)
    before = ship.position.z
    screen.submit(scene, camera, () => {
      gap = cast.root.position.z - ship.position.z
    }, ship, ...trip.subjects)
  }
  // From the end of the walk on deck to the middle of the crossing.
  while (clock.value < 14) {
    const last = before
    step()
    if (clock.value < 8) continue
    fastest = Math.max(fastest, Math.abs(before - last))
    for (const alpha of [0, 0.3, 0.7]) {
      screen.draw(alpha)
      assert.ok(Math.abs(gap + 1.3) < 0.001, clock.value.toFixed(2) + ' s: ' + gap)
    }
  }
  assert.ok(fastest > 0.25, 'the ship covers this much each tick')
})
