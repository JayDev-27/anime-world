import * as T from 'three/webgpu'
import { Kit } from './kit.js'
import { pierce, reveal } from './interiors.js'
import { lots, random, sizes, storey } from './plan.js'

export const doorHead = 2.42
// Five ways to build a house in the kingdom, each in three sizes. The near
// model has frames, sills, shutters and dormers. The far one keeps the same
// outline, colours and window rows.
export const looks = {
  city: {
    wall: 0xe6dfd0,
    upper: 0xece5d6,
    base: 'ashlar',
    skin: 'plaster',
    roof: 0x3f5f9c,
    tiles: 'slate',
    pitch: 1.32,
    trim: 0xb9ae9a,
    shut: 0x40577f,
  },
  stone: {
    wall: 0xbfb29b,
    upper: 0xe3d5b8,
    base: 'ashlar',
    skin: 'plaster',
    roof: 0x6a4a3c,
    tiles: 'slate',
    pitch: 1.05,
    trim: 0x5a3d2a,
    shut: 0x5d3a2a,
    beams: 1,
  },
  timber: {
    wall: 0xa99b86,
    upper: 0xeadfc4,
    base: 'rubble',
    skin: 'plaster',
    roof: 0xb7582f,
    tiles: 'tile',
    pitch: 0.98,
    trim: 0x4f3424,
    shut: 0x3f5a45,
    beams: 2,
  },
  cottage: {
    wall: 0xa3947c,
    upper: 0xdccfb1,
    base: 'rubble',
    skin: 'plaster',
    roof: 0x7d5235,
    tiles: 'tile',
    pitch: 0.92,
    trim: 0x553a27,
    shut: 0x4e6a4e,
    beams: 1,
  },
  coast: {
    wall: 0xf0e8d8,
    upper: 0xf4eee0,
    base: 'plaster',
    skin: 'plaster',
    roof: 0xc2512f,
    tiles: 'tile',
    pitch: 0.62,
    trim: 0xd9ccb2,
    shut: 0x2f7d93,
  },
}
// The capital's roofs run from indigo through violet to rose.
const quarters = [
  { roof: 0x3f5f9c },
  { roof: 0x6a5596, wall: 0xe9dcd0 },
  { roof: 0xa8566a, wall: 0xf0e6d8, trim: 0xc2a992 },
  { roof: 0x42558f, wall: 0xe0d6c4, turret: 0xb4483c },
  { roof: 0x7c4f8c, trim: 0xb8a7a0 },
]
const glass = 0x2c3d4c

export function window(
  k,
  look,
  x,
  y,
  z,
  w,
  h,
  { shutters = true, box = false, arch = false } = {},
) {
  const frame = look.trim
  k.face('glass', glass, [
    [x - w / 2, y, z + 0.02],
    [x + w / 2, y, z + 0.02],
    [x + w / 2, y + h, z + 0.02],
    [x - w / 2, y + h, z + 0.02],
  ])
  const wood = look.beams ? 'timber' : 'ashlar'
  for (const s of [-1, 1])
    k.box(wood, frame, x + s * (w / 2 + 0.05), y - 0.04, z + 0.05, 0.13, h + 0.08, 0.17)
  k.box(wood, frame, x, y + h, z + 0.06, w + 0.34, 0.16, 0.21)
  k.box('ashlar', 0xb7ab97, x, y - 0.13, z + 0.1, w + 0.42, 0.11, 0.32)
  if (arch)
    k.lathe(
      'ashlar',
      frame,
      x,
      y + h,
      z + 0.03,
      [
        [w / 2 + 0.14, 0],
        [w / 2 + 0.14, 0.1],
      ],
      10,
    )
  k.box('timber', 0xd8cfbd, x, y, z + 0.03, 0.045, h, 0.05)
  k.box('timber', 0xd8cfbd, x, y + h * 0.62, z + 0.03, w, 0.045, 0.05)
  if (shutters)
    for (const s of [-1, 1]) {
      const u = x + s * (w * 0.75 + 0.14)
      k.box('timber', look.shut, u, y - 0.02, z + 0.05, w * 0.46, h + 0.04, 0.05)
      for (const t of [0.18, 0.76])
        k.box('timber', look.shut, u, y + h * t, z + 0.085, w * 0.4, 0.09, 0.03)
    }
  if (box) {
    k.box('timber', 0x6b4630, x, y - 0.36, z + 0.24, w + 0.14, 0.22, 0.26)
    for (let i = 0; i < 9; i++) {
      const u = x + ((i + 0.5) / 9 - 0.5) * w
      k.shape(
        'cloth',
        [0xd8443e, 0xf2c24a, 0xf4f0e6][i % 3],
        new T.IcosahedronGeometry(0.075),
        u,
        y - 0.06 + 0.05 * Math.sin(i * 5),
        z + 0.27 + 0.05 * Math.cos(i * 3),
      )
      k.shape('cloth', 0x3f6a2f, new T.IcosahedronGeometry(0.1), u, y - 0.13, z + 0.25, [1, 0.7, 1])
    }
  }
}
/** The stone frame and steps. The leaf is hung by doors.js, so it can swing. */
export function doorway(k, look, z, h = doorHead - 0.14, w = 1.3) {
  reveal(k, 'ashlar', 0xa79a86, 0, w, 0.14, h + 0.14, z - 0.2, z + 0.1)
  for (const s of [-1, 1])
    k.box('ashlar', 0xb7ab97, s * (w / 2 + 0.13), 0, z + 0.06, 0.26, h + 0.16, 0.26)
  k.box('ashlar', 0xb7ab97, 0, h + 0.14, z + 0.07, w + 0.66, 0.28, 0.3)
  k.box('ashlar', 0xa79a86, 0, -0.6, z + 0.42, w + 0.6, 0.735, 0.86)
  k.box('ashlar', 0xa79a86, 0, -0.6, z + 0.98, w + 1, 0.58, 0.5)
}
function model(style, kind, near) {
  const [w, d, floors] = sizes[style][kind]
  const look = style === 'city' ? { ...looks.city, ...quarters[kind] } : looks[style]
  const k = new Kit()
  const rng = random(kind * 31 + style.length * 7)
  const jetty = look.beams === 2 ? 0.34 : 0
  if (near) {
    // The front wall has a real opening. Rooms behind it are in interiors.js.
    for (const [side, len, out] of [
      [0, w, d / 2],
      [1, d, w / 2],
      [2, w, d / 2],
      [3, d, w / 2],
    ])
      k.at(0, 0, 0, (side * Math.PI) / 2, () => {
        pierce(
          k,
          look.base,
          look.wall,
          -len / 2,
          len / 2,
          0,
          storey,
          side ? [] : [[0, 1.3, 0.14, doorHead]],
          out,
        )
        for (const s of side ? [0] : [-1, 1]) {
          const half = (len + 0.24) / 2
          k.box(
            'ashlar',
            0x9c907d,
            s * (0.65 + (half - 0.65) / 2),
            -2.6,
            out + 0.02,
            s ? half - 0.65 : half * 2,
            3.02,
            0.2,
          )
        }
      })
  } else k.box(look.base, look.wall, 0, -2.6, 0, w, 2.6 + storey, d)
  for (let f = 1; f < floors; f++) {
    const y = f * storey
    k.box(look.skin, look.upper, 0, y, 0, w + jetty * f, storey, d + jetty * f, { base: true })
    if (near && jetty)
      for (let i = 0; i < 7; i++)
        k.box(
          'timber',
          look.trim,
          ((i + 0.5) / 7 - 0.5) * w,
          y - 0.17,
          0,
          0.17,
          0.17,
          d + jetty * f + 0.16,
        )
  }
  const top = floors * storey,
    W = w + jetty * (floors - 1),
    D = d + jetty * (floors - 1)
  const rise = (D / 2) * look.pitch
  if (!look.beams && style !== 'coast' && near)
    // Dressed corners.
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        for (let i = 0; i < top / 0.48; i++) {
          const long = i % 2 ? 0.74 : 0.46
          k.box(
            'ashlar',
            look.trim,
            a * (w / 2 - long / 2 + 0.05),
            i * 0.48,
            b * (d / 2 - (1.2 - long) / 2 + 0.05),
            long,
            0.45,
            1.2 - long,
          )
        }
  if (style === 'city' && kind === 1)
    k.hip(look.tiles, look.roof, 0, top, 0, W, D, rise, { ridge: W * 0.4 })
  else
    k.gable(look.tiles, look.roof, 0, top, 0, W, D, rise, {
      wall: look.upper,
      wallSkin: look.skin,
      trim: look.beams ? look.trim : 0x8d8270,
    })
  if (near && !look.beams) k.box('ashlar', look.trim, 0, top - 0.26, 0, W + 0.34, 0.26, D + 0.34)
  // Timber frames: posts, rails and braces over the plaster.
  if (look.beams)
    for (let f = floors > 1 ? 1 : 0; f < floors; f++) {
      const a = w + jetty * f,
        b = d + jetty * f,
        y = f * storey + (f ? 0 : 0.5)
      const tall = storey - (f ? 0 : 0.5)
      for (const [side, len, out] of [
        [0, a, b / 2],
        [1, b, a / 2],
        [2, a, b / 2],
        [3, b, a / 2],
      ])
        k.at(0, y, 0, (side * Math.PI) / 2, () => {
          const t = near ? 0.1 : 0.03
          const door = side === 0 && f === 0
          for (const h of door ? [tall - 0.22] : [0, tall - 0.22])
            k.box('timber', look.trim, 0, h, out, len + 0.06, 0.22, t)
          if (door)
            for (const s of [-1, 1])
              k.box('timber', look.trim, s * (len / 4 + 0.42), 0, out, len / 2 - 0.8, 0.22, t)
          const posts = near ? Math.round(len / 1.45) : 2
          for (let i = 0; i <= posts; i++) {
            const u = (i / posts - 0.5) * (len - 0.2)
            if (!door || Math.abs(u) > 0.9) k.box('timber', look.trim, u, 0, out, 0.2, tall, t)
          }
          if (near)
            for (const s of [-1, 1])
              k.box(
                'timber',
                look.trim,
                s * (len / 2 - 0.62),
                0.12,
                out - 0.01,
                0.16,
                tall * 0.98,
                t,
                { rz: s * -0.44 },
              )
        })
    }
  // Window rows on all four sides. The door takes the middle of the front.
  for (let f = 0; f < floors; f++) {
    const a = w + jetty * f,
      b = d + jetty * f
    for (const [side, len, out] of [
      [0, a, b / 2],
      [1, b, a / 2],
      [2, a, b / 2],
      [3, b, a / 2],
    ]) {
      const n = side % 2 ? 2 : 3
      k.at(0, 0, 0, (side * Math.PI) / 2, () => {
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * len * 0.94
          if (side === 0 && f === 0 && i === 1) {
            if (near) doorway(k, look, out + (style === 'coast' ? 0.02 : 0.1))
            else k.box('timber', look.shut, 0, 0, out, 1.2, 2.3, 0.14)
            continue
          }
          if (side % 2 && rng() < 0.22) continue
          const y = f * storey + 0.92
          if (near)
            window(k, look, x, y, out + (look.beams ? 0.05 : 0), 0.86, 1.28, {
              box: side === 0 && f === 1,
              shutters: side === 0 || rng() > 0.5,
            })
          else k.box('glass', glass, x, y, out, 0.86, 1.28, 0.06)
        }
      })
    }
  }
  // A round corner turret under a red cone.
  if (look.turret)
    for (const s of [1]) {
      const x = s * (w / 2 - 0.25),
        z = d / 2 - 0.25,
        n = near ? 18 : 9
      k.lathe(
        look.skin,
        look.upper,
        x,
        0,
        z,
        [
          [0.2, storey * 0.72],
          [1.35, storey * 1.1],
          [1.35, top + 1.7],
          [1.5, top + 1.8],
          [1.5, top + 2],
        ],
        n,
      )
      k.lathe(
        look.tiles,
        look.turret,
        x,
        top + 1.95,
        z,
        [
          [1.72, 0],
          [0.9, 1.9],
          [0, 4.1],
        ],
        n,
      )
      if (near)
        for (const a of [-0.35, 0.75, 1.85])
          for (let f = 1; f <= floors; f++)
            k.at(x + 1.35 * Math.sin(a), 0, z + 1.35 * Math.cos(a), a, () =>
              window(k, look, 0, f * storey + (f === floors ? 0.2 : 0.9), 0, 0.56, 1.15, {
                shutters: false,
              }),
            )
    }
  // Attic lights and a chimney.
  if (kind !== 1 && floors > 1)
    for (const s of [-1, 1])
      k.at(s * W * 0.24, top + rise * 0.2, D * 0.33, 0, () => {
        k.box(look.skin, look.upper, 0, -0.4, 0, 1.24, 1.5, 1.5)
        if (near) window(k, look, 0, 0.14, 0.75, 0.62, 0.78, { shutters: false })
        else k.box('glass', glass, 0, 0.14, 0.75, 0.62, 0.78, 0.05)
        k.gable(look.tiles, look.roof, 0, 1.1, -0.35, 2.3, 1.24, 0.74, {
          yaw: Math.PI / 2,
          eave: 0.2,
          end: 0.14,
          thick: 0.09,
          wall: look.upper,
        })
      })
  const c = kind === 2 ? -1 : 1
  k.box(
    'brick',
    style === 'coast' ? 0xe6dcc8 : 0x96573f,
    c * W * 0.31,
    top + rise * 0.3,
    -D * 0.13,
    0.86,
    rise * 0.95,
    0.74,
  )
  k.box('ashlar', 0xa79a86, c * W * 0.31, top + rise * 1.25, -D * 0.13, 1.06, 0.16, 0.94)
  if (near)
    for (const s of [-1, 1])
      k.lathe(
        'brick',
        0xa3583a,
        c * W * 0.31 + s * 0.2,
        top + rise * 1.25 + 0.16,
        -D * 0.13,
        [
          [0.13, 0],
          [0.1, 0.42],
          [0.14, 0.46],
          [0.14, 0.52],
        ],
        8,
      )
  // Lean-to and wood pile, so back lanes are not bare.
  if (near && style !== 'city') {
    for (let i = 0; i < 15; i++)
      k.box(
        'timber',
        i % 2 ? 0x8a6340 : 0x6d4a30,
        -w * 0.3 + (i % 5) * 0.24,
        Math.floor(i / 5) * 0.2,
        -d / 2 - 0.42,
        0.18,
        0.17,
        0.6,
      )
    k.lathe(
      'timber',
      0x6d4a30,
      w * 0.36,
      0,
      d / 2 + 0.62,
      [
        [0.27, 0],
        [0.33, 0.42],
        [0.28, 0.84],
        [0.25, 0.84],
        [0, 0.8],
      ],
      14,
    )
    for (const y of [0.18, 0.62])
      k.lathe(
        'metal',
        0x4a4644,
        w * 0.36,
        y,
        d / 2 + 0.62,
        [
          [0.33, 0],
          [0.33, 0.05],
        ],
        14,
      )
  }
  return k.build()
}

/** Streets of instanced houses. Near ones swap in their detailed model. */
export function houses(scene, material) {
  const sets = new Map()
  for (const lot of lots) {
    const id = lot.style + lot.kind
    if (!sets.has(id)) sets.set(id, { lots: [], style: lot.style, kind: lot.kind })
    sets.get(id).lots.push(lot)
  }
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    c = new T.Color()
  for (const lot of lots) {
    lot.matrix = new T.Matrix4().compose(
      new T.Vector3(lot.x, lot.y, lot.z),
      q.setFromAxisAngle(up, lot.yaw),
      new T.Vector3(1, 1, 1),
    )
    // Neighbours never share exactly the same lime wash.
    lot.tint = [
      0.9 + 0.14 * lot.tone,
      0.9 + 0.13 * ((lot.tone * 7) % 1),
      0.86 + 0.16 * ((lot.tone * 3) % 1),
    ]
  }
  for (const set of sets.values())
    for (const near of [true, false]) {
      const size = near ? Math.min(set.lots.length, 40) : set.lots.length
      const mesh = new T.InstancedMesh(model(set.style, set.kind, near), material, size)
      mesh.name = `${set.style} house ${set.kind + 1}` + (near ? '' : ' far')
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(size * 3).fill(1), 3)
      mesh.frustumCulled = false
      mesh.castShadow = mesh.receiveShadow = true
      mesh.count = 0
      scene.add(mesh)
      set[near ? 'near' : 'far'] = mesh
    }
  let at = null
  return ({ x, z }, reach = 64) => {
    if (at && Math.hypot(at.x - x, at.z - z) < 5) return
    at = { x, z }
    for (const set of sets.values()) {
      const { near, far } = set
      near.count = far.count = 0
      const list = set.lots
        .map((lot) => ({ lot, d: Math.hypot(lot.x - x, lot.z - z) }))
        .sort((a, b) => a.d - b.d)
      for (const { lot, d } of list) {
        const mesh = d < reach && near.count < near.instanceMatrix.count ? near : far
        mesh.setMatrixAt(mesh.count, m.copy(lot.matrix))
        mesh.setColorAt(mesh.count++, c.setRGB(...lot.tint))
      }
      for (const mesh of [near, far]) {
        mesh.visible = mesh.count > 0
        mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
      }
    }
  }
}
