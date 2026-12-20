// The lower office occupies the existing drum. The porch and room are
// connected by a single walkable threshold in the village coordinate system.
export const hall = { z: -57.42, floor: 1.03, threshold: -50.72, width: 3.49 }
export const inOffice = (x, z) => Math.abs(x) < 7.4 && z < hall.threshold && z > -63.41
export function foyer(x, z) {
  return Math.abs(x) < hall.width && z <= -43.4 && z >= -51.59
}
export function stairHeight(z) {
  return Math.max(0, Math.min(hall.floor, (-43.4 - z) * 0.287))
}
export function passage(pos) {
  const exit = inOffice(pos.x, pos.z)
  const finish = exit ? -43 : -54.1
  const sign = exit ? 1 : -1
  let goalX = 0
  // A short path to the middle of the double door, staying on the landing.
  if (exit && Math.abs(pos.x) > hall.width - 0.3) goalX = Math.sign(pos.x) * 2.5
  return {
    exit,
    step(dt) {
      const x = goalX - pos.x,
        z = (goalX ? -53.7 : finish) - pos.z
      const d = Math.hypot(x, z)
      const t = Math.min(1, (dt * 5.2) / Math.max(0.001, d))
      pos.x += x * t
      pos.z += z * t
      if (t === 1 && goalX) {
        goalX = 0
        return false
      }
      return (pos.z - finish) * sign >= 0
    },
  }
}
