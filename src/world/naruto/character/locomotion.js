import { buildings, free, groundLevel, slide } from '../maps/city.js'
import { eye, summit } from '../maps/route.js'

import { travelSpeed } from '../maps/waterline.js'
const gravity = 20
// The deck edge and roof eave are different. Clear the eave before dropping
// and reject a landing in an adjacent wall, river, trunk or locked yard.
export function streetLanding(surface, pos, dirX, dirZ) {
  const { a } = surface
  const yaw = Math.atan2(dirX, dirZ)
  for (const turn of [0, 0.24, -0.24, 0.53, -0.53, 0.82, -0.82, 1.17, -1.17]) {
    const dx = Math.sin(yaw + turn),
      dz = Math.cos(yaw + turn)
    for (let distance = 0.5; distance < 36; distance += 0.25) {
      const x = pos.x + dx * distance,
        z = pos.z + dz * distance
      if (Math.abs(x - a.x) < a.w * 0.5 + 1.25 && Math.abs(z - a.z) < a.d * 0.5 + 1.25) continue
      if (
        free(x, z) &&
        free(x + 0.32 * dx, z + 0.32 * dz) &&
        free(x - 0.25 * dz, z + 0.25 * dx) &&
        free(x + 0.25 * dz, z - 0.25 * dx)
      )
        return [x, z]
      if (buildingInWay(x, z, a)) break
    }
  }
  return a.door
}

function buildingInWay(x, z, from) {
  return buildings.some(
    (a) => a !== from && Math.abs(a.x - x) < a.w / 2 + 0.25 && Math.abs(a.z - z) < a.d / 2 + 0.25,
  )
}

// Integrate in short steps so input, collision and landings do not depend
// on how often the browser presents a frame.
export function locomotion(openStreet = free) {
  const motion = { vx: 0, vz: 0, vy: 0, air: false, land: 0, height: 0 }
  let speedBonus = 1,
    jumpBonus = 1
  function empower(hero, mastered) {
    const scale = mastered ? 1.5 : 1
    const [speed, lift] = {
      annie: [0.16, 0.21],
      rush: [0.9, 0.02],
      vault: [0.04, 0.66],
      surge: [0.47, 0.36],
      basic: [0.18, 0.11],
      naruto: [0.38, 0.04],
      sakura: [0, 0.4],
      kakashi: [0.23, 0.19],
      'sasuke-uchiha': [0.09, 0.31],
      itachi: [0.31, 0.1],
    }[hero] ?? [0, 0]
    speedBonus = 1 + speed * scale
    jumpBonus = 1 + lift * scale
  }
  let pressure = 0
  function reset() {
    motion.vx = motion.vz = motion.vy = motion.land = motion.height = pressure = 0
    motion.air = false
    motion.flying = false
    motion.mantle = motion.plunge = motion.facing = undefined
  }
  function jump(indoors = false) {
    if (motion.air) return
    motion.vy = indoors ? 4.3 : 7.1 * jumpBonus
    motion.air = true
    motion.land = 0
  }
  function step(pos, dt, yaw, forward, right, running, roof, room) {
    const n = Math.max(1, Math.ceil(dt * 120))
    const h = dt / n
    const amount = Math.hypot(right, forward)
    const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw)) / Math.max(1, amount)
    const dz = (-forward * Math.cos(yaw) - right * Math.sin(yaw)) / Math.max(1, amount)
    const open = room?.free ?? roof?.free ?? openStreet
    for (let i = 0; i < n; i++) {
      let speed = room
        ? running
          ? 4
          : 2.1
        : roof || motion.air
          ? running
            ? 8.5
            : 2.45
          : travelSpeed(pos.x, pos.z, running)
      if (!room) speed *= speedBonus
      const blend = 1 - Math.exp(-h * (motion.air ? 7 : amount ? 17 : 26))
      motion.vx += (dx * speed - motion.vx) * blend
      motion.vz += (dz * speed - motion.vz) * blend
      if (Math.hypot(motion.vx, motion.vz) < 0.015) motion.vx = motion.vz = 0
      const nextX = pos.x + motion.vx * h,
        nextZ = pos.z + motion.vz * h
      const [x, z] = slide(pos.x, pos.z, motion.vx * h, motion.vz * h, open)
      if (
        !open(nextX, nextZ) &&
        amount > 0.3 &&
        roof &&
        roof !== summit &&
        roof.outside(nextX, nextZ)
      ) {
        pressure += h
        if (motion.air || pressure > 0.1) {
          pressure = 0
          return streetLanding(roof, pos, dx, dz)
        }
      } else pressure = 0
      pos.x = x
      pos.z = z
      const ground = room ? 0 : (roof?.y ?? groundLevel(x, z))
      motion.land = Math.max(0, motion.land - h)
      if (motion.air) {
        pos.y += h * (motion.vy - gravity * h * 0.5)
        motion.vy -= gravity * h
        if (pos.y <= eye + ground && motion.vy < 0) {
          motion.air = false
          motion.vy = 0
          motion.land = 0.24
        }
      }
      if (!motion.air) pos.y = eye + ground
      motion.height = pos.y - eye - ground
    }
  }
  // An attack carries the body along the ground, through the same collisions.
  function push(pos, dx, dz, roof) {
    const open = roof?.free ?? openStreet
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2))
    for (let i = 0; i < n; i++) [pos.x, pos.z] = slide(pos.x, pos.z, dx / n, dz / n, open)
    pos.y = eye + (roof?.y ?? groundLevel(pos.x, pos.z))
  }
  return { reset, jump, step, push, motion, empower }
}
