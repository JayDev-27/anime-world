// All distances are in the Head joint's local metres. Sample the locks only
// when a look changes, never during animation. Keep the source mesh immutable.
export function accessoryFit(s, kind, geometry) {
  const fit = { top: 0.25, ears: [0.19, 0.19], temple: 0.102, width: 0.098, depth: 0.12 }
  if (!geometry || kind === 'none') return fit
  const p = geometry.attributes.position
  const yBand = s.brow + 0.031
  const glasses = kind === 'round' || kind === 'square' || kind === 'patch'
  const earrings = kind === 'earrings'
  const band = kind === 'headband'
  fit.top = s.y + s.r[1]
  fit.temple = 0.062
  fit.ears = [0.177, 0.177]
  let fullness = 1.04
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i) - s.z
    fit.top = Math.max(fit.top, y)
    if (Math.abs(z - 0.012) < 0.014 && Math.abs(Math.abs(x) - 0.049) < 0.012) {
      const side = x < 0 ? 0 : 1
      fit.ears[side] = Math.max(fit.ears[side], y)
    }
    if (Math.abs(y - yBand) < 0.018 && Math.abs(z - 0.05) < 0.015)
      fit.temple = Math.max(fit.temple, x)
    if (band && Math.abs(y - yBand) < 0.018 && z > 0)
      fullness = Math.max(fullness, Math.hypot(x / s.r[0], z / s.r[2]))
  }
  fit.temple += 0.004
  fit.width = Math.min(1.26, fullness) * s.r[0]
  fit.depth = Math.min(1.26, fullness) * s.r[2]
  if (!band && !glasses && !earrings) return fit
  // Tuck locks beneath the cloth or behind the frames, easing back to their
  // natural shape above and below. Leave distant tails and knots intact.
  const position = p.clone()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i) - s.z
    if (band) {
      const r = Math.hypot(x / fit.width, z / fit.depth)
      const w = Math.min(1, (0.053 - Math.abs(y - yBand)) / 0.032)
      if (r <= 0.96 || w <= 0 || r > 1.75) continue
      const k = 1 + (0.96 / r - 1) * w
      position.setXYZ(i, x * k, y, s.z + z * k)
    } else if (earrings) {
      // Part the locks around the earlobe, keeping long hair behind the hoop.
      const w = Math.min(1, (0.115 - y) / 0.052, (Math.abs(x) - 0.048) / 0.022, (y + 0.105) / 0.09)
      if (w > 0 && z > -0.046 && z < 0.07)
        position.setZ(i, s.z + z + (z < 0.022 ? -0.046 - z : 0.07 - z) * w)
    } else if (z > 0 && Math.abs(x) < 0.078) {
      const w = Math.min(1, (s.brow + 0.039 - y) / 0.032, (0.078 - Math.abs(x)) / 0.012)
      const limit = s.r[2] + 0.005 - x * x * 5
      if (w > 0 && z > limit) position.setZ(i, s.z + z + (limit - z) * w)
    }
  }
  fit.position = position
  return fit
}
