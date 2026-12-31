import { cellKey } from './arch.js'
import * as T from 'three/webgpu'
import { Plant, cut, golden, broadleaf, pine } from '../../black-clover/maps/trees.js'
import { foliage } from '../../black-clover/maps/surface-nodes.js'
import { random } from '../../../shared/terrain-math.js'
import { backdrop, blocked, districts, gates, ground, hill, prison, south, wall } from './plan.js'

const { cos, sin, hypot, PI, max, min } = Math
const V = (x, y, z) => new T.Vector3(x, y, z)

const sakuraBark = new T.Color(0x4a3931)
const bambooCulm = new T.Color(0x5e8a4a)

const sakuraTones = [0xf7c6d8, 0xf2a5c1, 0xffe4ee, 0xe88cad].map((c) => new T.Color(c))
const bambooTones = [0x4c7c39, 0x6ea04b, 0x8dbd62].map((c) => new T.Color(c))

function pickTone(palette, t) {
  const u = min(1, max(0, t))
  const c = new T.Color()
  if (u < 0.35) return c.copy(palette[0]).lerp(palette[1], u / 0.35)
  if (u < 0.72) return c.copy(palette[1]).lerp(palette[2], (u - 0.35) / 0.37)
  return c.copy(palette[2]).lerp(palette[3] ?? palette[2], (u - 0.72) / 0.28)
}

function bend(d, angle, spin) {
  const u = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)
  const s = u.clone().cross(d).normalize()
  const q = d.clone().cross(s)
  return d
    .clone()
    .multiplyScalar(cos(angle))
    .addScaledVector(s, sin(angle) * cos(spin))
    .addScaledVector(q, sin(angle) * sin(spin))
    .normalize()
}

/** Pure-3D gnarled branching Japanese cherry tree (sakura) with folded blossom sprays. */
function buildSakura(seed, detail = 1) {
  const plant = new Plant()
  const rng = random(seed)
  const tall = 6.2 + rng() * 1.8
  const leanX = (rng() - 0.5) * 1.8
  const leanZ = (rng() - 0.5) * 1.8
  const trunk = [
    V(0, -0.45, 0),
    V(leanX * 0.2, tall * 0.22, leanZ * 0.2),
    V(leanX * 0.65, tall * 0.44, leanZ * 0.65),
    V(leanX * 0.9, tall * 0.62, leanZ * 0.9),
  ]
  plant.limb(trunk, 0.44, 0.16, detail ? 7 : 5, detail ? 6 : 4, sakuraBark, { flare: 0.7 })

  const tips = []
  const boughs = 6
  for (let i = 0; i < boughs; i++) {
    const a = (i / boughs) * PI * 2 + (rng() - 0.5) * 0.45
    const t0 = 0.55 + (i % 2) * 0.25
    const start = new T.CatmullRomCurve3(trunk).getPoint(min(0.95, t0))
    const spread = 3.2 + rng() * 2.2
    const rise = 1.6 + rng() * 1.8
    const d = V(cos(a) * spread, rise, sin(a) * spread)
    const mid = start.clone().addScaledVector(d, 0.5).add(V(0, 0.65, 0))
    const end = start.clone().add(d)
    plant.limb([start, mid, end], 0.19, 0.06, detail ? 5 : 4, detail ? 4 : 2, sakuraBark)
    tips.push(end)

    // Secondary forked drooping branchlets carrying rich blossom clouds
    const forks = 3
    for (let f = 0; f < forks; f++) {
      const fa = a + (f - (forks - 1) / 2) * 0.78 + (rng() - 0.5) * 0.3
      const fl = 1.7 + rng() * 1.3
      const fEnd = mid
        .clone()
        .add(V(cos(fa) * fl, 0.6 + rng() * 1.1, sin(fa) * fl))
      plant.limb([mid, mid.clone().lerp(fEnd, 0.5).add(V(0, 0.35, 0)), fEnd], 0.1, 0.03, 4, 2, sakuraBark)
      tips.push(fEnd)
    }
  }

  // Both distances share every fork and twig. The folded sprays start on
  // the wood, so looking up through the blossoms never reveals loose cards.
  for (const tip of tips) {
    for (let i = 0; i < 8; i++) {
      const y = 1 - (2 * (i + 0.5)) / 8
      const a = i * golden + tip.x * 0.7
      const q = Math.sqrt(1 - y * y)
      const d = V(cos(a) * q, y * 0.7, sin(a) * q).normalize()
      const end = tip.clone().addScaledVector(d, 0.85 + 0.68 * rng())
      plant.limb([tip, end], 0.037, 0.012, 3, 1, sakuraBark)
      const col = pickTone(sakuraTones, 0.54 + 0.28 * y + 0.25 * (rng() - 0.5))
      const length = 1.04 + 0.4 * rng()
      const normal = d.clone().add(V(0, 0.45, 0)).normalize()
      for (const side of detail ? [0, -1, 1] : [0]) {
        const along = side ? bend(d, 0.86, a + side * PI / 2) : d
        const long = length * (detail ? 1 : 1.21)
        plant.spray(
          side ? tip.clone().lerp(end, 0.68) : end,
          along,
          V(0, 1, 0),
          long,
          long * (detail ? 1.08 : 1.42),
          normal,
          col,
          cut.broad,
          { fold: 0.26, droop: 0.26, fine: !!detail },
        )
      }
    }
  }
  return plant.build()
}

/** Graceful clustered bamboo grove (used in Kuchiki Manor & quiet gardens). */
function buildBamboo(seed) {
  const plant = new Plant()
  const rng = random(seed)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2 + rng() * 0.5
    const r = 0.2 + rng() * 1.1
    const bx = cos(a) * r
    const bz = sin(a) * r
    const h = 7.5 + rng() * 4.5
    const leanX = (rng() - 0.5) * 1.4
    const leanZ = (rng() - 0.5) * 1.4
    const pts = [
      V(bx, -0.2, bz),
      V(bx + leanX * 0.35, h * 0.45, bz + leanZ * 0.35),
      V(bx + leanX, h, bz + leanZ),
    ]
    plant.limb(pts, 0.08, 0.035, 5, 4, bambooCulm, { kind: cut.solid })
    const culm = new T.CatmullRomCurve3(pts)
    for (let s = 0; s < 5; s++) {
      const tip = culm.getPoint(1 - s * 0.055)
      const angle = a + s * golden
      const d = V(cos(angle), -0.15, sin(angle)).normalize()
      plant.spray(
        tip,
        d,
        V(0, 1, 0),
        1.15,
        0.95,
        V(0, 1, 0),
        pickTone(bambooTones, rng()),
        cut.broad,
        { fold: 0.2, droop: 0.32, fine: false },
      )
    }
  }
  return plant.build()
}

/** Place instanced pure-3D sakura, pine, and bamboo groves across Soul Society. */
export function trees(scene, clock) {
  // Always keep alpha-cutout enabled so distant Rukongai & forest trees never render solid square quads.
  const leafMat = foliage(clock, true)

  const sakuraHero = buildSakura(101, 1)
  const sakuraFar = buildSakura(101, 0)
  const pineHero = pine(61, 1)
  const pineFar = pine(13, 2)
  const bambooGeo = buildBamboo(505)

  const placements = {
    sakuraHero: [],
    sakuraFar: [],
    pineHero: [],
    pineFar: [],
    bamboo: [],
    oak: [],
  }

  let seed = 23
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const push = (list, x, z, scale = 1, yaw = rnd() * PI * 2) => {
    const y = ground(x, z) + backdrop(x, z)
    list.push({ x, y, z, s: scale, yaw })
  }

  // Iconic dense ring of blooming sakura trees encircling Senzaikyū's terrace
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * PI * 2 + (rnd() - 0.5) * 0.14
    const r = prison.r + 15 + rnd() * 14
    const x = prison.x + cos(a) * r
    const z = prison.z + sin(a) * r
    if (!blocked(x, z, 1.8)) {
      push(placements.sakuraHero, x, z, 1.15 + rnd() * 0.45)
    }
  }

  // Grand Kuchiki Manor garden: overhanging sakura by the koi pond + sculpted bamboo grove + pines
  for (const [x, z, s] of [
    [169, 123, 1.25],
    [141, 106, 1.15],
    [162, 102, 1.05],
    [114, 118, 1.1],
    [118, 152, 1.15],
  ]) {
    if (!blocked(x, z, 1.4)) {
      push(placements.sakuraHero, x, z, s)
    }
  }
  for (const [x, z, s] of [
    [168, 146, 1.1],
    [162, 158, 1.2],
    [152, 158, 1.0],
    [166, 134, 1.05],
  ]) {
    if (!blocked(x, z, 1.0)) push(placements.bamboo, x, z, s)
  }

  // Central 46 & Shin'ō Academy framing pines & sakura
  for (const [x, z, kind, s] of [
    [-162, -106, 'pineHero', 1.1],
    [-106, -162, 'pineHero', 1.05],
    [-162, -162, 'sakuraHero', 1.15],
    [-196, 344, 'pineHero', 1.15],
    [-144, 344, 'pineHero', 1.1],
    [-196, 318, 'sakuraHero', 1.1],
    [-144, 318, 'sakuraHero', 1.05],
  ]) {
    if (!blocked(x, z, 1.4)) push(placements[kind], x, z, s)
  }

  // Sakura avenues gently framing Seireitei's four grand approaches
  for (const g of gates) {
    for (let r = 110; r <= 390; r += 56) {
      for (const side of [-1, 1]) {
        const x = cos(g.a) * r + -sin(g.a) * side * 16.5
        const z = sin(g.a) * r + cos(g.a) * side * 16.5
        if (!blocked(x, z, 2.2) && hypot(x, z) > hill.r + 18) {
          push(placements.sakuraHero, x, z, 0.95 + rnd() * 0.25)
        }
      }
    }
  }

  // Scenic inner Seireitei garden groves
  for (let i = 0; i < 42; i++) {
    const r = 100 + rnd() * 310
    const a = rnd() * PI * 2
    const x = cos(a) * r
    const z = sin(a) * r
    if (blocked(x, z, 2.8)) continue
    if (Math.abs(x) < 20 || Math.abs(z) < 20) continue
    const kind = rnd() < 0.62 ? 'sakuraHero' : 'pineHero'
    push(placements[kind], x, z, 0.92 + rnd() * 0.35)
  }

  // Rukongai district yard trees & outer rolling country pine forest
  for (const d of districts) {
    const tx = d.x - 15 + rnd() * 6
    const tz = d.z + 15 + rnd() * 6
    if (!blocked(tx, tz, 1.8)) {
      const isSakura = d.number <= 8 ? rnd() < 0.6 : rnd() < 0.28
      push(placements[isSakura ? 'sakuraFar' : 'pineFar'], tx, tz, 0.95 + rnd() * 0.3)
    }
  }
  for (let i = 0; i < 360; i++) {
    const r = 1045 + rnd() * 440
    const a = rnd() * PI * 2
    const x = cos(a) * r
    const z = sin(a) * r
    if (hypot(x, z) < wall.r) continue
    push(placements.pineFar, x, z, 1.3 + rnd() * 0.85)
  }

  const verge = { pineHero: [], sakuraHero: [] }
  for (const { x, z, kind, scale, yaw } of south.trees) {
    push(verge[kind] ?? placements[kind], x, z, scale, yaw)
  }

  const meshes = []
  const dummy = new T.Object3D()
  const addCell = (name, geo, list, mat, castShadow) => {
    if (!list.length) return
    const im = new T.InstancedMesh(geo, mat, list.length)
    im.name = name
    im.castShadow = castShadow
    im.receiveShadow = true
    list.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z)
      dummy.rotation.set(0, p.yaw, 0)
      dummy.scale.setScalar(p.s)
      dummy.updateMatrix()
      im.setMatrixAt(idx, dummy.matrix)
    })
    im.instanceMatrix.needsUpdate = true
    im.computeBoundingBox()
    im.boundingBox.expandByScalar(1) // Allow wind displacement beyond the resting crown.
    im.boundingSphere = im.boundingBox.getBoundingSphere(new T.Sphere())
    scene.add(im)
    meshes.push(im)
    return im
  }

  const addBatch = (name, geo, list, mat, castShadow) => {
    const cells = Map.groupBy(list, (p) => cellKey(p.x, p.z, castShadow ? 140 : 320))
    for (const trees of cells.values()) addCell(name, geo, trees, mat, castShadow)
  }

  addBatch('Sakura trees', sakuraHero, placements.sakuraHero, leafMat, true)
  addBatch('Rukongai sakura', sakuraFar, placements.sakuraFar, leafMat, false)
  addBatch('Black pines', pineHero, placements.pineHero, leafMat, true)
  addBatch('Outer pines', pineFar, placements.pineFar, leafMat, false)
  const oak = (level) => broadleaf('oak', 653, level, [0x315231, 0x719042, 0xbcd456])

  // Keep each tree rooted at one matrix. Each cell has conservative bounds
  // for both crowns, so the culler never tests a stale silhouette.
  const rows = []
  for (const [name, list, near, far, cast] of [
    ['pineHero', verge.pineHero, pineHero, pineFar, true],
    ['sakuraHero', verge.sakuraHero, sakuraHero, sakuraFar, true],
    ['broadleaf', placements.oak, oak(0), oak(2), false],
  ]) {
    const groups = Map.groupBy(list, (p) => cellKey(p.x, p.z, 96))
    for (const group of groups.values()) {
      const mesh = addCell('South road ' + name, near, group, leafMat, cast)
      const bounds = mesh.boundingBox.clone()
      mesh.geometry = far
      mesh.computeBoundingBox()
      mesh.boundingBox.expandByScalar(1).union(bounds)
      mesh.boundingSphere = mesh.boundingBox.getBoundingSphere(new T.Sphere())
      mesh.geometry = near
      rows.push({ mesh, near, far, range: cast ? 192 : 52 })
    }
  }
  addBatch('Bamboo groves', bambooGeo, placements.bamboo, leafMat, true)

  return {
    meshes,
    trees: meshes,
    step(_t, eye) {
      if (eye) {
        for (const { mesh, near, far, range } of rows) {
          const distance = mesh.boundingBox.distanceToPoint(eye)
          // A return trip switches back before the camera reaches the
          // detailed row. The 32 m gap keeps a hovering lens stable.
          if (distance > range + 32) mesh.geometry = far
          else if (distance < range) mesh.geometry = near
        }
      }
    },
  }
}
