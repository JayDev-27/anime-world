// The inward bend leaves tree-lined clearings at both ends of the long streets.
// Use the same centerlines for paving and the atlas.
export const wallX = 286
export function laneX(side, lane, z) {
  const t = (z + 22) / 72
  return side * (184 + lane * 18 + 4.2 * Math.sin(t * 2.8 + side) + (1 - t * t) * 5)
}

export const lanes = []
export const lanesideLots = []
for (const side of [-1, 1]) {
  for (let lane = 0; lane <= 5; lane++) {
    const points = []
    for (let z = -96; z <= 48; z += 3) points.push([laneX(side, lane, z), z])
    lanes.push(points)
  }
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 5; col++) {
      const z = -82 + row * 20 + 2.3 * Math.sin(col * 1.7 + row + side)
      const x = laneX(side, col + 0.5, z)
      lanesideLots.push({ x, z, side, col, row })
    }
}
