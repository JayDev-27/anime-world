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
// `gaze` and `tilt` are where the passenger looks, in world space, so the
// mouse works the same inside the coach as on the street.
export function passenger(dir = 1) {
  return {
    u: 0,
    v: 0,
    heading: 0,
    gaze: (-dir * Math.PI) / 2,
    tilt: -0.1,
    guide: null,
    reach: 0,
    angle: 0,
    height: 0,
    external: false,
    stride: 0,
    seat: null,
    seated: false,
  }
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const deg = (n) => (n * Math.PI) / 180
// From across the aisle for the third person, out of the window for the first.
export const seatGaze = (r, first) =>
  first ? deg(8) * r.seat.side : Math.atan2(-1.5 * r.seat.side, -2.7)
export function passengerLook(r, x, y) {
  if (r.external) {
    r.angle = clamp(r.angle - x * 0.004, -1.07, 0.54)
    r.height = clamp(r.height - y * 0.004, -0.49, 1.09)
    return
  }
  r.guide = null
  r.gaze -= x * 0.004
  r.tilt = clamp(r.tilt - y * 0.004, -1.05, 0.95)
}
// Both benches have a free place next to the centre doors. The passenger sits
// down once the doors are shut and stands again when the train brakes.
export function seatAction(r, trip) {
  if (!r || r.external || trip.stage !== 'At sea') return ''
  if (r.seat) return r.seat.sit ? 'Stand up' : ''
  return Math.abs(Math.abs(r.u) - 1.89) < 1.06 ? 'Take window seat' : ''
}
const take = (r, side) => {
  r.seat = { u: r.u, v: r.v, phase: 0, sit: true, side }
}
export function toggleSeat(r, trip) {
  if (!seatAction(r, trip)) return
  if (r.seat) r.seat.sit = false
  else take(r, Math.sign(r.u) || -1)
}
// Aisle movement stays in carriage space so rail speed cannot move the feet.
// It follows the camera, so W always walks where the passenger looks.
export function passengerStep(r, trip, t, dt, right, forward, first = false) {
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
    r.guide = first ? r.heading + Math.PI : (-dir * Math.PI) / 2
    if (boarding && t <= dt * 2) r.gaze = r.guide
  } else {
    if (!r.seated) {
      r.seated = true
      take(r, -1)
      r.guide = seatGaze(r, first)
    }
    if (r.seat) {
      const s = r.seat
      if (trip.stage === 'Braking') s.sit = false
      s.phase = clamp(s.phase + dt * 0.55 * (s.sit ? 1 : -1), 0, 1)
      const align = ease(s.phase, 0, 0.55)
      sitting = ease(s.phase, 0.56, 1)
      r.u = T.MathUtils.lerp(s.u, s.side * 1.91, align)
      r.v = T.MathUtils.lerp(s.v, 0.61, align) + 0.695 * sitting
      r.heading = ((dir * Math.PI) / 2) * (1 + align)
      if (!s.phase) r.seat = null
    } else {
      const sin = Math.sin(r.gaze),
        cos = Math.cos(r.gaze)
      r.u = clamp(
        r.u + right * cos - forward * sin,
        dir === 1 ? -2.89 : -4.13,
        dir === 1 ? 4.13 : 2.89,
      )
      r.v = clamp(r.v - right * sin - forward * cos, -0.55, 0.55)
      if (Math.hypot(r.u - a, r.v - b) > 0.0001) r.heading = Math.atan2(r.u - a, r.v - b)
    }
  }
  // Lead the view gently until the mouse takes over.
  if (r.guide !== null) {
    const k = 1 - Math.exp(-dt * 3.2)
    r.gaze += wrap(r.guide - r.gaze) * k
    r.tilt += ((first ? 0.02 : -0.1) - r.tilt) * k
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
export const passengerEye = (body) => ({
  x: body.x,
  y: body.y + 1.62 - 0.44 * body.sitting,
  z: body.z - 0.12 * body.sitting,
})
// Half the clear space inside the coach, below the lamps and luggage racks.
const hold = { u: 4.72, v: 1.46, low: floor + 0.3, high: floor + 2.24 }
export function passengerCamera(camera, r, trip, t, body, steady, dt = 1 / 60) {
  const { dir, x } = trip
  const mid = railZ
  const bob = steady ? 0 : (Math.sin(t * 3.2) * 0.02 * trip.speed) / 45
  if (r.external) {
    const angle = clamp(r.angle, -1.07, 0.54)
    const distance = clamp(37 + 22 * (1.65 - camera.aspect), 36, 67)
    camera.position.set(
      x + dir * (7 + distance * Math.sin(0.52 + angle)),
      7.7 + r.height * 7 + bob,
      mid + distance * Math.cos(0.52 + angle),
    )
    camera.lookAt(x + dir * 9, 4.79, mid)
    return
  }
  if (t < 1.72 || rideSeconds - t < 1.72) {
    camera.position.set(x + dir * 0.46, 4.39, mid - 7.9)
    camera.lookAt(x, 3.42, body.z)
    r.reach = 0
    return
  }
  // An orbit that stays inside the carriage. The arm shortens at the walls.
  const from = passengerEye(body)
  const level = Math.cos(r.tilt)
  const back = [Math.sin(r.gaze) * level, -Math.sin(r.tilt), Math.cos(r.gaze) * level]
  let reach = 2.9
  const limit = (at, d, low, high) => {
    if (Math.abs(d) > 1e-4) reach = Math.min(reach, Math.max(0, ((d > 0 ? high : low) - at) / d))
  }
  limit(from.x - x, back[0], -hold.u, hold.u)
  limit(from.y, back[1], hold.low, hold.high)
  limit(from.z - mid, back[2], -hold.v, hold.v)
  r.reach =
    !r.reach || reach < r.reach ? reach : r.reach + (reach - r.reach) * (1 - Math.exp(-dt * 6))
  camera.position.set(
    from.x + back[0] * r.reach,
    from.y + back[1] * r.reach + bob,
    from.z + back[2] * r.reach,
  )
  camera.rotation.set(r.tilt, r.gaze, 0, 'YXZ')
}
