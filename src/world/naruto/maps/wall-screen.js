// The two solid plaster runs in architecture.js occupy x = ±[7,287] at
// z = 54, y = [0,8.2]. Project a conservative forest box onto that plane.
// The projection is convex, so if all corners fit behind ONE run, every
// fragment is hidden. Leave a gap at the opening, cap and outside edge.
export function behindWall(eye, { min, max }) {
  if (eye.z >= 53.5 || min.z <= 54.5) return false
  const a = (54 - eye.z) / (min.z - eye.z)
  const b = (54 - eye.z) / (max.z - eye.z)
  const left = eye.x + (min.x - eye.x) * (min.x < eye.x ? a : b)
  const right = eye.x + (max.x - eye.x) * (max.x > eye.x ? a : b)
  if (!((left > 7.05 && right < 286.95) || (left > -286.95 && right < -7.05))) return false
  const floor = eye.y + (min.y - eye.y) * (min.y < eye.y ? a : b)
  const top = eye.y + (max.y - eye.y) * (max.y > eye.y ? a : b)
  return floor > 0.05 && top < 8.15
}
