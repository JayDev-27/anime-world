import { MathUtils } from 'three'
import { glideBoom } from '../../../render/boom.ts'
import { clearGround, target } from '../character/duel.js'

const { clamp, smoothstep } = MathUtils

// Keep one side of the line of action for the whole match. The player and
// target can pass through the atan2 seam without spinning the camera around.
export function duelView() {
  let round, arm, yaw, x, z, y, lift, flourish, focus
  const blocked = (u, v) => {
    const radius = Math.hypot(u, v)
    return radius > 17.9 || (radius < 15.8 && !clearGround(round, u, v))
  }
  return (s, camera, dt, steady) => {
    const p = s.player, mark = target(s)
    const goal = Math.atan2(p.x - mark.x, p.z - mark.z)
    const reset = round !== s
    if (reset) {
      round = s
      arm = {}
      x = p.x
      y = p.y
      z = p.z
      yaw = goal
      lift = flourish = focus = 0
    }
    const error = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw))
    const cap = (steady ? 2.8 : 4.2) * dt
    yaw += clamp(error * (1 - Math.exp(-dt * 10)), -cap, cap)
    s.viewYaw = yaw
    const glide = 1 - Math.exp(-dt * 15)
    x += (p.x - x) * glide
    z += (p.z - z) * glide
    y += (p.y - y) * glide
    const c = s.cast
    const big = c && c.i >= 3 && !s.warning ? smoothstep(c.age, 0, 0.38) : 0
    const end = s.result === 'Victory' ? smoothstep(s.ended, 0, 1.3) : 0
    flourish += ((steady ? 0 : big + end * 0.54) - flourish) * (1 - Math.exp(-dt * 6))
    const zoom = steady || s.result ? 0 : 1 - smoothstep(s.time, 0, 1.35)
    const aspect = Math.max(1, 1.4 / camera.aspect)
    const shoulder = (0.42 + 0.22 * flourish) / Math.min(aspect, 2)
    const sx = Math.sin(yaw + shoulder), sz = Math.cos(yaw + shoulder)
    const reach = 5.45 + zoom * 0.86 + flourish * 0.76 + Math.min(1.6, aspect - 1)
    const d = glideBoom(arm, x, z, sx, sz, reach, 0.16, blocked, dt, reset)
    const clearance = Math.max(0, 3.6 - d)
    lift += (clearance - lift) * (1 - Math.exp(-dt * 15))
    camera.position.set(150 + x + sx * d, 2.62 + y * 0.48 + lift + flourish * 0.55, 13 + z + sz * d)
    // Follow the aim point, including the portion of a melee lunge that
    // happens only in the presentation rig. Never key a lens cut to a button.
    const distance = Math.hypot(p.x - mark.x, p.z - mark.z)
    const look = Math.min(distance * (0.38 + 0.16 * flourish), 3.1 + 1.2 * flourish)
    focus += (look - focus) * (reset ? 1 : 1 - Math.exp(-dt * 9))
    camera.lookAt(150 + x - Math.sin(yaw) * focus, 1.16 + y * 0.33 + flourish * 0.37,
      13 + z - Math.cos(yaw) * focus)
    camera.fov = Math.min(79, 52 + (aspect - 1) * 25) + flourish * 4
    camera.updateProjectionMatrix()
  }
}
