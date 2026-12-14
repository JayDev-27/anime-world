import { BufferGeometry, Float32BufferAttribute, Color } from 'three'
import { heightAt, randomAt, riverX, seed, smooth, trailX } from './valley.js'

export const tileSize = 32
export const steps = [1, 2, 4]
const grass = new Color(0x89ac4b)
const moss = new Color(0x49764b)
const rock = new Color(0x858272)
const gravel = new Color(0xd5c7a1)
const path = new Color(0xc79b68)
const layouts = new Map()

// The interior grid gets coarser with distance. Split boundary cells into
// fans so every tile has exactly the same metre-spaced perimeter, even at corners.
function topology(step) {
  if (layouts.has(step)) return layouts.get(step)
  const points = []
  const indices = []
  const lookup = new Map()
  function vertex(x, z) {
    const key = x + z * (tileSize + 1)
    if (!lookup.has(key)) {
      lookup.set(key, points.length)
      points.push([x, z])
    }
    return lookup.get(key)
  }
  for (let z = 0; z < tileSize; z += step) {
    for (let x = 0; x < tileSize; x += step) {
      const right = x + step
      const bottom = z + step
      const a = vertex(x, z)
      const b = vertex(x, bottom)
      const c = vertex(right, bottom)
      const d = vertex(right, z)
      if (step === 1 || (x && z && right < tileSize && bottom < tileSize)) {
        indices.push(a, b, c, a, c, d)
        continue
      }
      const centre = vertex(x + step / 2, z + step / 2)
      function edge(from, to, split) {
        let last = from
        if (split) {
          const [u, v] = points[from]
          const [s, t] = points[to]
          for (let i = 1; i < step; i++) {
            const next = vertex(u + (s - u) * i / step, v + (t - v) * i / step)
            indices.push(centre, last, next)
            last = next
          }
        }
        indices.push(centre, last, to)
      }
      edge(a, b, x === 0)
      edge(b, c, bottom === tileSize)
      edge(c, d, right === tileSize)
      edge(d, a, z === 0)
    }
  }
  const layout = { points, indices }
  layouts.set(step, layout)
  return layout
}

export function terrainTile(tx, tz, lod = 0, worldSeed = seed) {
  const { points, indices } = topology(steps[lod])
  const positions = []
  const normals = []
  const colors = []
  const color = new Color()
  for (const [u, v] of points) {
    const x = tx * tileSize + u
    const z = tz * tileSize + v
    const y = heightAt(x, z, worldSeed)
    positions.push(x, y, z)

    // World-space derivatives also sample outside this tile. Computing normals
    // from local faces would produce a lighting seam on the very same edge.
    const dx = heightAt(x - 0.5, z, worldSeed) - heightAt(x + 0.5, z, worldSeed)
    const dz = heightAt(x, z - 0.5, worldSeed) - heightAt(x, z + 0.5, worldSeed)
    const size = Math.hypot(dx, 1, dz)
    normals.push(dx / size, 1 / size, dz / size)
    const noise = randomAt(x, z, worldSeed)
    const verge = Math.abs(x - trailX(-z)) + 0.48 * noise
    const track = (1 - smooth(1.45, 2.45, verge)) * smooth(24, 29, -z) * (1 - smooth(178, 183, -z))
    color.copy(grass).lerp(moss, 0.38 + 0.24 * Math.sin(z * 0.31 + x * 0.12))
      .lerp(rock, Math.max(smooth(1.08, 1.38, size), smooth(20, 40, y)))
      .lerp(gravel, 1 - smooth(5, 8.4, Math.abs(x - riverX(-z))))
      .lerp(path, track).multiplyScalar(0.81 + noise * 0.34)
    colors.push(color.r, color.g, color.b)
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()
  return geometry
}
