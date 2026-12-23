import { resident } from '../character/people.js'
import { yagaraBull, yagaraVariants } from './yagara.js'
import * as T from 'three'
import { clear, gap } from './saddle.js'
import { moorings } from './swim.js'

// The water draws a ring round each bull at its mooring.
export const moorMarks = moorings.map(
  ([x, z, yaw]) => new T.Vector4(x, z, Math.cos(yaw), Math.sin(yaw)),
)
import { kit, pi } from './kit.js'

export function harbour(scene) {
  const group = new T.Group()
  scene.add(group)
  // Water Seven has no small canal boats — Yagara Bulls swim every lane instead.
  const bulls = []
  let idx = 0
  for (const center of [-60, 0, 60])
    for (const s of [-1, 1]) {
      const variant = yagaraVariants[idx % yagaraVariants.length]
      const bull = yagaraBull({ variant, saddle: true })
      const riderWrap = new T.Group()
      // Face the seated commuter forward (-z) behind the Yagara Bull's reins.
      riderWrap.rotation.y = pi
      const rk = kit(riderWrap)
      // Inside the rotated group, z = +0.08 lands directly on the plush front bucket seat.
      resident(rk, s > 0 ? 'sailor' : 'passenger', center + 95 + s * 2, 0, 0.24, 0.08, true)
      rk.finish()
      bull.root.add(riderWrap)
      bull.root.scale.setScalar(0.95)
      bull.root.traverse((o) => {
        o.castShadow = false
      })
      group.add(bull.root)
      bulls.push({ ...bull, center, s, phase: idx * 1.37, riderWrap, scale: 0.95 })
      idx++
    }
  // Free-swimming Yagara Bulls glide along the centre of each channel.
  const swimmers = [-60, 0, 60].map((center, i) => {
    const bull = yagaraBull({
      variant: yagaraVariants[(i + 1) % yagaraVariants.length],
      saddle: true,
    })
    bull.root.scale.setScalar(0.9)
    group.add(bull.root)
    return { ...bull, center, phase: i * 2.1, scale: 0.9 }
  })
  // Moored bulls rest along the Grand Canal banks, ready to ride.
  const moored = moorings.map(([x, z, yaw], i) => {
    const bull = yagaraBull({ variant: yagaraVariants[i % yagaraVariants.length], saddle: true })
    bull.root.position.set(x, 0.04, z)
    bull.root.rotation.y = yaw
    group.add(bull.root)
    return { ...bull, home: [x, z, yaw], phase: i * 1.7, scale: 1 }
  })
  const herd = [...bulls, ...swimmers, ...moored]
  // Everything a bull may bump into or a swimmer may climb onto.
  const place = (b) =>
    Object.assign((b.place ??= { bull: b }), {
      x: b.root.position.x,
      z: b.root.position.z,
      yaw: b.root.rotation.y,
    })
  const birds = new T.InstancedMesh(
    new T.ConeGeometry(0.13, 1, 5),
    new T.MeshLambertMaterial({ color: 0xfffbeb }),
    64,
  )
  birds.frustumCulled = false
  group.add(birds)
  const m = new T.Matrix4()
  // Wait for a rider in the way. Two bulls never swim through each other.
  const held = (bull, next, swimmer, riders) =>
    bull.under &&
    (!clear(place(bull), next, riders) ||
      (swimmer && Math.abs(swimmer.x - next.x) < 1.26 && Math.abs(swimmer.z - next.z) < 3.2))
  // They ease off for somebody in the water, who can then climb on.
  const slow = (swimmer, at) =>
    swimmer ? Math.min(1, 0.2 + Math.hypot(swimmer.x - at.x, swimmer.z - at.z) / 11) : 1
  function traffic(t, show, wakes, swimmer, dt, riders = []) {
    group.visible = show
    if (!show) return
    for (const [i, bull] of bulls.entries()) {
      if (bull.taken) {
        wakes[i].set(0, -9999, 0, 0)
        continue
      }
      const { root, pose, center, s, phase } = bull
      bull.angle ??= t * 0.087 + center * 0.13 + s * 1.7
      const here = laneAt(center, s, bull.angle)
      const angle = bull.angle + dt * 0.087 * slow(swimmer, here)
      const next = laneAt(center, s, angle)
      const blocked = held(bull, next, swimmer, riders)
      if (!blocked) bull.angle = angle
      const { x, z, yaw, vz } = blocked ? here : next
      bull.under = true
      wakes[i].set(x, z, blocked ? 0 : vz, 0)
      root.position.set(x, 0.04 * Math.sin(t * 2.4 + angle), z)
      root.rotation.y = yaw
      root.rotation.z = 0.03 * Math.cos(t * 1.8 + center)
      pose(t + phase, blocked ? 0.15 : 0.45 + 0.55 * Math.abs(vz))
    }
    for (const bull of swimmers) {
      if (bull.taken) continue
      const { root, pose, center, phase } = bull
      bull.angle ??= t * 0.11 + phase
      const here = driftAt(center, bull.angle)
      const angle = bull.angle + dt * 0.11 * slow(swimmer, here)
      const next = driftAt(center, angle)
      const blocked = held(bull, next, swimmer, riders)
      if (!blocked) bull.angle = angle
      const { x, z, yaw } = blocked ? here : next
      bull.under = true
      root.position.set(x, 0.02, z)
      root.rotation.y = yaw
      pose(t + phase, blocked ? 0.15 : 0.4 + 0.6 * Math.abs(Math.cos(angle)))
    }
    for (const [i, { root, pose, taken, phase, home }] of moored.entries()) {
      moorMarks[i].x = taken ? 9999 : home[0]
      if (taken) continue
      root.position.y = 0.04 + 0.03 * Math.sin(t * 1.9 + phase)
      pose(t + phase, 0.1)
    }
    for (let i = 0; i < 32; i++) {
      const a = t * 0.119 + i * 5.73,
        r = 17 + (i % 5) * 6
      const x = r * Math.sin(a) + ((i % 4) - 2) * 46,
        z = 68 + Math.cos(a) * r
      const y = 17 + Math.sin(a * 2) * 3 + (i % 7) * 1.4
      for (let j = 0; j < 2; j++) {
        const s = j * 2 - 1,
          b = 0.35 * Math.sin(t * 6 + i) + 0.15
        m.makeRotationY(a).multiply(wing.makeRotationZ(s * (pi / 2 - b)))
        m.setPosition(
          x - s * 0.46 * Math.cos(a),
          y + 0.43 * Math.sin(b),
          z + s * 0.46 * Math.sin(a),
        )
        birds.setMatrixAt(i * 2 + j, m)
      }
    }
    birds.instanceMatrix.needsUpdate = true
  }
  traffic.herd = () => (group.visible ? herd.filter((b) => !b.taken).map(place) : [])
  // A rider takes the animal itself. A commuter already aboard slides back a row.
  traffic.take = (bull, mount) => {
    bull.taken = true
    if (bull.riderWrap) bull.riderWrap.position.z = 0.8
    bull.root.position.set(0, -0.04, 0)
    bull.root.rotation.set(0, 0, 0)
    mount.add(bull.root)
  }
  // Send one home. It rejoins its lane only where nobody is in the way.
  traffic.home = (bull, riders = []) => {
    if (bull.home) {
      const [x, z, yaw] = bull.home
      bull.root.position.set(x, 0.04, z)
      bull.root.rotation.set(0, yaw, 0)
    } else {
      const at = (a) => (bull.riderWrap ? laneAt(bull.center, bull.s, a) : driftAt(bull.center, a))
      for (let i = 0; i < 40 && riders.some((r) => gap(at(bull.angle), r) < 1); i++)
        bull.angle += 0.15
      const { x, z, yaw } = at(bull.angle)
      bull.root.position.set(x, 0, z)
      bull.root.rotation.set(0, yaw, 0)
    }
    if (bull.riderWrap) bull.riderWrap.position.z = 0
    bull.root.scale.setScalar(bull.scale)
    bull.taken = false
    group.add(bull.root)
  }
  return traffic
}
const ease = T.MathUtils.smoothstep
// Two lanes along the banks. A bull swings in and round at the end of each.
export function laneAt(center, s, angle) {
  const vz = Math.cos(angle),
    turn = 1 - ease(Math.abs(vz), 0.06, 0.4)
  return {
    x: center + s * ((center ? 5.16 : 4.6) - turn),
    z: 37.5 + Math.sin(angle) * 32,
    // Yagara Bulls face local -z. They turn towards the middle of the canal.
    yaw: pi * s * ease(vz, -0.25, 0.25),
    vz,
  }
}
// Loose bulls wander down the middle, inside both lanes.
export function driftAt(center, angle) {
  return {
    x: center + 0.4 * Math.sin(angle * 3),
    z: 37.5 + Math.sin(angle) * 24,
    yaw: pi * ease(Math.cos(angle), -0.25, 0.25) + 0.05 * Math.cos(angle * 3),
  }
}
const wing = new T.Matrix4()
