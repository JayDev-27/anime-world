import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { oceanSurface } from '../src/world/one-piece/maps/oceanFloor.js'
import {
  passenger,
  passengerStep,
  passengerCamera,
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

for (const stop of [0, 1])
  test('boarding, walking and alighting from station ' + stop, () => {
    const p = passenger(),
      camera = new PerspectiveCamera(61, 16 / 9, 0.08, 1400)
    const dt = 1 / 60
    let previous
    for (let i = 0; i <= rideSeconds * 60; i++) {
      const t = i * dt,
        trip = service(stop, t)
      if (trip.doors > 0) assert.equal(trip.speed, 0)
      assert.ok(Math.abs(trip.x - (trip.engine - trip.dir * coach)) < 0.0001)
      const move = t > 6 && t < 12 ? dt * 2 : 0
      const body = passengerStep(p, trip, t, dt, move, move)
      if (previous) assert.ok(Math.hypot(body.x - previous.x, body.z - previous.z) < 1)
      previous = body
      if (!i || i === rideSeconds * 60) {
        assert.equal(trip.doors, 1)
        assert.equal(body.x, stops[i ? 1 - stop : stop] + 2.1)
        assert.equal(body.z, railZ - 4.65)
      }
      if (t > 12 && t < 23) {
        assert.equal(body.gait, 0)
        assert.equal(p.u * trip.dir, 4.13)
        assert.equal(p.v * trip.dir, 0.55)
      }
      if (Math.abs(body.z - (railZ - 1.79)) < 0.4) assert.equal(trip.doors, 1)
      passengerCamera(camera, p, trip, t, body, false)
      camera.updateMatrixWorld()
      const target = new Vector3(body.x, body.y + 1, body.z)
      assert.ok(target.distanceTo(camera.position) > 1.6)
      target.project(camera)
      assert.ok(Math.max(Math.abs(target.x), Math.abs(target.y), Math.abs(target.z)) <= 1)
    }
  })

test('window seat returns to the aisle automatically on approach in either direction', async () => {
  const { seatAction, toggleSeat } = await import('../src/world/one-piece/maps/express.js')
  for (const stop of [0, 1]) {
    const r = passenger(),
      mid = service(stop, 12)
    assert.equal(seatAction(r, mid), '')
    r.u = mid.dir * 1.78
    assert.ok(seatAction(r, mid))
    toggleSeat(r, mid)
    let body
    for (let i = 0; i < 70; i++) body = passengerStep(r, mid, 12 + i / 60, 1 / 60, 0, 0.02)
    assert.equal(body.sitting, 1)
    assert.equal(body.gait, 0)
    assert.ok(body.z > railZ + 1 && body.z < railZ + 1.5)
    r.external = true
    for (let i = 0; i < 70; i++) {
      const t = rideSeconds - 4 + i / 60
      body = passengerStep(r, service(stop, t), t, 1 / 60, 0, 0)
    }
    assert.equal(body.sitting, 0)
    assert.equal(body.z, railZ)
    assert.equal(r.seat, null)
  }
})
