import * as T from 'three'
import { caravel } from './caravel.js'
import { swell } from './merry-plan.js'
import { kit, gold } from './kit.js'
import { stroke, swimView } from './swim.js'

const { smoothstep, lerp, clamp } = T.MathUtils
export const survivor = { x: -23, z: 380 }
export const inReach = (p) => Math.hypot(p.x - survivor.x, p.z - survivor.z) <= 2.3
export const passageTime = 22
export function passage(t) {
  const run = smoothstep(t, 6, passageTime)
  return {
    z: 380 - 276 * run,
    lift: smoothstep(t, 1.4, 4.6),
    swing: smoothstep(t, 4.6, 6),
    phase: t < 6 ? 'boarding' : t < passageTime ? 'voyage' : 'ashore',
  }
}

// Use the voyage clock for subtitles so pause and skip never leave a line behind.
export function voyageCue(t, slot) {
  const name = slot === 'female' ? 'Anya' : 'Alex'
  if (t < 0 || t >= 21.6) return null
  if (t < 2.6) return [name, 'I’ve got you! Pull us up!']
  if (t < 5.9) return ['Luffy', 'Thanks! I thought I was fish food.']
  if (t < 9.4) return ['Lookout', 'All aboard! Catch the wind!']
  if (t < 13.8) return [name, 'Where are we headed?']
  if (t < 18.2) return ['Luffy', 'Water Seven! We need a shipwright for the Merry.']
  return ['Lookout', 'Dock One ahead! Look for the golden ring.']
}

export function rescue(scene, clock, cast, p, slot, merry = caravel(clock)) {
  const { ship, animate } = merry
  // Under full sail, bow toward the city, wherever she was lying before.
  ship.rotation.set(0, 0, 0)
  merry.sails(1)
  merry.moored(false)
  const cradle = new T.Group()
  const { box, beam, finish } = kit(cradle)
  for (let i = -4; i <= 4; i++) box(i % 2 ? 0xb57942 : 0xd79a5b, 0, 0, i * 0.256, 1.3, 0.12, 0.249)
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) beam(0x65442e, [j * 0.61, 0, s * 1.1], [0, 2.35, s * 1.1], 0.041)
    beam(gold, [0, 2.35, s * 1.1], [0, 2.7, 0], 0.045)
  }
  finish()
  const tackle = new T.Group()
  const boom = kit(tackle)
  boom.beam(0x693925, [0, 0, 0], [4.33, 0, 0], 0.13)
  boom.beam(0x382b25, [0, 2, 0], [4.16, 0, 0], 0.045)
  boom.ball(gold, 4.1, 0, 0, 0.32, 0.32, 0.32)
  boom.finish()
  const line = new T.Mesh(
    new T.CylinderGeometry(0.028, 0.028, 1, 8),
    new T.MeshLambertMaterial({ color: 0x784731 }),
  )
  scene.add(ship, cast.root, cradle, tackle, line)
  Object.assign(p, { x: -23, z: 388, yaw: 0 })
  const state = {
    from: { ...p, y: 1.02 },
    elapsed: 1,
    duration: 0.5,
    heading: Math.PI,
    cycle: 0,
    motion: 0,
  }
  let elapsed = null,
    start
  const pose = { gait: 0, run: 0, stride: 0, air: 0, altitude: 0 }
  function action() {
    if (elapsed !== null) elapsed = elapsed < 6 ? 6 : passageTime
    else if (inReach(p)) {
      start = { ...p }
      elapsed = 0
    }
  }
  function frame(dt, camera, avatar, swimmer, direction, pitch, steady) {
    if (elapsed !== null) elapsed += dt
    const t = clock.value,
      e = elapsed ?? 0
    const { lift, swing, z, phase } = passage(e)
    const bob = swell(-29, z, t) * 0.62
    ship.position.set(-29, bob, z)
    animate(t)
    const adrift = elapsed === null
    const draw = smoothstep(e, 0, 1.4)
    const cx = lerp(-23, -24.9, draw) - 2.65 * swing
    const cy = lerp(swell(-23, 380, t) - 1.3, bob + 2.84, lift) + 0.24 * Math.sin(Math.PI * lift)
    cradle.visible = tackle.visible = line.visible = !adrift && e < 6
    tackle.position.set(-29, 7.2 + bob, 380.24)
    tackle.scale.x = (cx + 29) / 4.1
    line.scale.y = tackle.position.y - (cy + 2.64)
    line.position.set(cx, tackle.position.y - line.scale.y * 0.5, 380.24)
    cradle.position.set(cx, cy - 0.06, 380.24)
    // Step off the hoist along the clear starboard waist, well outside the main mast.
    const walk = smoothstep(e, 6.45, 7.75)
    const talk = smoothstep(e, 12.6, 14.2) - smoothstep(e, 17.6, 19)
    cast.root.position.set(cx - 0.2 * walk, cy, z - 0.34 * draw - 0.96 * walk)
    cast.root.rotation.y = adrift
      ? Math.atan2(p.x + 23, p.z - 380)
      : -Math.PI * smoothstep(e, 6, 6.6) + Math.PI * talk
    cast.update(t, adrift ? 'struggle' : e < 5 ? 'rest' : 'wave', walk)
    if (adrift) {
      const a = Math.cos(p.yaw),
        b = Math.sin(p.yaw)
      const dx = (direction.x * a - direction.y * b) * 0.64,
        dz = (-direction.x * b - direction.y * a) * 0.64
      stroke(p, state, clamp(p.x + dx, -24.9, -14) - p.x, clamp(p.z + dz, 373, 392) - p.z, dt, [])
      const separation = Math.hypot(p.x + 23, p.z - 380)
      if (separation < 1.06) {
        const angle = Math.atan2(p.x + 23, p.z - 380)
        p.x = -23 + 1.06 * Math.sin(angle)
        p.z = 380 + 1.06 * Math.cos(angle)
      }
      const pose = swimView(camera, p, state, 1, pitch, [], t)
      // Keep the camera on the swimmer's side of the hull.
      if (camera.position.x < -25.3) {
        camera.position.x = -25.3
        camera.position.y += 1
        camera.lookAt(p.x, pose.y + 0.25, p.z)
      }
      swimmer.set(p.x, p.z, state.motion, state.elapsed)
      avatar(scene, pose, t, state)
      return {
        phase: 'rescue',
        title: 'Swim to Luffy · ' + Math.ceil(Math.hypot(p.x + 23, p.z - 380)) + ' m',
        action: inReach(p) ? 'Rescue Luffy' : '',
      }
    }
    swimmer.w = -1
    p.x = lerp(start.x, cx, draw)
    p.z = lerp(start.z, z + 0.83, draw)
    Object.assign(pose, { x: p.x, y: cy, z: p.z, yaw: lerp(-1.6, -Math.PI, smoothstep(e, 6, 9)) + 0.61 * talk })
    avatar(scene, pose, t)
    if (e < 6) {
      camera.position.set(-18, 2.18 + lift * 3, 384.4)
      camera.lookAt(cx, cy + 1.15, 380)
    } else if (e < 14) {
      const a = steady ? 0 : smoothstep(e, 6, 14)
      camera.position.set(-29 + 22 + 5 * a, 8 + 4 * a, z - 14 + 22 * a)
      camera.lookAt(-29, 7, z)
    } else {
      const a = steady ? 0 : smoothstep(e, 14, 21.8)
      // From the break of the aft deck, past both speakers to the city ahead.
      camera.position.set(-26.2 - 0.3 * a, 6.35 + 0.2 * a, z + 3.2)
      camera.lookAt(-27.9, 4.75 + 0.75 * a, z - 4)
    }
    return {
      phase,
      cue: voyageCue(e, slot),
      z,
      speed: Math.max(0, Math.sin(Math.PI * clamp((e - 6) / 16, 0, 1))),
      title: e < 6 ? 'Aboard the Going Merry' : 'Bound for Water Seven',
      action: e < 6 ? 'Skip boarding' : 'Skip voyage',
    }
  }
  function dispose() {
    const resources = new Set()
    for (const root of [cradle, cast.root, tackle, line]) {
      root.removeFromParent()
      if (root === cast.root) continue
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (o.geometry) resources.add(o.geometry)
        if (o.material) resources.add(o.material)
      })
    }
    for (const r of resources) r.dispose()
    cast.dispose?.()
  }
  return {
    frame, action, dispose,
    // Everything that rides with the ship is drawn between ticks as she is.
    subjects: [cast.root, cradle, tackle, line],
    get heading() { return elapsed === null ? state.heading : pose.yaw },
  }
}
