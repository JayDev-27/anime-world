import { glideBoom, lensRadius, settleBoom, traceBoom } from '../../../../render/boom.ts'
import * as nodes from './material-nodes.js'
import * as T from 'three/webgpu'
import { wayfarer } from '../../character/wayfarer.js'
import { travelerSlot } from '../../../../shared/realm-gate.js'
import { eye } from '../route.js'
import { ground } from './route.js'

// Sample at less than a wall thickness. Pull in immediately, ease back out.
export function clearance(x, y, z, yaw, blocked, floor = ground, radius = 0.16) {
  return traceBoom(
    x,
    z,
    Math.sin(yaw),
    Math.cos(yaw),
    4.2,
    radius,
    (u, v) => floor(u, v, y) > y + 0.55 || blocked(u, v, y),
  )
}

export function chase(scene, camera, blocked, sample = ground, airFloor = sample) {
  const hero = wayfarer(travelerSlot())
  const { actor, animate } = hero
  // The city caches its sun map. A moving rig would leave a frozen silhouette.
  actor.traverse((o) => {
    o.castShadow = false
  })
  const shade = new T.Mesh(
    new T.PlaneGeometry(1.45, 1.12),
    nodes.groundShadow({ transparent: true, depthWrite: false }),
  )
  shade.rotation.x = -Math.PI / 2
  scene.add(actor, shade)
  let reach = 4.2
  const state = {}
  let initialized = false
  const motion = (hero.motion = {})
  function follow(dt, x, y, z, yaw, pitch, v, first, flying = false) {
    const dx = x - actor.position.x,
      dz = z - actor.position.z
    const distance = Math.hypot(dx, dz)
    actor.position.set(x, y, z)
    const cut = !initialized || distance > 3
    reach = first
      ? (state.boom = settleBoom(state.boom, 0, dt, cut))
      : glideBoom(
          state,
          x,
          z,
          Math.sin(yaw),
          Math.cos(yaw),
          4.2,
          lensRadius(camera),
          (u, v) =>
            flying ? airFloor(u, v, y) > y + 0.21 : sample(u, v, y) > y + 0.55 || blocked(u, v, y),
          dt,
          cut,
        )
    actor.visible = reach > 1.15
    shade.visible = actor.visible && !v && !flying
    shade.position.set(x, y + 0.04, z)
    const angle = Math.max(-0.16, Math.min(1.25, 0.27 - pitch))
    if (!initialized || distance > 3) {
      actor.rotation.y = yaw + Math.PI
      initialized = true
    } else if (distance > 0.0001) {
      const turn = Math.atan2(dx, dz) - actor.rotation.y
      actor.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-17 * dt))
    }
    motion.flying = flying
    motion.vy = v
    animate(dt, flying || distance > 3 ? 0 : distance / Math.max(0.001, dt), v !== 0 || flying, -1, motion)
    // Keep the lens on one continuous orbit even after the head disappears.
    // The old branch discarded the entire last 1.15 m at the visibility edge.
    const blend = T.MathUtils.smoothstep(reach, 0.18, 1.15)
    const arm = reach * Math.cos(angle)
    camera.position.set(
      x + arm * Math.sin(yaw),
      y + T.MathUtils.lerp(eye, 1.09 + reach * Math.sin(angle), blend),
      z + arm * Math.cos(yaw),
    )
    camera.rotation.set(T.MathUtils.lerp(pitch, -angle, blend), yaw, 0, 'YXZ')
  }
  return { hero, shade, follow }
}
