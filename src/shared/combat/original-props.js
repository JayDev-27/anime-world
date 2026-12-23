import * as T from 'three/webgpu'
import { joint, studio } from '../../world/naruto/character/sculpt.js'

// Things the original cast swings, throws and calls down. Tools point along +z
// with the grip at the origin. Large things stand on the origin.
function build(make) {
  return () => {
    const root = new T.Group()
    const s = studio()
    make(s, root)
    s.bake()
    return root
  }
}
const pole = (r, from, to, sides = 12) =>
  new T.CylinderGeometry(r, r, to - from, sides)
    .rotateX(Math.PI / 2)
    .translate(0, 0, (from + to) / 2)
const loop = (r, tube, n = 28) => new T.TorusGeometry(r, tube, 8, n)
const wood = 0x6b4630,
  copper = 0xb8703a,
  brass = 0xd9a441,
  iron = 0x3d444c,
  steel = 0xc9d3dc,
  rope = 0xc9ab74,
  canvas = 0xf0e6cf

function lampBody({ add, seam }, root, y, size = 1) {
  const paper = new T.SphereGeometry(0.12 * size, 20, 14).scale(1, 1.25, 1).translate(0, y, 0)
  add(root, 0xffd38a, paper)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    seam(
      root,
      copper,
      [-1, -0.5, 0, 0.5, 1].map((k) => [
        Math.cos(a) * 0.124 * size * Math.sqrt(1.12 - k * k),
        y + 0.146 * size * k,
        Math.sin(a) * 0.124 * size * Math.sqrt(1.12 - k * k),
      ]),
      0.005 * size,
    )
  }
  for (const k of [-1, 1])
    add(
      root,
      copper,
      new T.CylinderGeometry(0.06 * size, 0.075 * size, 0.035 * size, 16).translate(
        0,
        y + 0.155 * size * k,
        0,
      ),
    )
}
const lantern = build((s, root) => {
  const { add, seam } = s
  add(root, wood, pole(0.017, -0.75, 0.95))
  for (const z of [-0.74, -0.12, 0.12, 0.93]) add(root, copper, pole(0.023, z, z + 0.035, 16))
  seam(
    root,
    copper,
    [
      [0, 0, 0.94],
      [0, 0.07, 1.06],
      [0, 0.02, 1.17],
      [0, -0.06, 1.16],
    ],
    0.011,
  )
  const lamp = joint(root, 0, -0.06, 1.16, 'lamp')
  lampBody(s, lamp, -0.18)
})
const roadLamp = build((s, root) => {
  lampBody(s, root, 0, 2.1)
  s.seam(
    root,
    rope,
    [
      [0, 0.36, 0],
      [0.02, 0.46, 0],
      [0, 0.56, 0],
    ],
    0.01,
  )
})
const ringBlade = build(({ add, seam }, root) => {
  // A flat ring with a sharp outer edge and three small bells inside.
  const edge = new T.TorusGeometry(0.2, 0.03, 6, 44).scale(1, 1, 0.24).rotateY(Math.PI / 2)
  add(root, steel, edge.translate(0, 0, 0.14))
  add(
    root,
    0xa83a34,
    new T.TorusGeometry(0.2, 0.021, 10, 12, 1)
      .rotateY(Math.PI / 2)
      .rotateX(-2.65)
      .translate(0, 0, 0.14),
  )
  for (const a of [-0.5, 0, 0.5]) {
    const y = Math.sin(a) * 0.15
    const z = 0.14 + Math.cos(a) * 0.15
    add(root, brass, new T.SphereGeometry(0.02, 12, 10).translate(0, y, z))
    seam(
      root,
      brass,
      [
        [0, y * 1.18, z + 0.02],
        [0, y, z],
      ],
      0.004,
    )
  }
})
const bell = build(({ rings, add, ball }, root) => {
  const bronze = 0x8a6b35
  const pale = 0xc79b4e
  rings(root, bronze, [
    [0, 1.12, 1.12],
    [0.12, 1.1, 1.1],
    [0.34, 0.98, 0.98],
    [1.1, 0.86, 0.86],
    [1.7, 0.78, 0.78],
    [2.02, 0.58, 0.58],
    [2.16, 0.24, 0.24],
    [2.18, 0.01, 0.01],
  ])
  rings(root, 0x3a2c1c, [
    [0.01, 1.06, 1.06],
    [1.2, 0.8, 0.8],
    [1.95, 0.4, 0.4],
  ])
  for (const [y, r] of [
    [0.1, 1.12],
    [0.42, 0.98],
    [1.02, 0.885],
    [1.62, 0.81],
  ])
    add(
      root,
      pale,
      loop(r, 0.028, 48)
        .rotateX(Math.PI / 2)
        .translate(0, y, 0),
    )
  for (let i = 0; i < 36; i++) {
    const a = ((i % 12) / 12) * Math.PI * 2
    const row = Math.floor(i / 12)
    const r = 0.86 - row * 0.028
    ball(root, pale, Math.cos(a) * r, 1.17 + row * 0.16, Math.sin(a) * r, 0.045, 0.045, 0.045)
  }
  add(root, pale, loop(0.2, 0.06).translate(0, 2.32, 0))
})
function anchorHead(add, root, z, k = 1) {
  add(root, iron, pole(0.03 * k, z - 0.36 * k, z + 0.12 * k))
  const arc = new T.TorusGeometry(0.24 * k, 0.034 * k, 10, 26, Math.PI)
  add(
    root,
    iron,
    arc
      .rotateY(Math.PI / 2)
      .rotateX(Math.PI / 2)
      .translate(0, 0, z - 0.12 * k),
  )
  for (const side of [-1, 1])
    add(
      root,
      steel,
      new T.ConeGeometry(0.075 * k, 0.17 * k, 4)
        .rotateX(-Math.PI / 2 - side * 0.35)
        .translate(0, side * 0.25 * k, z - 0.17 * k),
    )
}
const anchorStaff = build(({ add }, root) => {
  add(root, wood, pole(0.021, -0.8, 0.85))
  for (let i = 0; i < 7; i++)
    add(root, rope, loop(0.024, 0.006, 14).translate(0, 0, -0.08 + i * 0.024))
  for (const z of [-0.81, 0.62, 0.8]) add(root, brass, pole(0.029, z, z + 0.04, 16))
  anchorHead(add, root, 1.18)
  add(root, brass, loop(0.055, 0.013).translate(0, 0, -0.86).rotateY(0))
})
const anchor = build(({ add }, root) => {
  anchorHead(add, root, 0.4, 2.1)
  add(root, iron, pole(0.022 * 2.1, -0.55, 0.1))
  add(
    root,
    wood,
    new T.CylinderGeometry(0.035, 0.035, 0.7, 12).rotateZ(Math.PI / 2).translate(0, 0, -0.45),
  )
  add(root, iron, loop(0.11, 0.024).translate(0, 0, -0.65))
})
const chain = build(({ add }, root) => {
  for (let i = 0; i < 48; i++) {
    const link = new T.TorusGeometry(0.036, 0.011, 6, 14).scale(0.72, 1, 1).rotateX(Math.PI / 2)
    add(
      root,
      i % 2 ? 0x59626c : iron,
      link.rotateZ(i % 2 ? Math.PI / 2 : 0).translate(0, 0, (i + 0.5) / 48),
    )
  }
})
const cannonball = build(({ add }, root) => {
  add(root, 0x23272c, new T.SphereGeometry(0.24, 24, 16))
  add(root, iron, new T.TorusGeometry(0.24, 0.008, 6, 30))
})
const sail = build(({ panel, seam }, root) => {
  panel(root, canvas, 16, 10, (u, v) => {
    const x = (u - 0.5) * (2.6 - 0.5 * v)
    const belly = Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.15 + 0.75 * v))
    return [x, 1.35 + v * 1.25 + 0.32 * Math.sin(Math.PI * u), -0.2 - 0.62 * belly]
  })
  for (const side of [-1, 1])
    for (const [x, y] of [
      [1.3, 1.35],
      [1.05, 2.6],
    ])
      seam(
        root,
        rope,
        [
          [side * x, y, -0.2],
          [side * x * 0.6, (y + 1.1) / 2 + 0.1, -0.05],
          [side * 0.22, 1.05, 0.12],
        ],
        0.012,
      )
  seam(
    root,
    0x2e5e8c,
    [
      [-1.3, 1.36, -0.2],
      [-0.65, 1.58, -0.44],
      [0, 1.68, -0.5],
      [0.65, 1.58, -0.44],
      [1.3, 1.36, -0.2],
    ],
    0.022,
  )
})
const net = build(({ seam, ball }, root) => {
  const dome = (x, z) => 0.95 * Math.sqrt(Math.max(0, 1 - Math.min(1, (x * x + z * z) / 5.6)))
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.38
    const wide = Math.sqrt(Math.max(0.02, 5.6 - a * a))
    for (const turn of [0, 1]) {
      const line = Array.from({ length: 9 }, (_, k) => {
        const b = wide * (k / 4 - 1)
        const [x, z] = turn ? [b, a] : [a, b]
        return [x, dome(x, z) + 0.04, z]
      })
      seam(root, rope, line, 0.013)
    }
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    ball(root, iron, Math.cos(a) * 2.36, 0.05, Math.sin(a) * 2.36, 0.075, 0.06, 0.075)
  }
})
const mast = build(({ add, panel, seam, ball }, root) => {
  add(root, wood, new T.CylinderGeometry(0.12, 0.2, 9, 18).translate(0, 4.5, 0))
  for (const y of [0.4, 2.4, 4.6, 7.8])
    add(root, iron, new T.CylinderGeometry(0.21, 0.21, 0.09, 18).translate(0, y, 0))
  for (const [y, half] of [
    [4.1, 1.9],
    [7.5, 1.4],
  ])
    add(
      root,
      wood,
      new T.CylinderGeometry(0.075, 0.075, half * 2, 12).rotateZ(Math.PI / 2).translate(0, y, 0.2),
    )
  panel(root, canvas, 14, 10, (u, v) => {
    const half = 1.85 - 0.5 * v
    return [
      (u - 0.5) * 2 * half,
      4.2 + v * 3.2,
      0.3 + 0.55 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v),
    ]
  })
  for (const side of [-1, 1])
    seam(
      root,
      rope,
      [
        [side * 1.7, 4.1, 0.2],
        [side * 0.9, 6.4, 0],
        [0, 8.8, 0],
      ],
      0.018,
    )
  ball(root, brass, 0, 9.08, 0, 0.16, 0.16, 0.16)
})
const crate = build(({ add }, root) => {
  add(root, 0x8b5f3a, new T.BoxGeometry(0.78, 0.78, 0.78))
  for (const [x, z] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    add(root, wood, new T.BoxGeometry(0.11, 0.84, 0.11).translate(x * 0.37, 0, z * 0.37))
  for (const y of [-1, 1])
    for (const turn of [0, 1])
      for (const side of [-1, 1])
        add(
          root,
          wood,
          new T.BoxGeometry(0.84, 0.11, 0.06)
            .translate(0, y * 0.36, side * 0.4)
            .rotateY((turn * Math.PI) / 2),
        )
  add(
    root,
    rope,
    loop(0.6, 0.022, 4)
      .rotateZ(Math.PI / 4)
      .rotateY(Math.PI / 2)
      .scale(1, 1, 1),
  )
})
const flask = (glass) =>
  build(({ rings, add }, root) => {
    rings(root, glass, [
      [-0.09, 0.02, 0.02],
      [-0.085, 0.066, 0.066],
      [-0.04, 0.078, 0.078],
      [0.01, 0.062, 0.062],
      [0.05, 0.026, 0.026],
      [0.105, 0.024, 0.024],
    ])
    add(
      root,
      0xe9f6f4,
      new T.TorusGeometry(0.027, 0.006, 6, 18).rotateX(Math.PI / 2).translate(0, 0.1, 0),
    )
    add(root, 0x8a5f3c, new T.CylinderGeometry(0.02, 0.017, 0.04, 12).translate(0, 0.122, 0))
    add(
      root,
      0xf2ead6,
      new T.CylinderGeometry(0.0795, 0.0795, 0.034, 20, 1, true).translate(0, -0.038, 0),
    )
  })
const roots = build(({ seam, lock, ball }, root) => {
  // One surge: roots that break out, arch over each other and dive again.
  for (let i = 0; i < 7; i++) {
    const side = (i - 3) * 0.17
    const high = 0.55 + 0.62 * ((i * 0.618) % 1)
    const lean = 0.25 * Math.sin(i * 2.7)
    const thick = 0.045 + 0.05 * ((i * 0.7549 + 0.3) % 1)
    const line = [
      [side * 0.7, -0.4, -0.55],
      [side, high * 0.55, -0.38 + lean * 0.3],
      [side + lean, high, 0.05],
      [side * 1.35 + lean, high * 0.72, 0.5],
      [side * 1.5 + lean * 0.4, -0.35, 0.8],
    ]
    seam(root, [0x7d5634, 0x6a4729, 0x8a623c][i % 3], line, thick)
    // Finer strands twist around the thick one.
    for (const k of [-1, 1])
      seam(
        root,
        0x94703f,
        line.map(([x, y, z], n) => [
          x + k * thick * Math.cos(n * 1.9 + i),
          y + thick * Math.sin(n * 1.9 + i) * k,
          z,
        ]),
        thick * 0.38,
      )
    for (const n of [1, 2, 3]) {
      const [x, y, z] = line[n]
      const way = n % 2 ? 1 : -1
      lock(
        root,
        0x5a3c22,
        [x, y, z],
        [x + way * 0.08, y + 0.1, z + 0.04],
        [x + way * 0.12, y + 0.22, z + 0.1],
        0.035,
        0.03,
      )
      if ((i + n) % 3 === 0)
        lock(
          root,
          0x7fae4c,
          [x, y, z],
          [x - way * 0.12, y + 0.16, z],
          [x - way * 0.2, y + 0.2, z + 0.12],
          0.09,
          0.018,
        )
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 0.55
    const size = 0.09 + 0.07 * ((i * 0.618) % 1)
    ball(root, 0x5a4027, Math.cos(a) * 0.62, 0, Math.sin(a) * 0.75, size * 1.3, size * 0.8, size)
  }
})
const oak = build(({ add, lock, rings }, root) => {
  const bark = 0x6a4a30
  rings(
    root,
    bark,
    [
      [-0.3, 1.25, 1.25],
      [0.15, 0.95, 0.95],
      [0.8, 0.66, 0.66],
      [2.2, 0.56, 0.56],
      [3.4, 0.62, 0.62],
      [3.9, 0.4, 0.4],
    ],
    0.05,
  )
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9
    lock(
      root,
      bark,
      [Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5],
      [Math.cos(a) * 1.3, 0.22, Math.sin(a) * 1.3],
      [Math.cos(a) * 2.1, -0.12, Math.sin(a) * 2.1],
      0.34,
      0.3,
    )
  }
  // The limbs reach and curl like arms.
  for (const [a, y, r] of [
    [0.2, 4.6, 1.9],
    [1.5, 5.1, 1.6],
    [2.7, 4.7, 2.0],
    [3.9, 5.2, 1.5],
    [5.1, 4.8, 1.9],
  ])
    lock(
      root,
      bark,
      [Math.cos(a) * 0.3, 3.2, Math.sin(a) * 0.3],
      [Math.cos(a) * r * 0.75, y - 0.5, Math.sin(a) * r * 0.75],
      [Math.cos(a) * r, y + 0.5, Math.sin(a) * r],
      0.34,
      0.3,
    )
  // Leaves, not balls: small folded blades on many shoots. Their normals point
  // out of the crown, so it is lit as one soft mass with a broken edge.
  const greens = [0x4d7a34, 0x66953f, 0x3d6630, 0x7fae4c, 0x587f38]
  const middle = new T.Vector3(0, 5.3, 0)
  const at = new T.Vector3()
  const out = new T.Vector3()
  const turn = new T.Quaternion()
  const up = new T.Vector3(0, 1, 0)
  for (let i = 0; i < 230; i++) {
    const a = i * 2.39996
    const h = ((i * 0.7549) % 1) * 2 - 0.8
    // Shoots gather in clumps with sky between them.
    const clump = 0.8 + 0.2 * Math.sin(a * 3 + h * 4) * Math.cos(h * 5)
    const r =
      Math.sqrt(Math.max(0.04, 1 - (h * h) / 1.5)) *
      2.75 *
      clump *
      (0.78 + 0.22 * ((i * 0.5698) % 1))
    at.set(Math.cos(a) * r, 5.35 + h * 1.5, Math.sin(a) * r)
    out.copy(at).sub(middle).normalize()
    const leaves = []
    for (let k = 0; k < 11; k++) {
      const b = k * 2.39996
      const size = 0.3 + 0.16 * ((k * 0.7549 + i * 0.31) % 1)
      const leaf = new T.BufferGeometry()
      const w = size * 0.3
      const point = [0, 0, 0, w, size * 0.45, 0.04, 0, size, 0, -w, size * 0.45, 0.04]
      leaf.setAttribute('position', new T.Float32BufferAttribute(point, 3))
      leaf.setIndex([0, 1, 2, 0, 2, 3])
      leaf.rotateX(1.15 * Math.sqrt(k / 11) + 0.25)
      leaf.rotateY(b)
      leaf.translate(Math.cos(b) * 0.16, 0.05 * Math.sin(k * 3), Math.sin(b) * 0.16)
      leaf.applyQuaternion(turn.setFromUnitVectors(up, out))
      leaf.translate(at.x, at.y, at.z)
      const p = leaf.attributes.position
      const n = new Float32Array(p.count * 3)
      const v = new T.Vector3()
      for (let c = 0; c < p.count; c++)
        v.fromBufferAttribute(p, c)
          .sub(middle)
          .normalize()
          .toArray(n, c * 3)
      leaf.setAttribute('normal', new T.BufferAttribute(n, 3))
      leaves.push(leaf)
    }
    for (const [k, leaf] of leaves.entries()) add(root, greens[(i + (k >> 2)) % 5], leaf)
  }
})

export const originalProps = {
  lantern,
  'road-lamp': roadLamp,
  'ring-blade': ringBlade,
  bell,
  'anchor-staff': anchorStaff,
  anchor,
  chain,
  cannonball,
  sail,
  net,
  mast,
  crate,
  'flask-tonic': flask(0x59c79a),
  'flask-fog': flask(0xb9bfc9),
  'flask-frost': flask(0x7fc6ef),
  'flask-storm': flask(0xe6c94c),
  roots,
  oak,
}
const many = (name, n) => Array(n).fill(name)
export const originalCarried = {
  ren: ['lantern', ...many('road-lamp', 6)],
  suzu: ['ring-blade', 'ring-blade', 'bell'],
  isolde: ['anchor-staff', 'anchor', 'chain', ...many('cannonball', 5)],
  pip: ['sail', 'net', 'mast', ...many('crate', 5)],
  thessaly: ['flask-tonic', 'flask-tonic', 'flask-fog', 'flask-frost', 'flask-storm'],
  maren: [],
  odo: [],
  linnea: [...many('roots', 7), 'oak'],
}
