// Test the line between the lens and the traveler's back, without changing
// the positions, dialogue ranges or movement of passers-by.
export function blocksView(eye, player, x, z) {
  const dx = eye.x - player.x,
    dz = eye.z - player.z
  const length = dx * dx + dz * dz
  if (length < 0.04) return false
  const u = x - player.x,
    v = z - player.z
  const t = Math.min(1, (u * dx + v * dz) / length)
  return t > 0 && (u - dx * t) ** 2 + (v - dz * t) ** 2 < (0.47 + 0.33 * t) ** 2
}
