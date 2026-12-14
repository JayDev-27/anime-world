import * as T from 'three'

import { shop } from './shops.js'
import { streets } from './streets.js'

const wood = 0x603836
const beam = 0x422c32
const paint = 0xb63722
const tile = 0x293e57
const gold = 0xe7a841
const paving = 1.5

function batches(scene, material) {
  const gable = new T.Shape()
  gable.moveTo(-0.5, -0.5)
  gable.lineTo(0.5, -0.5)
  gable.lineTo(0, 0.5)
  const shapes = {
    paper: new T.BoxGeometry(),
    tile: new T.CylinderGeometry(0.5, 0.5, 1, 7),
    glow: new T.IcosahedronGeometry(0.5, 1),
    shade: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    box: new T.BoxGeometry(),
    stone: new T.DodecahedronGeometry(0.5),
    round: new T.IcosahedronGeometry(0.5, 1),
    hoop: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    gable: new T.ExtrudeGeometry(gable, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5),
    trunk: new T.CylinderGeometry(0.3, 0.5, 1, 7),
    pine: new T.ConeGeometry(0.5, 1, 9),
    hip: new T.CylinderGeometry(0.28, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4)
  }
  const groups = new Map()
  const model = new T.Object3D()

  function add(shape, color, x, y, z, w, h, d, roll = 0, yaw = 0) {
    model.position.set(x, y, z)
    model.scale.set(w, h, d)
    model.rotation.set(0, yaw, roll, 'YXZ')
    model.updateMatrix()
    if (!groups.has(shape)) groups.set(shape, [])
    groups.get(shape).push([model.matrix.clone(), new T.Color(color)])
  }
  const lights = material.clone()
  const windows = material.clone()
  function finish() {
    for (const [shape, items] of groups) {
      const surface = shape === 'paper' ? windows : ['glow', 'shade'].includes(shape) ? lights : material
      const mesh = new T.InstancedMesh(shapes[shape], surface, items.length)
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = mesh.receiveShadow = true
      scene.add(mesh)
    }
  }
  function light(dusk) {
    lights.emissive.setHex(dusk ? 0xff7421 : 0x421000)
    windows.emissive.setHex(dusk ? 0xff973f : 0x201000)
  }
  return { add, finish, light }
}

export function buildVillage(scene, material) {
  const { add, finish, light } = batches(scene, material)
  const box = (...args) => add('box', ...args)
  let seed = 824
  const random = () => T.MathUtils.seededRandom(seed++)
  const choose = values => values[Math.floor(random() * values.length)]

  function lantern(x, y, z) {
    add('glow', 0xfd5432, x, y, z, 0.48, 0.68, 0.48)
    for (let i = -3; i <= 3; i++) {
      const d = 0.48 * Math.sqrt(1 - (i / 4.5) ** 2)
      add('hoop', 0xe9401a, x, y + i * 0.075, z, d, 0.014, d)
    }
    for (const sign of [-1, 1]) {
      add('hoop', beam, x, y + 0.32 * sign, z, 0.24, 0.08, 0.24)
      add('hoop', gold, x, y + 0.27 * sign, z, 0.29, 0.025, 0.29)
    }
    box(beam, x, y + 0.49, z, 0.035, 0.32, 0.035)
    box(paint, x, y - 0.48, z, 0.06, 0.26, 0.06)
  }

  function tower(x, z) {
    box(0x6a6370, x, 2.25, z, 7.4, 1.5, 7.4)
    for (let floor = 0; floor < 4; floor++) {
      const y = 3 + floor * 3
      const w = 6.3 - floor * 0.95
      box(0xffeac3, x, y + 1.4, z, w, 2.8, w)
      for (const side of [-1, 1]) {
        for (let i = -2; i <= 2; i++) {
          box(paint, x + i * w / 4, y + 1.15, z + side * w / 2, 0.2, 2.4, 0.2)
          box(paint, x + side * w / 2, y + 1.15, z + i * w / 4, 0.2, 2.4, 0.2)
        }
      }
      box(beam, x, y + 1.57, z, w + 0.1, 0.73, w + 0.1)
      box(paint, x, y + 2, z, w + 1.52, 0.28, w + 1.52)
      box(tile, x, y + 2.21, z, w + 2.45, 0.2, w + 2.45)
      add('hip', 0x385169, x, y + 2.87, z, w + 2.46, 1.21, w + 2.46)
    }
    add('pine', gold, x, 16.45, z, 0.55, 3, 0.55)
    for (let i = 0; i < 4; i++) add('round', gold, x, 15.8 + i * 0.38, z, 0.68 - i * 0.1, 0.32, 0.68 - i * 0.1)
  }

  function tree(x, z, size, blossom = false) {
    const crown = blossom ? [0xff95ae, 0xffc4c0, 0xfb859d] : [0x709932, 0x99b939, 0x578734, 0x307254]
    const y = paving + size * 0.63
    add('trunk', wood, x, paving + size * 0.32, z, size * 0.12, size * 0.68, size * 0.12)
    for (let i = 0; i < 9; i++) {
      const theta = i * 2.4
      const radius = (i / 9) ** 0.5 * size * 0.32
      const d = size * (0.42 + random() * 0.2)
      const dx = Math.cos(theta) * radius
      const dz = Math.sin(theta) * radius
      const rise = size * 0.27
      add('trunk', wood, x + dx / 2, y - 0.04 * size, z + dz / 2, 0.21, Math.hypot(radius, rise), 0.21, -Math.atan2(radius, rise), -theta)
      add('round', choose(crown), x + dx, y + size * 0.31 - radius * 0.72, z + dz, d, d * 0.8, d, theta)
    }
  }

  // Retaining walls, lane and riverbank stones.
  for (const side of [-1, 1]) {
    box(0xbfa586, 10 * side, 1.51, 0, 6, 0.04, 56)
    for (let i = -32; i <= 32; i++) {
      for (let row = 0; row < 3; row++) {
        add('stone', choose([0x817d75, 0x666773, 0xa99f8f]), side * 6, 0.2 + row * 0.4,
          i * 1.26 + row % 2 * 0.63, 1.3, 0.96, 1.89, random() * 0.3)
      }
      box(0xb2ab96, 6 * side, 1.44, i * 1.26, 0.86, 0.17, 1.235)
      if (Math.abs(i) > 2) {
        const size = random() + 0.45
        add('stone', 0x486255, side * (4.6 + random()), 0, i * 1.26, size, size, size * 1.4, random())
        add('stone', choose([0x759a29, 0x4e812a]), 6.8 * side, 1.65, i * 1.26, 1.5, size, 1.8)
      }
    }
    for (let i = -3; i <= 3; i++) {
      if (side > 0 || i >= 1) shop(add, box, lantern, side, 8 * i)
    }
    for (const z of [-24, -11, -5, 5, 17, 24]) {
      if (side > 0 && z > 5) continue
      const size = 4 + random() * 3
      // Leave a diagonal opening from the bridge to the upper windows and
      // from the middle roof down to the court.
      if (side < 0 && z === -5) tree(-6.85, -3.32, 2.42)
      else if (side > 0 && z === -5) tree(7, -3.8, 3.9)
      else if (side > 0 && z === -11) tree(7, -13.5, 4.5, true)
      else tree(side * 7, z, size, z === 5 || z === -11)
    }
  }
  streets(add, box, lantern)
  tower(-16, -16)
  tree(-19, -7, 7, true)
  tree(-10, -20, 6.5)
  tree(21, 1, 10, true)

  // The north gate spans the track just beyond the last shop.
  for (const x of [8.6, 14.2]) {
    box(paint, x, 4, -38, 0.4, 5, 0.4)
    box(beam, x, 1.95, -38, 0.53, 1, 0.53)
    box(gold, x, 2.48, -38, 0.47, 0.09, 0.47)
    lantern(x + (x < 10 ? 0.65 : -0.65), 4.86, -38)
  }
  box(paint, 11.4, 5.62, -38, 7.12, 0.27, 0.27)
  box(wood, 11.4, 6.44, -38, 8.2, 0.44, 0.5)
  box(tile, 11.4, 6.79, -38, 8.64, 0.32, 1.3)
  box(gold, 11.4, 5.98, -38, 0.9, 0.86, 0.34)
  box(paint, 11.4, 5.98, -38, 0.74, 0.7, 0.39)

  // Bridge timbers, handrails and lamps.
  box(beam, 0, 1.23, 0, 16, 0.4, 3)
  for (let i = -24; i <= 24; i++) box(i % 2 ? 0xb07145 : 0xbd7b4d, i * 0.32, 1.48, 0, 0.31, 0.15, 3.12)
  for (const side of [-1, 1]) {
    for (const x of [-4, 4]) box(wood, x, 0.5, side * 1.18, 0.4, 1.8, 0.4)
    for (const y of [1.37, 1.83, 2.36]) box(paint, 0, y, side * 1.49, 16, 0.14, 0.15)
    box(beam, 0, 2.48, side * 1.49, 16.25, 0.1, 0.21)
    for (let x = -8; x <= 8; x += 2) {
      box(paint, x, 2, side * 1.49, 0.21, 1.36, 0.21)
      add('round', gold, x, 2.74, side * 1.49, 0.25, 0.3, 0.25)
    }
  }

  finish()
  return light
}
