import * as T from 'three'
import { wayfarer } from '../../character/wayfarer.js'
import { travelerSlot } from '../../../../shared/realm-gate.js'
import { eye } from '../route.js'
import { ground } from './route.js'

// Sample at less than a wall thickness. Pull in immediately, ease back out.
export function clearance(x, y, z, yaw, blocked, floor = ground) {
  const dx = Math.sin(yaw),
    dz = Math.cos(yaw)
  for (let i = 1; i <= 30; i++) {
    const d = i * 0.14
    const a = x + dx * d,
      b = z + dz * d
    if (floor(a, b, y) > y + 0.55 || blocked(a, b, y))
      return Math.max(0, d - 0.32)
  }
  return 4.2
}

export function chase(scene, camera, blocked, sample = ground) {
  const hero = wayfarer(travelerSlot())
  const { actor, animate } = hero
  // The city caches its sun map. A moving rig would leave a frozen silhouette.
  actor.traverse((o) => {
    o.castShadow = false
  })
  const shade = new T.Mesh(
    new T.PlaneGeometry(1.45, 1.12),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p; void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p; void main(){gl_FragColor=vec4(.16,.08,.05,.5*(1.-smoothstep(.03,.5,length(p))));}',
    }),
  )
  shade.rotation.x = -Math.PI / 2
  scene.add(actor, shade)
  let reach = 4.2
  let initialized = false
  function follow(dt, x, y, z, yaw, pitch, v, first) {
    const dx = x - actor.position.x,
      dz = z - actor.position.z
    const distance = Math.hypot(dx, dz)
    actor.position.set(x, y, z)
    const limit = first ? 0 : clearance(x, y, z, yaw, blocked, sample)
    reach = Math.min(limit, reach + dt * 6)
    actor.visible = reach > 1.15
    shade.visible = actor.visible && !v
    shade.position.set(x, y + 0.04, z)
    if (!actor.visible) {
      camera.position.set(x, y + eye, z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      return
    }
    if (!initialized || distance > 3) {
      actor.rotation.y = yaw + Math.PI
      initialized = true
    } else if (distance > 0.0001) {
      const turn = Math.atan2(dx, dz) - actor.rotation.y
      actor.rotation.y +=
        Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-17 * dt))
    }
    animate(dt, distance > 3 ? 0 : distance / Math.max(0.001, dt), v !== 0)
    const angle = Math.max(-0.16, Math.min(1.25, 0.27 - pitch))
    const arm = reach * Math.cos(angle)
    camera.position.set(
      x + arm * Math.sin(yaw),
      y + 1.09 + reach * Math.sin(angle),
      z + arm * Math.cos(yaw),
    )
    camera.lookAt(x, y + 1.09, z)
  }
  return { hero, shade, follow }
}
