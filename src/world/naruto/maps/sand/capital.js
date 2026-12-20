import { masonry } from './masonry.js'
import { civic } from './civic.js'
import { drawTerraces } from './terraces.js'
import * as T from 'three'
import { kit } from './kit.js'
import { drawLinks, landings } from './links.js'
import { city, tau } from './basin.js'
import { roofShapes } from './roofs.js'

const bone = 0xffe4b9,
  wood = 0x684735
function traditional(k, a, landing) {
  const { x, z, r, open, kind, yaw = 0 } = a
  const { box, post, part, origin } = k
  const { stone, trim } = masonry(k, a, landing)
  if (open) {
    const w = kind === undefined ? 3 : 5
    for (const side of [-1, 1]) {
      const px = side * (w * 0.5 + 0.7)
      for (let i = 0; i < 4; i++)
        box(bone, px, 0.52 + i * 1.15, r + 1.52, 0.58, 0.17, 0.58)
      part('ball', 0xe5a64c, px, 3.14, r + 1.91, 0.48, 0.77, 0.48)
    }
    for (let i = -3; i <= 3; i++)
      box(
        i % 2 ? trim : bone,
        (i * (w + 3)) / 7,
        4.36,
        r + 2.44,
        (w + 3) / 7,
        0.48,
        0.15,
      )
    // South-facing public vestibule ends at the scene transfer threshold.
    part('arch', bone, 0, 3.35, r + 1.15, w + 1, 2.12, 6)
    for (const side of [-1, 1]) {
      box(stone, side * (w / 2 + 0.26), 1.7, r + 0.72, 0.51, 3.4, 1.3)
      box(wood, side * (w / 2 + 0.06), 1.76, r + 0.67, 0.15, 3.52, 0.3)
    }
    box(wood, 0, 2.3, r, w + 1, 4.6, 1)
    box(0x27222a, 0, 2, r + 0.55, w, 4, 0.2)
    for (const s of [-1, 1])
      post(trim, s * (w * 0.5 + 0.72), 2.4, r + 1.52, 0.42, 4.8, 0.42)
    box(trim, 0, 4.61, r + 0.54, w + 3, 0.35, 3.9)
    if (kind !== undefined) {
      box(wood, 0, 5.86, r + 1.53, 10.36, 2.29, 0.42)
      for (const s of [-1, 1])
        box(wood, 4 * s, 5.82, r + 0.59, 0.52, 1.91, 2.05)
      k.sign(
        a.name,
        0,
        5.94,
        r + 1.77,
        10,
        1.96,
        0,
        kind === 0 ? '#226c6d' : '#793a2a',
      )
    }
  }
  if (kind === 0) {
    for (const s of [-1, 1]) {
      post(bone, s * 14, 7, 3, 16, 14, 16)
      box(wood, s * 11, 11, 19, 4.6, 4.61, 3.03)
      box(bone, s * 11, 11, 20.51, 4.53, 4.53, 0.16)
      box(0xb44332, s * 11, 11, 21, 4, 1.4, 1)
      box(0xb44332, s * 11, 11, 21, 1.4, 4, 1)
      box(wood, s * 10, 0.55, 28, 6, 1, 1.15)
    }
  }
  if (kind !== undefined) civic(k, a)
  if (kind === 1) {
    post(stone, 0, 72, 0, 9, 3.4, 9)
    part('shell', trim, 0, 73.55, 0, 15, 0.9, 15)
    part('shell', bone, 0, 73.86, 0, 15.3, 0.2, 15.3)
    for (let i = 0; i < 24; i++)
      post(
        bone,
        7.1 * Math.sin((i * tau) / 24),
        74.5,
        7.1 * Math.cos((i * tau) / 24),
        0.22,
        1,
        0.22,
      )

    for (const y of [10, 26, 43, 53])
      post(trim, 0, y, 0, r * 2.08, 1.12, r * 2.08)
    for (let i = 0; i < 4; i++) {
      origin(x, 0, z, (i * tau) / 4)
      k.sign('風', 0, 35, r + 1.03, 11, 11, 0, '#962f22')
    }
    origin(x, 0, z, yaw)
  }
}

export function capital(scene, damage) {
  const group = new T.Group()
  scene.add(group)
  const k = kit(group, 228, undefined, 128, roofShapes())
  const flat = new Set(landings)
  for (const a of city) {
    if (a.ward === undefined && a.kind === undefined) continue
    k.site(a, damage?.bind)
    traditional(k, a, flat.has(a))
  }
  k.site(null, damage?.bind)
  drawTerraces(k)
  drawLinks(k)
  // Simple occluders avoid redrawing the city detail into the shadow map.
  const shells = city.filter(
    (a) => a.ward !== undefined || a.kind !== undefined,
  )
  const proxy = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 12),
    new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
    shells.length,
  )
  const pose = new T.Object3D()
  shells.forEach((a, i) => {
    pose.position.set(a.x, a.h * 0.49, a.z)
    pose.scale.set(a.r * 0.94, a.h * 0.98, a.r * 0.94)
    pose.updateMatrix()
    proxy.setMatrixAt(i, pose.matrix)
    damage?.bind(a, proxy, i)
  })
  proxy.castShadow = true
  group.add(proxy)
  const refine = k.finish(true)
  const far = group.children.filter((m) => m.isInstancedMesh)
  for (const m of far) {
    m.computeBoundingBox()
    m.castShadow = m === proxy
  }
  return (camera) => {
    refine(camera)
    const d = camera.position.y > 100 ? 1350 : 530
    for (const m of far)
      m.visible = m.boundingBox.distanceToPoint(camera.position) < d
  }
}
