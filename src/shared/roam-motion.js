import { flightVelocity } from './flight-gesture.js'
import { leapTarget, mantle, nearestBank, plunge } from './mantle.js'

const { hypot, min, max, atan2, PI } = Math
const approach = (a, b, k, dt) => b + (a - b) * Math.exp(-dt * k)
const radius = 0.32
const step = 0.44
const headroom = 1.78
// Sample the floor at the previous altitude to retain stacked floors. A
// roof is walkable after landing, but a wall still blocks a ground dash.
// `blocked` tells whether a person stands at a spot. Anyone already overlapping
// them may still walk out.
export function roamMotion(world, blocked) {
  const body = {}
  const sea = (x, z, y = body.y) => world.water?.(x, z, y) ?? -Infinity
  const floor = (x, z, y = Infinity) => world.floor(x, z, y)
  const top = (x, z, y = Infinity, pad = radius) => world.obstacle(x, z, pad, y)
  const overhead = (x, z, y) => (world.ceiling?.(x, z, y) ?? Infinity) - headroom
  const water = (x, z, y) => sea(x, z, y) - floor(x, z, y) > 0.94
  const standing = (x, z, y) => max(floor(x, z, y), sea(x, z, y) - 1.13)
  let vy = 0,
    action,
    elapsed = 0
  function place(x, z, yaw, level = Infinity) {
    vy = elapsed = 0
    action = null
    const y = standing(x, z, level)
    Object.assign(body, {
      x,
      y,
      z,
      yaw: yaw + PI,
      air: 0,
      altitude: 0,
      run: 0,
      sprint: 0,
      gait: 0,
      stride: 0,
      swim: water(x, z, level) ? 1 : 0,
      reset: true,
      flying: false,
      plunge: undefined,
      mantle: undefined,
    })
  }
  function canEnter(x, z, y) {
    if (blocked?.(x, z, y) && !blocked(body.x, body.z, body.y)) return false
    const support = max(top(x, z, y), standing(x, z, y))
    return support <= y + step && max(y, support) <= overhead(x, z, y)
  }
  // A scripted move follows its own arc, bypassing the per-frame controller.
  // Sweep both the head and the feet before committing to the full animation.
  function clearArc(arc) {
    for (let i = 1; i <= 36; i++) {
      const p = arc.at((arc.duration * i) / 36)
      if (top(p.x, p.z, p.y) > p.y + step || p.y > overhead(p.x, p.z, p.y)) return false
    }
    return true
  }
  function leap(dx, dz) {
    const { x, y, z, yaw, swim } = body
    const wet = (u, v) => water(u, v, y) && top(u, v, y) <= y + step
    if (swim > 0.55) {
      const dry = (u, v) =>
        !water(u, v, y) && top(u, v, y) <= floor(u, v, y) + step && floor(u, v, y) <= y + 2.9
      const bank = nearestBank(x, z, yaw, dry, 3.1, wet)
      if (bank) {
        const climb = mantle({ x, y, z }, bank, floor(bank.to.x, bank.to.z, y))
        if (clearArc(climb)) action = climb
      }
    } else if (world.water) {
      const to = leapTarget(x, z, dx, dz, wet)
      if (to) {
        const land = standing(to.x, to.z, y)
        const dive = plunge({ x, y, z }, { ...to, y: land })
        if (clearArc(dive)) action = dive
      }
    }
    elapsed = 0
  }
  function move(dt, { dx, dz, run, rise, jump, toggle, swing }) {
    const oldX = body.x,
      oldZ = body.z
    let { x, y, z, flying } = body
    const speed = hypot(dx, dz)
    if (!swing.held) {
      if (world.fly && toggle) {
        flying = body.flying = !flying
        action = null
        vy = flying ? 12 : 0
      } else if (jump && !flying && !action && body.altitude < 0.01) {
        leap(dx, dz)
        if (!action) vy = 7.5
      }
    }
    if (action) {
      elapsed += dt
      const p = action.at(elapsed)
      Object.assign(body, { gait: 0, air: 0, swim: 0, run: 0, altitude: 0 }, p)
      if (p.done) {
        action = null
        vy = 0
      }
      return
    }
    body.mantle = body.plunge = undefined
    body.sprint = approach(body.sprint, run && speed ? 1 : 0, 10, dt)
    const pace = flying
      ? 29 + 18 * body.sprint
      : body.swim > 0.55
        ? 3.6 + 3 * body.sprint
        : 4.8 + 5.8 * body.sprint
    const scale = swing.held ? 0 : (dt * pace) / max(1, speed)
    const u = dx * scale + swing.x,
      v = dz * scale + swing.z
    const steps = Math.ceil(hypot(u, v) / 0.14)
    for (let i = 0; i < steps; i++) {
      if (u && canEnter(x + u / steps, z, y)) x += u / steps
      if (v && canEnter(x, z + v / steps, y)) z += v / steps
      if (!flying && vy <= 0) y = max(y, standing(x, z, y))
    }
    const support = top(x, z, y)
    const ground = max(standing(x, z, y), support <= y + step ? support : -Infinity)
    if (flying) vy = flightVelocity(vy, rise, dt)
    else vy = max(-45, vy - 19 * dt)
    const next = y + vy * dt
    const roof = min(overhead(x, z, y), flying ? (world.ceilingY ?? 400) : Infinity)
    const low = y
    y = max(ground, min(roof, next))
    if (next > roof) vy = 0
    // A ceiling covers the exact footprint, but a body also has a width.
    // Rising past the lip of a sign or balcony must not end up inside it,
    // where every sideways step is refused.
    if (y > low && support <= low + step && top(x, z, y) > y + step) {
      y = low
      vy = 0
    }
    if (y === ground) {
      if (flying && rise < 0) body.flying = false
      vy = 0
    } else if (!flying && body.altitude < 0.01 && vy < 0 && y - ground < 0.24) y = ground
    const len = hypot(x - oldX, z - oldZ)
    if (swing.held) body.yaw = swing.yaw
    else if (len > 0.00001) body.yaw = atan2(x - oldX, z - oldZ)
    const wet = water(x, z, y) && y < sea(x, z, y) - 0.7 && support < sea(x, z, y) - 0.9
    body.swim = approach(body.swim, wet ? 1 : 0, 10, dt)
    if (body.swim < 0.001) body.swim = 0
    body.gait = approach(body.gait, len > 0.00001 && !body.flying ? 1 : 0, 15, dt)
    if (!body.flying) body.stride += len * (3.12 - 1.43 * body.sprint)
    body.run = body.sprint * body.gait
    body.altitude = y - ground
    body.air = body.flying ? 1 : min(1, body.altitude * 4)
    Object.assign(body, { x, y, z })
  }
  return {
    body,
    move,
    place,
    canEnter,
    sea,
    floor,
    top,
    get busy() {
      return !!action
    },
  }
}
