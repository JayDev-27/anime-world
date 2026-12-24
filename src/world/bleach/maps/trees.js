import * as T from 'three/webgpu'
import { unlitSurface } from '../../../render/materials.js'
import { Plant, cut, golden } from '../../black-clover/maps/trees.js'
import { foliage } from '../../black-clover/maps/surface-nodes.js'
import { random } from '../../../shared/terrain-math.js'
import { blocked, districts, gates, ground, hill, prison, wall } from './plan.js'

const { cos, sin, hypot, PI, max, min } = Math
const V = (x, y, z) => new T.Vector3(x, y, z)

const sakuraBark = new T.Color(0x4a3931)
const pineBark = new T.Color(0x563f30)
const bambooCulm = new T.Color(0x5e8a4a)

const sakuraTones = [0xf7c6d8, 0xf2a5c1, 0xffe4ee, 0xe88cad].map((c) => new T.Color(c))
const pineTones = [0x1b3c28, 0x2c5637, 0x45744a].map((c) => new T.Color(c))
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
  const boughs = detail ? 6 : 4
  for (let i = 0; i < boughs; i++) {
    const a = (i / boughs) * PI * 2 + (rng() - 0.5) * 0.45
    const t0 = 0.55 + (i % 2) * 0.25
    const start = new T.CatmullRomCurve3(trunk).getPoint(min(0.95, t0))
    const spread = 3.2 + rng() * 2.2
    const rise = 1.6 + rng() * 1.8
    const d = V(cos(a) * spread, rise, sin(a) * spread)
    const mid = start.clone().addScaledVector(d, 0.5).add(V(0, 0.65, 0))
    const end = start.clone().add(d)
    plant.limb([start, mid, end], 0.19, 0.06, detail ? 5 : 4, detail ? 4 : 3, sakuraBark)
    tips.push(end)

    // Secondary forked drooping branchlets carrying rich blossom clouds
    const forks = detail ? 3 : 2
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

  // Layer airy sunlit pink blossom sprays around every branch tip
  const spraysPerTip = detail ? 26 : 16
  for (const tip of tips) {
    const rad = detail ? 2.15 : 2.1
    for (let i = 0; i < spraysPerTip; i++) {
      const y = 1 - (2 * (i + 0.5)) / spraysPerTip
      const a = i * golden + tip.x * 0.7
      const q = Math.sqrt(max(0, 1 - y * y))
      const d = V(cos(a) * q, y * 0.7, sin(a) * q).normalize()
      const at = tip.clone().addScaledVector(d, rad * (0.35 + 0.65 * rng() ** 0.7))
      const col = pickTone(sakuraTones, 0.25 + 0.55 * (y * 0.5 + 0.5) + 0.25 * (rng() - 0.5))
      const long = (detail ? 1.02 : 1.18) * (0.78 + 0.42 * rng())
      plant.spray(
        at,
        bend(d, 0.65 + 0.5 * rng(), rng() * PI * 2),
        V(0, 1, 0),
        long,
        long * 1.08,
        d.clone().add(V(0, 0.45, 0)).normalize(),
        col,
        cut.broad,
        { fold: 0.26, droop: 0.26, fine: true },
      )
    }
  }
  return plant.build()
}

/** Pure-3D sculpted Japanese black pine (kuromatsu) with lush tiered horizontal needle pads. */
function buildPine(seed, detail = 1) {
  const plant = new Plant()
  const rng = random(seed)
  const tall = 10.5 + rng() * 3.5
  const driftX = (rng() - 0.5) * 1.6
  const driftZ = (rng() - 0.5) * 1.6
  const trunk = [
    V(0, -0.5, 0),
    V(driftX * 0.35, tall * 0.28, -driftZ * 0.2),
    V(-driftX * 0.25, tall * 0.58, driftZ * 0.4),
    V(driftX * 0.4, tall * 0.88, driftZ * 0.2),
    V(driftX * 0.2, tall, 0),
  ]
  const spine = new T.CatmullRomCurve3(trunk)
  plant.limb(trunk, 0.48, 0.1, detail ? 6 : 5, detail ? 6 : 4, pineBark, { flare: 0.65 })

  const tiers = detail ? 9 : 6
  for (let t = 0; t < tiers; t++) {
    const frac = 0.28 + (t / (tiers - 1)) * 0.7
    const start = spine.getPoint(frac)
    const limbsPerTier = detail ? 2 : 1
    for (let l = 0; l < limbsPerTier; l++) {
      const reach = (4.8 - (t / tiers) * 2.5) * (0.85 + rng() * 0.35)
      const a = t * golden + l * PI * 0.92 + rng() * 0.45
      const end = start.clone().add(V(cos(a) * reach, -0.25 + rng() * 0.65, sin(a) * reach))
      plant.limb(
        [start, start.clone().lerp(end, 0.5).add(V(0, 0.28, 0)), end],
        0.19 - t * 0.014,
        0.045,
        4,
        3,
        pineBark,
      )
      const sprays = detail ? 20 : 12
      for (let i = 0; i < sprays; i++) {
        const sa = i * golden + t + l * 1.3
        const rad = (1.35 + (1 - t / tiers) * 1.45) * (0.3 + 0.7 * rng())
        const at = end.clone().add(V(cos(sa) * rad, (rng() - 0.3) * 0.72, sin(sa) * rad))
        const d = V(cos(sa), 0.12 + rng() * 0.3, sin(sa)).normalize()
        const col = pickTone(pineTones, 0.18 + 0.68 * rng())
        const long = (detail ? 1.25 : 1.45) * (0.82 + 0.42 * rng())
        plant.spray(
          at,
          d,
          V(0, 1, 0),
          long,
          long * 1.15,
          V(0, 1, 0).addScaledVector(d, 0.35).normalize(),
          col,
          cut.needle,
          { fold: 0.22, droop: 0.16, fine: !!detail },
        )
      }
    }
  }
  // Crown apex needle tuft
  const top = spine.getPoint(1.0)
  for (let i = 0; i < (detail ? 14 : 8); i++) {
    const a = i * golden
    const d = V(cos(a) * 0.85, 0.55, sin(a) * 0.85).normalize()
    plant.spray(
      top.clone().add(V(cos(a) * 0.45, 0.15 * rng(), sin(a) * 0.45)),
      d,
      V(0, 1, 0),
      1.2,
      1.15,
      V(0, 1, 0),
      pickTone(pineTones, 0.45 + 0.45 * rng()),
      cut.needle,
      { fold: 0.24, droop: 0.12, fine: !!detail },
    )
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
    for (let s = 0; s < 5; s++) {
      const tip = pts[2].clone().add(V((rng() - 0.5) * 1.2, -s * 0.55, (rng() - 0.5) * 1.2))
      const d = V(cos(rng() * PI * 2), -0.15, sin(rng() * PI * 2)).normalize()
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

/** Place instanced pure-3D sakura, pine, bamboo groves & drifting sakura petals across Soul Society. */
export function trees(scene, clock) {
  // Always keep alpha-cutout enabled so distant Rukongai & forest trees never render solid square quads.
  const leafMat = foliage(clock, true)
  const leafMatFar = leafMat

  const sakuraHero = buildSakura(101, 1)
  const sakuraFar = buildSakura(202, 0)
  const pineHero = buildPine(303, 1)
  const pineFar = buildPine(404, 0)
  const bambooGeo = buildBamboo(505)

  const placements = {
    sakuraHero: [],
    sakuraFar: [],
    pineHero: [],
    pineFar: [],
    bamboo: [],
  }
  const petalCenters = []

  let seed = 23
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const push = (list, x, z, scale = 1, yaw = rnd() * PI * 2) => {
    const y = ground(x, z)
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
      if (i % 2 === 0) petalCenters.push([x, ground(x, z) + 5.5, z])
    }
  }

  // Grand Kuchiki Manor garden: overhanging sakura by the koi pond + sculpted bamboo grove + pines
  for (const [x, z, s] of [
    [166, 122, 1.25],
    [144, 108, 1.15],
    [162, 102, 1.05],
    [114, 118, 1.1],
    [118, 152, 1.15],
  ]) {
    if (!blocked(x, z, 1.4)) {
      push(placements.sakuraHero, x, z, s)
      petalCenters.push([x, 5.5, z])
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
          if (r < 260) petalCenters.push([x, 5.2, z])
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

  const meshes = []
  const dummy = new T.Object3D()
  const addBatch = (name, geo, list, mat, castShadow) => {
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
    im.computeBoundingSphere()
    scene.add(im)
    meshes.push(im)
  }

  addBatch('Sakura trees', sakuraHero, placements.sakuraHero, leafMat, true)
  addBatch('Rukongai sakura', sakuraFar, placements.sakuraFar, leafMatFar, false)
  addBatch('Black pines', pineHero, placements.pineHero, leafMat, true)
  addBatch('Outer pines', pineFar, placements.pineFar, leafMatFar, false)
  addBatch('Bamboo groves', bambooGeo, placements.bamboo, leafMat, true)

  // Gentle instanced drifting sakura petals in the breeze
  const petalCount = min(420, petalCenters.length * 14)
  let petalMesh = null
  const petalData = []
  if (petalCount > 0) {
    const pGeo = new T.PlaneGeometry(0.18, 0.12)
    const pMat = unlitSurface({
      color: 0xffd2e3,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
    petalMesh = new T.InstancedMesh(pGeo, pMat, petalCount)
    petalMesh.name = 'Drifting sakura petals'
    for (let i = 0; i < petalCount; i++) {
      const c = petalCenters[i % petalCenters.length]
      petalData.push({
        cx: c[0],
        cy: c[1],
        cz: c[2],
        ox: (rnd() - 0.5) * 26,
        oy: rnd() * 7,
        oz: (rnd() - 0.5) * 26,
        spd: 0.35 + rnd() * 0.45,
        phase: rnd() * PI * 2,
      })
    }
    scene.add(petalMesh)
    meshes.push(petalMesh)
  }

  return {
    meshes,
    step(t) {
      if (!petalMesh) return
      for (let i = 0; i < petalData.length; i++) {
        const p = petalData[i]
        const fall = (t * p.spd + p.phase) % 7.5
        const x = p.cx + p.ox + sin(t * 0.7 + p.phase) * 2.2 + fall * 0.55
        const y = max(0.3, p.cy + p.oy - fall)
        const z = p.cz + p.oz + cos(t * 0.6 + p.phase) * 2.0
        dummy.position.set(x, y, z)
        dummy.rotation.set(t * 1.6 + p.phase, t * 2.1, p.phase)
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        petalMesh.setMatrixAt(i, dummy.matrix)
      }
      petalMesh.instanceMatrix.needsUpdate = true
    },
  }
}
