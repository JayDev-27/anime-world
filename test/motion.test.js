import { legs } from '../scripts/village-route.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { buildings, free, groundLevel } from '../src/world/naruto/maps/city.js'
import { gateMotion } from '../src/world/naruto/maps/gates.js'
import { traffic } from '../src/world/naruto/maps/footpaths.js'
import { roof, flight } from '../src/world/naruto/maps/roofs.js'
import { locomotion, streetLanding } from '../src/world/naruto/character/locomotion.js'
import { eye, summit } from '../src/world/naruto/maps/route.js'
import { courier } from '../src/world/naruto/character/courier.js'
import { ridgePoint } from '../src/world/naruto/maps/highlands.js'
import { displayScale } from '../src/world/naruto/maps/finish.js'

for (const hz of [30, 60, 120]) {
  test('jump, steer and land on level ground at ' + hz + ' Hz', () => {
    const motor = locomotion()
    const p = new Vector3(0, eye, 32)
    let peak = 0
    motor.jump()
    for (let i = 0; i < hz; i++) {
      if (i === Math.floor(hz * 0.25)) motor.jump()
      motor.step(p, 1 / hz, 0, 0, 0, false)
      peak = Math.max(peak, p.y - eye)
    }
    assert.ok(Math.abs(peak - 1.26) < 0.007)
    assert.deepEqual(p.toArray(), [0, eye, 32])
    assert.equal(motor.motion.air, false)
    motor.jump()
    for (let i = 0; i < hz; i++) motor.step(p, 1 / hz, 0, 1, i >= hz / 2 ? 1 : 0, false)
    assert.ok(p.x > 0.6 && p.x < 0.86)
    assert.ok(p.z > 30.08 && p.z < 30.3)
    assert.equal(p.y, eye)
  })
}
test('jump cannot tunnel through the counter and follows the bridge back to the ground', () => {
  const motor = locomotion()
  const p = new Vector3(3, eye, 18)
  motor.jump()
  for (let i = 0; i < 15; i++) motor.step(p, 0.1, -Math.PI / 2, 1, 0, true)
  assert.ok(p.x < 4 && free(p.x, p.z))
  motor.reset()
  p.set(96, eye + groundLevel(96, -1), -1)
  motor.jump()
  for (let i = 0; i < 10; i++) motor.step(p, 0.1, -Math.PI / 2, 1, 0, true)
  assert.ok(p.x > 103)
  assert.equal(p.y, eye + groundLevel(p.x, p.z))
})
test('every building has clear landing points across eight approach directions', () => {
  for (const a of buildings) {
    const deck = roof(a)
    for (let i = 0; i < 8; i++) {
      const pos = new Vector3(...deck.at)
      const dest = streetLanding(deck, pos, Math.sin((i * Math.PI) / 4), Math.cos((i * Math.PI) / 4))
      assert.ok(free(...dest), a.id)
      const step = flight(pos, deck, null, dest)
      let frames = 0
      while (!step(1 / 60)) assert.ok(++frames < 145)
      assert.ok(Math.abs(pos.y - eye - groundLevel(...dest)) < 1e-6)
      assert.ok(free(pos.x, pos.z))
    }
  }
})
test('a held direction walks off eaves while interior obstacles and the summit stay solid', () => {
  const deck = roof(buildings.find((a) => a.id === 'hospital'))
  const p = new Vector3(...deck.at)
  const motor = locomotion()
  let dest
  for (let i = 0; i < 100 && !dest; i++) dest = motor.step(p, 1 / 60, 0, -1, 0, true, deck)
  assert.ok(dest && free(...dest) && dest[1] > -55)
  motor.reset()
  p.set(46, eye + deck.y, -67)
  for (let i = 0; i < 150; i++) assert.equal(motor.step(p, 1 / 60, 0, 0, 1, true, deck), undefined)
  assert.ok(p.x < 50.21)
  motor.reset()
  p.set(...summit.at)
  motor.jump()
  for (let i = 0; i < 150; i++) assert.equal(motor.step(p, 1 / 60, 0, -1, 0, true, summit), undefined)
  assert.ok(summit.free(p.x, p.z))
  assert.equal(p.y, eye + summit.y)
})
test('foot plants, opposing strides and aerial recovery are measurable on all five rigs', () => {
  for (let i = 0; i < 5; i++) {
    const { actor, animate, dispose } = courier(i)
    const feet = ['foot-l', 'foot-r'].map((name) => actor.getObjectByName(name))
    const p = new Vector3()
    for (const speed of [2.45, 8.5]) {
      const extremes = feet.map(() => ({ low: 5, high: 0, plants: 0 }))
      for (let j = 0; j < 200; j++) {
        animate(1 / 120, speed, false)
        if (j < 50) continue
        actor.updateMatrixWorld()
        for (const [id, foot] of feet.entries()) {
          p.setFromMatrixPosition(foot.matrixWorld)
          const v = extremes[id]
          v.low = Math.min(v.low, p.y)
          v.high = Math.max(v.high, p.y)
          if (p.y < 0.105) v.plants++
        }
      }
      for (const v of extremes) {
        assert.ok(v.low > 0.099 && v.low < 0.105)
        assert.ok(v.high > (speed > 5 ? 0.42 : 0.201))
        assert.ok(v.plants > 21)
      }
    }
    for (let j = 0; j < 30; j++) animate(1 / 60, 0, true, -1, { vy: 6 })
    const up = feet[0].getWorldPosition(p).y
    animate(1 / 60, 0, true, -1, { vy: -7 })
    assert.ok(up - feet[0].getWorldPosition(p).y > 0.18)
    dispose()
  }
})
test('ridge loops close, and high-density canvases can render up to 4K', () => {
  for (const band of [0, 1, 2])
    for (const v of [0, 0.5, 1]) {
      const a = ridgePoint(0, v, band),
        b = ridgePoint(Math.PI * 2, v, band)
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 1e-6)
    }
  assert.equal(displayScale(1440, 900, 2), 2)
  assert.equal(displayScale(2560, 1440, 2), 1.5)
  assert.equal(displayScale(2560, 1440, 1), 1)
  assert.equal(displayScale(390, 844, 3), 3)
})

test('hospital transfers clear the 3.8 m sign and both fence rails', () => {
  const a = buildings.find((b) => b.id === 'hospital')
  const deck = roof(a)
  for (const start of [null, deck, [46, deck.y + eye, -57.32]]) {
    const pos = new Vector3(...(!start ? [a.door[0], eye, a.door[1]] : start === deck ? deck.at : start))
    const landing = start && start !== deck ? streetLanding(deck, pos, 0, 1) : null
    const fly = flight(pos, start ? deck : null, start ? null : deck, landing)
    let count = 0
    while (!fly(1 / 240)) {
      if (Math.abs(pos.z - (a.z + 7.6)) < 0.47) {
        assert.ok(pos.y - eye > 21.45, 'boots clipped the sign at ' + (pos.y - eye))
        count++
      }
    }
    assert.ok(count > 0)
  }
})

test('one continuous Hidden Leaf walk reaches the arena over all three bridges', () => {
  const p = new Vector3(0, eye + groundLevel(0, 75), 75)
  const motor = locomotion()
  for (const [name, points] of Object.entries(legs)) {
    for (const [x, z] of points) {
      const distance = () => Math.hypot(x - p.x, z - p.z)
      const limit = Math.ceil((distance() + 3) * 60)
      for (let i = 0; i < limit && distance() > 0.025; i++) {
        motor.step(p, 1 / 60, 0, p.z - z, x - p.x, false)
        assert.ok(free(p.x, p.z))
        assert.equal(p.y, eye + groundLevel(p.x, p.z))
      }
      assert.ok(distance() <= 0.025, name + ' blocked at ' + [p.x, p.z])
    }
  }
})

test('the gate-to-arena route stays open across pedestrian timings and update rates', () => {
  for (const hz of [10, 30, 60, 120]) {
    for (let phase = 0; phase < 6; phase++) {
      const p = new Vector3(0, eye + groundLevel(0, 75), 75)
      const gates = gateMotion()
      const crowd = traffic()
      for (const a of crowd.bodies) a.clock = phase * 0.75
      const motor = locomotion((x, z) => free(x, z) && gates.clear(x, z) && crowd.clear(x, z, p))
      const input = d => Math.abs(d) > 0.14 ? Math.sign(d) : 0
      for (const [name, points] of Object.entries(legs)) {
        for (const [x, z] of points) {
          const distance = () => Math.hypot(x - p.x, z - p.z)
          const limit = Math.ceil((distance() / 6 + 5) * hz)
          for (let frame = 0; frame < limit && distance() >= 0.21; frame++) {
            gates.advance(1 / hz, p)
            motor.step(p, 1 / hz, 0, input(p.z - z), input(x - p.x), distance() > 1.35)
            crowd.step(1 / hz, p, free, motor.motion)
          }
          assert.ok(distance() < 0.21, name + ' blocked at ' + hz + ' Hz, phase ' + phase)
        }
      }
    }
  }
})
