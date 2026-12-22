import { RedFormat } from 'three'
import { courtX } from './coast.js'

// The ocean starts at the edge of the abyss. From inside it, all samples in
// the mirrored camera lie in a thin band from the horizon to the nearest
// possible wave. Keep the full render target and trim only unused rows.
export function mirrorBand(camera, target) {
  const { x, y, z } = camera.position
  const clearance = 149 - Math.hypot(x - courtX, z + 128)
  target.scissorTest = false
  if (clearance < 18 || y < 1 || y > 32) return
  const rotation = camera.matrixWorld.elements,
    projection = camera.projectionMatrix.elements
  // A ray at NDC (u,v) has length <= rayMax before normalization.
  // Reflector flips horizontal coordinates, preserving the vertical axis.
  const cos = rotation[5],
    pitch = -rotation[9]
  if (cos < 0.2 || Math.abs(rotation[1]) > 0.0001 || projection[9] !== 0) return
  const rayMax = Math.hypot(1, 1 / projection[0], 1 / projection[5])
  const scale = (0.5 * projection[5]) / cos
  const horizon = 0.5 - pitch * scale
  // The maximum swell is .294 m. Allow .08 UV for refraction, texture
  // filtering and camera travel between reflection updates.
  const lo = horizon - (scale * rayMax * (y + 0.31)) / clearance - 0.08
  const hi = horizon + 0.08
  const start = Math.max(0, Math.floor(lo * target.height))
  const end = Math.min(target.height, Math.ceil(hi * target.height))
  if (end <= start || (start === 0 && end === target.height)) return
  target.scissor.set(0, start, target.width, end - start)
  target.scissorTest = true
}

// All three shaders sample the same grayscale noise through .r. Preserve
// every texel and the existing filtering while uploading only that channel.
export function singleChannel(texture) {
  if (texture.format === RedFormat) return texture
  const { width, height, data } = texture.image
  const pixels = new Uint8Array(width * height)
  for (let i = 0; i < pixels.length; i++) pixels[i] = data[4 * i]
  texture.image = { width, height, data: pixels }
  texture.format = RedFormat
  texture.needsUpdate = true
  return texture
}
