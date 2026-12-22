import { Color } from 'three'
import { elevation, ground, path, stops } from './route.js'

const lookouts = stops.filter(([id]) => id === 'crown' || id === 'overlook')
const snow = new Color(0xe6effa)
const seam = new Color(0x383340)
const face = new Color(0x80726b)
const sun = new Color(0xb5a183)
const blue = new Color(0x676879)
function sequence(x, z) {
  let state = Math.imul(x, 73856093) ^ Math.imul(z, 19349663) ^ 0x59afb1
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
}

// All large shelves start on a vertex common to the fine and coarse grids.
// Bed edges follow the contour tangent. Their lower skirt extends into the
// slope, while the cap has a different dip and a fractured outer lip.
export function scree(cx, cz, cell, step) {
  const positions = [],
    colors = [],
    uv = [],
    indices = []
  const x0 = cx * cell,
    z0 = cz * cell
  const tint = new Color()
  function slab(x, y, z, angle, w, d, h, ice, random, conform = false) {
    const u = Math.cos(angle),
      v = Math.sin(angle)
    const tilt = (random() - 0.5) * 0.29 * h
    const skew = (random() - 0.5) * 0.33
    const chipped = 0.36 + random() * 0.42
    const corners = [
      [-0.98, -0.43],
      [-0.57, -0.94],
      [0.81, -0.76],
      [1, 0.31],
      [chipped, 0.92],
      [-0.6, 1],
      [-1, 0.56],
    ]
    const base = positions.length / 3
    const stone = random() < 0.42 ? blue : face
    const gain = 0.74 + 0.39 * random()
    function point(a, b, lift, c, brightness) {
      const along = (a + skew * b) * w,
        across = b * d
      const px = x + u * along - v * across,
        pz = z + v * along + u * across
      positions.push(px, (conform ? ground(px, pz) : y) + lift, pz)
      uv.push(px / 6, pz / 6)
      colors.push(c.r * brightness, c.g * brightness, c.b * brightness)
    }
    for (const [a, b] of corners) {
      const top = h * (0.69 - 0.16 * b + 0.35 * random()) + tilt * a
      const chip = 0.66 + 0.25 * random()
      point(a * 0.88, b * 0.85, -h - 1.9 * d, seam, 0.66)
      point(a, b, top * 0.57, stone, gain * 0.71)
      point(a * chip, b * chip, top, tint.copy(stone).lerp(sun, 0.42).lerp(snow, ice), gain)
    }
    const center = positions.length / 3
    point(-0.08, -0.09, h, tint.copy(sun).lerp(snow, ice), gain)
    for (let k = 0; k < corners.length; k++) {
      const a = base + 3 * k,
        b = base + 3 * ((k + 1) % corners.length)
      indices.push(
        a,
        a + 1,
        b,
        b,
        a + 1,
        b + 1,
        a + 1,
        a + 2,
        b + 1,
        b + 1,
        a + 2,
        b + 2,
        center,
        b + 2,
        a + 2,
      )
    }
  }
  for (let z = z0; z < z0 + cell; z += 4)
    for (let x = x0; x < x0 + cell; x += 4) {
      const y = elevation(x, z)
      if (y < 24 || path(x, z) < 5 || (Math.abs(x) < 74 && z > -193 && z < 176)) continue
      if (lookouts.some(([, , a, b]) => Math.abs(x - a) < 10 && Math.abs(z - b) < 13)) continue
      const dx = elevation(x - 1, z) - elevation(x + 1, z),
        dz = elevation(x, z - 1) - elevation(x, z + 1)
      const slope = Math.hypot(dx, dz) * 0.5
      if (slope < 0.56) continue
      const bed = y * 0.58 + 0.12 * x + 0.075 * z + 0.55 * Math.sin(x * 0.087 + z * 0.105)
      const random = sequence(x, z)
      if (Math.sin(bed) + 0.49 * Math.cos(0.15 * x - 0.11 * z) < 0.49 + random() * 0.59) continue
      const angle = Math.atan2(-dx, dz)
      const w = 1.44 + random() * 2.47,
        d = 0.64 + random() * 0.93
      const h = Math.min(2.65, slope * (0.67 + random() * 0.72))
      const ice = (y > 72 + random() * 10 || z > 146) && slope < 2.15 ? 0.55 + 0.44 * random() : 0
      slab(x, y, z, angle, w, d, h, ice, random)
      // Recessed second bed, broken at a different joint.
      if (random() < 0.53)
        slab(x, y, z, angle + 0.06, w * 1.18, d * 1.36, h * 0.49, ice * 0.55, random)
    }
  // Shallow talus on the actual 1 m walking triangles around both landings.
  // The spawn, camera boom and forward viewing cone stay clear.
  if (step === 1) {
    // Wind-scoured chips against the two outer snow banks below the kiln.
    if (cz === 1 && (cx === 0 || cx === -1)) {
      const side = cx === 0 ? 1 : -1
      const rng = sequence(side, 142)
      for (let i = 0; i < 52; i++) {
        const x = side * (2.72 + rng() * 1.65)
        const z = 133 + 3.6 * (i % 3) + rng() * 1.86
        const r = 0.056 + 0.37 * rng() ** 3
        slab(x, ground(x, z), z, rng() * 3, r, 0.56 * r, r * 0.36, 0.43 + 0.57 * rng(), rng, true)
      }
    }
    for (const [, , sx, sz] of lookouts) {
      if (sx + 7 < x0 || sx - 7 >= x0 + cell || sz + 6 < z0 || sz - 6 >= z0 + cell) continue
      const sign = Math.sign(sx)
      const random = sequence(sx, sz)
      for (const side of [-1, 1])
        for (let k = 0; k < 6; k++) {
          const x = sx + sign * (k * 0.92 - 0.54),
            z = sz + side * (2.3 + random() * 1.65)
          const w = 0.25 + 0.49 * random(),
            angle = 0.8 + random() * 1.55
          for (let i = 0; i < 9; i++) {
            const px = x + (i ? (random() - 0.5) * 1.46 : 0),
              pz = z + (i ? (random() - 0.5) * 1.73 : 0)
            const r = i ? 0.045 + random() ** 2 * 0.21 : w
            const spin = angle + 0.64 * (random() - 0.5)
            const seed = sequence(Math.round(px * 1000), Math.round(pz * 1000))
            if (px < x0 || px >= x0 + cell || pz < z0 || pz >= z0 + cell) continue
            slab(
              px,
              ground(px, pz),
              pz,
              spin,
              r,
              (0.38 + 0.28 * seed()) * r,
              r * (i ? 0.4 : 0.18),
              sx > 0 ? 0.36 + seed() * 0.54 : 0,
              seed,
              true,
            )
          }
        }
    }
  }
  return { positions, colors, uv, indices }
}

// Direct-mapped 32 × 32 anchor cache. Query the very same generator over
// one 4 m square. Its coarse pass excludes the walkable decorative chips.
// Only the side and cap triangles above the widest rim need testing for
// clearance. The buried skirt lies inside this footprint.
const anchors = new Array(1024)
const indicesPerFacet = 5 * 3,
  skirtIndices = 2 * 3
function shelfAt(i, j) {
  const slot = (i & 31) + ((j & 31) << 5)
  let entry = anchors[slot]
  if (entry?.i === i && entry.j === j) return entry
  const { positions: p, indices } = scree(i, j, 4, 4)
  entry = {
    i,
    j,
    faces: [],
    minX: Infinity,
    maxX: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity,
    top: -Infinity,
  }
  anchors[slot] = entry
  for (let k = 0; k < indices.length; k += 3) {
    if (k % indicesPerFacet < skirtIndices) continue
    const a = indices[k] * 3,
      b = indices[k + 1] * 3,
      c = indices[k + 2] * 3
    const ax = p[a],
      az = p[a + 2],
      bx = p[b],
      bz = p[b + 2],
      cx = p[c],
      cz = p[c + 2]
    const minX = Math.min(ax, bx, cx),
      maxX = Math.max(ax, bx, cx)
    const minZ = Math.min(az, bz, cz),
      maxZ = Math.max(az, bz, cz)
    const ay = p[a + 1],
      by = p[b + 1],
      cy = p[c + 1],
      top = Math.max(ay, by, cy)
    entry.minX = Math.min(entry.minX, minX)
    entry.maxX = Math.max(entry.maxX, maxX)
    entry.minZ = Math.min(entry.minZ, minZ)
    entry.maxZ = Math.max(entry.maxZ, maxZ)
    entry.top = Math.max(entry.top, top)
    entry.faces.push({ ax, az, ay, bx, bz, by, cx, cz, cy, minX, maxX, minZ, maxZ, top })
  }
  return entry
}

// Closest point on the portion of an edge above the step threshold.
function edgeHit(x, z, r2, y, ax, az, ay, bx, bz, by) {
  if (ay < y && by < y) return false
  const dx = bx - ax,
    dz = bz - az
  const lo = ay < y ? (y - ay) / (by - ay) : 0
  const hi = by < y ? (y - ay) / (by - ay) : 1
  const t = Math.max(lo, Math.min(hi, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
  return (ax + t * dx - x) ** 2 + (az + t * dz - z) ** 2 <= r2
}
function hits(f, x, z, r2, y) {
  const { ax, az, ay, bx, bz, by, cx, cz, cy } = f
  const det = (bx - ax) * (cz - az) - (bz - az) * (cx - ax)
  const u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / det
  const v = ((z - az) * (bx - ax) - (x - ax) * (bz - az)) / det
  if (u >= 0 && v >= 0 && u + v <= 1 && ay + (by - ay) * u + (cy - ay) * v >= y) return true
  // The maximum height over a disc intersecting this triangle is on a
  // triangle edge, or at the uphill extremum of the disc inside the face.
  const gx = ((by - ay) * (cz - az) - (cy - ay) * (bz - az)) / det
  const gz = ((cy - ay) * (bx - ax) - (by - ay) * (cx - ax)) / det
  const len2 = gx * gx + gz * gz
  if (len2 > 0) {
    const scale = Math.sqrt(r2 / len2)
    const s = u + (scale * (gx * (cz - az) - gz * (cx - ax))) / det
    const t = v + (scale * (gz * (bx - ax) - gx * (bz - az))) / det
    if (s >= 0 && t >= 0 && s + t <= 1 && ay + (by - ay) * s + (cy - ay) * t >= y) return true
  }
  return (
    edgeHit(x, z, r2, y, ax, az, ay, bx, bz, by) ||
    edgeHit(x, z, r2, y, bx, bz, by, cx, cz, cy) ||
    edgeHit(x, z, r2, y, cx, cz, cy, ax, az, ay)
  )
}

// Horizontal solid footprint, with 22 cm of step clearance above the
// terrain at the candidate feet. Pass a smaller radius for the camera.
export function screeObstacle(x, z, radius = 0.27) {
  // The largest rotated secondary bed fits inside a 6 m disc.
  if (!Number.isFinite(x + z + radius) || radius < 0) return false
  const reach = 6 + radius
  if (Math.abs(x) + reach < 74 && z - reach > -193 && z + reach < 176) return false
  let y
  for (let i = Math.ceil((x - reach) / 4); i * 4 <= x + reach; i++) {
    for (let j = Math.ceil((z - reach) / 4); j * 4 <= z + reach; j++) {
      const entry = shelfAt(i, j)
      if (
        x + radius < entry.minX ||
        x - radius > entry.maxX ||
        z + radius < entry.minZ ||
        z - radius > entry.maxZ
      )
        continue
      y ??= ground(x, z) + 0.22
      if (entry.top < y) continue
      for (const f of entry.faces) {
        if (
          f.top < y ||
          x + radius < f.minX ||
          x - radius > f.maxX ||
          z + radius < f.minZ ||
          z - radius > f.maxZ
        )
          continue
        if (hits(f, x, z, radius * radius, y)) return true
      }
    }
  }
  return false
}
