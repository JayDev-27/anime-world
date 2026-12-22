// Footprint only, with no imports, so the walking rules can read it safely.
export const keelhouse = { x: -103.5, z: 85.2, halfX: 6.1, halfZ: 5.4 }

// Collision covers the walls, the front steps and the two porch posts. Only
// the walk through the door climbs the steps.
export function insideKeelhouse(x, z, r = 0.35) {
  const { x: cx, z: cz, halfX, halfZ } = keelhouse
  const u = x - cx,
    v = Math.abs(z - cz)
  if (Math.abs(u) < halfX + r && v < halfZ + r) return true
  if (u > 0 && u < 7.75 + r && v < 1.65 + r) return true
  return Math.hypot(u - 7.1, v - 2.05) < 0.1 + r
}
