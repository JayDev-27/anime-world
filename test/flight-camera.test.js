import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { flightOrbit, floorOrbit, followHeight, frameTorso, pavementLook, shoulderLift } from '../src/render/boom.ts'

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

test('pitch limits keep a grounded torso in view without changing normal aim or a short boom', () => {
  const torso = new Vector3()
  for (const fov of [46, 57, 61, 82]) {
    const camera = new PerspectiveCamera(fov, 16 / 9, 0.08, 5200)
    for (const distance of [2.55, 3.8, 4.2, 7]) {
      for (const lift of [-2, -0.5, 0.6, 2.1, 4.2]) {
        const ahead = Math.atan2(-lift, distance)
        assert.equal(frameTorso(ahead, distance, lift, fov), ahead)
        camera.position.set(0, lift, distance)
        for (const pitch of [-1.1, 0, 1.16]) {
          camera.rotation.x = frameTorso(pitch, distance, lift, fov)
          camera.updateMatrixWorld()
          assert.ok(Math.abs(torso.set(0, 0, 0).project(camera).y) < 0.341)
          assert.equal(frameTorso(pitch, 1.5, lift, fov), pitch)
        }
      }
    }
  }
})

test('ground clearance leaves the boots in frame when banking up on the last metre of descent', () => {
  for (const fov of [52, 59, 78]) {
    const camera = new PerspectiveCamera(fov, 16 / 9, 0.08, 1400)
    const point = new Vector3()
    for (const d of [3.42, 4.25, 5.3]) {
      for (const tilt of [-0.88, -0.48, -0.25, -0.12, 0.03]) {
        let previous = 0
        for (let i = 0; i <= 30; i++) {
          const orbit = 1 - i / 30, lens = 0.45
          const rise = pavementLook(tilt, d, orbit, lens, 1.32, 0.9, fov)
          if (i === 0 || tilt >= -0.24) assert.equal(rise, 0)
          assert.ok(rise >= previous - 1e-8 && rise - previous < 0.07)
          previous = rise
          camera.position.set(0, lens, d)
          camera.lookAt(0, 1.32 + rise, 0)
          camera.updateMatrixWorld()
          for (const y of [0, 0.9, 1.95])
            assert.ok(Math.abs(point.set(0, y, 0).project(camera).y) < 0.98)
        }
      }
    }
  }
})

test('a low Leaf orbit keeps its length and includes head and boots on a roof landing', () => {
  const point = new Vector3()
  const reach = 4.2
  for (const fov of [40, 48, 75]) {
    const camera = new PerspectiveCamera(fov, 16 / 9, .08, 1400)
    for (const pitch of [-.94, -.72, -.34, .25, 1.12]) {
      for (let i = 0; i <= 100; i++) {
        const y = i * .05
        const angle = floorOrbit(pitch, reach, y + 1.32 - .42)
        if (y >= reach || pitch >= 0) assert.equal(angle, pitch)
        const radius = reach * Math.cos(angle)
        const lift = y + 1.32 + radius * Math.tan(angle)
        assert.ok(lift >= .42 - 1e-6)
        assert.ok(Math.abs(Math.hypot(lift - y - 1.32, radius) - reach) < 1e-6)
        camera.position.set(0, lift, radius)
        camera.rotation.x = frameTorso(-angle, radius, lift - y - .99, fov, .99)
        camera.updateMatrixWorld()
        for (const h of [0, .99, 1.95])
          assert.ok(Math.abs(point.set(0, y + h, 0).project(camera).y) < .94)
      }
    }
  }
})

test('an extending camera leaves room for boots during the last frames of a fast fall', () => {
  const camera = new PerspectiveCamera(40, 16 / 9, .08, 1500)
  const pt = new Vector3()
  for (const d of [2.55, 2.75, 2.95, 3.15, 3.7, 4.2]) {
    for (const height of [-1.2, -.58, .08, .42]) {
      camera.position.set(0, height, d)
      const desired = Math.atan2(1.32 - height, d)
      camera.rotation.x = frameTorso(desired, d, height - .99, camera.fov, .99)
      camera.updateMatrixWorld()
      const span = Math.atan2(1.95 - height, d) - Math.atan2(-height, d)
      const half = Math.tan(camera.fov * Math.PI / 360)
      const space = Math.atan(.86 * half) + Math.atan(.96 * half)
      // A narrow 40° lens cannot fit a 1.95 m figure standing 2.55 m
      // away at every elevation. In a tight corner favour the head.
      if (span <= space) assert.ok(pt.set(0, 0, 0).project(camera).y >= -.861)
      assert.ok(pt.set(0, 1.95, 0).project(camera).y < .961)
      assert.ok(Math.abs(pt.set(0, .99, 0).project(camera).y) < .35)
    }
  }
})
