import * as T from 'three/webgpu'
import { femaleTitan } from '../../world/attack-on-titan/character/annie.js'
import { guardian } from '../../world/naruto/character/aura.js'
import { joint, studio } from '../../world/naruto/character/sculpt.js'
import { katana, swordsmen } from './katana.js'
import { piece, weld } from './paints.js'

// Solid things that attacks bring along. Each is built once, on first need,
// while the realm is still loading.
const steel = 0xc9d3dc,
  dark = 0x2a2c35

function metal(build) {
  const root = new T.Group(),
    s = studio()
  build(s, root)
  s.bake()
  return root
}
const cone = (r, h, n = 4) => new T.ConeGeometry(r, h, n).rotateX(Math.PI / 2)

const kunai = () =>
  metal(({ add, seam }, root) => {
    add(root, steel, cone(0.045, 0.22).scale(1, 0.45, 1).translate(0, 0, 0.13))
    add(
      root,
      dark,
      new T.CylinderGeometry(0.012, 0.012, 0.13, 8).rotateX(Math.PI / 2).translate(0, 0, -0.04),
    )
    add(root, steel, new T.TorusGeometry(0.03, 0.007, 6, 16).translate(0, 0, -0.13))
    seam(
      root,
      0xe8e1cf,
      [
        [0, 0, -0.1],
        [0.05, 0.01, -0.24],
        [0.02, 0, -0.36],
      ],
      0.006,
    )
  })
const shuriken = () =>
  metal(({ add }, root) => {
    for (let i = 0; i < 4; i++)
      add(
        root,
        i % 2 ? steel : 0x9aa5b2,
        cone(0.045, 0.15)
          .scale(1, 0.25, 1)
          .translate(0, 0, 0.09)
          .rotateY((i * Math.PI) / 2),
      )
    add(root, dark, new T.TorusGeometry(0.028, 0.012, 6, 16).rotateX(Math.PI / 2))
  })
// Blades point along +z, with the grip at the origin.
function blade(length, width, grip, wrap) {
  return () =>
    metal(({ add }, root) => {
      const shape = new T.BoxGeometry(width * 0.22, width, length, 1, 1, 12).translate(
        0,
        0,
        length / 2 + 0.05,
      )
      const p = shape.attributes.position
      for (let i = 0; i < p.count; i++) {
        const u = (p.getZ(i) - 0.05) / length
        p.setY(i, p.getY(i) * (u > 0.94 ? 0.2 : 1) + 0.06 * length * u * u)
      }
      shape.computeVertexNormals()
      add(root, 0xe4ecf4, shape)
      add(
        root,
        dark,
        new T.CylinderGeometry(0.018, 0.018, grip, 10)
          .rotateX(Math.PI / 2)
          .translate(0, 0, -grip / 2),
      )
      for (let i = 0; i < 5; i++)
        add(
          root,
          wrap,
          new T.TorusGeometry(0.019, 0.005, 5, 12).translate(0, 0, -0.03 - (i * grip) / 6),
        )
      add(
        root,
        0xb98a45,
        new T.CylinderGeometry(0.045, 0.045, 0.014, 16).rotateX(Math.PI / 2).translate(0, 0, 0.02),
      )
    })
}
function toad() {
  const root = new T.Group(),
    s = studio()
  const red = 0xb8432b,
    belly = 0xe9c795,
    blue = 0x27406f,
    { ball, lock, seam } = s
  const body = joint(root, 0, 1.15, 0, 'body')
  ball(body, red, 0, 0.15, -0.2, 1.65, 1.25, 1.75)
  ball(body, belly, 0, -0.12, 0.32, 1.42, 1.05, 1.4)
  ball(body, blue, 0, 0.12, -0.42, 1.74, 1.12, 1.45)
  ball(body, red, 0, 0.95, 0.85, 1.32, 0.72, 1.05)
  ball(body, belly, 0, 0.62, 1.05, 1.22, 0.52, 0.95)
  seam(
    body,
    0x5b1c18,
    [
      [-1.22, 0.86, 1.02],
      [-0.7, 0.68, 1.75],
      [0, 0.63, 1.97],
      [0.7, 0.68, 1.75],
      [1.22, 0.86, 1.02],
    ],
    0.035,
  )
  for (const side of [-1, 1]) {
    ball(body, red, side * 0.72, 1.55, 0.72, 0.44, 0.44, 0.44)
    ball(body, 0xffe06b, side * 0.75, 1.58, 0.9, 0.32, 0.32, 0.3)
    ball(body, 0x14100f, side * 0.76, 1.58, 1.17, 0.22, 0.09, 0.06)
    seam(
      body,
      0x7c2418,
      [
        [side * 1.2, 1.28, 0.95],
        [side * 0.72, 1.34, 1.36],
        [side * 0.3, 1.2, 1.5],
      ],
      0.04,
    )
    for (let i = 0; i < 5; i++)
      ball(
        body,
        0x8f2f20,
        side * (0.4 + 0.22 * i),
        1.18 - 0.1 * i,
        -0.4 - 0.26 * i,
        0.13,
        0.09,
        0.13,
      )
    // Folded hind legs and short front legs with wide toes.
    ball(root, red, side * 1.55, 0.85, -0.75, 0.58, 0.72, 1.1, 0, -0.5)
    ball(root, red, side * 1.85, 0.4, -0.2, 0.42, 0.36, 0.95, 0, 0.3)
    ball(root, red, side * 1.2, 0.75, 1.0, 0.34, 0.8, 0.36, side * 0.25)
    for (let i = -1; i <= 1; i++) {
      lock(
        root,
        0xc9583a,
        [side * 1.32, 0.14, 1.1],
        [side * (1.32 + 0.24 * i), 0.13, 1.45],
        [side * (1.32 + 0.4 * i), 0.08, 1.8],
        0.15,
        0.1,
      )
      lock(
        root,
        0xc9583a,
        [side * 1.9, 0.14, 0.2],
        [side * (1.95 + 0.26 * i), 0.13, 0.62],
        [side * (1.95 + 0.44 * i), 0.08, 1.02],
        0.18,
        0.11,
      )
    }
    // Vest edges.
    seam(
      body,
      0xe8b14c,
      [
        [side * 1.2, 0.72, 0.68],
        [side * 1.5, 0.1, 0.62],
        [side * 1.15, -0.62, 0.72],
      ],
      0.05,
    )
  }
  s.bake()
  return root
}
function golem() {
  const root = new T.Group(),
    s = studio()
  const clay = 0x9a5b38,
    deep = 0x57342a,
    gold = 0xe9ab4a
  const { ball, rings } = s
  const body = joint(root, 0, 0, 0, 'body')
  for (let i = 0; i < 6; i++) {
    const w = 1.5 + 0.19 * i
    rings(body, i % 2 ? clay : deep, [
      [i * 0.52 - 0.6, w * 0.92, w * 0.7],
      [i * 0.52 - 0.34, w, w * 0.76],
      [i * 0.52 - 0.06, w * 0.9, w * 0.68],
    ])
    rings(body, gold, [
      [i * 0.52 - 0.37, w * 1.01, w * 0.77],
      [i * 0.52 - 0.31, w * 1.01, w * 0.77],
    ])
  }
  const head = joint(body, 0, 3.25, 0.25, 'head')
  ball(head, deep, 0, 0.25, 0, 0.95, 0.92, 0.88)
  ball(head, clay, 0, 0.62, 0.32, 0.86, 0.3, 0.62)
  ball(head, clay, 0, -0.22, 0.42, 0.62, 0.32, 0.5)
  for (const side of [-1, 1]) {
    ball(head, 0xffef9a, side * 0.36, 0.3, 0.8, 0.2, 0.09, 0.09, side * 0.25)
    s.lock(
      head,
      gold,
      [side * 0.55, 0.8, 0],
      [side * 0.95, 1.35, -0.1],
      [side * 0.8, 2.0, 0.1],
      0.2,
    )
    ball(body, clay, side * 2.05, 2.45, 0, 0.95, 0.85, 0.9)
  }
  const arms = [-1, 1].map((side) => {
    const arm = joint(body, side * 2.2, 2.45, 0.1, 'arm')
    ball(arm, deep, 0, -0.95, 0, 0.55, 1.05, 0.55)
    ball(arm, clay, 0, -2.15, 0.05, 0.72, 0.95, 0.72)
    for (let i = 0; i < 3; i++) ball(arm, gold, 0, -1.6 - 0.42 * i, 0.03, 0.74, 0.08, 0.74)
    ball(arm, clay, 0, -3.1, 0.1, 0.88, 0.78, 0.88)
    for (let i = 0; i < 4; i++) ball(arm, deep, -0.54 + i * 0.36, -3.45, 0.62, 0.2, 0.36, 0.24)
    return arm
  })
  s.bake()
  root.userData.arms = arms
  return root
}
// The armoured spirit, its sword arm and the blade it carries.
function susanoo() {
  const root = new T.Group()
  const spirit = guardian(root, 0xff4326, true)
  spirit.scale.setScalar(2.5)
  spirit.position.set(0, 2.1, -0.4)
  const arm = joint(root, -1.6, 3.6, 0, 'arm')
  const limb = piece(
    'spirit',
    weld([
      new T.CapsuleGeometry(0.3, 1.5, 6, 14).rotateX(Math.PI / 2).translate(0, 0, 0.9),
      new T.SphereGeometry(0.42, 16, 12),
      new T.SphereGeometry(0.4, 16, 12).scale(1, 0.8, 1.1).translate(0, 0, 1.95),
    ]),
  )
  const long = new T.CylinderGeometry(0.03, 0.4, 7.4, 8, 30)
    .rotateX(Math.PI / 2)
    .translate(0, 0, 5.9)
  const p = long.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = (p.getZ(i) - 2.2) / 7.4
    p.setXY(i, p.getX(i) * 0.3, p.getY(i) * (1 + 0.24 * Math.sin(u * 17)) + 0.5 * Math.sin(u * 2.6))
  }
  long.computeVertexNormals()
  const edge = piece('spirit', long)
  arm.add(limb, edge)
  Object.assign(root.userData, { arm, lights: [limb, edge], spirit })
  return root
}
const windmill = () => {
  const list = []
  for (let i = 0; i < 4; i++) {
    const g = new T.SphereGeometry(1, 20, 6).scale(0.34, 0.025, 1.15).translate(0.2, 0, 1.15)
    const p = g.attributes.position
    for (let j = 0; j < p.count; j++) p.setX(j, p.getX(j) - 0.24 * p.getZ(j) ** 2 * 0.5)
    g.computeVertexNormals()
    list.push(g.rotateY((i * Math.PI) / 2))
  }
  const root = new T.Group()
  const wheel = piece('spirit', weld(list))
  root.add(wheel)
  root.userData.lights = [wheel]
  return root
}
function giant() {
  const root = new T.Group()
  root.userData.move = femaleTitan(root)
  root.userData.move(0, 1, 0, 0)
  return root
}

const builders = {
  kunai,
  shuriken,
  katana: blade(0.86, 0.036, 0.24, 0xd8dbe6),
  cutter: blade(0.74, 0.05, 0.15, 0x8f98a5),
  ...Object.fromEntries(swordsmen.map((id) => ['katana-' + id, () => katana(id)])),
  toad,
  golem,
  susanoo,
  windmill,
  giant,
}
export const propNames = Object.keys(builders)
export const makeProp = (name) => {
  const root = builders[name]()
  root.name = name
  root.traverse((node) => (node.frustumCulled = false))
  return root
}
// What each character brings, so a realm prepares only its own party.
export const carried = {
  male: ['katana-male', 'katana-male', 'golem'],
  female: ['katana-female', 'katana-female'],
  naruto: ['windmill', 'toad'],
  sasuke: ['katana'],
  sakura: [],
  kakashi: ['kunai', 'kunai', 'kunai'],
  itachi: ['shuriken', 'shuriken', 'shuriken', 'shuriken', 'shuriken', 'susanoo'],
  annie: ['cutter', 'cutter', 'giant'],
}
