import * as T from 'three/webgpu'
import { damp } from '../character/ease.js'
import { places, towerRadius } from './plan.js'

const { hypot, sin } = Math
/** Two real lights that move to whichever lamps are nearest. */
export function lamplight(scene, lamps, halos) {
  const pool = Array.from({ length: 2 }, () => {
    const light = new T.PointLight(0xffb45e, 0, 17, 1.7)
    scene.add(light)
    return { light, spot: null }
  })
  const { x: tx, z: tz } = places.tower
  return (dt, t, night, { x, y, z }) => {
    halos.visible = night > 0.03
    const indoors = hypot(tx - x, tz - z) < towerRadius
    const near =
      night > 0.03 || indoors
        ? lamps
            .filter((p) => hypot(p[0] - x, p[2] - z) < 60)
            .sort((a, b) => hypot(a[0] - x, a[2] - z) - hypot(b[0] - x, b[2] - z))
        : []
    // The books in the tower light the shelves by day as well.
    if (indoors) near.unshift([tx, y + 5.2, tz, 1])
    const wanted = near.slice(0, pool.length)
    for (const p of pool) if (!wanted.includes(p.spot) && !(indoors && p.spot?.[3])) p.gone = true
    for (const p of pool) {
      if (p.spot?.[3] && indoors) {
        p.gone = false
        p.spot[1] = y + 5.2
        wanted.shift()
      }
    }
    for (const spot of wanted)
      if (!pool.some((p) => p.spot === spot && !p.gone)) {
        const free = pool.find((p) => p.gone !== false && p.light.intensity < 0.05)
        if (free) Object.assign(free, { spot, gone: false })
      }
    for (const [i, { light, spot, gone }] of pool.entries()) {
      const full = spot?.[3] ? 78 : 46 * night
      light.intensity = damp(
        light.intensity,
        gone === false ? full * (0.94 + 0.06 * sin(t * 7 + i * 2)) : 0,
        5,
        dt,
      )
      if (spot) light.position.set(spot[0], spot[1], spot[2])
    }
  }
}
