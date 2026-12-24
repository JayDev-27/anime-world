import * as T from 'three/webgpu'
import { unlitSurface } from '../../../render/materials.js'
import { SoulKit } from './arch.js'
import { soulWater } from './nodes.js'
import {
  barracks,
  bridge,
  compounds,
  gapHalf,
  gates,
  hill,
  prison,
  senkaimon,
  solids,
  wall,
  wallRing,
} from './plan.js'

const { hypot, atan2, cos, sin, PI, max } = Math

// Authentic Seireitei palette (no copied series crests or logos).
const paleStone = 0xe9e4d8
const granite = 0xcfc9bc
const darkGranite = 0x9f998d
const plaster = 0xf4efe3
const slate = 0x3b4048
const darkSlate = 0x2d3138
const gold = 0xc99c42
const goldTile = 0xd2a749
const cedar = 0x553b29
const darkWood = 0x3a281d
const vermilion = 0x8e2d22
const gateBanners = {
  north: 0x282b33,
  east: 0x2e5c82,
  south: 0x8e2d22,
  west: 0xebe6d9,
}

/** Draw a compound's tile-coped perimeter wall matching the exact collision segments. */
function buildCompoundPerimeter(k, cx, cz, w, d, gateSide, opts = {}) {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const z0 = cz - d / 2
  const z1 = cz + d / 2
  const g = wall.gap / 2
  const h = opts.h ?? 3.4
  const run = (side, lo, hi, fixed, axis) => {
    const seg = (a, b) =>
      axis === 'x'
        ? k.compoundWallRun(a, fixed, b, fixed, h, opts)
        : k.compoundWallRun(fixed, a, fixed, b, h, opts)
    if (gateSide !== side) return seg(lo, hi)
    const mid = (lo + hi) / 2
    seg(lo, mid - g)
    seg(mid + g, hi)
  }
  run('n', x0, x1, z0, 'x')
  run('s', x0, x1, z1, 'x')
  run('w', z0, z1, x0, 'z')
  run('e', z0, z1, x1, 'z')
  // Decorative corner masonry piers
  for (const sx of [x0, x1])
    for (const sz of [z0, z1]) {
      k.ishigaki(sx, 0, sz, 2.3, 2.3, 1.0, { stone: granite })
      k.box('shikkui', opts.plaster ?? plaster, sx, 1.0, sz, 1.9, h - 0.7, 1.9)
      k.curvedRoof('kawara', opts.tileCol ?? slate, sx, h + 0.35, sz, 2.1, 2.1, 1.15, {
        eave: 0.7,
        lift: 0.25,
        ridge: 0.2,
        rafters: false,
        steps: 2,
      })
    }
  // Ornate yakuimon gatehouse centered on the open gap
  const gatePos = {
    n: [cx, z0, PI],
    s: [cx, z1, 0],
    e: [x1, cz, PI / 2],
    w: [x0, cz, -PI / 2],
  }[gateSide]
  k.compoundGate(gatePos[0], 0, gatePos[1], gatePos[2], wall.gap - 0.6, {
    tileSkin: opts.gateGold ? 'goldTile' : 'kawara',
    tileCol: opts.gateGold ? goldTile : (opts.tileCol ?? slate),
    gold,
    plaster: opts.plaster ?? plaster,
    emblem: opts.emblem ?? null,
    tall: opts.gateTall ?? 6.2,
  })
}

/** Build a detailed division main hall inside the exact `solids` footprint. */
function buildDivisionHall(k, b, s) {
  const w = s.x1 - s.x0
  const d = s.z1 - s.z0
  const cx = (s.x0 + s.x1) / 2
  const cz = (s.z0 + s.z1) / 2
  const onX = b.gate === 'e' || b.gate === 'w'
  const yaw = { n: PI, s: 0, e: PI / 2, w: -PI / 2 }[b.gate]
  const long = onX ? d : w
  const deep = onX ? w : d
  const isFirst = b.number === 1
  const isFourth = b.number === 4
  const isSixth = b.number === 6
  const isTwelfth = b.number === 12
  const tileSkin = isFirst ? 'goldTile' : 'kawara'
  const tileCol = isFirst ? goldTile : isSixth ? darkSlate : isTwelfth ? 0x323741 : slate
  const wallHue = b.hue

  k.at(cx, 0, cz, yaw, () => {
    // Raised battered stone plinth + wrap-around timber engawa veranda
    k.ishigaki(0, 0, 0, long - 0.3, deep - 0.3, 1.35, { stone: granite, batter: 0.65 })
    k.box('timber', cedar, 0, 1.35, 0, long + 0.3, 0.25, deep + 0.3)

    // First-floor main hall body with paneled timber & shōji bays on all four sides
    const h1 = isFirst ? 5.2 : 4.5
    const bw = long - 2.2
    const bd = deep - 2.2
    k.box('shikkui', wallHue, 0, 1.6, 0, bw, h1, bd)
    k.facadeBay(0, 1.6, bd / 2 + 0.04, bw, h1, 0, {
      plaster: wallHue,
      wood: isSixth ? darkWood : cedar,
      posts: 6,
      wainscot: true,
    })
    k.facadeBay(0, 1.6, -bd / 2 - 0.04, bw, h1, PI, {
      plaster: wallHue,
      wood: isSixth ? darkWood : cedar,
      posts: 6,
      wainscot: true,
    })
    k.facadeBay(bw / 2 + 0.04, 1.6, 0, bd, h1, PI / 2, {
      plaster: wallHue,
      wood: isSixth ? darkWood : cedar,
      posts: 4,
      wainscot: true,
    })
    k.facadeBay(-bw / 2 - 0.04, 1.6, 0, bd, h1, -PI / 2, {
      plaster: wallHue,
      wood: isSixth ? darkWood : cedar,
      posts: 4,
      wainscot: true,
    })

    // Front ceremonial stairs & projecting porch canopy
    k.stairs(0, 0, bd / 2 + 1.85, 5.4, 2.2, 1.55, 6, 0, { stone: paleStone })
    for (const sx of [-1, 1]) {
      k.box('timber', darkWood, sx * 2.5, 1.6, bd / 2 + 1.4, 0.44, h1 - 0.2, 0.44)
      k.stoneLantern(sx * 4.4, 0, bd / 2 + 2.8, 0.85)
    }

    // First-tier bracket row & deep overhanging curved roof eaves
    k.bracketRow(0, 1.6 + h1 - 0.35, bd / 2, bw, 0, { count: 9, out: 0.9, color: darkWood })
    k.bracketRow(0, 1.6 + h1 - 0.35, -bd / 2, bw, PI, { count: 9, out: 0.9, color: darkWood })
    k.curvedRoof(tileSkin, tileCol, 0, 1.6 + h1, 0, bw + 1.8, bd + 2.0, 2.4, {
      eave: 2.2,
      lift: 0.65,
      ridge: bw - 4.0,
      finial: gold,
      rafters: true,
      steps: 4,
    })

    // Karahafu ornate bell-curved front porch gable for Div 1 & Div 6
    if (isFirst || isSixth) {
      k.karahafu(tileSkin, tileCol, 0, 1.6 + h1 - 0.15, bd / 2 + 0.8, 7.6, 3.1, 2.2, {
        gold,
        trim: darkWood,
      })
    }

    // Second-story clerestory upper hall crowned by sweeping irimoya roof
    const w2 = bw * 0.72
    const d2 = bd * 0.66
    const y2 = 1.6 + h1 + 1.25
    const h2 = isFirst ? 3.8 : 2.8
    k.box('shikkui', wallHue, 0, y2, 0, w2, h2, d2)
    k.facadeBay(0, y2, d2 / 2 + 0.04, w2, h2, 0, {
      plaster: wallHue,
      wood: darkWood,
      posts: 5,
      wainscot: false,
    })
    k.facadeBay(0, y2, -d2 / 2 - 0.04, w2, h2, PI, {
      plaster: wallHue,
      wood: darkWood,
      posts: 5,
      wainscot: false,
    })
    k.bracketRow(0, y2 + h2 - 0.3, d2 / 2, w2, 0, { count: 7, out: 0.7, color: darkWood })
    k.curvedRoof(tileSkin, tileCol, 0, y2 + h2, 0, w2 + 1.2, d2 + 1.2, isFirst ? 4.4 : 3.3, {
      eave: 2.1,
      lift: isFirst ? 0.95 : 0.7,
      ridge: max(2.2, w2 - d2 * 0.72),
      finial: gold,
      gableEnd: true,
      plaster: wallHue,
      steps: 4,
    })

    // Original ceremonial vertical banners flanking Div 1
    if (isFirst) {
      for (const sx of [-1, 1]) {
        k.box('timber', darkWood, sx * 7.4, 0, bd / 2 + 3.4, 0.24, 8.2, 0.24)
        k.box('timber', darkWood, sx * 7.4, 7.9, bd / 2 + 3.4, 1.5, 0.16, 0.16)
        k.box('banner', 0xefe9d9, sx * 7.4, 2.8, bd / 2 + 3.4, 1.15, 5.1, 0.08)
        k.box('bronze', gold, sx * 7.4, 5.4, bd / 2 + 3.46, 0.52, 0.52, 0.06, { rz: PI / 4 })
        k.brazier(sx * 6.0, 0, bd / 2 + 4.4, 1.05)
      }
    }

    // Division 4 medical courtyard herb beds & bamboo water basin
    if (isFourth) {
      for (const sx of [-1, 1]) {
        k.box('mikage', granite, sx * 7.2, 0, bd / 2 + 4.2, 3.8, 0.65, 1.8)
        k.box('banner', 0x456b3f, sx * 7.2, 0.62, bd / 2 + 4.2, 3.4, 0.14, 1.4)
      }
    }

    // Division 12 Research Institute: iconic rear octagonal observation tower & spire
    if (isTwelfth) {
      const tx = 0,
        tz = -d2 / 2 - 2.6
      k.shape('mikage', darkGranite, new T.CylinderGeometry(3.4, 3.9, 10, 8), tx, 5, tz)
      k.shape('yakisugi', 0x2c2927, new T.CylinderGeometry(3.0, 3.35, 9, 8), tx, 14.5, tz)
      k.shape('glow', 0x8ad8f2, new T.CylinderGeometry(2.6, 2.6, 1.4, 8), tx, 17.5, tz)
      k.lathe(
        'kawara',
        darkSlate,
        tx,
        19.0,
        tz,
        [
          [4.2, -0.3],
          [2.7, 1.4],
          [1.2, 3.6],
          [0.2, 5.4],
        ],
        8,
      )
      k.shape('bronze', gold, new T.CylinderGeometry(0.12, 0.2, 4.2, 8), tx, 26.2, tz)
    }

    // Flanking stone path leading straight from hall stairs to compound gate
    for (let i = 0; i < 6; i++) {
      k.box('mikage', paleStone, 0, 0.02, bd / 2 + 4.6 + i * 2.1, 3.2, 0.12, 1.4)
    }
    // Side training weapon rack / wooden supply bench inside compound yard
    k.box('timber', cedar, -long / 2 - 4.0, 0, 2.0, 0.4, 1.5, 4.2)
    k.box('timber', darkWood, -long / 2 - 4.0, 1.1, 2.0, 0.18, 0.18, 4.8)
  })
}

/** Build Central 46: grand judiciary estate with circular tiered rotunda trial chamber. */
function buildCentral46(k, c) {
  buildCompoundPerimeter(k, c.x, c.z, c.w, c.d, c.gate, {
    h: 3.9,
    plaster,
    tileCol: slate,
    gateTall: 7.4,
    emblem: 1,
  })
  k.at(c.x, 0, c.z, PI / 2, () => {
    // Broad stepped stone stylobate podium
    k.ishigaki(0, 0, 0, 26, 20, 1.8, { stone: granite, batter: 0.9 })
    k.stairs(0, 0, 11.4, 6.8, 3.0, 1.8, 7, 0, { stone: paleStone })
    // Dodecagonal circular trial rotunda rising from the podium
    k.shape('shikkui', plaster, new T.CylinderGeometry(9.2, 9.6, 5.2, 12), 0, 4.4, 0)
    // Twelve towering perimeter lacquer columns around the rotunda
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      k.box('lacquer', darkWood, cos(a) * 9.5, 1.8, sin(a) * 9.5, 0.52, 5.2, 0.52)
      k.box('shoji', 0xf0e4c8, cos(a + PI / 12) * 9.15, 2.4, sin(a + PI / 12) * 9.15, 2.1, 3.2, 0.16, {
        yaw: -(a + PI / 12) + PI / 2,
      })
    }
    // Lower flared circular curved kawara roof with solid timber soffit & fascia
    k.lathe(
      'kawara',
      slate,
      0,
      6.9,
      0,
      [
        [9.4, -0.55],
        [13.0, -0.55],
        [13.0, -0.25],
        [10.8, 0.72],
        [8.6, 1.9],
        [6.4, 2.85],
      ],
      20,
    )
    // Upper recessed clerestory drum & second soaring round roof
    k.shape('shikkui', plaster, new T.CylinderGeometry(6.2, 6.4, 3.4, 12), 0, 11.2, 0)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2
      k.box('timber', darkWood, cos(a) * 6.3, 9.6, sin(a) * 6.3, 0.34, 3.4, 0.34)
    }
    k.lathe(
      'kawara',
      darkSlate,
      0,
      12.7,
      0,
      [
        [6.1, -0.5],
        [9.5, -0.5],
        [9.5, -0.2],
        [6.9, 0.95],
        [3.6, 2.6],
        [1.1, 4.1],
      ],
      20,
    )
    // Ornate golden bronze roof finial cupola
    k.shape('bronze', gold, new T.CylinderGeometry(0.95, 1.3, 1.6, 8), 0, 17.5, 0)
    k.shape('bronze', gold, new T.SphereGeometry(0.65, 10, 8), 0, 18.8, 0)
    k.shape('bronze', gold, new T.CylinderGeometry(0.1, 0.22, 3.2, 8), 0, 20.6, 0)

    // Processional stone lantern avenue toward the eastern gate
    for (const sx of [-1, 1]) {
      k.stoneLantern(sx * 6.2, 0, 15, 1.05)
      k.stoneLantern(sx * 6.2, 0, 24, 1.05)
      k.brazier(sx * 4.4, 0, 11.8, 1.1)
    }
    for (let i = 0; i < 8; i++)
      k.box('mikage', paleStone, 0, 0.02, 13.5 + i * 2.8, 5.2, 0.14, 2.1)
  })
}

/** Build Kuchiki Manor: noble estate, gold-roofed mansion, organic koi pond & moon bridge. */
function buildKuchikiManor(k, c, scene, clock) {
  buildCompoundPerimeter(k, c.x, c.z, c.w, c.d, c.gate, {
    h: 3.8,
    plaster,
    tileCol: darkSlate,
    wainscot: true,
    gateGold: true,
    gateTall: 7.2,
    emblem: 2,
  })
  k.at(c.x, 0, c.z, -PI / 2, () => {
    // Noble main residence with elevated dark cedar veranda & gold-roofed karahafu porch
    k.ishigaki(0, 0, 0, 27, 19, 1.5, { stone: granite, batter: 0.75 })
    k.box('timber', darkWood, 0, 1.5, 0, 27.6, 0.26, 19.6)
    k.box('shikkui', plaster, 0, 1.76, 0, 24.4, 5.0, 16.4)
    k.facadeBay(0, 1.76, 8.24, 24.4, 5.0, 0, { wood: darkWood, posts: 7, wainscot: true })
    k.facadeBay(0, 1.76, -8.24, 24.4, 5.0, PI, { wood: darkWood, posts: 7, wainscot: true })
    k.facadeBay(12.24, 1.76, 0, 16.4, 5.0, PI / 2, { wood: darkWood, posts: 5, wainscot: true })
    k.facadeBay(-12.24, 1.76, 0, 16.4, 5.0, -PI / 2, { wood: darkWood, posts: 5, wainscot: true })
    k.stairs(0, 0, 10.6, 6.4, 2.8, 1.65, 7, 0, { stone: paleStone })
    k.bracketRow(0, 6.4, 8.3, 24.0, 0, { count: 9, out: 0.9, color: darkWood })
    k.curvedRoof('goldTile', goldTile, 0, 6.76, 0, 26.2, 18.6, 2.8, {
      eave: 2.3,
      lift: 0.78,
      ridge: 17.0,
      finial: gold,
    })
    k.karahafu('goldTile', goldTile, 0, 6.5, 9.6, 8.4, 3.6, 2.4, { gold, trim: darkWood })

    // Upper noble pavilion tier
    k.box('shikkui', plaster, 0, 8.4, 0, 16.6, 3.4, 11.2)
    k.facadeBay(0, 8.4, 5.64, 16.6, 3.4, 0, { wood: darkWood, posts: 5, wainscot: false })
    k.curvedRoof('goldTile', goldTile, 0, 11.8, 0, 17.8, 12.2, 4.4, {
      eave: 2.2,
      lift: 0.95,
      ridge: 8.6,
      finial: gold,
      gableEnd: true,
    })

    // Stepping stone path to western gate
    for (let i = 0; i < 8; i++)
      k.box('mikage', paleStone, 0, 0.02, 13.0 + i * 2.9, 4.6, 0.14, 1.9)
    for (const sx of [-1, 1]) k.stoneLantern(sx * 4.8, 0, 16.0, 1.0)
  })

  // Organic koi pond nestled in the north-east garden corner of Kuchiki Manor
  const px = 154
  const pz = 114
  const pondShape = new T.Shape()
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * PI * 2
    const rad = 11.5 + sin(a * 2 + 0.5) * 2.4 + cos(a * 3 - 0.8) * 1.4
    const lx = cos(a) * rad * 1.15
    const lz = sin(a) * rad * 0.88
    if (i === 0) pondShape.moveTo(lx, lz)
    else pondShape.lineTo(lx, lz)
  }
  const pondGeo = new T.ShapeGeometry(pondShape, 24)
  pondGeo.rotateX(-PI / 2)
  const pond = new T.Mesh(pondGeo, soulWater(clock))
  pond.position.set(px, 0.22, pz)
  pond.name = 'Kuchiki Koi Pond'
  scene.add(pond)

  // Soft gravel garden bed surrounding Kuchiki pond (karesansui noble garden aesthetic)
  const bedShape = new T.Shape()
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * PI * 2
    const rad = 16.5 + sin(a * 2 + 0.5) * 2.2 + cos(a * 3 - 0.8) * 1.2
    const lx = cos(a) * rad * 1.16
    const lz = sin(a) * rad * 0.9
    if (i === 0) bedShape.moveTo(lx, lz)
    else bedShape.lineTo(lx, lz)
  }
  const bedGeo = new T.ShapeGeometry(bedShape, 24)
  bedGeo.rotateX(-PI / 2)
  const bed = new T.Mesh(
    bedGeo,
    new T.MeshStandardNodeMaterial({ color: 0xbbb4a5, roughness: 0.96 }),
  )
  bed.position.set(px, 0.08, pz)
  bed.receiveShadow = true
  bed.name = 'Kuchiki gravel garden'
  scene.add(bed)

  // Stone shoreline boulders (leaving clear approach openings at both moon bridge ends)
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2
    // Bridge lies along yaw=0.45 rad from center (ends near PI/2 - 0.45 and -PI/2 - 0.45)
    const d1 = Math.abs(Math.atan2(sin(a - 1.12), cos(a - 1.12)))
    const d2 = Math.abs(Math.atan2(sin(a - (1.12 + PI)), cos(a - (1.12 + PI))))
    if (d1 < 0.42 || d2 < 0.42) continue
    const rad = 11.8 + sin(a * 2 + 0.5) * 2.4 + cos(a * 3 - 0.8) * 1.4
    const bx = px + cos(a) * rad * 1.15
    const bz = pz + sin(a) * rad * 0.88
    const sc = 0.72 + ((i * 7) % 5) * 0.18
    k.shape(
      'cliff',
      i % 3 === 0 ? 0x807d75 : 0x6f6e68,
      new T.DodecahedronGeometry(sc, 1),
      bx,
      0.32 * sc,
      bz,
      [1.25, 0.58, 0.95],
    )
  }
  // Lily pads on water surface
  for (const [lx, lz, lr] of [
    [-4.2, 2.5, 0.72],
    [-3.1, 3.3, 0.55],
    [4.4, -2.4, 0.68],
    [5.6, -1.6, 0.48],
    [2.1, 4.1, 0.6],
  ]) {
    k.shape('banner', 0x3b6e35, new T.CylinderGeometry(lr, lr, 0.05, 10), px + lx, 0.27, pz + lz)
  }
  k.moonBridge(px - 0.5, 0.25, pz + 0.2, 16.5, 2.8, 2.35, 0.45)
  k.stoneLantern(px - 10.5, 0, pz + 7.2, 0.9)
  return pond
}

/** Build Shin'ō Academy: iconic three-tiered golden-roofed white hall & training court. */
function buildAcademy(k, c) {
  buildCompoundPerimeter(k, c.x, c.z, c.w, c.d, c.gate, {
    h: 3.6,
    plaster,
    tileCol: slate,
    gateGold: true,
    gateTall: 6.8,
    emblem: 3,
  })
  k.at(c.x, 0, c.z, PI, () => {
    k.ishigaki(0, 0, 0, 27, 19, 1.6, { stone: granite, batter: 0.75 })
    k.stairs(0, 0, 10.8, 7.6, 2.9, 1.65, 6, 0, { stone: paleStone })
    // Three soaring stacked tiers with golden-ochre curved roofs
    const tiers = [
      { y: 1.6, w: 25.0, d: 17.0, h: 4.4, roofH: 2.3, eave: 2.3, lift: 0.65 },
      { y: 6.9, w: 19.6, d: 13.0, h: 3.8, roofH: 2.3, eave: 2.1, lift: 0.75 },
      { y: 11.7, w: 13.4, d: 9.2, h: 3.2, roofH: 4.2, eave: 2.0, lift: 0.9, gable: true },
    ]
    tiers.forEach((tr, idx) => {
      k.box('shikkui', plaster, 0, tr.y, 0, tr.w, tr.h, tr.d)
      k.facadeBay(0, tr.y, tr.d / 2 + 0.04, tr.w, tr.h, 0, {
        wood: cedar,
        posts: 7 - idx * 2,
        wainscot: idx === 0,
      })
      k.facadeBay(0, tr.y, -tr.d / 2 - 0.04, tr.w, tr.h, PI, {
        wood: cedar,
        posts: 7 - idx * 2,
        wainscot: idx === 0,
      })
      k.bracketRow(0, tr.y + tr.h - 0.3, tr.d / 2, tr.w - 0.6, 0, {
        count: 9 - idx * 2,
        out: 0.8,
        color: darkWood,
      })
      k.curvedRoof('goldTile', goldTile, 0, tr.y + tr.h, 0, tr.w + 0.8, tr.d + 0.8, tr.roofH, {
        eave: tr.eave,
        lift: tr.lift,
        ridge: max(2.4, tr.w - tr.d * 0.72),
        finial: gold,
        gableEnd: !!tr.gable,
      })
    })

    // Courtyard training posts (makiwara), weapon racks & brazier
    for (const sx of [-1, 1]) {
      k.stoneLantern(sx * 6.5, 0, 14.5, 0.95)
      for (let i = 0; i < 3; i++) {
        k.box('timber', cedar, sx * (18 + i * 2.4), 0, 12.5, 0.28, 2.0, 0.28)
        k.box('banner', 0xdfd3b4, sx * (18 + i * 2.4), 1.25, 12.66, 0.36, 0.62, 0.08)
      }
    }
    k.brazier(0, 0, 14.8, 1.05)
    for (let i = 0; i < 4; i++)
      k.box('mikage', paleStone, 0, 0.02, 16.5 + i * 2.1, 4.8, 0.12, 1.5)
  })
}

/** Build the four monumental Seireitei gatehouses & the Sekkiseki city wall ring. */
function buildWallAndGates(k) {
  // Sekkiseki city wall segments with battered base, pilaster bays & stepped coping
  wallRing.forEach((w, idx) => {
    const dx = w.x1 - w.x0
    const dz = w.z1 - w.z0
    const len = hypot(dx, dz)
    const yaw = atan2(dx, dz)
    k.at((w.x0 + w.x1) / 2, 0, (w.z0 + w.z1) / 2, yaw, () => {
      // Battered stone base plinth
      k.frustum('mikage', darkGranite, 0, 0, 0, wall.thick + 2.8, len + 0.5, wall.thick + 0.3, len + 0.5, 5.2)
      // Main pale Sekkiseki ashlar wall body
      k.box('sekkiseki', paleStone, 0, 5.2, 0, wall.thick, wall.high - 6.8, len + 0.5)
      // Upper chamfered cornice ledge & stone parapet rim
      k.box('mikage', granite, 0, wall.high - 1.6, 0, wall.thick + 1.15, 0.85, len + 0.5)
      k.box('sekkiseki', plaster, 0, wall.high - 0.75, 0, wall.thick + 0.6, 1.15, len + 0.5)
      // Rhythmic exterior buttress pilasters every 2nd segment
      if (idx % 2 === 0) {
        k.frustum('mikage', granite, 0, 0, 0, wall.thick + 3.6, 2.2, wall.thick + 1.2, 1.4, wall.high - 1.4)
        k.box('kawara', slate, 0, wall.high - 1.4, 0, wall.thick + 1.8, 0.45, 2.4)
      }
      // Simple battlements / merlons along outer top crest
      for (const s of [-1, 1])
        k.box('sekkiseki', paleStone, s * (wall.thick / 2 + 0.1), wall.high + 0.4, 0, 0.75, 1.15, len * 0.42)
    })
  })

  // Four Great Gates (Shōmon) with twin yagura towers, curved irimoya roofs & open doors
  for (const g of gates) {
    const yaw = atan2(-cos(g.a), -sin(g.a))
    const reach = gapHalf + 5
    const bCol = gateBanners[g.id] ?? slate
    k.at(g.x, 0, g.z, yaw, () => {
      // Twin massive flanking gatehouse towers
      for (const s of [-1, 1]) {
        const tx = s * reach
        k.ishigaki(tx, 0, 0, 10.6, 10.6, 6.4, { stone: darkGranite, batter: 1.4 })
        k.box('sekkiseki', paleStone, tx, 6.4, 0, 10.0, 16.0, 10.0)
        // Corner vertical stone quoins / trim ribs
        for (const qx of [-4.8, 4.8])
          for (const qz of [-4.8, 4.8])
            k.box('mikage', granite, tx + qx, 6.4, qz, 0.9, 16.2, 0.9)
        // Upper white-plaster watch gallery with timber lattice windows
        k.box('mikage', granite, tx, 22.4, 0, 10.8, 1.0, 10.8)
        k.box('shikkui', plaster, tx, 23.4, 0, 9.8, 6.2, 9.8)
        k.facadeBay(tx, 23.4, 4.94, 9.2, 6.0, 0, { wood: darkWood, posts: 4, wainscot: false })
        k.facadeBay(tx, 23.4, -4.94, 9.2, 6.0, PI, { wood: darkWood, posts: 4, wainscot: false })
        k.bracketRow(tx, 29.2, 4.95, 9.6, 0, { count: 6, out: 0.9, color: darkWood })
        k.bracketRow(tx, 29.2, -4.95, 9.6, PI, { count: 6, out: 0.9, color: darkWood })
        k.curvedRoof('kawara', slate, tx, 29.6, 0, 11.4, 11.4, 5.4, {
          eave: 2.6,
          lift: 1.15,
          ridge: 3.4,
          finial: gold,
          gableEnd: true,
        })

        // Massive open studded wooden gate doors tucked back inside the archway
        k.at(s * (gapHalf - 0.5), 0.1, -1.6, s * -1.25, () => {
          k.box('lacquer', 0x34261e, s * -5.2, 0, 0, 10.4, 19.2, 0.55)
          for (const by of [2.5, 7.5, 12.5, 17.5])
            k.box('bronze', gold, s * -5.2, by, 0.3, 10.1, 0.32, 0.16)
        })

        // Exterior tall ceremonial banners & stone gate lanterns
        k.stoneLantern(s * (gapHalf + 1.8), 0, -9.8, 1.45)
        k.stoneLantern(s * (gapHalf + 1.8), 0, 9.8, 1.45)
        k.box('timber', darkWood, s * (gapHalf + 5.2), 0, -8.5, 0.34, 14.5, 0.34)
        k.box('banner', bCol, s * (gapHalf + 5.2), 5.2, -8.5, 1.85, 8.2, 0.12)
        k.box('bronze', gold, s * (gapHalf + 5.2), 10.2, -8.58, 0.72, 0.72, 0.08, { rz: PI / 4 })
      }

      // Grand spanning lintel gallery across the 24m gate passage
      k.box('timber', darkWood, 0, 20.6, 0, gapHalf * 2 + 1.2, 1.0, 9.4)
      k.box('sekkiseki', paleStone, 0, 21.6, 0, gapHalf * 2 + 0.6, 5.2, 8.2)
      k.facadeBay(0, 21.6, 4.14, gapHalf * 2 - 2.0, 4.8, 0, {
        wood: darkWood,
        posts: 8,
        wainscot: false,
      })
      k.facadeBay(0, 21.6, -4.14, gapHalf * 2 - 2.0, 4.8, PI, {
        wood: darkWood,
        posts: 8,
        wainscot: false,
      })
      // Hanging gate placard on both faces
      for (const sz of [-1, 1]) {
        k.box('lacquer', 0x22201d, 0, 20.1, sz * 4.42, 4.8, 2.2, 0.32)
        k.box('bronze', gold, 0, 20.4, sz * 4.6, 1.35, 1.35, 0.12, { rz: PI / 4 })
        // Hanging passage lanterns under the lintel arch
        for (const lx of [-6.5, 6.5]) {
          k.box('bronze', darkWood, lx, 18.6, sz * 3.0, 0.1, 2.1, 0.1)
          k.shape('glow', 0xffcb70, new T.CylinderGeometry(0.6, 0.55, 1.25, 8), lx, 18.0, sz * 3.0)
        }
      }
      // Broad overarching curved gatehouse roof
      k.bracketRow(0, 26.4, 4.2, gapHalf * 2, 0, { count: 11, out: 1.1, color: darkWood })
      k.bracketRow(0, 26.4, -4.2, gapHalf * 2, PI, { count: 11, out: 1.1, color: darkWood })
      k.curvedRoof('kawara', slate, 0, 27.0, 0, gapHalf * 2 + 4.4, 10.6, 5.8, {
        eave: 2.8,
        lift: 1.2,
        ridge: gapHalf * 2 - 1.5,
        finial: gold,
        gableEnd: true,
      })
      // Threshold paving slabs running smoothly through the gate opening
      k.box('mikage', paleStone, 0, 0.02, 0, gapHalf * 2 + 0.2, 0.16, 14.0)
    })
  }
}

/** Build Sōkyoku Hill stratified cliffs, flush stone-carved stairway, execution stand & sky bridge. */
function buildSokyokuAndBridge(k) {
  // Cohesive warm-grey layered stone mesa wall (ishigaki cliff strata) ringing Sōkyoku Hill
  k.lathe(
    'cliff',
    0x9b9487,
    0,
    0,
    0,
    [
      [hill.r + 3.2, 0],
      [hill.r + 2.0, 12],
      [hill.r + 0.6, 28],
      [hill.r + 1.4, 34],
      [hill.r + 0.2, hill.top],
    ],
    44,
  )
  // Faceted rocky buttress ribs giving crisp craggy cliff silhouettes without dark vertical blobs
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2
    const r = hill.r + 1.5
    const h = hill.top * (0.58 + (sin(i * 4.3) * 0.5 + 0.5) * 0.34)
    const w = 9.0 + (i % 3) * 2.5
    k.at(cos(a) * r, 0, sin(a) * r, -a + PI / 2, () => {
      k.frustum('cliff', i % 2 === 0 ? 0xa59e91 : 0x8f897d, 0, 0, 0, w, 5.2, w * 0.65, 2.0, h)
    })
  }
  // Ceremonial top court paving + perimeter stone bollards
  k.shape(
    'mikage',
    paleStone,
    new T.CylinderGeometry(hill.r - 1.2, hill.r - 0.6, 0.9, 44),
    0,
    hill.top + 0.1,
    0,
  )
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * PI * 2
    const bx = cos(a) * (hill.r - 2.6)
    const bz = sin(a) * (hill.r - 2.6)
    k.box('mikage', darkGranite, bx, hill.top + 0.5, bz, 0.72, 1.55, 0.72)
  }

  // Grand curved cliff staircase wrapped tightly around the south-east mesa wall (zero floating steps)
  const stairSegs = 28
  for (let i = 0; i < stairSegs; i++) {
    const t = i / stairSegs
    const a = 1.05 - t * 0.95
    const yTop = t * hill.top
    const sr = hill.r + 2.4
    const sx = cos(a) * sr
    const sz = sin(a) * sr
    const yaw = -a
    k.box('mikage', darkGranite, sx, 0, sz, 4.6, yTop + 1.4, 3.4, { yaw })
    k.box('mikage', paleStone, sx, yTop, sz, 4.4, 1.35, 2.8, { yaw })
    if (i % 4 === 0) {
      k.box('mikage', granite, cos(a) * (sr + 2.3), yTop, sin(a) * (sr + 2.3), 0.55, 2.2, 0.55)
    }
  }

  // The Sōkyoku Execution Stand (towering twin white pillars on northeast prow)
  const a = -PI / 4
  k.box('mikage', darkGranite, cos(a) * (hill.r - 4), 0, sin(a) * (hill.r - 4), 16, hill.top, 8, {
    yaw: -a + PI / 2,
  })
  const px = (hill.r - 7) * cos(a)
  const pz = (hill.r - 7) * sin(a)
  k.at(px, hill.top + 0.5, pz, a + PI / 2, () => {
    // Stepped stone ceremonial dais
    k.ishigaki(0, 0, 0, 22, 14, 1.8, { stone: granite, batter: 0.9 })
    k.ishigaki(0, 1.8, 0, 17, 10, 1.1, { stone: paleStone, batter: 0.5 })
    for (const s of [-1, 1]) {
      // Towering tapered lacquered execution pillars with bronze collars
      k.frustum('shikkui', 0xf7f3ea, s * 6.2, 2.9, 0, 3.6, 3.6, 2.4, 2.4, 41)
      for (const cy of [8, 22, 34, 41.5])
        k.box('bronze', gold, s * 6.2, cy, 0, 3.2 - cy * 0.015, 0.85, 3.2 - cy * 0.015)
      k.box('bronze', gold, s * 6.2, 43.9, 0, 3.0, 1.1, 3.0)
      k.brazier(s * 8.6, 1.8, 3.2, 1.25)
      // Flanking crimson ceremonial cloth banners
      k.box('timber', darkWood, s * 10.2, 2.9, -2.6, 0.28, 12.0, 0.28)
      k.box('banner', vermilion, s * 10.2, 5.2, -2.6, 1.6, 7.6, 0.1)
    }
    // Crossbeams & ornate binding block (shimenawa-style collar)
    k.box('timber', darkWood, 0, 36.2, 0, 16.5, 1.9, 2.0)
    k.box('timber', cedar, 0, 39.2, 0, 19.2, 1.6, 2.4)
    k.box('bronze', gold, 0, 35.8, 0, 3.2, 2.6, 2.6)
  })

  // Continuous stone-arch sky bridge from Sōkyoku Hill (-58, 40) to Senzaikyū (-91, 16)
  const dx = bridge.x1 - bridge.x0
  const dy = bridge.y1 - bridge.y0
  const len = hypot(dx, dy)
  const slope = Math.atan2(dy, dx)
  const segs = 14
  for (let i = 0; i < segs; i++) {
    const t = (i + 0.5) / segs
    const x = bridge.x0 + dx * t
    const y = bridge.y0 + dy * t
    // Bridge deck segment aligned seamlessly to the grade
    k.box('mikage', paleStone, x, y - 1.2, bridge.z, len / segs + 0.55, 1.2, bridge.half * 2, {
      rz: slope,
    })
    for (const sz of [-1, 1]) {
      const rz = bridge.z + sz * (bridge.half - 0.2)
      // Carved balustrade rails & bronze giboshi caps
      k.box('timber', cedar, x, y + 0.95, rz, len / segs + 0.55, 0.2, 0.26, { rz: slope })
      k.box('timber', darkWood, x, y + 0.45, rz, len / segs + 0.5, 0.14, 0.18, { rz: slope })
      if (i % 2 === 0) {
        k.box('mikage', granite, x, y, rz, 0.46, 1.25, 0.46)
        k.shape('bronze', gold, new T.SphereGeometry(0.24, 8, 6), x, y + 1.38, rz, [1, 1.25, 1])
      }
    }
    // Tall masonry support piers anchoring the bridge into the valley floor
    if (i === 4 || i === 9) {
      k.frustum('mikage', darkGranite, x, 0, bridge.z, 3.6, bridge.half * 2 + 0.8, 2.5, bridge.half * 2 - 0.4, y - 1.1)
    }
  }
}

/** Build Senzaikyū: multi-tier cliff terrace & iconic fluted white prison tower. */
function buildSenzaikyu(k) {
  const { x, z, r, base, top } = prison
  // Circular multi-tier stone cliff terrace
  k.lathe(
    'mikage',
    darkGranite,
    x,
    0,
    z,
    [
      [r + 22, 0],
      [r + 17, base * 0.55],
      [r + 13, base],
      [r + 12, base + 0.6],
    ],
    36,
  )
  // Terrace perimeter balustrade posts
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * PI * 2
    k.box('mikage', paleStone, x + cos(a) * (r + 11.4), base + 0.5, z + sin(a) * (r + 11.4), 0.7, 1.4, 0.7)
  }
  // Grand curved access stairway down the south-east slope
  k.stairs(x + 12, 0, z + 19, 5.2, 20, base, 14, 0.55, { stone: granite })

  // Tapered cylindrical white shikkui fortress tower body
  k.lathe(
    'shikkui',
    plaster,
    x,
    base,
    z,
    [
      [r * 1.14, 0],
      [r * 1.07, 10],
      [r * 1.02, top * 0.5],
      [r * 0.96, top - 12],
      [r * 1.06, top - 9],
      [r * 1.08, top],
    ],
    36,
  )
  // Twelve vertical buttress pilaster ribs up the shaft
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2
    k.box(
      'mikage',
      paleStone,
      x + cos(a) * (r * 1.03),
      base,
      z + sin(a) * (r * 1.03),
      1.15,
      top - 11,
      1.15,
      { yaw: -a },
    )
  }
  // Horizontal moulded stringcourses & deeply recessed barred slit prison windows
  for (let tier = 0; tier < 6; tier++) {
    const ty = base + 14 + tier * 13.5
    k.shape(
      'mikage',
      granite,
      new T.TorusGeometry(r * (1.06 - tier * 0.015), 0.45, 6, 36),
      x,
      ty,
      z,
      [1, 1, 1],
      [PI / 2, 0, 0],
    )
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + (tier % 2) * (PI / 8)
      const wr = r * (1.05 - tier * 0.015)
      k.box('lacquer', 0x1e2024, x + cos(a) * wr, ty + 3.2, z + sin(a) * wr, 1.35, 3.6, 0.55, {
        yaw: -a + PI / 2,
      })
    }
  }
  // Projecting upper gallery corbels & stone parapet rail
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2
    k.box(
      'mikage',
      granite,
      x + cos(a) * (r * 1.03),
      base + top - 11.4,
      z + sin(a) * (r * 1.03),
      0.9,
      2.6,
      1.8,
      { yaw: -a + PI / 2 },
    )
  }
  // Monumental bell-cast curved conical spire roof with gilded finial
  k.lathe(
    'shikkui',
    0xf7f5ef,
    x,
    base + top,
    z,
    [
      [r * 1.38, -1.2],
      [r * 1.15, 3.2],
      [r * 0.82, 11.5],
      [r * 0.44, 21.0],
      [r * 0.14, 29.0],
      [0.1, 31.0],
    ],
    32,
  )
  k.shape(
    'kawara',
    slate,
    new T.TorusGeometry(r * 1.36, 0.5, 6, 36),
    x,
    base + top - 0.8,
    z,
    [1, 1, 1],
    [PI / 2, 0, 0],
  )
  k.shape('bronze', gold, new T.CylinderGeometry(0.18, 0.48, 8.5, 10), x, base + top + 34.5, z)

  // Monumental recessed prison entrance portal facing east toward Sōkyoku
  k.at(x + r * 1.05, base, z, PI / 2, () => {
    k.ishigaki(0, 0, 0, 8.2, 4.0, 8.5, { stone: granite, batter: 0.4 })
    k.box('lacquer', 0x262421, 0, 0, 1.9, 4.8, 6.8, 0.6)
    k.curvedRoof('kawara', slate, 0, 8.5, 0.8, 9.2, 5.2, 2.5, { eave: 1.3, lift: 0.5, finial: gold })
    k.brazier(-4.8, 0, 3.4, 1.0)
    k.brazier(4.8, 0, 3.4, 1.0)
  })
}

/** Build the Senkaimon tower platform, colossal gate & shimmering ethereal veil. */
function buildSenkaimon(k, scene) {
  const { x, z, r, top, gate, high } = senkaimon
  // Massive tiered stone tower base cleanly enclosing the terrain mound
  k.lathe(
    'mikage',
    paleStone,
    x,
    0,
    z,
    [
      [r * 1.15, 0],
      [r * 1.09, 6.5],
      [r * 1.04, top - 2.6],
      [r * 1.08, top - 1.2],
      [r * 1.08, top],
    ],
    40,
  )
  // 16 towering vertical buttresses encircling the drum
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2
    k.frustum('mikage', darkGranite, x + cos(a) * (r * 1.07), 0, z + sin(a) * (r * 1.07), 3.4, 4.4, 2.2, 2.6, top - 1.2, {
      yaw: -a + PI / 2,
    })
  }
  // Upper ceremonial inlaid ring plaza & perimeter stone balustrade
  k.shape('sekkiseki', plaster, new T.CylinderGeometry(r * 0.84, r * 0.84, 0.25, 40), x, top + 0.1, z)
  k.shape(
    'mikage',
    darkGranite,
    new T.TorusGeometry(r * 0.52, 0.45, 6, 40),
    x,
    top + 0.2,
    z,
    [1, 1, 1],
    [PI / 2, 0, 0],
  )
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * PI * 2
    k.box(
      'mikage',
      granite,
      x + cos(a) * (r - 1.2),
      top,
      z + sin(a) * (r - 1.2),
      0.85,
      1.7,
      0.85,
    )
  }
  // Grand south-facing ceremonial approach stair up to the platform
  k.stairs(x, 0, z + r + 10, 10.2, 24, top, 18, PI, { stone: paleStone })

  // The Giant Senkaimon Gate towering atop the courtyard
  const gz = z + 14
  const span = gate
  for (const s of [-1, 1]) {
    const px = x + s * (span / 2)
    // Stepped stone pillar plinth
    k.ishigaki(px, top, gz, 8.6, 8.6, 4.2, { stone: darkGranite, batter: 0.7 })
    // Colossal tapered ivory-lacquered pillar with bronze collar rings
    k.shape('shikkui', 0xf6f2e8, new T.CylinderGeometry(2.05, 2.55, high, 18), px, top + 4.2 + high / 2 - 4, gz)
    for (const cy of [9, 20, 31, 41]) {
      k.shape(
        'bronze',
        gold,
        new T.CylinderGeometry(2.55 - cy * 0.011, 2.55 - cy * 0.011, 0.9, 18),
        px,
        top + cy,
        gz,
      )
    }
    // Tall sentinel stone-and-bronze ritual lantern towers on the flanks
    k.stoneLantern(x + s * (span / 2 + 10), top, gz - 8, 2.0)
    k.brazier(x + s * (span / 2 - 5.5), top, gz + 6, 1.5)
  }
  // Multi-tier bracketed crossbeams & ornate carved lintel transom
  k.box('lacquer', darkWood, x, top + high - 3.6, gz, span + 14.0, 2.1, 4.4)
  k.box('lacquer', vermilion, x, top + high - 0.8, gz, span + 12.2, 2.2, 3.8)
  k.box('bronze', gold, x, top + high + 0.3, gz, span + 13.0, 0.48, 4.2)
  k.bracketRow(x, top + high + 1.4, gz + 1.9, span + 10, 0, { count: 13, out: 1.4, color: darkWood })
  k.bracketRow(x, top + high + 1.4, gz - 1.9, span + 10, PI, { count: 13, out: 1.4, color: darkWood })
  // Sweeping broad curved irimoya temple roof
  k.curvedRoof('kawara', darkSlate, x, top + high + 2.2, gz, span + 15.0, 12.0, 9.2, {
    eave: 4.5,
    lift: 2.1,
    ridge: span + 6.0,
    finial: gold,
    gableEnd: true,
    steps: 6,
  })
  // Ornamental sliding double doors swung slightly open framing the spirit portal
  for (const s of [-1, 1]) {
    k.box('lacquer', 0x2d2420, x + s * (span / 2 - 4.8), top + 0.4, gz, 5.2, high - 5.2, 0.7)
    for (const by of [6, 16, 26, 36])
      k.box('bronze', gold, x + s * (span / 2 - 4.8), top + by, gz + 0.38, 4.9, 0.32, 0.14)
  }

  // Shimmering ethereal translucent spirit-gate veil suspended between the Senkaimon pillars
  const veilMat = unlitSurface({
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: T.DoubleSide,
  })
  veilMat.color = new T.Color(0xcce8ff)
  const veil = new T.Mesh(new T.PlaneGeometry(span - 14.5, high - 5.4), veilMat)
  veil.position.set(x, top + (high - 5.4) / 2 + 0.4, gz)
  veil.name = 'Senkaimon veil'
  scene.add(veil)
  return veil
}

/** Build stone curbstones & avenue tōrō lanterns lining all 4 grand avenues & inner plaza. */
function buildAvenues(k) {
  // Four cardinal avenues from gate (r=424) inward to Sōkyoku plaza (r=82)
  for (const g of gates) {
    const yaw = atan2(cos(g.a), sin(g.a))
    for (let r = 92; r <= 414; r += 34) {
      // Skip right in front of compounds blocking the avenue if any
      for (const s of [-1, 1]) {
        const px = cos(g.a) * r + -sin(g.a) * s * 11.4
        const pz = sin(g.a) * r + cos(g.a) * s * 11.4
        k.stoneLantern(px, 0, pz, 1.0)
      }
      // Subtle low raised granite curbstones flanking the avenue
      for (const s of [-1, 1]) {
        const cx = cos(g.a) * r + -sin(g.a) * s * 10.2
        const cz = sin(g.a) * r + cos(g.a) * s * 10.2
        k.box('mikage', darkGranite, cx, 0, cz, 0.42, 0.26, 28, { yaw })
      }
    }
  }
  // Ceremonial inner ring lanterns around Sōkyoku Hill plaza
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2 + PI / 16
    k.stoneLantern(cos(a) * (hill.r + 22), 0, sin(a) * (hill.r + 22), 1.05)
  }
}

/** Build the celestial Soul King Palace (Reiōkyū) high above the northern horizon. */
function buildSoulKingPalace(scene, material) {
  const sky = new SoulKit()
  const discs = [
    { x: 0, y: 310, z: -1450, r: 162, main: true },
    { x: -305, y: 268, z: -1300, r: 94 },
    { x: 278, y: 252, z: -1200, r: 86 },
    { x: 245, y: 306, z: -1660, r: 74 },
    { x: -262, y: 294, z: -1620, r: 70 },
  ]
  for (const d of discs) {
    // Tapered floating island underside & stepped golden orbital rim
    sky.lathe(
      'cliff',
      0xc7c2b6,
      d.x,
      d.y - 54,
      d.z,
      [
        [d.r * 0.1, 0],
        [d.r * 0.42, 16],
        [d.r * 0.72, 34],
        [d.r * 0.96, 48],
        [d.r * 1.0, 54],
        [d.r * 0.95, 59],
      ],
      40,
    )
    // Lower sculpted cloud-ring collar & secondary gilded band beneath each celestial disc
    sky.shape(
      'shikkui',
      0xf4f7fc,
      new T.TorusGeometry(d.r * 0.76, 6.5, 8, 40),
      d.x,
      d.y - 16,
      d.z,
      [1, 0.5, 1],
      [PI / 2, 0, 0],
    )
    sky.shape(
      'bronze',
      gold,
      new T.TorusGeometry(d.r * 0.99, 3.2, 8, 48),
      d.x,
      d.y + 3,
      d.z,
      [1, 1, 1],
      [PI / 2, 0, 0],
    )
    // Miniature pure-3D temple colonnades & pagoda crowns on each disc
    const pavs = d.main ? 8 : 5
    for (let i = 0; i < pavs; i++) {
      const a = (i / pavs) * PI * 2
      const pr = d.r * 0.58
      const px = d.x + cos(a) * pr
      const pz = d.z + sin(a) * pr
      sky.box('shikkui', plaster, px, d.y + 5, pz, 18, 16, 18, { yaw: -a })
      sky.curvedRoof('goldTile', goldTile, px, d.y + 21, pz, 20, 20, 12, {
        eave: 4.5,
        lift: 2.0,
        ridge: 4,
        finial: gold,
        rafters: false,
        steps: 3,
      })
    }
  }
  // Central Reiōkyū marble sky spire with gilded balcony rings & flying buttresses
  sky.lathe(
    'shikkui',
    0xfaf8f2,
    0,
    315,
    -1450,
    [
      [34, 0],
      [27, 40],
      [25, 195],
      [31, 205],
      [31, 214],
    ],
    36,
  )
  for (const ry of [360, 415, 470]) {
    sky.shape(
      'bronze',
      gold,
      new T.TorusGeometry(27.5, 2.2, 8, 36),
      0,
      ry,
      -1450,
      [1, 1, 1],
      [PI / 2, 0, 0],
    )
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    sky.box('shikkui', plaster, cos(a) * 34, 315, -1450 + sin(a) * 34, 6, 85, 12, { yaw: -a + PI / 2 })
  }
  // Radiant golden fluted conical spire cap
  sky.lathe(
    'goldTile',
    goldTile,
    0,
    529,
    -1450,
    [
      [36, -4],
      [24, 18],
      [10, 56],
      [1.2, 88],
    ],
    32,
  )
  // Grand ascending ceremonial white stairway descending from the main palace disc
  for (let i = 0; i < 16; i++) {
    const t = i / 15
    sky.box('shikkui', 0xf6f3ec, 0, 260 + t * 54, -1240 - t * 90, 22 - t * 6, 2.2, 7.5)
  }

  const palace = new T.Mesh(sky.build(), material)
  palace.name = 'Soul King Palace'
  scene.add(palace)
  return palace
}

/** Build every monument, wall, gate, barracks, estate and palace of Soul Society. */
export function landmarks(scene, material, clock) {
  const k = new SoulKit()

  buildWallAndGates(k)
  buildAvenues(k)
  buildSokyokuAndBridge(k)
  buildSenzaikyu(k)
  const veil = buildSenkaimon(k, scene)

  // All 13 Gotei barracks compounds & distinct halls
  for (const b of barracks) {
    buildCompoundPerimeter(k, b.x, b.z, b.w, b.d, b.gate, {
      h: 3.4,
      plaster: b.hue,
      tileCol: b.number === 6 ? darkSlate : slate,
      wainscot: b.number === 6,
      gateGold: b.number === 1,
      emblem: b.number,
    })
    const hallSolid = solids.find((s) => s.id === `div${b.number}:hall`)
    if (hallSolid) buildDivisionHall(k, b, hallSolid)
  }

  // Major iconic Seireitei estates
  const c46 = compounds.find((c) => c.id === 'central46')
  const kuchiki = compounds.find((c) => c.id === 'kuchiki')
  const academy = compounds.find((c) => c.id === 'academy')
  if (c46) buildCentral46(k, c46)
  const pond = kuchiki ? buildKuchikiManor(k, kuchiki, scene, clock) : null
  if (academy) buildAcademy(k, academy)

  const mesh = new T.Mesh(k.build(), material)
  mesh.name = 'Seireitei'
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)

  const palace = buildSoulKingPalace(scene, material)
  return { mesh, pond, palace, veil }
}
