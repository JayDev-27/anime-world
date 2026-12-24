import * as T from 'three/webgpu'
import { SoulKit } from './arch.js'
import { cityResidences } from './plan.js'

const plaster = 0xf1ece0
const warmPlaster = 0xe9e2d2
const stone = 0xc9c4b8
const slate = 0x3b4048
const darkSlate = 0x2e333a
const cedar = 0x4f3827
const darkWood = 0x36261c
const gold = 0xc99c42

/** Draw a noble Seireitei officer residence matching its solid collision box in plan.js. */
function nobleResidence(k, w, d, h, hue, roofCol, ornate) {
  // Low stone foundation plinth
  k.box('mikage', stone, 0, 0, 0, w + 1.0, 0.48, d + 1.0)
  // Low garden wall segments framing back & sides inside the block
  k.box('shikkui', hue, 0, 0.48, -d / 2 - 1.2, w + 2.4, 1.9, 0.55)
  k.box('kawara', roofCol, 0, 2.38, -d / 2 - 1.2, w + 2.8, 0.28, 0.95)

  // Main residence hall (exact w × d collision match!)
  k.box('yakisugi', 0x352c26, 0, 0.48, 0, w, 1.45, d)
  k.box('shikkui', hue, 0, 1.93, 0, w - 0.14, h - 1.93, d - 0.14)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      k.box('timber', darkWood, sx * (w / 2 - 0.1), 0.48, sz * (d / 2 - 0.1), 0.32, h - 0.45, 0.32)
  // Glowing shōji window bays facing inward toward Sōkyoku
  for (const bx of [-w * 0.28, 0, w * 0.28]) {
    k.box('shoji', 0xf0e4c8, bx, 2.15, d / 2 - 0.02, w * 0.22, h - 2.75, 0.14)
  }
  k.box('timber', cedar, 0, 0.42, d / 2 + 0.55, w * 0.62, 0.24, 1.2)
  if (ornate) {
    k.curvedRoof('kawara', roofCol, 0, h, 0, w + 0.4, d + 0.4, 2.8, {
      eave: 1.35,
      lift: 0.48,
      ridge: Math.max(2.0, w - d * 0.55),
      finial: gold,
      rafters: false,
      steps: 3,
      gableEnd: true,
      plaster: hue,
    })
    const w2 = w * 0.58,
      d2 = d * 0.6
    k.box('shikkui', hue, 0, h + 1.0, 0, w2, 2.6, d2)
    k.box('shoji', 0xf0e4c8, 0, h + 1.4, d2 / 2 - 0.02, w2 * 0.62, 1.6, 0.12)
    k.curvedRoof('kawara', roofCol, 0, h + 3.6, 0, w2 + 0.4, d2 + 0.4, 2.6, {
      eave: 1.25,
      lift: 0.52,
      ridge: Math.max(1.5, w2 - d2 * 0.6),
      finial: gold,
      rafters: false,
      steps: 3,
      gableEnd: true,
      plaster: hue,
    })
  } else {
    k.curvedRoof('kawara', roofCol, 0, h, 0, w + 0.3, d + 0.3, 3.0, {
      eave: 1.15,
      lift: 0.38,
      ridge: Math.max(2.0, w - d * 0.5),
      finial: darkSlate,
      rafters: false,
      steps: 2,
      gableEnd: true,
      plaster: hue,
    })
  }
  k.stoneLantern(w / 2 + 0.7, 0, d / 2 + 1.8, 0.72)
}

/** Draw all Seireitei residential blocks directly from `cityResidences` in plan.js. */
export function cityBlocks(scene, material) {
  const k = new SoulKit()
  for (const res of cityResidences) {
    k.at(res.x, 0, res.z, res.yaw, () => {
      nobleResidence(
        k,
        res.w,
        res.d,
        res.h,
        res.warm ? warmPlaster : plaster,
        res.darkRoof ? darkSlate : slate,
        res.ornate,
      )
    })
  }
  const mesh = new T.Mesh(k.build(), material)
  mesh.name = 'Seireitei city blocks'
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}
