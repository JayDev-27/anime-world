import * as T from 'three/webgpu'
import { SoulKit } from './arch.js'
import { districtHouses, districtWells, districts, gates, ground } from './plan.js'

const { cos, sin } = Math
const plasterTones = [0xeae3d4, 0xe4dac7, 0xdcd1bc, 0xf0e9db]
const innerWoods = [0x583f2c, 0x4b3526, 0x624630]
const outerWoods = [0x6e5138, 0x5c432e, 0x7b5c40, 0x4f3a29]
const tileTones = [0x3d424a, 0x494d54, 0x343840]
const mossyTiles = [0x4c4e48, 0x585549, 0x444743]
const stone = 0xc5bfb3

/**
 * Draw four hollow exterior/interior walls with a wide open front doorway (`doorW`).
 * Matches the exact oriented-box wall collision in `plan.js`.
 */
function hollowShell(k, w, d, h, wallT, doorW, wood, wallHue, inner) {
  const hw = w / 2
  const hd = d / 2
  const wingW = (w - doorW) / 2
  const extSkin = inner ? 'shikkui' : 'timber'
  const extCol = inner ? wallHue : wood
  const lowH = inner ? 1.55 : 0.45

  // Raised stone sill foundation along walls (never blocking the open doorway threshold)
  k.box('mikage', stone, 0, -0.15, -hd + wallT / 2, w + 0.4, 0.55, wallT + 0.3)
  for (const sx of [-1, 1]) {
    k.box('mikage', stone, sx * (hw - wallT / 2), -0.15, 0, wallT + 0.3, 0.55, d + 0.3)
    k.box('mikage', stone, sx * (doorW / 2 + wingW / 2), -0.15, hd - wallT / 2, wingW + 0.1, 0.55, wallT + 0.3)
  }
  // Low stone entry threshold step right inside the open front doorway
  k.box('mikage', 0xbcb6aa, 0, -0.12, hd + 0.35, doorW + 0.6, 0.24, 1.0)

  // Back wall
  if (inner) k.box('yakisugi', 0x372e28, 0, 0.4, -hd + wallT / 2, w, lowH, wallT)
  k.box(extSkin, extCol, 0, lowH, -hd + wallT / 2, w, h - lowH, wallT)

  // Left & Right side walls
  for (const sx of [-1, 1]) {
    if (inner) k.box('yakisugi', 0x372e28, sx * (hw - wallT / 2), 0.4, 0, wallT, lowH, d)
    k.box(extSkin, extCol, sx * (hw - wallT / 2), lowH, 0, wallT, h - lowH, d)
  }

  // Front wall wings framing the wide OPEN doorway (`doorW`)
  for (const sx of [-1, 1]) {
    const cx = sx * (doorW / 2 + wingW / 2)
    if (inner) k.box('yakisugi', 0x372e28, cx, 0.4, hd - wallT / 2, wingW, lowH, wallT)
    k.box(extSkin, extCol, cx, lowH, hd - wallT / 2, wingW, h - lowH, wallT)
    // Proud shōji window lattice so zero coplanar faces z-fight against plaster
    k.box('shoji', 0xf2e6cc, cx, inner ? 2.15 : 2.0, hd - wallT / 2 + 0.04, wingW * 0.52, inner ? h - 2.9 : 2.0, wallT + 0.16)
    // Open sliding shōji/wooden door leaf tucked cleanly inside the doorway
    k.box(inner ? 'shoji' : 'timber', inner ? 0xf2e6cc : 0x4b3526, sx * (doorW / 2 + 0.72), 0.25, hd - wallT - 0.2, 1.35, 3.1, 0.1)
  }

  // Transom wall & timber lintel spanning ABOVE the open doorway (door head at y = 3.45m!)
  k.box('timber', wood, 0, 3.4, hd - wallT / 2, doorW + 0.4, 0.28, wallT + 0.24)
  k.box(extSkin, extCol, 0, 3.68, hd - wallT / 2, doorW + 0.2, h - 3.68, wallT)
  // Vertical doorway jamb posts & corner posts pushed slightly proud to prevent z-fighting
  for (const sx of [-1, 1]) {
    k.box('timber', wood, sx * (doorW / 2 + 0.12), 0.0, hd - wallT / 2, 0.28, 3.65, wallT + 0.22)
    for (const sz of [-1, 1])
      k.box('timber', wood, sx * (hw - 0.08), 0.0, sz * (hd - 0.08), 0.38, h, 0.38)
  }

  // Exposed dark timber ceiling rafters & ridge tie beam inside the room!
  k.box('timber', wood, 0, h - 0.3, 0, w - 0.4, 0.28, 0.36)
  for (let i = -2; i <= 2; i++) {
    k.box('timber', wood, (i / 2.6) * (w * 0.75), h - 0.42, 0, 0.22, 0.22, d - 0.5)
  }
}

/** Authentic furnished interior for an inner-district Rukongai machiya townhouse. */
function furnishMachiya(k, w, d, h, wood) {
  const hw = w / 2
  const hd = d / 2
  // Non-overlapping interior doma entryway (+0.20m) & raised tatami room floor (+0.44m)
  k.box('doma', 0x726452, 0, 0.01, hd - 1.5, w - 1.06, 0.19, 2.05)
  k.box('tatami', 0xc9bd84, 0, 0.01, -1.12, w - 1.06, 0.43, d - 3.12)
  // Wooden shikii step sill placed cleanly between doma and tatami
  k.box('timber', wood, 0, 0.2, hd - 2.58, w - 1.06, 0.26, 0.22)

  // Sunken irori charcoal hearth (exact match to collision core at lx=0, lz=-0.3)
  k.box('timber', 0x3a281d, 0, 0.44, -0.3, 1.9, 0.18, 1.9)
  k.box('doma', 0x4b4640, 0, 0.48, -0.3, 1.45, 0.16, 1.45)
  k.box('glow', 0xff8d33, 0, 0.54, -0.3, 0.78, 0.14, 0.78)
  // Hanging iron jizai-kagi hook & kettle suspended cleanly above the glowing coals
  k.box('bronze', 0x262421, 0, 1.45, -0.3, 0.07, h - 1.75, 0.07)
  k.shape('bronze', 0x2b2926, new T.CylinderGeometry(0.32, 0.36, 0.38, 10), 0, 1.28, -0.3)
  for (const [cx, cz] of [[-1.4, -0.3], [1.4, -0.3], [0, -1.7]])
    k.box('banner', 0x344a6e, cx, 0.44, cz, 0.68, 0.12, 0.68)

  // Low chabudai tea table & teapot set cleanly to the left of the hearth
  k.box('timber', 0x624228, -3.5, 0.78, -0.9, 2.0, 0.1, 1.35)
  for (const sx of [-0.85, 0.85])
    for (const sz of [-0.5, 0.5])
      k.box('timber', 0x452d1c, -3.5 + sx, 0.44, -0.9 + sz, 0.12, 0.36, 0.12)
  k.shape('bronze', 0x4e4237, new T.CylinderGeometry(0.14, 0.16, 0.16, 8), -3.75, 0.94, -0.9)

  // Back-wall tokonoma display alcove, hanging calligraphy scroll (kakemono) & ceramic vase
  k.box('timber', wood, 0, 0.44, -hd + 0.95, 3.8, 0.24, 1.1)
  k.box('banner', 0xf2ebda, 0, 1.55, -hd + 0.52, 1.1, 2.15, 0.06)
  k.box('timber', 0x3a281d, 0, 1.48, -hd + 0.54, 1.28, 0.1, 0.09)
  k.box('timber', 0x3a281d, 0, 3.7, -hd + 0.54, 1.28, 0.1, 0.09)
  k.shape('shikkui', 0xb6a38a, new T.CylinderGeometry(0.18, 0.24, 0.58, 8), 1.15, 0.97, -hd + 0.95)

  // Painted fusuma screen accent along left inner wall + wooden tansu chest + folded futon
  k.box('banner', 0xe5dcc8, -hw + 0.52, 0.44, -1.6, 0.08, 2.6, 3.6)
  k.box('timber', 0x523622, -hw + 1.15, 0.44, -hd + 1.65, 1.6, 1.45, 0.85)
  k.box('bronze', 0xc9a14a, -hw + 1.15, 1.2, -hd + 2.1, 1.2, 0.08, 0.06)
  // Neatly folded futon sleeping mat along right side
  k.box('banner', 0xdcdde5, hw - 1.9, 0.44, -1.4, 2.1, 0.24, 1.6)
  k.box('banner', 0x586985, hw - 1.9, 0.68, -1.5, 1.9, 0.12, 1.1)

  // Warm hanging interior paper lantern (andon / chōchin) casting cozy light
  k.box('timber', wood, 0, h - 1.55, 0.8, 0.06, 1.25, 0.06)
  k.shape('glow', 0xffd078, new T.CylinderGeometry(0.32, 0.28, 0.68, 8), 0, h - 1.88, 0.8)
}

/** Authentic rustic interior for an outer-district Rukongai minka farmhouse. */
function furnishMinka(k, w, d, h, wood) {
  const hw = w / 2
  const hd = d / 2
  // Non-overlapping packed-earth doma utility floor + rough timber living platform
  k.box('doma', 0x625442, 0, 0.01, hd - 1.5, w - 1.06, 0.19, 2.0)
  k.box('timber', 0x594330, 0, 0.01, -1.12, w - 1.06, 0.35, d - 3.05)

  // Stone-lined sunken irori open-fire hearth with glowing coals, logs & kettle
  k.box('mikage', 0x7a766e, 0, 0.36, -0.3, 1.85, 0.26, 1.85)
  k.box('glow', 0xff7e2b, 0, 0.44, -0.3, 0.85, 0.22, 0.85)
  k.box('timber', 0x2f251e, 0, 0.62, -0.3, 1.1, 0.12, 0.16, { yaw: 0.45 })
  k.box('timber', 0x2f251e, 0, 0.62, -0.3, 1.1, 0.12, 0.16, { yaw: -0.6 })
  k.box('bronze', 0x262421, 0, 1.35, -0.3, 0.08, h - 1.65, 0.08)
  k.shape('bronze', 0x2b2926, new T.CylinderGeometry(0.3, 0.35, 0.36, 8), 0, 1.2, -0.3)

  // Clay cooking stove (kamado) & stacked grain barrels in rear left corner
  k.box('doma', 0x7d7163, -hw + 1.5, 0.36, -hd + 1.35, 1.8, 0.95, 1.25)
  k.shape('bronze', 0x322d2a, new T.CylinderGeometry(0.45, 0.38, 0.35, 8), -hw + 1.5, 1.4, -hd + 1.35)
  k.shape('timber', 0x6c4f35, new T.CylinderGeometry(0.46, 0.42, 0.95, 8), hw - 1.35, 0.84, -hd + 1.4)
  k.shape('timber', 0x5c422c, new T.CylinderGeometry(0.4, 0.38, 0.85, 8), hw - 2.3, 0.78, -hd + 1.3)

  // Rolled straw sleeping mat along right side & rough wooden lantern overhead
  k.box('tatami', 0xaa9a6c, hw - 1.85, 0.36, -1.2, 2.0, 0.16, 1.35)
  k.box('timber', wood, 0, h - 1.5, 0.6, 0.06, 1.2, 0.06)
  k.shape('glow', 0xffc668, new T.CylinderGeometry(0.28, 0.25, 0.58, 7), 0, h - 1.8, 0.6)
}

/** Eighty tiered Rukongai districts: hollow walkable furnished houses, solid wells & outer hamlets. */
export function houses(scene, material) {
  const k = new SoulKit()
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  // Solid courtyard wells matching `districtWells` in plan.js
  for (const wl of districtWells) {
    k.roofedWell(wl.x, ground(wl.x, wl.z), wl.z, wl.a, wl.inner)
  }

  // District yard fences & inner street lanterns
  for (const d of districts) {
    const inner = d.number <= 8
    const fy = ground(d.x, d.z)
    const half = 43
    for (const s of [-1, 1]) {
      k.box('yakisugi', inner ? 0x4b4636 : 0x5c4430, d.x + s * half, fy, d.z - 22, 0.25, inner ? 1.65 : 1.05, 32)
      k.box('yakisugi', inner ? 0x4b4636 : 0x5c4430, d.x + s * half, fy, d.z + 22, 0.25, inner ? 1.65 : 1.05, 32)
    }
    if (inner) {
      k.stoneLantern(d.x - 42, fy, d.z - 42, 0.85)
      k.stoneLantern(d.x + 42, fy, d.z + 42, 0.85)
    }
  }

  // All 640 playable Rukongai houses — built hollow & furnished from `districtHouses` in plan.js!
  for (const hs of districtHouses) {
    let ls = hs.seed || 7
    const lr = () => (ls = (ls * 16807) % 2147483647) / 2147483647
    const wallHue = plasterTones[Math.floor(lr() * plasterTones.length)]
    const wood = hs.inner
      ? innerWoods[Math.floor(lr() * innerWoods.length)]
      : outerWoods[Math.floor(lr() * outerWoods.length)]
    const tileCol = hs.inner
      ? tileTones[Math.floor(lr() * tileTones.length)]
      : mossyTiles[Math.floor(lr() * mossyTiles.length)]

    k.at(hs.x, ground(hs.x, hs.z), hs.z, hs.yaw, () => {
      hollowShell(k, hs.w, hs.d, hs.h, hs.wallT, hs.doorW, wood, wallHue, hs.inner)
      if (hs.inner) {
        furnishMachiya(k, hs.w, hs.d, hs.h, wood)
        // Front porch canopy supported by full standing wooden corner pillars
        k.box('timber', wood, -hs.doorW / 2 - 0.85, 0, hs.d / 2 + 1.15, 0.24, 3.48, 0.24)
        k.box('timber', wood, hs.doorW / 2 + 0.85, 0, hs.d / 2 + 1.15, 0.24, 3.48, 0.24)
        k.curvedRoof('kawara', tileCol, 0, 3.45, hs.d / 2 + 0.72, hs.doorW + 2.4, 1.55, 0.72, {
          eave: 0.45,
          lift: 0.18,
          ridge: hs.doorW + 0.6,
          rafters: false,
          steps: 2,
        })
        // Warm paper eaves lantern right above the doorway
        k.box('timber', wood, hs.doorW / 2 + 0.35, 2.95, hs.d / 2 + 0.52, 0.12, 0.45, 0.12)
        k.shape('glow', 0xffcb72, new T.CylinderGeometry(0.24, 0.22, 0.58, 7), hs.doorW / 2 + 0.35, 2.6, hs.d / 2 + 0.52)
      } else {
        furnishMinka(k, hs.w, hs.d, hs.h, wood)
        // Outer rustic woodpile & barrel beside the house
        if (lr() < 0.6) {
          k.box('timber', 0x563d28, -hs.w / 2 - 0.75, 0, 0.5, 1.1, 1.1, 3.2)
          k.shape('timber', 0x6c4f35, new T.CylinderGeometry(0.42, 0.38, 0.95, 8), -hs.w / 2 - 0.8, 0.48, -1.9)
        }
      }
      // Curved overhanging kawara main roof
      k.curvedRoof('kawara', tileCol, 0, hs.h, 0, hs.w, hs.d, hs.inner ? 3.5 : 3.2, {
        eave: hs.inner ? 1.15 : 0.95,
        lift: hs.inner ? 0.42 : 0.28,
        ridge: hs.w - hs.d * 0.55,
        rafters: false,
        steps: hs.inner ? 3 : 2,
        gableEnd: hs.inner,
        plaster: wallHue,
      })
    })
  }

  // Approach lanterns outside the 4 great Seireitei gates
  for (const g of gates) {
    for (let r = 468; r <= 960; r += 68) {
      for (const s of [-1, 1]) {
        const px = cos(g.a) * r + -sin(g.a) * s * 13.5
        const pz = sin(g.a) * r + cos(g.a) * s * 13.5
        k.stoneLantern(px, ground(px, pz), pz, 0.92)
      }
    }
  }

  // Scenic outer Rukongai backdrop hamlets fading into the pine-forested foothills
  for (let ring = 0; ring < 2; ring++) {
    const rad = 1100 + ring * 115
    const count = 24 + ring * 8
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ring * 0.12 + (rnd() - 0.5) * 0.08
      const x = cos(a) * rad
      const z = sin(a) * rad
      if (Math.abs(x) < 42 && z < -900) continue
      const y = ground(x, z)
      const w = 15 + rnd() * 5
      const depth = 9.5 + rnd() * 3
      const h = 5.0 + rnd() * 1.6
      const wood = outerWoods[Math.floor(rnd() * outerWoods.length)]
      const tileCol = mossyTiles[Math.floor(rnd() * mossyTiles.length)]
      k.at(x, y, z, -a + Math.PI / 2, () => {
        k.box('timber', wood, 0, 0, 0, w, h, depth)
        k.curvedRoof('kawara', tileCol, 0, h, 0, w, depth, 3.0, {
          eave: 0.9,
          lift: 0.25,
          ridge: w - depth * 0.5,
          rafters: false,
          steps: 2,
        })
      })
    }
  }

  // Flush stepping stones linking outer gate approach
  for (let i = 0; i < 6; i++) {
    k.box('mikage', stone, 0, ground(0, 980 - i * 4) - 0.02, 980 - i * 4, 4.4, 0.07, 1.9)
  }

  const mesh = new T.Mesh(k.build(), material)
  mesh.name = 'Rukongai districts'
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}
