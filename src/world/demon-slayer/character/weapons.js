import * as T from 'three/webgpu'
import { hangUp, sheath, styles } from '../../../shared/combat/katana.js'
import { joint, studio } from '../../naruto/character/sculpt.js'

// The weapons that are not a plain sword. Tools point along +z with the grip
// at the origin, like every other prop.
const steel = 0xb9c4d2,
  dark = 0x2a2933
const build = (make) => () => {
  const root = new T.Group(),
    s = studio()
  make(s, root)
  s.bake()
  return root
}
const handle = ({ add }, root, long, wrap, r = 0.017) => {
  add(
    root,
    0xded4c0,
    new T.CylinderGeometry(r, r * 1.05, long, 12)
      .rotateX(Math.PI / 2)
      .translate(0, 0, -long / 2 + 0.03),
  )
  for (let i = 0; i < Math.floor(long / 0.024); i++)
    add(
      root,
      wrap,
      new T.TorusGeometry(r * 1.05, 0.0045, 5, 14)
        .rotateX(i % 2 ? 0.5 : -0.5)
        .translate(0, 0, 0.02 - i * 0.024),
    )
}
// A flat blade from an outline: z along the blade, y toward the edge (down).
function plate({ add }, root, outline, thick, tone, bevel = 0.004) {
  const shape = new T.Shape(outline.map(([z, y]) => new T.Vector2(z, y)))
  const g = new T.ExtrudeGeometry(shape, {
    depth: thick,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: thick * 0.4,
    bevelSegments: 1,
  })
  // The shape lies in x and y. Turn it so that x runs along the blade.
  g.translate(0, 0, -thick / 2).rotateY(-Math.PI / 2)
  add(
    root,
    tone,
    g,
    (_, x, y) => 0.78 + 0.5 * Math.max(0, -y * 14) + (Math.abs(x) > thick * 0.8 ? 0.06 : 0),
  )
}
// Inosuke broke the edges of his swords with a stone.
const jagged = build((s, root) => {
  const edge = [[0.05, 0.02]]
  for (let i = 0; i <= 13; i++) {
    const z = 0.05 + i * 0.05
    edge.push([z, -0.021 - 0.004 * Math.sin(i * 5)], [z + 0.022, -0.008 + 0.004 * Math.sin(i * 3)])
  }
  edge.push([0.76, 0.012], [0.7, 0.022])
  plate(s, root, edge.reverse(), 0.006, 0x8fa0b4)
  handle(s, root, 0.24, 0xe8e2d4)
  s.add(
    root,
    0x8d7a5e,
    new T.CylinderGeometry(0.03, 0.03, 0.01, 6).rotateX(Math.PI / 2).translate(0, 0, 0.04),
  )
})
// Two broad blades on one chain.
const cleaver = build((s, root) => {
  plate(
    s,
    root,
    [
      [0.06, 0.03],
      [0.72, 0.05],
      [0.93, -0.015],
      [0.8, -0.085],
      [0.16, -0.07],
      [0.06, -0.035],
    ],
    0.013,
    0xc88a4a,
    0.009,
  )
  for (let i = 0; i < 5; i++)
    s.add(
      root,
      dark,
      new T.CylinderGeometry(0.013, 0.013, 0.019, 14)
        .rotateZ(Math.PI / 2)
        .translate(0, -0.008, 0.2 + i * 0.12),
    )
  handle(s, root, 0.3, 0xe9dcc4, 0.02)
  s.add(
    root,
    0xe0ae4c,
    new T.TorusGeometry(0.032, 0.009, 8, 20).rotateY(Math.PI / 2).translate(0, 0, -0.3),
  )
  for (let i = 0; i < 5; i++)
    s.add(
      root,
      steel,
      new T.TorusGeometry(0.018, 0.005, 6, 12)
        .rotateY(i % 2 ? 0 : Math.PI / 2)
        .translate(0, -0.026 * i - 0.03, -0.32),
    )
})
const axe = build((s, root) => {
  handle(s, root, 0.62, 0x4a4552, 0.019)
  s.add(
    root,
    0x4a4552,
    new T.CylinderGeometry(0.02, 0.02, 0.4, 12).rotateX(Math.PI / 2).translate(0, 0, 0.2),
  )
  plate(
    s,
    root,
    [
      [0.28, 0.06],
      [0.42, 0.06],
      [0.4, -0.04],
      [0.5, -0.17],
      [0.36, -0.215],
      [0.2, -0.19],
      [0.28, -0.05],
    ],
    0.022,
    0x8a93a3,
    0.012,
  )
  for (let i = 0; i < 4; i++)
    s.add(
      root,
      steel,
      new T.TorusGeometry(0.022, 0.006, 6, 14)
        .rotateY(i % 2 ? 0 : Math.PI / 2)
        .translate(0, 0, -0.62 - i * 0.032),
    )
})
const flail = build((s, root) => {
  s.ball(root, 0x777f90, 0, 0, 0, 0.2, 0.2, 0.2)
  const spot = new T.Vector3()
  for (let i = 0; i < 26; i++) {
    const y = 1 - (2 * (i + 0.5)) / 26,
      r = Math.sqrt(1 - y * y),
      a = i * 2.4
    spot.set(r * Math.cos(a), y, r * Math.sin(a))
    const g = new T.ConeGeometry(0.034, 0.1, 8).translate(0, 0.23, 0)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), spot))
    s.add(root, 0xa6afbf, g)
  }
})
// One metre of links along +z. Effects stretch it between hand and ball.
const links = build(({ add }, root) => {
  for (let i = 0; i < 16; i++)
    add(
      root,
      steel,
      new T.TorusGeometry(0.03, 0.009, 6, 12)
        .scale(0.7, 1, 1)
        .rotateX(Math.PI / 2)
        .rotateZ(i % 2 ? Math.PI / 2 : 0)
        .translate(0, 0, (i + 0.5) / 16),
    )
})
// Shinobu's butterflies: one wing pair, 1 m across, that effects fold and open.
const butterfly = build(({ add }, root) => {
  for (const k of [-1, 1]) {
    const wing = (points, tone) =>
      add(
        root,
        tone,
        new T.ShapeGeometry(
          new T.Shape().splineThru(points.map(([x, z]) => new T.Vector2(k * x, z))),
          8,
        )
          .rotateX(-Math.PI / 2)
          .scale(1, 1, -1),
        (_, x, y, z) => (Math.hypot(x, z) > 0.4 ? 0.35 : 1.1),
      )
    wing(
      [
        [0.02, 0.04],
        [0.16, 0.3],
        [0.44, 0.42],
        [0.5, 0.26],
        [0.36, 0.06],
        [0.02, 0],
      ],
      0xb98aff,
    )
    wing(
      [
        [0.02, 0],
        [0.3, -0.03],
        [0.36, -0.2],
        [0.24, -0.38],
        [0.12, -0.24],
        [0.02, -0.02],
      ],
      0x7fe3d0,
    )
  }
  add(root, dark, new T.CapsuleGeometry(0.016, 0.26, 4, 8).rotateX(Math.PI / 2))
})
export const slayerProps = {
  butterfly,
  'jagged-blade': jagged,
  cleaver,
  'war-axe': axe,
  'spiked-ball': flail,
  links,
}
export const slayerCarried = {
  ...Object.fromEntries(
    ['tanjiro', 'zenitsu', 'flame', 'mist', 'love', 'serpent', 'water', 'wind'].map((id) => [
      id,
      ['katana-' + id, 'katana-' + id],
    ]),
  ),
  nezuko: [],
  butterfly: ['katana-butterfly', 'katana-butterfly', ...Array(12).fill('butterfly')],
  inosuke: ['jagged-blade', 'jagged-blade'],
  sound: ['cleaver', 'cleaver'],
  stone: ['war-axe', 'spiked-ball', 'links', 'links', 'links'],
}

// Weapons at rest: a sword on the hip, or a pair on the back.
const rest = {
  inosuke: [
    jagged,
    'hip',
    [
      [
        [-0.17, 0.05, 0.06],
        [0.5, Math.PI + 0.1, 0],
      ],
      [
        [0.17, 0.05, 0.06],
        [0.5, Math.PI - 0.1, 0],
      ],
    ],
  ],
  sound: [
    cleaver,
    'body',
    [
      [
        [-0.2, 0.5, -0.138],
        [Math.PI / 2, Math.PI / 2, 0.52],
      ],
      [
        [0.2, 0.5, -0.168],
        [Math.PI / 2, -Math.PI / 2, -0.52],
      ],
    ],
  ],
  stone: [
    axe,
    'body',
    [
      [
        [-0.2, 0.34, -0.2],
        [Math.PI / 2, Math.PI / 2, 0.55],
      ],
    ],
  ],
}
export function blades(id, rig, live = true) {
  if (styles[id]) {
    const sword = sheath(id, live)
    rig.hip.add(sword)
    return sword
  }
  if (!rest[id]) return null
  const [make, on, spots] = rest[id]
  const root = joint(rig[on], 0, on === 'body' ? -rig.body.position.y : 0, 0, 'Weapons')
  for (const [at, turn] of spots) {
    const one = make()
    one.position.set(...at)
    one.rotation.set(...turn, on === 'body' ? 'ZYX' : 'YXZ')
    root.add(one)
  }
  const release = live ? hangUp(root) : () => {}
  root.userData.dispose = () => {
    release()
    root.removeFromParent()
    root.traverse((node) => node.geometry?.dispose())
  }
  return root
}
