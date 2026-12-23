import * as T from 'three/webgpu'
import { damp } from '../character/ease.js'
import { placed, places, rooms, towerRadius, within } from './plan.js'

const { hypot, sin } = Math
/** Lights of a room: its lamp, or its two chandeliers, or its middle. */
function lampsOf(r) {
  const hung = r.plan.things.filter((t) => t.k === 'chandelier' || t.k === 'candelabra')
  const list = hung.length
    ? hung.slice(0, 2).map((t) => [t.x, (t.y ?? 0) + t.h * 0.9 + 0.9, t.z])
    : [[...(r.plan.lamp ?? [0, 0])].flatMap((v, i) => (i ? [r.home ? 2 : r.h * 0.6, v] : [v]))]
  const power = r.home ? 8.5 : Math.min(82, 17 + r.w * r.d * 0.11 * (r.h > 8 ? 1.5 : 1))
  return list.map(([u, up, v]) => {
    const [x, z] = placed(r, u, v)
    return [x, r.level + up, z, power]
  })
}
/** Two real lights that move to whichever lamps are nearest. */
export function lamplight(scene, lamps, halos) {
  const pool = Array.from({ length: 2 }, () => {
    const light = new T.PointLight(0xffc98a, 0, 17, 1.7)
    scene.add(light)
    return { light, spot: null }
  })
  const inside = new Map(rooms.map((r) => [r, null]))
  const tower = [places.tower.x, 0, places.tower.z, 78]
  return (dt, t, night, { x, y, z }) => {
    halos.visible = night > 0.03
    const from = (p) => hypot(p[0] - x, p[2] - z)
    const room = within(x, z)?.room
    let wanted
    if (room) {
      if (!inside.get(room)) inside.set(room, lampsOf(room))
      wanted = inside.get(room)
    } else if (from(tower) < towerRadius) {
      // The books in the tower light the shelves by day as well.
      tower[1] = y + 5.2
      wanted = [tower]
    } else
      wanted =
        night > 0.03
          ? lamps
              .filter((p) => from(p) < 60)
              .sort((a, b) => from(a) - from(b))
              .slice(0, pool.length)
          : []
    for (const p of pool) if (!wanted.includes(p.spot)) p.gone = true
    for (const spot of wanted) {
      const held = pool.find((p) => p.spot === spot)
      if (held) held.gone = false
      else {
        const free = pool.find((p) => p.gone !== false && p.light.intensity < (room ? 6 : 0.05))
        if (free) Object.assign(free, { spot, gone: false })
      }
    }
    for (const [i, { light, spot, gone }] of pool.entries()) {
      const full = spot?.[3] ?? 46 * night
      light.distance = full > 40 && spot?.[3] ? 30 : 17
      light.intensity = damp(
        light.intensity,
        gone === false ? full * (0.94 + 0.06 * sin(t * 7 + i * 2)) : 0,
        room ? 9 : 5,
        dt,
      )
      if (spot) light.position.set(spot[0], spot[1], spot[2])
    }
  }
}
