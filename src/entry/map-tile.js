export const face = 340 // backing pixels across the round map
export const sheet = 1024 // backing pixels across the painted ground tile

// Keep one painted tile until the traveler nears its margin. World units map
// to tile pixels at `scale`, so a frame only copies and never redraws streets.
export function tileFor(x, z, radius, tile) {
  const scale = face / (2 * radius)
  const margin = sheet / (2 * scale) - radius
  if (
    tile &&
    tile.radius === radius &&
    Math.abs(x - tile.x) < margin &&
    Math.abs(z - tile.z) < margin
  )
    return tile
  return { x, z, radius, scale, stale: true }
}
