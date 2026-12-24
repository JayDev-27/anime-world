import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { grain } from '../../black-clover/maps/surface-nodes.js'
import { unlitSurface } from '../../../render/materials.js'

// Procedural WebGPU/TSL materials for Soul Society (Realm 05).
// All dimensions are measured in world-space metres so mortar joints, roof
// tiles, timber boards and flagstones keep crisp real-world scale everywhere.

const cloud = (p, size) => N.texture(grain(), p.div(size * 256)).r
const hash = N.Fn(([p]) => {
  const v = N.fract(p.xyx.mul(N.vec3(0.1031, 0.103, 0.0973))).toVar()
  v.addAssign(N.dot(v, v.yzx.add(33.33)))
  return N.fract(v.x.add(v.y).mul(v.z))
})

const relief = N.Fn(([height, strength]) => {
  const px = N.dFdx(N.positionView),
    py = N.dFdy(N.positionView)
  const n = N.normalView
  const a = N.cross(py, n),
    b = N.cross(n, px)
  const det = N.dot(px, a).toVar()
  const slope = N.sign(det)
    .mul(N.dFdx(height).mul(a).add(N.dFdy(height).mul(b)))
    .mul(strength)
  return N.normalize(N.abs(det).mul(n).sub(slope))
})

export const soulSkins = {
  plain: 0,
  sekkiseki: 1, // Pale crystalline spirit-stone ashlar (Seireitei walls)
  shikkui: 2, // Fine white Japanese lime plaster (halls, towers, estates)
  mikage: 3, // Dressed grey-white granite (plinths, stairs, bridges, curbs)
  timber: 4, // Warm cedar beams, columns, rafters, decks
  yakisugi: 5, // Charred dark cedar board-and-batten siding
  kawara: 6, // Curved grey Japanese ceramic roof tiles
  goldTile: 7, // Imperial glazed ochre-gold roof tiles
  shoji: 8, // Wooden lattice over translucent warm washi paper
  lacquer: 9, // Polished dark/vermilion Japanese lacquer timber
  bronze: 10, // Aged temple bronze & gilded ridge fittings
  banner: 11, // Woven ceremonial cloth
  glow: 12, // Warm paper lantern / brazier ember glow
  cliff: 13, // Stratified Sōkyoku rock face
  tatami: 14, // Woven rush-straw tatami mats with dark cloth heri borders
  doma: 15, // Packed-earth traditional entryway & kitchen floor
}

const skinKeys = Object.keys(soulSkins)
const skinCount = skinKeys.length

/** Unified procedural architectural material for all Soul Society buildings. */
export function soulMasonry(clock, night) {
  const m = new T.MeshStandardNodeMaterial({ side: T.FrontSide })
  const id = N.varying(N.attribute('skin', 'float'))
  const pick = (values, rest = 0) => {
    let sum = N.float(0)
    for (let k = 0; k < skinCount; k++) {
      const v = values[skinKeys[k]] ?? rest
      if (v) sum = sum.add(N.step(N.abs(id.sub(k)), 0.5).mul(v))
    }
    return sum
  }

  const paint = N.Fn(() => {
    const p = N.uv()
    const w = N.positionWorld
    const width = N.max(N.length(N.dFdx(p)), N.length(N.dFdy(p))).toVar()
    const fine = N.smoothstep(0.015, 0.08, width).oneMinus().toVar()
    const color = N.attribute('color', 'vec3').toVar()
    const height = N.float(0).toVar()

    // Base procedural noise fields
    const micro = cloud(p, 0.06).toVar()
    const mid = cloud(p, 0.45).toVar()
    const wide = cloud(p, 2.2).toVar()
    const broad = cloud(w.xz.add(w.y.mul(0.7)), 14.0).toVar()

    // --- Block / Tile Grid (used by sekkiseki, mikage, kawara, goldTile) ---
    const size = N.vec2(
      pick(
        {
          sekkiseki: 1.45,
          mikage: 1.05,
          kawara: 0.34,
          goldTile: 0.36,
          yakisugi: 0.24,
        },
        1,
      ),
      pick(
        {
          sekkiseki: 0.62,
          mikage: 0.48,
          kawara: 0.38,
          goldTile: 0.4,
          yakisugi: 3.6,
        },
        1,
      ),
    ).toVar()
    const q = p.div(size).toVar()
    const course = N.floor(q.y).toVar()
    const isStone = pick({ sekkiseki: 1, mikage: 1 }).toVar()
    const isTile = pick({ kawara: 1, goldTile: 1 }).toVar()
    const isBoard = pick({ yakisugi: 1 }).toVar()
    const stagger = N.fract(course.mul(0.5))
      .mul(isStone)
      .add(hash(N.vec2(course, 4.1)).mul(isStone).mul(0.35))
    q.x.addAssign(stagger)
    const cell = N.floor(q).toVar()
    const f = N.fract(q).toVar()
    const own = hash(cell.add(id.mul(13.7))).toVar()
    const gap = N.min(f, f.oneMinus()).mul(size).toVar()
    const near = N.smoothstep(0.2, 0.8, width.div(N.min(size.x, size.y)))
      .oneMinus()
      .toVar()

    // --- Sekkiseki & Mikage Stonework ---
    const stoneSeam = pick({ sekkiseki: 0.014, mikage: 0.016 }, 0.01)
    const stoneFlat = N.smoothstep(stoneSeam.mul(0.45), stoneSeam.mul(2.1), N.min(gap.x, gap.y))
    height.addAssign(
      stoneFlat
        .mul(isStone)
        .mul(0.018)
        .add(own.mul(isStone).mul(0.006))
        .mul(near),
    )
    const stoneVary = pick({ sekkiseki: 0.1, mikage: 0.18 })
    color.mulAssign(own.sub(0.5).mul(stoneVary).mul(near).add(1))
    const stoneMortar = N.mix(color.mul(0.58), N.vec3(0.46, 0.45, 0.43), 0.45)
    color.assign(N.mix(color, stoneMortar, stoneFlat.oneMinus().mul(isStone).mul(near).mul(0.82)))
    // Subtle crystalline spirit-stone sparkle on Sekkiseki
    const sparkle = N.smoothstep(0.76, 0.96, cloud(p.add(w.xz.mul(0.03)), 0.12)).mul(
      pick({ sekkiseki: 0.05 }),
    )
    color.addAssign(N.vec3(0.88, 0.94, 1.0).mul(sparkle).mul(fine))

    // --- Kawara & Gold Glazed Roof Tiles (authentic curved semicylindrical ridge rows) ---
    const rib = N.sin(f.x.mul(Math.PI)).toVar()
    const lap = f.y.oneMinus().toVar()
    const underLip = N.smoothstep(0.0, 0.18, f.y).toVar()
    height.addAssign(
      isTile
        .mul(rib.mul(0.045).add(lap.mul(0.018)).add(own.mul(0.005)))
        .mul(near),
    )
    const tileShadow = underLip.mul(0.48).add(0.52)
    const ribShade = rib.mul(0.42).add(0.66)
    color.mulAssign(N.mix(1, tileShadow.mul(ribShade), isTile.mul(near)))
    color.mulAssign(own.sub(0.5).mul(pick({ kawara: 0.24, goldTile: 0.2 })).mul(near).add(1))
    // Subtle lichen/patina on aged grey kawara roofs
    const moss = N.smoothstep(0.68, 0.9, mid.mul(0.55).add(broad.mul(0.45))).mul(
      pick({ kawara: 0.22 }),
    )
    color.assign(N.mix(color, N.vec3(0.2, 0.25, 0.15), moss))

    // --- Shikkui White Lime Plaster ---
    const isPlaster = pick({ shikkui: 1 })
    height.addAssign(micro.mul(fine).mul(isPlaster).mul(0.004))
    // Subtle architectural grime/weathering at lower courses and under eaves
    const streak = N.smoothstep(0.58, 0.95, cloud(N.vec2(p.x, p.y.mul(0.08)), 0.45)).mul(
      pick({ shikkui: 0.08, sekkiseki: 0.14, mikage: 0.12 }),
    )
    color.mulAssign(streak.oneMinus())
    color.mulAssign(
      mid
        .sub(0.5)
        .mul(pick({ shikkui: 0.06, sekkiseki: 0.09, mikage: 0.1, banner: 0.08 }))
        .add(1),
    )
    color.mulAssign(broad.sub(0.5).mul(pick({ shikkui: 0.07, sekkiseki: 0.08 })).add(1))

    // --- Timber & Yakisugi Charred Cedar ---
    const fibre = cloud(N.vec2(p.x.mul(0.18), p.y.mul(3.4)), 0.035).toVar()
    const boardFibre = cloud(N.vec2(p.x.mul(3.4), p.y.mul(0.14)), 0.04).toVar()
    const isTimber = pick({ timber: 1, lacquer: 1 })
    height.addAssign(fibre.mul(fine).mul(pick({ timber: 0.009 })))
    color.mulAssign(N.mix(1, fibre.mul(0.42).add(0.76), pick({ timber: 1 })))
    color.mulAssign(N.mix(1, boardFibre.mul(0.32).add(0.8), isBoard))
    const battenGap = N.smoothstep(0.04, 0.14, N.min(f.x, f.x.oneMinus()))
    height.addAssign(battenGap.mul(isBoard).mul(0.015).mul(near))
    color.mulAssign(N.mix(1, battenGap.mul(0.52).add(0.48), isBoard.mul(near)))
    color.mulAssign(own.sub(0.5).mul(isBoard.mul(0.16)).mul(near).add(1))
    // Subtle lacquer gloss edge reflection
    color.mulAssign(isTimber.mul(0).add(1))

    // --- Shoji Wooden Lattice & Washi Paper ---
    const isShoji = pick({ shoji: 1 }).toVar()
    const pane = N.vec2(0.34, 0.42)
    const sq = p.div(pane)
    const sf = N.fract(sq)
    const sg = N.min(sf, sf.oneMinus()).mul(pane)
    const lattice = N.smoothstep(0.014, 0.028, N.min(sg.x, sg.y)).toVar()
    const frameWood = N.vec3(0.24, 0.16, 0.1)
    const washi = N.mix(color.mul(0.95), color.mul(1.06), mid.mul(0.6).add(0.2))
    color.assign(N.mix(color, N.mix(frameWood, washi, lattice), isShoji))
    height.addAssign(lattice.oneMinus().mul(isShoji).mul(0.016).mul(near))

    // --- Cliff Stratified Rock (for craggy Sōkyoku boulders & abutments) ---
    const isCliff = pick({ cliff: 1 })
    const strata = cloud(N.vec2(w.x.add(w.z).mul(0.05), w.y.mul(0.35).add(wide.mul(0.9))), 0.65)
    const fissure = N.smoothstep(0.1, 0.65, cloud(N.vec2(w.x.mul(0.16), w.y.mul(0.09)), 0.8))
    color.assign(
      N.mix(
        color,
        color.mul(strata.mul(0.5).add(0.62)).mul(fissure.mul(0.35).add(0.72)),
        isCliff,
      ),
    )
    height.addAssign(isCliff.mul(strata.mul(0.12).add(micro.mul(0.03))))

    // --- Tatami Woven Rush-Straw Mats with Dark Cloth Heri Borders ---
    const isTatami = pick({ tatami: 1 }).toVar()
    const matSize = N.vec2(1.8, 0.9)
    const mq = p.div(matSize).toVar()
    const mrow = N.floor(mq.y)
    mq.x.addAssign(N.fract(mrow.mul(0.5)).mul(0.5))
    const mf = N.fract(mq)
    const mOwn = hash(N.floor(mq))
    const weave = cloud(N.vec2(p.x.mul(14.0), p.y.mul(2.2)), 0.04)
    const borderX = N.smoothstep(0.02, 0.045, N.min(mf.x, mf.x.oneMinus()).mul(matSize.x))
    const borderY = N.smoothstep(0.02, 0.045, N.min(mf.y, mf.y.oneMinus()).mul(matSize.y))
    const insideMat = borderX.mul(borderY)
    const straw = color.mul(weave.mul(0.18).add(0.9)).mul(mOwn.sub(0.5).mul(0.12).add(1))
    const heri = N.vec3(0.14, 0.16, 0.13)
    color.assign(N.mix(color, N.mix(heri, straw, insideMat), isTatami))
    height.addAssign(isTatami.mul(insideMat.mul(0.008).add(weave.mul(0.003).mul(fine))))

    // --- Doma Tamped Earth Utility Floor ---
    const isDoma = pick({ doma: 1 }).toVar()
    const pebbleD = N.smoothstep(0.72, 0.92, cloud(p.add(3.7), 0.06)).mul(fine)
    color.assign(N.mix(color, color.mul(mid.mul(0.24).add(0.86)).mul(pebbleD.mul(0.2).add(0.94)), isDoma))
    height.addAssign(isDoma.mul(micro.mul(0.01).add(pebbleD.mul(0.014))))

    return N.vec4(color, height)
  })

  const drawn = paint().toVar()
  m.colorNode = N.vec4(drawn.xyz, 1)
  m.normalNode = relief(drawn.w, 1.0)
  m.roughnessNode = pick(
    {
      bronze: 0.28,
      goldTile: 0.34,
      lacquer: 0.24,
      kawara: 0.46,
      sekkiseki: 0.68,
      mikage: 0.72,
      shikkui: 0.88,
      timber: 0.78,
      yakisugi: 0.84,
      shoji: 0.86,
      cliff: 0.94,
      tatami: 0.92,
      doma: 0.96,
    },
    0.85,
  )
  m.metalnessNode = pick({ bronze: 0.78, goldTile: 0.42, lacquer: 0.08, kawara: 0.06 })

  const lit = N.reference('value', 'float', night)
  const flicker = N.sin(N.reference('value', 'float', clock).mul(3.1).add(N.positionWorld.x))
    .mul(0.08)
    .add(0.94)
  m.emissiveNode = N.vec3(1.0, 0.72, 0.32)
    .mul(pick({ glow: 1.85 }))
    .mul(flicker)
    .add(
      N.vec3(1.0, 0.82, 0.48)
        .mul(pick({ shoji: 0.16 }))
        .mul(lit.mul(3.2).add(0.55)),
    )
  return m
}

/** World-space procedural terrain shader: limestone plazas, avenues, cliffs, Rukongai dirt & grass. */
export function soulLand() {
  const m = new T.MeshStandardNodeMaterial({ roughness: 0.94 })
  // cover: x = Seireitei stone paving, y = avenue/ceremonial flagstone, z = Rukongai dirt lane, w = yard grass
  const cover = N.varying(N.attribute('cover', 'vec4'))
  const paint = N.Fn(() => {
    const w = N.positionWorld
    const p = w.xz
    const up = N.normalWorldGeometry.y
    const small = cloud(p, 0.08).toVar()
    const mid = cloud(p, 0.75).toVar()
    const wide = cloud(p, 4.5).toVar()
    const broad = cloud(p.add(73), 24.0).toVar()
    const width = N.max(N.length(N.dFdx(p)), N.length(N.dFdy(p))).toVar()
    const near = N.smoothstep(0.08, 0.55, width).oneMinus().toVar()
    const fine = N.smoothstep(0.02, 0.14, width).oneMinus().toVar()
    const rag = mid.sub(0.5).mul(0.45).add(wide.sub(0.5).mul(0.25)).toVar()

    // Outer countryside grass (rich sunlit meadow with soft tonal patches)
    let grass = N.mix(
      N.vec3(0.2, 0.3, 0.11),
      N.vec3(0.32, 0.41, 0.18),
      broad.mul(0.6).add(wide.mul(0.4)),
    ).toVar()
    grass = N.mix(
      grass,
      N.vec3(0.4, 0.39, 0.2),
      N.smoothstep(0.65, 0.95, wide.mul(0.5).add(broad.mul(0.5))).mul(0.4),
    ).toVar()
    grass = grass.mul(small.sub(0.5).mul(0.32).mul(fine).add(mid.sub(0.5).mul(0.22)).add(1)).toVar()
    let height = small.mul(0.025).mul(fine).add(mid.mul(0.05)).toVar()

    // Rukongai grass yards (slightly warmer tended moss/grass with soft organic edge)
    const yard = N.mix(N.vec3(0.22, 0.32, 0.12), N.vec3(0.34, 0.42, 0.18), mid)
    grass = N.mix(grass, yard, N.smoothstep(0.18, 0.82, cover.w.add(rag.mul(0.55))))

    // Packed earth lanes & Rukongai streets (with scattered pebbles & soft blended edges)
    let dirt = N.mix(
      N.vec3(0.38, 0.3, 0.2),
      N.vec3(0.55, 0.46, 0.33),
      wide.mul(0.45).add(mid.mul(0.55)),
    ).toVar()
    const pebble = N.smoothstep(0.72, 0.9, cloud(p.add(9.2), 0.05)).mul(fine)
    dirt = dirt.mul(pebble.mul(0.35).add(0.95)).toVar()
    const trod = N.smoothstep(0.16, 0.84, cover.z.add(rag.mul(0.6))).toVar()
    let color = N.mix(grass, dirt, trod).toVar()
    height = N.mix(height, pebble.mul(0.02).add(mid.mul(0.03)), trod).toVar()

    // Seireitei pale dressed limestone flagstones (mikage-ishi)
    const fq = p.div(N.vec2(1.45, 1.15)).toVar()
    const row = N.floor(fq.y)
    fq.x.addAssign(N.fract(row.mul(0.5)).add(hash(N.vec2(row, 2.7)).mul(0.25)))
    const ff = N.fract(fq)
    const fown = hash(N.floor(fq)).toVar()
    const fgap = N.min(ff, ff.oneMinus()).mul(N.vec2(1.45, 1.15))
    const fflat = N.smoothstep(0.015, 0.045, N.min(fgap.x, fgap.y)).toVar()
    let plaza = N.mix(
      N.vec3(0.66, 0.65, 0.62),
      N.vec3(0.81, 0.79, 0.75),
      fown.mul(near).add(near.oneMinus().mul(0.5)).mul(0.55).add(broad.mul(0.45)),
    ).toVar()
    const seamCol = N.mix(N.vec3(0.42, 0.42, 0.39), N.vec3(0.28, 0.33, 0.2), wide.mul(0.55))
    plaza = N.mix(seamCol, plaza, N.mix(1, fflat, near)).toVar()
    plaza = plaza.mul(small.mul(0.1).add(0.95)).toVar()
    const paved = N.smoothstep(0.32, 0.62, cover.x.add(rag.mul(0.12))).toVar()
    color = N.mix(color, plaza, paved).toVar()
    height = N.mix(height, fflat.mul(0.018).add(fown.mul(0.008)).mul(near), paved).toVar()

    // Grand radial avenues & ceremonial ring slabs (staggered ivory-granite blocks)
    const aq = p.div(N.vec2(1.65, 0.9)).toVar()
    const arow = N.floor(aq.y)
    aq.x.addAssign(N.fract(arow.mul(0.5)))
    const af = N.fract(aq)
    const agap = N.min(af, af.oneMinus()).mul(N.vec2(1.65, 0.9))
    const aflat = N.smoothstep(0.012, 0.036, N.min(agap.x, agap.y)).toVar()
    const aown = hash(N.floor(aq))
    let avenue = N.mix(
      N.vec3(0.79, 0.77, 0.73),
      N.vec3(0.91, 0.89, 0.85),
      aown.mul(0.35).add(mid.mul(0.65)),
    ).toVar()
    avenue = N.mix(N.vec3(0.58, 0.56, 0.52), avenue, N.mix(1, aflat, near)).toVar()
    const onAve = N.smoothstep(0.35, 0.65, cover.y).mul(paved).toVar()
    color = N.mix(color, avenue, onAve).toVar()
    height = N.mix(height, aflat.mul(0.014).mul(near), onAve).toVar()

    // Steep cliffs (Sōkyoku Hill, Senkaimon drum, Senzaikyū rise): stratified pale-grey granite rock
    const bed = w.y.mul(0.42).add(p.x.mul(0.04)).add(wide.mul(1.8)).toVar()
    const layers = cloud(N.vec2(bed, p.x.add(p.y).mul(0.06)), 0.55).toVar()
    const crack = N.smoothstep(0.12, 0.68, cloud(N.vec2(p.x.mul(0.18), w.y.mul(0.09)), 0.7))
    let rock = N.mix(
      N.vec3(0.33, 0.31, 0.29),
      N.vec3(0.58, 0.55, 0.5),
      layers.mul(0.65).add(mid.mul(0.35)),
    ).toVar()
    rock = rock.mul(crack.mul(0.3).add(0.75)).mul(small.mul(0.2).add(0.9)).toVar()
    const steep = N.smoothstep(0.84, 0.66, up.add(rag.mul(0.09))).toVar()
    color = N.mix(color, rock, steep).toVar()
    height = N.mix(height, layers.mul(0.26).add(crack.mul(0.12)), steep).toVar()

    return N.vec4(color, height)
  })
  const drawn = paint().toVar()
  m.colorNode = N.vec4(drawn.xyz, 1)
  m.normalNode = relief(drawn.w, 1.0)
  return m
}

/** Procedural luminous Soul Society sky dome with layered sunlit clouds. */
export function soulSky(clock, sunDir) {
  const m = unlitSurface({ side: T.BackSide, depthWrite: false, fog: false })
  const time = N.reference('value', 'float', clock)
  const paint = N.Fn(() => {
    const dir = N.normalize(N.positionGeometry)
    const elev = N.clamp(dir.y, 0, 1)
    const zenith = N.vec3(0.24, 0.5, 0.86)
    const midSky = N.vec3(0.56, 0.76, 0.94)
    const horizon = N.vec3(0.86, 0.91, 0.96)
    const base = N.mix(
      N.mix(horizon, midSky, N.smoothstep(0.0, 0.34, elev)),
      zenith,
      N.smoothstep(0.24, 0.88, elev),
    ).toVar()

    // Sun disk + luminous atmospheric scattering halo
    const sdot = N.max(0, N.dot(dir, N.normalize(N.vec3(sunDir.x, sunDir.y, sunDir.z))))
    const halo = N.pow(sdot, 9).mul(0.28).add(N.pow(sdot, 180).mul(1.15))
    base.addAssign(N.vec3(1.0, 0.95, 0.84).mul(halo))

    // High sunlit drifting cirrus/cumulus cloud veils
    const skyUV = dir.xz.div(elev.add(0.18)).mul(0.45)
    const drift1 = cloud(skyUV.add(N.vec2(time.mul(0.004), time.mul(0.0015))), 0.015)
    const drift2 = cloud(skyUV.mul(1.9).sub(N.vec2(time.mul(0.0025), time.mul(0.003))), 0.012)
    const wisp = N.smoothstep(0.46, 0.86, drift1.mul(0.6).add(drift2.mul(0.4))).mul(
      N.smoothstep(0.03, 0.2, elev),
    )
    const cloudCol = N.mix(N.vec3(0.92, 0.94, 0.98), N.vec3(1.0, 0.98, 0.94), N.pow(sdot, 3))
    return N.vec4(N.mix(base, cloudCol, wisp.mul(0.55)), 1)
  })
  m.colorNode = paint()
  return m
}

/** Subtle translucent Shakonmaku barrier dome shimmering high over Seireitei. */
export function shakonmaku(clock) {
  const m = unlitSurface({
    transparent: true,
    depthWrite: false,
    side: T.FrontSide,
    fog: false,
    blending: T.AdditiveBlending,
  })
  const time = N.reference('value', 'float', clock)
  const build = N.Fn(() => {
    const p = N.positionGeometry
    const facing = N.abs(N.dot(N.normalView, N.positionViewDirection))
    const rim = facing.oneMinus().pow(5.0)
    const cell = N.vec2(N.atan(p.x, p.z).mul(36), p.y.mul(0.09))
    const line = N.smoothstep(
      0.47,
      0.5,
      N.abs(N.fract(cell.x.add(N.fract(N.floor(cell.y).mul(0.5)))).sub(0.5)),
    ).max(N.smoothstep(0.475, 0.5, N.abs(N.fract(cell.y).sub(0.5))))
    const wave = N.sin(p.y.mul(0.025).sub(time.mul(0.28))).mul(0.5).add(0.5)
    const fadeTop = N.float(1).sub(N.smoothstep(260, 440, p.y)).mul(0.5).add(0.5)
    const fade = N.smoothstep(0, 65, p.y).mul(fadeTop)
    return rim.mul(0.18).add(line.mul(0.025).mul(wave)).mul(fade)
  })
  const alpha = build()
  m.colorNode = N.vec4(N.vec3(0.76, 0.9, 1.0).mul(alpha), alpha)
  return m
}

/** Animated reflective pond water for Kuchiki Manor's garden. */
export function soulWater(clock) {
  const m = new T.MeshStandardNodeMaterial({ transparent: true, roughness: 0.1, metalness: 0.16 })
  const time = N.reference('value', 'float', clock)
  const waveSlope = N.Fn(() => {
    const p = N.positionWorld.xz
    const slope = N.vec2(0).toVar()
    for (const [len, ang, amp] of [
      [3.8, 0.3, 0.028],
      [2.3, -0.9, 0.024],
      [1.3, 1.4, 0.02],
      [0.75, -2.1, 0.014],
    ]) {
      const k = (Math.PI * 2) / len
      const d = N.vec2(Math.sin(ang), Math.cos(ang))
      const ph = N.dot(p, d).mul(k).sub(time.mul(Math.sqrt(9.8 * k) * 0.4))
      slope.addAssign(d.mul(N.cos(ph).mul(amp)))
    }
    return N.normalize(N.cameraViewMatrix.mul(N.vec4(slope.x.negate(), 1, slope.y.negate(), 0)).xyz)
  })
  m.normalNode = waveSlope()
  const p = N.positionWorld.xz
  const rim = N.dot(N.normalView, N.positionViewDirection).max(0).oneMinus().pow(3.5)
  const deep = N.vec3(0.06, 0.24, 0.32)
  const shallow = N.vec3(0.14, 0.44, 0.46)
  const skyCol = N.vec3(0.68, 0.82, 0.94)
  const swirl = cloud(p.add(N.vec2(time.mul(0.08), time.mul(-0.06))), 0.04)
  const waterCol = N.mix(deep, shallow, swirl.mul(0.65).add(0.15))
  m.colorNode = N.vec4(N.mix(waterCol, skyCol, rim.mul(0.68)), 1)
  m.opacityNode = N.float(0.88)
  return m
}

/** Distant layered mountain ridge ring encircling Soul Society's horizon. */
export function horizonRange() {
  const m = new T.MeshStandardNodeMaterial({ roughness: 0.98 })
  const w = N.positionWorld
  const ridge = cloud(w.xz, 36).mul(0.55).add(cloud(w.xz.add(19), 11).mul(0.45))
  const low = N.vec3(0.24, 0.33, 0.18)
  const mid = N.vec3(0.32, 0.39, 0.3)
  const high = N.vec3(0.54, 0.59, 0.64)
  const col = N.mix(
    N.mix(low, mid, N.smoothstep(18, 95, w.y.add(ridge.mul(35)))),
    high,
    N.smoothstep(95, 190, w.y.add(ridge.mul(40))),
  )
  m.colorNode = N.vec4(col, 1)
  return m
}
