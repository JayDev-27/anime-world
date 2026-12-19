import * as T from 'three'
import { kit } from '../sea/kit.js'
import { outer, tau, roads } from './basin.js'
import { roofShapes } from './roofs.js'

const bone = 0xffe4b9,
  wood = 0x684735,
  glass = 0x334658
function tower(k, a) {
  const { x, z, h, r, open, kind } = a
  const yaw = a.yaw ?? 0
  const family = a.family ?? [5, 13, 10, 11, 4, 12, 7, 2, 6, 8, 3, 14][kind]
  const stone =
    kind === 0
      ? 0xffefd2
      : k.pick([0xead2a5, 0xddb384, 0xf3d1ab, 0xd1ac88, 0xd9bd99])
  const trim =
    kind === 0
      ? 0x277574
      : kind === 1
        ? 0x9c3c2a
        : [0x995343, 0x467271, 0x764d41, 0xb16b3c, 0x576c7c][
            (a.ward ?? family) % 5
          ]
  const { box, post, part, origin } = k
  origin(x, 0, z, yaw)
  const base = [1, 4, 6, 8, 11, 14, 15, 17, 20, 23, 25].includes(family)
  if (base) {
    box(stone, 0, h * 0.49, 0, 1.59 * r, h * 0.98, 1.45 * r)
    for (const s of [-1, 1])
      post(stone, s * r * 0.63, h * 0.49, 0, r * 0.7, h * 0.98, r * 1.5)
  } else post(stone, 0, h * 0.5, 0, 2 * r, h, 2 * r)
  const floors = Math.max(1, Math.floor(h / 5))
  for (let j = 0; j < floors; j++) {
    const y = ((j + 1) * h) / floors
    if (base)
      box(
        j === floors - 1 ? trim : bone,
        0,
        y - 0.3,
        0,
        1.86 * r,
        0.58,
        1.68 * r,
      )
    else
      post(
        j === floors - 1 ? trim : bone,
        0,
        y - 0.31,
        0,
        2 * r + 0.8,
        0.57,
        2 * r + 0.8,
      )
  }
  const count = kind === 1 ? 32 : 12
  for (let i = 0; i < count; i++) {
    if (base && i % 3) continue
    const angle = (i * tau) / count
    origin(x, 0, z, yaw + angle)
    const front = base ? (i % 6 === 0 ? 0.73 : 0.99) * r : r
    for (let j = 0; j < floors; j++) {
      if (i === 0 && !j && open) continue
      const y = ((j + 0.51) * h) / floors
      if (base) {
        for (let m = -2; m <= 2; m++) {
          box(wood, m * r * 0.27, y, front, 1.43, 2.04, 0.4)
          box(glass, m * r * 0.27, y, front + 0.22, 1.12, 1.72, 0.09)
        }
      } else {
        part('post', bone, 0, y, r, 1.93, 0.46, 1.93, 0, Math.PI / 2)
        part('post', glass, 0, y, r + 0.25, 1.49, 0.09, 1.49, 0, Math.PI / 2)
      }
      if ((j + i) % 3 === 0)
        box(trim, 0, y - 1, front + 0.2, base ? r * 1.6 : 2.5, 0.18, 0.83)
    }
  }
  origin(x, 0, z, yaw)
  // Permanent contact skirt and timber door casing also read from the air.
  if (base) box(wood, 0, 0.27, 0, 1.7 * r, 0.54, 1.53 * r)
  else part('shell', wood, 0, 0.25, 0, 2 * r + 0.33, 0.5, 2 * r + 0.33)
  if (!open) {
    const f = base ? 0.74 * r : r
    box(wood, 0, 1.75, f, 2.62, 3.5, 0.45)
    for (const s of [-1, 1]) {
      box(trim, s * 0.61, 1.62, f + 0.29, 1.16, 3.16, 0.16)
      for (const y of [0.44, 2.5])
        box(wood, s * 0.6, y, f + 0.4, 1.14, 0.16, 0.12)
    }
    box(bone, 0, 3.69, f + 0.32, 4, 0.24, 1.72)
  }
  if (family % 3 === 1) {
    for (const side of [-1, 1]) {
      const z = side * (base ? 0.79 : 1) * r
      box(wood, 0, 4.7, z, r * 1.06, 0.27, 2.08)
      box(trim, 0, 5.72, z + side, r * 1.1, 0.17, 0.13)
      for (let j = -4; j <= 4; j++)
        box(wood, j * r * 0.13, 5.2, z + side, 0.1, 1, 0.1)
    }
  }
  switch (family) {
    case 16: // lantern house
      post(wood, 0, h + 1.4, 0, r, 3, r)
      post(bone, 0, h + 2, 0, r + 0.15, 1.25, r + 0.15)
      part('cone', trim, 0, h + 4, 0, r * 1.45, 3, r * 1.45)
      break
    case 17: // sawtooth kilns
      for (let i = -1; i <= 1; i++) {
        box(stone, i * r * 0.5, h + 1, 0, r * 0.48, 2, r)
        box(trim, i * r * 0.5, h + 2, 0, r * 0.58, 0.35, r * 1.14, 0, 0, 0.31)
        post(wood, i * r * 0.5, h + 3, -r * 0.27, 0.82, 3, 0.82)
      }
      break
    case 18: // low parapet with open landing
      for (let i = 0; i < 16; i++)
        post(
          bone,
          0.93 * r * Math.sin((i * tau) / 16),
          h + 0.45,
          0.93 * r * Math.cos((i * tau) / 16),
          0.7,
          0.9,
          0.7,
        )
      break
    case 19: // twin grain silos
      for (const s of [-1, 1]) {
        post(stone, s * 0.38 * r, h + 2, 0, r * 0.68, 4, r * 0.68)
        part('vault', trim, s * 0.38 * r, h + 3.95, 0, 0.72 * r, 3, 0.72 * r)
      }
      break
    case 20: // covered loom
      for (const s of [-1, 1])
        box(trim, 0, h + 2, s * r * 0.29, r * 1.5, 0.24, r * 0.71, 0, s * 0.48)
      for (const s of [-1, 1])
        for (const d of [-1, 1])
          post(wood, s * 0.61 * r, h + 1, d * 0.31 * r, 0.25, 2.1, 0.25)
      break
    case 21: // fluted spire
      part('cone', stone, 0, h + 5, 0, r, 10, r)
      for (let i = 0; i < 5; i++)
        post(
          trim,
          0,
          h + i * 2,
          0,
          r * (1.15 - i * 0.16),
          0.42,
          r * (1.15 - i * 0.16),
        )
      break
    case 22: // stepped octagonal watch platform
      for (let i = 0; i < 3; i++)
        box(
          i === 1 ? wood : trim,
          0,
          h + 0.25 + i * 0.5,
          0,
          r * 1.28,
          0.52,
          r * 1.28,
          i * 0.32,
        )
      break
    case 23: // arched drying gallery
      for (let i = -2; i <= 2; i++)
        part('arch', wood, 0, h, i * r * 0.29, r * 1.35, r * 0.8, r * 1.35)
      box(bone, 0, h + r * 0.4, 0, r * 0.65, 0.3, r * 1.6)
      break
    case 24: // radial wind vanes
      for (let i = 0; i < 8; i++) {
        origin(x, 0, z, (i * tau) / 8)
        box(trim, 0, h + 1, 0.5 * r, 0.38 * r, 2, 0.59 * r, 0.3)
      }
      origin(x, 0, z, yaw)
      break
    case 25: // raised archive
      box(stone, 0, h + 2, 0, r * 1.22, 4, r)
      for (let i = -2; i <= 2; i++)
        box(glass, i * 0.21 * r, h + 2, r * 0.51, 0.12 * r, 2, 0.26)
      box(trim, 0, h + 4, 0, r * 1.5, 0.44, r * 1.3)
      break
    case 0:
    case 2:
    case 13:
      part(
        'vault',
        family === 2 ? trim : stone,
        0,
        h - 0.12,
        0,
        r * 1.92,
        r * 1.32,
        r * 1.92,
      )
      post(trim, 0, h + r * 0.66, 0, 1.5, 0.5, 1.5)
      break
    case 1:
    case 6:
    case 10: {
      const rise = family === 6 ? 11 : 6
      post(stone, 0, h + rise / 2 - 0.1, 0, r, rise, r)
      post(trim, 0, h + rise, 0, r * 1.3, 0.56, r * 1.3)
      for (let n = 0; n < 8; n++)
        post(
          wood,
          Math.cos((n * tau) / 8) * r * 0.47,
          h + rise + 1.65,
          Math.sin((n * tau) / 8) * r * 0.47,
          0.22,
          3,
          0.22,
        )
      part('vault', bone, 0, h + rise + 3, 0, r * 1.26, r * 0.54, r * 1.26)
      break
    }
    case 3:
    case 5:
    case 9:
      for (let n = 0; n < 3; n++)
        post(
          n === 1 ? trim : stone,
          0,
          h + 1 + n * 2.2,
          0,
          r * (1.65 - 0.39 * n),
          2.21,
          r * (1.65 - 0.39 * n),
        )
      break
    case 4:
    case 8:
    case 15:
      for (const side of [-1, 1]) {
        box(stone, side * r * 0.49, h + 1, 0, r * 0.42, 4, r * 0.56)
        for (let i = -1; i <= 1; i++)
          box(
            wood,
            side * r * 0.49 + i * 0.66,
            h + 1.8,
            r * 0.28,
            0.45,
            1.8,
            0.15,
          )
        box(trim, side * r * 0.49, h + 3.25, 0, r * 0.57, 0.56, r * 0.65)
      }
      break
    case 7:
      post(0x477a7a, 0, h + 2, 0, r * 1.24, 4, r * 1.24)
      for (let i = 0; i < 3; i++)
        post(wood, 0, h + 0.4 + i * 1.64, 0, r * 1.29, 0.14, r * 1.29)
      break
    case 11:
      for (let i = -2; i <= 2; i++)
        part('vault', 0x73b2a1, i * r * 0.32, h - 0.1, 0, r * 0.32, 4, r * 1.38)
      break
    default:
      for (let n = -2; n <= 2; n++)
        box(
          n % 2 ? trim : bone,
          n * r * 0.27,
          h + 2.28,
          0,
          r * 0.27,
          0.19,
          r * 1.37,
          0,
          0.1,
        )
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          post(wood, i * r * 0.62, h + 1, j * r * 0.62, 0.15, 3.9, 0.15)
  }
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
    box(wood, 0, 2.3, r, w + 1, 4.6, 1)
    box(0x27222a, 0, 2, r + 0.55, w, 4, 0.2)
    for (const s of [-1, 1])
      post(trim, s * (w * 0.5 + 0.72), 2.4, r + 1.52, 0.42, 4.8, 0.42)
    box(trim, 0, 4.61, r + 0.54, w + 3, 0.35, 3.9)
    if (kind !== undefined)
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
  if (kind === 0) {
    for (const s of [-1, 1]) {
      post(bone, s * 14, 7, 3, 16, 14, 16)
      box(0xb44332, s * 11, 11, 21, 4, 1.4, 1)
      box(0xb44332, s * 11, 11, 21, 1.4, 4, 1)
      box(wood, s * 10, 0.55, 28, 6, 1, 1.15)
    }
  }
  if (kind === 1) {
    post(stone, 0, 72, 0, 9, 3.4, 9)
    post(trim, 0, 73.55, 0, 15, 0.9, 15)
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
    k.sign('風', 0, 35, r + 0.89, 10, 10, 0, '#962f22')
  }
}
export function capital(scene) {
  const group = new T.Group()
  scene.add(group)
  const k = kit(group, 228, undefined, null, false, 128, roofShapes())
  for (const a of outer) tower(k, a)
  k.origin()
  for (const trail of roads.slice(0, 12))
    for (let i = 4; i < 30; i += 3) {
      const [x, z] = trail[i]
      k.post(wood, x + 4.8, 2.2, z, 0.17, 4.4, 0.17)
      k.box(0x953e32, x + 5.55, 3.2, z, 1.42, 2, 0.09)
    }
  const refine = k.finish(true)
  const far = group.children.filter((m) => m.isInstancedMesh)
  for (const m of far) {
    m.computeBoundingBox()
    m.castShadow = false
  }
  return (camera) => {
    refine(camera)
    const d = camera.position.y > 100 ? 1350 : 530
    for (const m of far)
      m.visible = m.boundingBox.distanceToPoint(camera.position) < d
  }
}
