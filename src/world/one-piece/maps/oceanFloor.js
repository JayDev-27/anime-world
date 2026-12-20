import { PlaneGeometry } from 'three'
import { courtX } from './coast.js'

// Cut the falls out of the grid once. A fragment discard here would force
// the GPU to run the ocean shader before it could reject occluded water.
export function oceanSurface() {
  const geometry = new PlaneGeometry(2600, 2300, 340, 290)
  const position = geometry.attributes.position
  const inside = new Uint8Array(position.count)
  const cx = courtX - 360,
    cy = 128
  for (let i = 0; i < position.count; i++) {
    const dx = position.getX(i) - cx,
      dy = position.getY(i) - cy
    const r = Math.hypot(dx, dy)
    if (r >= 158) continue
    if (r < 150) inside[i] = 1
    // The last row of wet triangles meets the curled waterfall crest.
    // Keep a small radial gradient so even near-collinear edge triangles
    // retain their winding. Blend back into the original grid by r=158.
    if (r > 137) {
      const radius = r < 150 ? 150 + 0.04 * (r - 137) : r + 0.065 * (158 - r)
      position.setXY(i, cx + (radius * dx) / r, cy + (radius * dy) / r)
    }
  }
  const indices = geometry.index.array
  let end = 0
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    if (inside[a] && inside[b] && inside[c]) continue
    indices[end++] = a
    indices[end++] = b
    indices[end++] = c
  }
  geometry.setDrawRange(0, end)
  return geometry
}
