import { emerge } from '../../../shared/emerge.js'
import { kit, gold, cream, pi } from './kit.js'

export const landfalls = [
  { id: 'water', x: -23, y: 2.54, z: 81, yaw: 0 },
  // On the open corner of the pier beyond the station, facing the main gate.
  { id: 'enies', x: 783, y: 2.54, z: 83.5, yaw: -2.4 },
]
export const oceanArch = { id: 'ocean', x: -19, y: 0, z: 377, yaw: 0 }

// Only the ground position and the heading. The street supplies the height.
export function approach(gate) {
  const { x, z, yaw } = emerge(gate)
  return { x, z, yaw }
}

export function inlay(scene, gate) {
  const { origin, box, post, beam, finish } = kit(scene)
  const blue = gate.id === 'water' ? 0x12686c : 0x254074
  origin(gate.x, gate.y, gate.z)
  for (const [i, d] of [5.92, 5.78, 5.28, 5.18, 4.72].entries())
    post([gold, blue, cream, gold, blue][i], 0, 0.003 * i, 0, d, 0.009, d)
  for (let i = 0; i < 64; i++) {
    const a = (i * pi) / 32,
      x = Math.sin(a),
      z = Math.cos(a)
    box(i % 4 ? cream : gold, x * 2.694, 0.014, z * 2.694, 0.038, 0.008, i % 4 ? 0.101 : 0.273, a)
    if (i % 4) continue
    const r = i % 8 ? 1.46 : i % 16 ? 1.92 : 2.29
    for (const s of [-1, 1]) {
      const edge = [x * 0.56 + s * z * 0.15, 0.024, z * 0.56 - s * x * 0.15]
      beam(s === 1 ? cream : gold, edge, [x * r, 0.024, z * r], 0.045)
      beam(gold, edge, [0, 0.024, 0], 0.039)
    }
  }
  post(gold, 0, 0.026, 0, 0.67, 0.01, 0.67)
  post(blue, 0, 0.033, 0, 0.48, 0.01, 0.48)
  finish()
}
