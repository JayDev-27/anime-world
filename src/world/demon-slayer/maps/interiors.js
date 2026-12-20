import * as T from 'three'
import { buildings } from './route.js'

const houses = [
  'Tea House',
  'Weaver’s Shop',
  'Guest Room',
  'Herbalist',
  'Rice Merchant',
  'Blade Polisher',
  'Scribe’s House',
  'Dyers’ Loft',
]
const names = {
  inn: 'Mountain Inn',
  forge: 'Sword Forge',
  bath: 'Bathhouse',
  cabin: 'Charcoal Hearth',
  hall: 'Guild Hall',
}
export function address(b) {
  const index = buildings.indexOf(b)
  const peers = buildings.filter((p) => p.kind === b.kind)
  const n = peers.indexOf(b)
  const name = names[b.kind] ?? houses[n % houses.length]
  const depth = b.d / 2
  const dx = Math.sin(b.yaw),
    dz = Math.cos(b.yaw)
  return {
    building: b,
    index,
    name,
    number: n,
    x: b.x + dx * (depth + 1.08),
    z: b.z + dz * (depth + 1.08),
    dx,
    dz,
  }
}
export const doors = buildings.map(address)
export function nearDoor(x, z) {
  return doors.find(
    (d) => Math.hypot(x - d.x, z - d.z) < 1.86 && (x - d.x) * d.dx + (z - d.z) * d.dz > -0.7,
  )
}

// Group by wall so the third-person camera can look through its near side.
export function furnish(door, level = 0) {
  const { building: b, index, name: base, number } = door
  if (!Number.isInteger(level) || level < 0 || level >= b.floors)
    throw new RangeError('No such floor')
  const name =
    level === 0
      ? base
      : level === 2
        ? 'Moon Pavilion'
        : b.kind === 'inn'
          ? 'Guest Gallery'
          : b.kind === 'forge'
            ? 'Blade Archive'
            : b.kind === 'bath'
              ? 'Rest Lounge'
              : b.kind === 'hall'
                ? 'Council Chamber'
                : ['Writing Room', 'Sleeping Loft', 'Textile Store'][index % 3]
  const w = b.w / 2 - 0.18,
    d = b.d / 2 - 0.18
  const scene = new T.Scene(),
    walls = [],
    obstacles = []
  scene.background = new T.Color(0x211925)
  const timber = 0x542f24,
    oak = 0x955838,
    ink = 0x28222a,
    ivory = 0xffe6bd,
    red = 0x9d3021,
    gold = 0xe5a453
  const dye = [0x335266, 0x87332d, 0x513352, 0x3b6855, 0x9f6334][index % 5]
  const box = new T.BoxGeometry(),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 18),
    bowl = new T.CylinderGeometry(0.5, 0.29, 1, 18),
    orb = new T.SphereGeometry(0.5, 12, 9)
  const wood = new T.MeshStandardMaterial({ roughness: 0.68 })
  wood.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 roomPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nroomPos=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 roomPos;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
 float v=roomPos.z+roomPos.y+.012*sin(roomPos.x*5.+sin(roomPos.x*2.));
 float grain=sin(93.*v+4.*sin(v*33.))*.046+.047*sin(28.*v)+.023*sin(250.*v);
 float weave=sin(roomPos.x*220.)*sin(roomPos.z*85.);
 diffuseColor.rgb*=1.+grain+weave*.085;
 `,
      )
  }
  const paper = new T.MeshBasicMaterial()
  const shadow = new T.MeshBasicMaterial({
    color: 0x271625,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  })
  const batches = new Map()
  let parent = scene
  const m = new T.Object3D()
  function place(geo, color, x, y, z, a, h, c, rz = 0, lit = false, ry = 0) {
    const mat = lit === shadow ? shadow : lit ? paper : wood
    const key = parent.id + '-' + geo.id + '-' + mat.id
    if (!batches.has(key)) batches.set(key, { geo, mat, parent, parts: [] })
    m.position.set(x, y, z)
    m.scale.set(a, h, c)
    m.rotation.set(0, ry, rz)
    m.updateMatrix()
    batches.get(key).parts.push([m.matrix.clone(), color])
  }
  const block = (...args) => place(box, ...args)
  const cylinder = (...args) => place(round, ...args)
  const solid = (x, z, a, c) => {
    obstacles.push({ x, z, a: a / 2 + 0.26, c: c / 2 + 0.26 })
    for (let i = 0; i < 3; i++)
      place(box, 0xffffff, x, 0.004 + i * 0.001, z, a + i * 0.13, 0.002, c + i * 0.095, 0, shadow)
  }
  const workshop = !level && (b.kind === 'forge' || b.kind === 'cabin')
  const mats = !(workshop || b.kind === 'bath')
  const nx = Math.round(w * 2),
    nz = Math.round(d * (mats ? 1 : 7))
  block(ink, 0, -0.09, 0, 2 * w, 0.12, 2 * d)
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = (w * 2) / nx,
        c = (d * 2) / nz
      block(
        mats ? ((i + j) % 2 ? 0xc8ab65 : 0xd4b874) : (i + j) % 2 ? oak : 0x80452e,
        -w + (i + 0.5) * a,
        -0.032,
        -d + (j + 0.5) * c,
        a - (mats ? 0.039 : 0.004),
        0.063,
        c - (mats ? 0.018 : 0.005),
      )
    }
  for (let side = 0; side < 4; side++) {
    const back = side === 0,
      front = side === 2,
      r = side % 2 ? d : w
    const wall = new T.Group()
    wall.rotation.y = (side * Math.PI) / 2
    scene.add(wall)
    walls.push(wall)
    parent = wall
    const k = -(side % 2 ? w : d)
    block(back ? 0x792f29 : 0xa87b53, 0, 1.79, k, 2 * r, 3.6, 0.09)
    const bays = Math.round(r)
    for (let i = 0; i < bays; i++) {
      const width = (2 * r) / bays,
        x = -r + width * (i + 0.5)
      const screen = front || (!back && (i + side + index) % 3 !== 0)
      block(timber, x - width / 2, 1.7, k + 0.09, 0.132, 3.4, 0.15)
      if (screen) {
        block(front ? 0xffdb9a : 0xffe7bc, x, 1.53, k + 0.08, width - 0.13, 2.04, 0.04, 0, true)
        for (let j = -4; j <= 4; j++)
          block(timber, x, 1.53 + j * 0.246, k + 0.128, width, 0.027, 0.034)
        for (let j = -2; j <= 2; j++) block(ink, x + (width * j) / 5, 1.53, k + 0.12, 0.03, 2, 0.06)
      } else if (!back) {
        block(0xc8b297, x, 1.42, k + 0.08, width - 0.14, 2.35, 0.035)
        cylinder(ink, x + 0.31 * width, 1.25, k + 0.12, 0.105, 0.026, 0.105, Math.PI / 2)
      }
    }
    for (const y of [0.13, 0.48, 2.58, 3.17]) block(timber, 0, y, k + 0.112, r * 2, 0.119, 0.142)
    for (let x = -r + 0.2; x < r; x += 0.26) block(oak, x, 2.88, k + 0.075, 0.049, 0.52, 0.058)
  }
  parent = scene
  block(timber, 0, 3.64, 0, 2 * w, 0.15, d * 2)
  for (let z = -d; z < d; z += 0.91) block(ink, 0, 3.45, z, 2 * w, 0.18, 0.12)
  for (let x = -w; x < w; x += 0.91) block(timber, x, 3.47, 0, 0.098, 0.14, 2 * d)
  function lamp(x, z) {
    cylinder(ink, x, 3.21, z, 0.03, 0.48, 0.03)
    cylinder(0xffce7a, x, 2.83, z, 0.448, 0.54, 0.448, 0, true)
    for (let i = 0; i <= 6; i++)
      cylinder(timber, x, 2.56 + i * 0.09, z, 0.462, i % 6 ? 0.012 : 0.065, 0.462)
    for (let i = 0; i < 4; i++)
      block(
        timber,
        x + 0.22 * Math.sin((i * Math.PI) / 2),
        2.83,
        z + 0.22 * Math.cos((i * Math.PI) / 2),
        0.024,
        0.55,
        0.024,
      )
  }
  for (const sign of [-1, 1]) lamp(sign * (w * 0.55), -0.6)
  const fill = new T.HemisphereLight(0xffe2bc, 0xd9af9d, 1.44)
  const key = new T.PointLight(0xffc072, 12, 8, 1.6)
  key.position.set(-w * 0.55, 2.55, -0.6)
  const edge = new T.DirectionalLight(0xfff0de, 1.29)
  edge.position.set(3, 3, 2)
  scene.add(fill, key, edge)
  // Hanging scroll and an ink plum branch relief.
  function scroll(x) {
    block(0xd4c397, x, 1.84, -d + 0.202, 1.06, 1.94, 0.047)
    for (const y of [0.86, 2.82]) block(gold, x, y, -d + 0.24, 1.18, 0.052, 0.05)
    place(orb, red, x + 0.15, 2.24, -d + 0.236, 0.45, 0.45, 0.026)
    for (let j = 0; j < 6; j++) {
      const a = x - 0.43 + j * 0.133,
        h = 1.16 + j * 0.126
      block(ink, a, h, -d + 0.26, 0.043, 0.23, 0.023, -0.79)
      block(ink, a - 0.048, h + 0.13, -d + 0.26, 0.02, 0.28, 0.022, 0.4)
      for (let k = 0; k < 4; k++)
        place(
          orb,
          j % 2 ? ivory : 0xbd5553,
          a - 0.1 + 0.048 * Math.sin(k * 1.57),
          h + 0.26 + 0.044 * Math.cos(k * 1.57),
          -d + 0.28,
          0.075,
          0.08,
          0.025,
        )
    }
  }
  scroll(0)
  const side = index % 2 ? 1 : -1
  function crock(x, y, z, color, size) {
    place(orb, color, x, y + 0.44 * size, z, size, 0.88 * size, size)
    cylinder(color, x, y + 0.84 * size, z, size * 0.47, size * 0.23, size * 0.47)
    cylinder(gold, x, y + 0.97 * size, z, size * 0.52, size * 0.054, size * 0.52)
  }
  function shelf(x, z, a, goods) {
    solid(x, z, a, 0.76)
    for (const edge of [-1, 1]) block(timber, x + edge * (a / 2 - 0.05), 1.09, z, 0.097, 2.17, 0.68)
    for (let j = 0; j < 5; j++) {
      const y = 0.14 + j * 0.5
      block(oak, x, y, z, a, 0.055, 0.71)
      for (let i = 0; i < Math.floor(a / 0.47) - 1; i++) {
        const u = x - a / 2 + 0.36 + i * 0.47
        if (goods === 'books') {
          for (let k = 0; k < 3 + ((j + i) % 3); k++)
            block(k % 2 ? dye : ivory, u, y + 0.06 + k * 0.064, z, 0.39, 0.057, 0.45)
        } else if (goods === 'cloth') {
          for (let k = 0; k < 3; k++)
            block(
              [red, dye, ivory][(k + i + j) % 3],
              u,
              y + 0.089 + k * 0.114,
              z,
              0.44,
              0.111,
              0.48,
            )
        } else
          crock(
            u,
            y + 0.03,
            z,
            [ivory, 0x46656b, 0x873a29, 0x31262d][(j * 5 + i + index) % 4],
            0.23 + 0.065 * ((i + j) % 3),
          )
      }
    }
  }
  const goods = name.includes('Scribe')
    ? 'books'
    : /Dyers|Weaver|Bathhouse/.test(name)
      ? 'cloth'
      : 'pots'
  shelf(side * (w * 0.56), -d + 0.64, w * 0.64, goods)
  function blades(x, z) {
    solid(x, z, 2.2, 0.58)
    for (const sign of [-1, 1]) block(ink, x + sign * 0.55, 1.02, z, 0.085, 2, 0.13)
    for (let j = 0; j < 5; j++) {
      const y = 0.54 + j * 0.3
      block(0xbed0d3, x + 0.17, y, z + 0.13, 1.43, 0.075, 0.05)
      block(ink, x - 0.71, y, z + 0.13, 0.42, 0.12, 0.11)
      block(gold, x - 0.49, y, z + 0.13, 0.043, 0.275, 0.24)
      for (let k = 0; k < 5; k++)
        block(red, x - 0.86 + 0.077 * k, y, z + 0.19, 0.024, 0.095, 0.024, -0.35)
    }
  }
  const table = (x, z) => {
    solid(x, z, 2.21, 1.19)
    block(timber, x, 0.44, z, 2.21, 0.094, 1.19)
    for (const sign of [-1, 1]) {
      for (const end of [-1, 1])
        block(ink, x + sign * 0.95, 0.207, z + end * 0.46, 0.12, 0.41, 0.12)
      block(dye, x + sign * 0.4, 0.064, z + sign * 0.99, 0.73, 0.13, 0.67)
      place(bowl, red, x + sign * 0.63, 0.57, z + sign * 0.3, 0.295, 0.165, 0.295)
      cylinder(ivory, x + sign * 0.63, 0.65, z + sign * 0.3, 0.27, 0.02, 0.27)
      for (let j = 0; j < 2; j++)
        block(oak, x + sign * 0.32 + j * 0.035, 0.51, z + sign * 0.27, 0.018, 0.018, 0.38)
    }
    for (let i = 0; i < 5; i++)
      place(bowl, i % 2 ? ink : ivory, x - 0.6, 0.54 + i * 0.052, z - 0.22, 0.32, 0.073, 0.32)
    crock(x, 0.49, z, 0x567061, 0.37)
  }
  if (name === 'Scribe’s House' || name === 'Herbalist' || b.kind === 'hall') {
    const x = side * w * 0.68
    solid(x, 0.05, 1.12, 2.7)
    block(timber, x, 0.48, 0.05, 1.12, 0.96, 2.7)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) {
        const z = -1.02 + i * 0.423
        block(oak, x - side * 0.57, 0.21 + 0.271 * j, z, 0.04, 0.239, 0.38)
        place(orb, gold, x - side * 0.61, 0.21 + 0.271 * j, z, 0.052, 0.061, 0.065)
      }
    for (let i = 0; i < 7; i++)
      crock(x + 0.169 * Math.sin(i * 5), 0.97, -0.99 + i * 0.335, i % 2 ? ivory : dye, 0.236)
  }
  if (/Dyers|Weaver/.test(name)) {
    const x = side * (w - 1.13)
    solid(x, 0, 0.69, 3.6)
    for (let sign of [-1, 1]) block(timber, x, 1.14, sign * 1.71, 0.083, 2.28, 0.083)
    block(oak, x, 2.19, 0, 0.083, 0.08, 3.74)
    for (let i = 0; i < 6; i++) {
      const z = -1.35 + i * 0.54
      block([dye, red, ivory][i % 3], x, 1.39, z, 0.085, 1.76, 0.49)
      for (let j = 0; j < 3; j++) block(gold, x, 0.65 + j * 0.076, z, 0.09, 0.022, 0.49)
    }
  }
  const hearth = (!level && workshop) || name === 'Blade Polisher'
  if (level) {
    const sx = -side * w * 0.57
    if (name === 'Blade Archive') blades(sx, -d + 0.59)
    else shelf(sx, -d + 0.65, w * 0.62, name === 'Writing Room' ? 'books' : 'cloth')
    if (name === 'Guest Gallery' || name === 'Sleeping Loft' || name === 'Rest Lounge') {
      for (const sign of [-1, 1]) {
        const x = sign * w * 0.59
        block(0xf0ddbf, x, 0.09, 0, 1.53, 0.18, 2.34)
        block(ivory, x, 0.23, -0.81, 1.04, 0.19, 0.47)
        block(dye, x, 0.22, 0.31, 1.55, 0.1, 1.73)
        for (const end of [-1, 1]) block(gold, x + end * 0.63, 0.275, 0.31, 0.026, 0.014, 1.73)
      }
    } else {
      table(sx, 0)
      if (level === 2 || name === 'Council Chamber') table(-sx, 0)
    }
    for (const sign of [-1, 1]) {
      const x = sign * (w - 0.52)
      block(timber, x, 0.23, 0, 0.43, 0.46, 0.45)
      block(0xffac55, x, 0.81, 0, 0.398, 0.72, 0.395, 0, true)
      for (const h of [0.46, 0.71, 0.98, 1.2]) block(ink, x, h, 0, 0.43, 0.035, 0.43)
      for (let j = 0; j < 4; j++)
        block(ink, x + 0.193 * (j % 2 ? 1 : -1), 0.83, j > 1 ? 0.19 : -0.19, 0.022, 0.73, 0.022)
    }
  } else if (hearth) {
    if (b.kind !== 'cabin') blades(-side * w * 0.55, -d + 0.54)
    const x = -side * w * 0.58,
      z = -0.53
    solid(x, z, 1.87, 1.43)
    block(ink, x, 0.25, z, 1.87, 0.5, 1.43)
    for (let i = 0; i < 5; i++)
      for (const sign of [-1, 1])
        block(0x735146, x + (i - 2) * 0.37, 0.57, z + 0.6 * sign, 0.359, 0.18, 0.22)
    for (let i = 0; i < 36; i++)
      place(
        orb,
        i % 3 ? 0xef581a : gold,
        x + 0.64 * Math.sin(i * 17),
        0.53,
        z + 0.37 * Math.cos(i * 7),
        0.23,
        0.16,
        0.23,
        0,
        true,
      )
    key.position.set(x, 1.1, z)
    key.color.set(0xff6a21)
    if (b.kind !== 'cabin') {
      const u = side * w * 0.57
      solid(u, 0, 1.35, 0.94)
      cylinder(oak, u, 0.34, 0, 0.85, 0.68, 0.85)
      block(ink, u, 0.84, 0, 1.18, 0.34, 0.51)
      block(0xb1b2ae, u, 1.02, 0, 1.28, 0.048, 0.55)
      block(0xff8344, u, 1.065, 0, 1.09, 0.046, 0.1, 0, true)
    }
  } else if (b.kind === 'bath') {
    for (const s of [-1, 1]) {
      const x = s * 0.61 * w
      solid(x, 0, 2.26, 2.26)
      cylinder(oak, x, 0.39, 0, 2.28, 0.78, 2.28)
      cylinder(0x47888a, x, 0.787, 0, 2.12, 0.014, 2.12)
      for (const y of [0.13, 0.65]) cylinder(ink, x, y, 0, 2.32, 0.058, 2.32)
    }
  } else {
    if (b.kind === 'hall') blades(-side * w * 0.6, -d + 0.56)
    else shelf(-side * w * 0.56, -d + 0.61, w * 0.62, goods === 'pots' ? 'books' : goods)
    if (name === 'Guest Room' || name === 'Weaver’s Shop' || name === 'Dyers’ Loft') {
      for (const sign of [-1, 1]) {
        const x = w * 0.55 * sign
        block(dye, x, 0.09, 0, 1.62, 0.18, 2.3)
        block(ivory, x, 0.24, -0.78, 1.12, 0.2, 0.41)
        for (let i = 0; i < 10; i++)
          block(0xcaae83, x, 0.191, -0.45 + i * 0.136, 1.62, 0.022, 0.046)
      }
    } else if (b.kind === 'inn') {
      for (const s of [-1, 1]) for (const z of [-1.85, 1.85]) table(s * w * 0.48, z)
    } else table(-side * w * 0.41, -0.54 + (number % 2))
  }
  if (b.floors > 1) {
    // Cedar landing with diagonal stair emblem and nosing inlays.
    parent = walls[2]
    const z = d - 0.23
    block(timber, 0, 1.31, -d + 0.23, 1.78, 2.62, 0.13)
    for (let i = 0; i < 5; i++) {
      block(oak, 0, 0.05 + i * 0.088, -z + 0.048 * i, 1.72, 0.1, 0.63)
      block(gold, 0, 0.089 + i * 0.088, -z + 0.048 * i - 0.313, 1.72, 0.013, 0.016)
      block(ivory, (i - 2) * 0.155, 1.48 + i * 0.132, -d + 0.31, 0.151, 0.087, 0.028)
    }
  }
  parent = scene
  const sparks = new T.InstancedMesh(
    orb,
    new T.MeshBasicMaterial({
      color: hearth ? 0xffad38 : 0xe0edff,
      transparent: true,
      depthWrite: false,
      opacity: hearth ? 0.88 : 0.061,
    }),
    42,
  )
  if (hearth || (!level && b.kind === 'bath')) scene.add(sparks)
  sparks.frustumCulled = false
  for (const { geo, mat, parent, parts } of batches.values()) {
    const mesh = new T.InstancedMesh(geo, mat, parts.length)
    parts.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new T.Color(color))
    })
    parent.add(mesh)
  }
  return {
    scene,
    door,
    level,
    name,
    spawn: d - 1.04,
    blocked: (x, z) =>
      Math.abs(x) > w - 0.53 ||
      Math.abs(z) > d - 0.56 ||
      obstacles.some((o) => Math.abs(x - o.x) < o.a && Math.abs(z - o.z) < o.c),
    update(camera, t, night) {
      if (sparks.parent) {
        for (let i = 0; i < 42; i++) {
          const h = (i * 0.327 + t * (hearth ? 0.87 : 0.22)) % 1
          const a = Math.sin(h * Math.PI)
          m.position.set(
            (hearth ? -side * 0.58 : (i % 2 ? 1 : -1) * 0.61) * w + Math.sin(i * 42 + h) * 0.53,
            0.67 + h * 1.32,
            (hearth ? -0.53 : 0) + Math.cos(i * 12) * 0.36,
          )
          m.rotation.set(0, 0, 0)
          m.scale.setScalar(a * (hearth ? 0.029 : 0.85))
          m.scale.y *= hearth ? 2.1 : 0.58
          m.updateMatrix()
          sparks.setMatrixAt(i, m.matrix)
        }
        sparks.instanceMatrix.needsUpdate = true
      }
      const { x, z } = camera.position
      walls[0].visible = z > -d + 0.24
      walls[1].visible = x > -w + 0.24
      walls[2].visible = z < d - 0.24
      walls[3].visible = x < w - 0.24
      paper.color.setRGB(1, 1 - night * 0.23, 1 - night * 0.43)
      fill.intensity = 1.45 - night * 0.51
      key.intensity = hearth ? 10 + Math.sin(t * 13) * 1.2 + Math.sin(t * 21) : 12 + night * 6
    },
    dispose() {
      for (const g of [box, round, bowl, orb]) g.dispose()
      wood.dispose()
      paper.dispose()
      shadow.dispose()
      sparks.material.dispose()
      scene.traverse((mesh) => {
        if (mesh.isInstancedMesh) mesh.dispose()
      })
    },
  }
}
