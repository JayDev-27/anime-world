import * as T from 'three'

const wood = 0x603836
const beam = 0x422c32
const paint = 0xb63722
const tile = 0x293e57
const gold = 0xe7a841
const paving = 1.5

function batches(scene, material) {
  const shapes = {
    box: new T.BoxGeometry(),
    stone: new T.DodecahedronGeometry(0.5),
    round: new T.IcosahedronGeometry(0.5, 1),
    hoop: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    gable: new T.CylinderGeometry(0, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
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
  function finish() {
    for (const [shape, items] of groups) {
      const mesh = new T.InstancedMesh(shapes[shape], material, items.length)
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = mesh.receiveShadow = true
      scene.add(mesh)
    }
  }
  return { add, finish }
}

export function buildVillage(scene, material) {
  const { add, finish } = batches(scene, material)
  const box = (...args) => add('box', ...args)
  let seed = 824
  const random = () => T.MathUtils.seededRandom(seed++)
  const choose = values => values[Math.floor(random() * values.length)]

  function lantern(x, y, z) {
    add('round', 0xfd5432, x, y, z, 0.48, 0.68, 0.48)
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

  function shop(side, z, number) {
    const x = 16 * side
    const front = side * 13
    const top = paving + 5.4 + (number % 3) * 0.32
    const roof = choose([tile, 0x385265, 0x414052])
    const cloth = choose([0xd14a24, 0x225566, 0x375984, 0xd78223])
    box(choose([0xffe1aa, 0xffecce, 0xeab787]), x, (top + paving) / 2, z, 6, top - paving, 6.9)
    for (const offset of [-3.4, -1.25, 1.25, 3.4]) {
      box(wood, front, (top + paving) / 2, z + offset, 0.32, top - paving, 0.18)
    }
    for (const y of [1.68, 4.1, 4.8, top - 0.18]) {
      box(wood, x, y, z, 6.28, 0.18, 7.05)
    }
    for (const offset of [-2.25, 0, 2.25]) {
      const door = offset === 0
      const height = door ? 2.46 : 1.58
      box(beam, front, 4 - height / 2, z + offset, 0.22, height, 1.95)
      box(0x483337, front, 5.72, z + offset, 0.22, 1.32, 1.85)
      for (let i = -4; i <= 4; i++) {
        box(0xad6741, 12.86 * side, 4 - height / 2, z + offset + i * 0.21, 0.07, height, 0.065)
        box(wood, 12.86 * side, 5.72, z + offset + i * 0.21, 0.07, 1.32, 0.08)
      }
    }
    // Shallow awning and a split shop curtain.
    box(roof, 12.36 * side, 4.4, z, 1.82, 0.17, 7.3, side * 0.22)
    box(wood, 11.55 * side, 4.16, z, 0.12, 0.15, 7.26)
    for (let i = -2; i <= 2; i++) {
      box(cloth, 12.45 * side, 3.75, z + i * 0.47, 0.05, 0.79, 0.44)
      box(0xffe8bb, 12.415 * side, 3.44, z + i * 0.47, 0.03, 0.035, 0.44)
    }
    for (const sign of [-1, 1]) {
      add('hoop', 0xffe4a6, 12.41 * side, 3.8, z + sign * 0.47, 0.26, 0.05, 0.26, Math.PI / 2)
    }
    for (const offset of [-2.25, 0, 2.25]) {
      box(wood, side * 12.62, 1.61, z + offset, 0.8, 0.16, 2.24)
    }
    for (const sign of [-1, 1]) {
      lantern(side * 11.7, 3.54, z + sign * 1.7)
      add('gable', wood, x, top + 0.75, z + sign * 3.37, 6.3, 1.6, 0.22)
      const planter = z + sign * 2.75
      box(wood, side * 12, 1.76, planter, 0.53, 0.46, 1.22)
      for (let j = -1; j <= 1; j++) {
        add('stone', 0x498232, side * 12, 2, planter + j * 0.38, 0.59, 0.43, 0.56)
        add('round', j ? 0xffba2e : 0xfc6a3f, side * 11.9, 2.21, planter + j * 0.38, 0.21, 0.18, 0.21)
      }
      box(roof, x + sign * 1.88, top + 0.72, z, 4.18, 0.24, 7.7, -sign * 0.43)
      for (let i = -12; i <= 12; i++) {
        box(0x536880, x + sign * 1.88, top + 0.86, z + i * 0.31, 4.22, 0.085, 0.087, -sign * 0.43)
      }
    }
    box(tile, x, top + 1.65, z, 0.39, 0.34, 7.95)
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
    box(0x839841, 45.5 * side, 0.4, 0, 79, 2.2, 174)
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
      if (side > 0 || i >= 1) shop(side, 8 * i, i + 3)
    }
    for (const z of [-24, -11, -5, 5, 17, 24]) {
      if (side > 0 && z > 5) continue
      tree(side * 7, z, 4 + random() * 3, z === 5 || z === -11)
    }
  }
  tower(-16, -16)
  tree(-19, -7, 7, true)
  tree(-10, -20, 6.5)
  tree(21, 1, 10, true)

  // Break up the far bank where the channel disappears into the forest.
  for (let i = 0; i < 42; i++) {
    const x = random() * 28 - 14
    const z = -38 - random() * 19
    const d = 3 + random() * 6
    add('stone', choose([0x607975, 0x607868, 0x435a54]), x, 0, z, d, d * 1.32, d, random())
    if (z < -46) add('pine', 0x205848, x, 5, z, 5, 12 + random() * 8, 5)
  }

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

  // A forest belt hides the edge of the study area.
  for (let i = 0; i < 540; i++) {
    const x = random() * 116 - 58
    const z = random() * 116 - 58
    if (Math.abs(x) < 8 || (Math.abs(x) < 22 && Math.abs(z) < 29)) continue
    const h = 5 + random() * 12
    add('trunk', beam, x, 2, z, 0.7, 5, 0.7)
    for (let j = 0; j < 3; j++) {
      const d = h * (0.57 - j * 0.09)
      add('pine', [0x164444, 0x21594c, 0x33785a][j], x, 2 + h * (0.3 + j * 0.18), z, d, h * 0.62, d)
    }
  }
  finish()
}
