import * as T from 'three/webgpu'
import { districts, edge, ground, hill, prison, senkaimon, wall } from './plan.js'
import { horizonRange, shakonmaku, soulSky } from './nodes.js'

const { hypot, abs, max, min, sin, cos, PI } = Math

// Surface colour definitions shared by the terrain baker and the round map atlas.
const paving = [0.74, 0.72, 0.68]
const avenue = [0.85, 0.82, 0.76]
const rock = [0.46, 0.43, 0.39]
const dirt = [0.51, 0.43, 0.32]
const yard = [0.3, 0.41, 0.19]
const dry = [0.34, 0.41, 0.22]

/** True when (x, z) lies on one of Seireitei's grand radial avenues or ring boulevards. */
export function onAvenue(x, z) {
  const r = hypot(x, z)
  if (r > wall.r + 4) return false
  // Four grand cardinal avenues from the gates toward Sōkyoku Hill
  if (r > hill.r + 4 && (abs(x) < 10.5 || abs(z) < 10.5)) return true
  // Ceremonial inner ring plaza encircling Sōkyoku Hill
  if (r >= hill.r + 2 && r <= hill.r + 22) return true
  // Outer garrison ring boulevard inside the barracks ring
  if (r >= 248 && r <= 264) return true
  // Senkaimon approach avenue
  if (abs(x - senkaimon.x) < 7 && z > senkaimon.z + 36 && z < senkaimon.z + 82) return true
  return false
}

/** Flat RGB colour used by the round minimap atlas. */
export function ground_colour(x, z) {
  const r = hypot(x, z)
  const slope =
    max(abs(ground(x + 3, z) - ground(x - 3, z)), abs(ground(x, z + 3) - ground(x, z - 3))) / 6
  if (slope > 0.42) return rock
  if (r < wall.r) return onAvenue(x, z) ? avenue : paving
  if (abs(x) < 11 || abs(z) < 11) return dirt
  // Ring road around the outside of Seireitei wall
  if (r > wall.r + 2 && r < wall.r + 22) return dirt
  for (const d of districts)
    if (abs(x - d.x) < 56 && abs(z - d.z) < 56)
      return abs(x - d.x) < 44 && abs(z - d.z) < 44 ? yard : dirt
  return dry
}

/**
 * Baked 4-channel cover weights at (x, z) for the world-space soulLand shader:
 * x = Seireitei stone paving, y = avenue/ceremonial slabs, z = dirt lane, w = yard grass.
 */
function coverAt(x, z) {
  const r = hypot(x, z)
  const smooth = (v, a, b) => {
    const t = min(1, max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  const paved = 1 - smooth(r, wall.r - 4, wall.r + 3)
  let ave = 0
  if (r < wall.r + 2) {
    if (r > hill.r + 2) {
      const cardinal = max(1 - smooth(abs(x), 8.5, 11.5), 1 - smooth(abs(z), 8.5, 11.5))
      ave = max(ave, cardinal)
    }
    const innerRing =
      smooth(r, hill.r + 1, hill.r + 5) * (1 - smooth(r, hill.r + 19, hill.r + 24))
    const outerRing = smooth(r, 246, 250) * (1 - smooth(r, 262, 266))
    const senk =
      (1 - smooth(abs(x - senkaimon.x), 5.5, 8.5)) *
      smooth(z, senkaimon.z + 36, senkaimon.z + 40) *
      (1 - smooth(z, senkaimon.z + 78, senkaimon.z + 86))
    ave = max(ave, innerRing, outerRing, senk)
  }

  let dirtW = 0
  let yardW = 0
  if (r > wall.r - 2) {
    const cardinalRoad = max(1 - smooth(abs(x), 7.5, 13.5), 1 - smooth(abs(z), 7.5, 13.5))
    const moatRoad = smooth(r, wall.r + 1, wall.r + 4) * (1 - smooth(r, wall.r + 18, wall.r + 26))
    dirtW = max(cardinalRoad, moatRoad)
    for (const d of districts) {
      const ax = abs(x - d.x),
        az = abs(z - d.z)
      if (ax > 58 || az > 58) continue
      const inOuter = 1 - smooth(max(ax, az), 48, 56)
      const inYard = 1 - smooth(max(ax, az), 38, 46)
      yardW = max(yardW, inYard)
      dirtW = max(dirtW, inOuter * (1 - inYard * 0.92))
    }
    // Keep ring road clear right outside district intersections
    const ringLane = (rr) => smooth(r, rr - 58, rr - 54) * (1 - smooth(r, rr - 48, rr - 44))
    for (let j = 0; j < 5; j++) dirtW = max(dirtW, ringLane(500 + j * 120))
  }
  return [paved, ave, dirtW, yardW]
}

/** High-resolution ground sheet with cliff crags on Sōkyoku Hill & Senkaimon base. */
export function terrain(scene, material) {
  const n = 340
  const reach = edge + 140
  const g = new T.PlaneGeometry(2 * reach, 2 * reach, n, n)
  g.rotateX(-PI / 2)
  const pos = g.attributes.position
  const cover = new Float32Array(pos.count * 4)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    let y = ground(x, z)
    const r = hypot(x, z)
    // Add subtle craggy rock relief strictly along steep cliff walls so silhouettes look natural
    if (r > hill.r - 4 && r < hill.r + 5) {
      const ang = Math.atan2(z, x)
      const crag = (sin(ang * 17) * 0.55 + sin(ang * 31 + 1.4) * 0.35 + cos(ang * 7 - 0.8) * 0.4)
      const band = sin(min(1, max(0, (r - (hill.r - 4)) / 9)) * PI)
      y += crag * band * 2.1
    }
    const pr = hypot(x - prison.x, z - prison.z)
    if (pr > prison.r + 10 && pr < prison.r + 24) {
      const ang = Math.atan2(z - prison.z, x - prison.x)
      y += sin(ang * 11 + pr * 0.2) * 0.7
    }
    // Gentle rolling outer meadow hills beyond the Rukongai districts
    if (r > edge + 8) {
      const f = min(1, (r - edge - 8) / 130)
      y += f * f * (9 + sin(x * 0.014) * 5 + cos(z * 0.012) * 4 + sin((x + z) * 0.008) * 4)
    }
    pos.setY(i, y)
    const c = coverAt(x, z)
    cover[i * 4] = c[0]
    cover[i * 4 + 1] = c[1]
    cover[i * 4 + 2] = c[2]
    cover[i * 4 + 3] = c[3]
  }
  g.setAttribute('cover', new T.BufferAttribute(cover, 4))
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, material)
  mesh.name = 'Ground'
  mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}

/** Layered distant mountain horizon ring encircling Soul Society. */
export function mountains(scene) {
  const segs = 128,
    rings = 8
  const inner = 1140,
    outer = 2150
  const pos = []
  const idx = []
  for (let j = 0; j <= rings; j++) {
    const t = j / rings
    const r = inner + (outer - inner) * t
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * PI * 2
      const x = cos(a) * r
      const z = sin(a) * r
      // Leave a slightly lower valley behind the north gate so Soul King Palace stands clear
      const northGap = 1 - 0.55 * Math.pow(max(0, -sin(a)), 6)
      const peak =
        (sin(a * 5 + 0.7) * 0.35 +
          cos(a * 11 - 0.4) * 0.3 +
          sin(a * 19 + 1.9) * 0.2 +
          cos(a * 29) * 0.12 +
          0.95) *
        northGap
      const h = Math.pow(sin(t * PI), 0.75) * (62 + peak * 115)
      pos.push(x, h - 6, z)
    }
  }
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < segs; i++) {
      const a = j * (segs + 1) + i
      const b = a + 1
      const c = a + segs + 1
      const d = c + 1
      idx.push(a, c, b, b, c, d)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, horizonRange())
  mesh.name = 'Horizon ranges'
  scene.add(mesh)
  return mesh
}

/** Procedural Soul Society sky dome and subtle Shakonmaku spirit barrier dome. */
export function skyAndBarrier(scene, clock, sunDir) {
  const sky = new T.Mesh(new T.SphereGeometry(2350, 48, 28), soulSky(clock, sunDir))
  sky.name = 'Soul Society sky'
  scene.add(sky)

  // Translucent Shakonmaku barrier rising cleanly from the Seireitei wall rim
  const domeGeo = new T.SphereGeometry(wall.r + 3, 64, 28, 0, PI * 2, 0, PI / 2)
  const dome = new T.Mesh(domeGeo, shakonmaku(clock))
  dome.position.set(0, 12, 0)
  dome.name = 'Shakonmaku barrier'
  scene.add(dome)
  return { sky, dome }
}
