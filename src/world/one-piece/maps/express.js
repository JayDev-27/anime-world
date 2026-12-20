import * as T from 'three'
import { rideSeconds, trainX } from './route.js'

const clamp = T.MathUtils.clamp
const ease = T.MathUtils.smoothstep
export const coach = 19.1,
  railZ = 96,
  floor = 2.54
export function service(stop, t) {
  const dir = stop ? -1 : 1
  const end = rideSeconds - t
  const x = trainX(stop, t) + 2.1
  const speed = Math.abs(trainX(stop, t + 0.005) - trainX(stop, t - 0.005)) * 100
  const boarding = t < 2.6,
    arrival = end < 2.6
  const doors = boarding ? 1 - ease(t, 1.73, 2.53) : 1 - ease(end, 1.73, 2.53)
  const stage = boarding
    ? 'Boarding'
    : arrival
      ? 'Arriving'
      : speed < 19
        ? t < rideSeconds / 2
          ? 'Departing'
          : 'Braking'
        : 'At sea'
  return { x, dir, speed, stage, doors, boarding, arrival, engine: x + dir * coach }
}
export function passenger() {
  return {
    u: 0,
    v: 0,
    heading: 0,
    look: 0,
    tilt: 0,
    angle: 0,
    external: false,
    stride: 0,
    seat: null,
  }
}
// Both benches have a free place next to the centre doors. Begin in the
// aisle and retrace the same path when braking, even in the exterior view.
export function seatAction(r, trip) {
  if (!r || r.external || trip.stage !== 'At sea') return ''
  if (r.seat) return r.seat.sit ? 'Stand up' : ''
  return Math.abs(Math.abs(r.u) - 1.89) < 1.06 ? 'Take window seat' : ''
}
export function toggleSeat(r, trip) {
  if (!seatAction(r, trip)) return
  if (r.seat) r.seat.sit = false
  else {
    r.look = r.tilt = 0
    r.seat = { u: r.u, v: r.v, phase: 0, sit: true }
  }
}
// Aisle movement stays in carriage space so rail speed cannot move the feet.
export function passengerStep(r, trip, t, dt, right, forward) {
  const { dir, x, boarding, arrival } = trip
  const a = r.u,
    b = r.v
  let sitting = 0
  if (boarding || arrival) {
    const u = boarding ? t : rideSeconds - t
    if (boarding) {
      r.u = 0
      r.v = -4.65 * (1 - ease(u, 0.1, 1.81))
      r.heading = ((dir * Math.PI) / 2) * ease(u, 1.52, 2.51)
    } else {
      r.home ??= { u: r.u, v: r.v }
      r.u = r.home.u * ease(u, 1.7, 2.6)
      r.v = r.home.v * ease(u, 1.7, 2.6) - 4.65 * (1 - ease(u, 0.08, 1.7))
      r.heading = Math.PI
    }
  } else if (r.seat) {
    const s = r.seat
    if (trip.stage === 'Braking') s.sit = false
    s.phase = clamp(s.phase + dt * (s.sit ? 1 : -1), 0, 1)
    const align = ease(s.phase, 0, 0.44)
    sitting = ease(s.phase, 0.48, 1)
    r.u = T.MathUtils.lerp(s.u, Math.sign(s.u) * 1.91, align)
    r.v = T.MathUtils.lerp(s.v, 0.61, align) + 0.695 * sitting
    r.heading = ((dir * Math.PI) / 2) * (1 + align)
    if (!s.phase) r.seat = null
  } else {
    const du = dir * forward,
      dv = dir * right
    r.u = clamp(r.u + du, dir === 1 ? -2.89 : -4.13, dir === 1 ? 4.13 : 2.89)
    r.v = clamp(r.v + dv, -0.55, 0.55)
    if (Math.hypot(r.u - a, r.v - b) > 0.0001) r.heading = Math.atan2(r.u - a, r.v - b)
  }
  const length = Math.hypot(a - r.u, b - r.v)
  if (t > 0.1) r.stride += (length * Math.PI) / 0.81
  return {
    x: x + r.u,
    y: floor,
    z: railZ + r.v,
    yaw: r.heading,
    reset: t <= dt,
    sitting,
    gait: (1 - sitting) * Math.min(1, length / Math.max(0.0001, dt * 1.45)),
    air: 0,
    run: 0,
    stride: r.stride,
    altitude: 0,
  }
}
export function passengerCamera(camera, r, trip, t, body, steady) {
  const { dir, x } = trip
  const mid = railZ
  const bob = steady ? 0 : (Math.sin(t * 3.2) * 0.034 * trip.speed) / 45
  if (r.external) {
    const angle = clamp(r.angle, -1.07, 0.54)
    const distance = clamp(37 + 22 * (1.65 - camera.aspect), 36, 67)
    camera.position.set(
      x + dir * (7 + distance * Math.sin(0.52 + angle)),
      7.7 + r.tilt * 7 + bob,
      mid + distance * Math.cos(0.52 + angle),
    )
    camera.lookAt(x + dir * 9, 4.79, mid)
    return
  }
  if (t < 1.72 || rideSeconds - t < 1.72) {
    camera.position.set(x + dir * 0.46, 4.39, mid - 7.9)
    camera.lookAt(x, 3.42, body.z)
    return
  }
  const yaw = r.look
  const depth = Math.min(3.09, 4.78 + dir * r.u)
  const w = clamp(body.z + Math.sin(yaw) * depth, mid - 0.72, mid + 0.72)
  camera.position.set(
    body.x - dir * depth,
    4.33 + bob - body.sitting * 0.31,
    T.MathUtils.lerp(w, mid - 0.41, body.sitting),
  )
  camera.lookAt(
    body.x + dir * 0.25,
    3.53 + r.tilt * 0.65 - body.sitting * 0.26,
    body.z - Math.sin(yaw) * 1.74,
  )
}
