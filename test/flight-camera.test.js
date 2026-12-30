import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { flightOrbit, followHeight, shoulderLift } from '../src/render/boom.ts'

for (const rate of [30, 60, 120]) {
  test('flight framing holds through climb, reversal and free fall at ' + rate + ' Hz', () => {
    const arm = {}, dt = 1 / rate
    const camera = new PerspectiveCamera(57, 16 / 9, 0.08, 5200)
    const chest = new Vector3()
    let y = 0
    for (const speed of [0, 12, 22, 0, -22, 22, -34]) {
      for (let tick = 0; tick < rate; tick++) {
        y = Math.max(0, y + speed * dt)
        const target = followHeight(arm, y + 1.32, y > 0, dt)
        assert.ok(Math.abs(target - (y + 1.32)) <= (y ? 1e-7 : 0.181))
        const orbit = flightOrbit(arm, y > 0 && speed !== -34, dt)
        for (const tilt of [-0.88, -0.35, 0, 0.61, 1.05]) {
          const reach = 5 * Math.cos(tilt)
          camera.position.set(0, target + shoulderLift(reach, Math.tan(tilt), orbit), reach)
          camera.lookAt(0, target, 0)
          camera.updateMatrixWorld()
          const projected = chest.set(0, y + 0.9, 0).project(camera)
          assert.ok(Math.abs(projected.y) < 0.34)
          assert.ok(Math.abs(projected.x) < 1e-6)
        }
      }
    }
    assert.ok(Math.abs(followHeight(arm, 1.32, false, dt) - 1.32) < 1e-5)
  })
}
test('damped steps do not carry across spawn cuts or feed a large error into flight', () => {
  const arm = {}
  followHeight(arm, 4, false, 0)
  const atStep = followHeight(arm, 4.2, false, 1 / 60)
  assert.ok(atStep > 4 && atStep < 4.2)
  assert.ok(followHeight(arm, 4.5, true, 1 / 60) > atStep + 0.3)
  assert.equal(followHeight(arm, 180, true, 0, true), 180)
  assert.equal(flightOrbit(arm, true, 0, true), 1)
  const closing = flightOrbit(arm, false, 1 / 60)
  assert.ok(closing < 1 && closing > 0.8)
  assert.equal(flightOrbit(arm, false, 0, true), 0)
  assert.ok(shoulderLift(0.2, -1, 1) > 1.5)
  assert.ok(shoulderLift(3.5, -1, 1) < -3)
})
