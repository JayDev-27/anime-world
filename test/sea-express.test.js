import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { oceanSurface } from '../src/world/one-piece/maps/oceanFloor.js'
import {
  passenger,
  passengerStep,
  passengerCamera,
  passengerEye,
  passengerLook,
  seatAction,
  toggleSeat,
  service,
  railZ,
  coach,
} from '../src/world/one-piece/maps/express.js'
import { rideSeconds, stops } from '../src/world/one-piece/maps/route.js'
import { courtX } from '../src/world/one-piece/maps/coast.js'

test('the ocean wraps around the falls without submerged fill or folded triangles', () => {
  const geometry = oceanSurface()
  const p = geometry.attributes.position,
    a = geometry.index.array
  const n = geometry.drawRange.count
  assert.ok(n < a.length - 5000 && n > a.length * 0.97)
  const x = (i) => p.getX(i),
    y = (i) => p.getY(i)
  for (let i = 0; i < n; i++) {
    const u = a[i]
    assert.ok(Math.hypot(x(u) - (courtX - 360), y(u) - 128) >= 149.999)
    if (i % 3) continue
    const v = a[i + 1],
      w = a[i + 2]
    assert.ok((x(v) - x(u)) * (y(w) - y(u)) > (x(w) - x(u)) * (y(v) - y(u)))
  }
  geometry.dispose()
})

const ride = (stop, { first = false, external = false, input = () => 0, each } = {}) => {
  const dt = 1 / 60,
    p = passenger(stop ? -1 : 1)
  p.external = external
  for (let i = 0; i <= rideSeconds * 60; i++) {
    const t = i * dt,
      trip = service(stop, t)
    const body = passengerStep(p, trip, t, dt, 0, input(p, trip, t) * dt * 2, first)
    each(p, trip, t, body, i)
  }
}

for (const stop of [0, 1]) {
  test('the ride from station ' + stop + ' seats the passenger and brings them back', () => {
    const camera = new PerspectiveCamera(61, 16 / 9, 0.08, 1400)
    let previous, seated
    ride(stop, {
      each(p, trip, t, body, i) {
        if (trip.doors > 0) assert.equal(trip.speed, 0)
        assert.ok(Math.abs(trip.x - (trip.engine - trip.dir * coach)) < 0.0001)
        if (previous) assert.ok(Math.hypot(body.x - previous.x, body.z - previous.z) < 1)
        previous = body
        if (!i || i === rideSeconds * 60) {
          assert.equal(trip.doors, 1)
          assert.equal(body.x, stops[i ? 1 - stop : stop] + 2.1)
          assert.equal(body.z, railZ - 4.65)
        }
        if (Math.abs(body.z - (railZ - 1.79)) < 0.4) assert.equal(trip.doors, 1)
        // Nobody has to press anything to sit down, or to stand up in time.
        if (trip.stage === 'At sea' && body.sitting === 1) seated = true
        if (trip.arrival) assert.equal(body.sitting, 0)
        passengerCamera(camera, p, trip, t, body, false)
        camera.updateMatrixWorld()
        if (t > 1.72 && rideSeconds - t > 1.72) {
          // The camera never leaves the carriage through a wall or the roof.
          assert.ok(Math.abs(camera.position.x - trip.x) < 4.8)
          assert.ok(Math.abs(camera.position.z - railZ) < 1.5)
          assert.ok(camera.position.y > 2.7 && camera.position.y < 4.95)
        }
      },
    })
    assert.ok(seated)
  })
  test('the mouse looks all the way round from the seat at station ' + stop, () => {
    const p = passenger(stop ? -1 : 1),
      trip = service(stop, 12)
    let body
    for (let i = 0; i < 200; i++) body = passengerStep(p, trip, 12, 1 / 60, 0, 0, true)
    assert.equal(body.sitting, 1)
    const eye = passengerEye(body)
    assert.ok(Math.abs(eye.z - railZ) < 1.5)
    const before = p.gaze
    passengerLook(p, 800, 0)
    passengerStep(p, trip, 12, 1 / 60, 0, 0, true)
    assert.ok(Math.abs(before - p.gaze - 3.2) < 0.001)
    passengerLook(p, 0, -5000)
    assert.ok(p.tilt < 1)
  })
  test('E stands up to walk the aisle and sits down again, station ' + stop, () => {
    const p = passenger(stop ? -1 : 1),
      trip = service(stop, 12)
    let body
    const run = (n, forward) => {
      for (let i = 0; i < n; i++) body = passengerStep(p, trip, 12, 1 / 60, 0, forward)
    }
    run(200, 0)
    assert.equal(seatAction(p, trip), 'Stand up')
    toggleSeat(p, trip)
    run(200, 0)
    assert.equal(body.sitting, 0)
    assert.equal(p.seat, null)
    p.guide = null
    p.gaze = (-trip.dir * Math.PI) / 2
    run(400, 0.03)
    assert.equal(p.u * trip.dir, 4.13)
    run(80, -0.03)
    assert.equal(seatAction(p, trip), 'Take window seat')
    toggleSeat(p, trip)
    run(200, 0)
    assert.equal(body.sitting, 1)
  })
}
