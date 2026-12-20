import * as T from 'three'
import { kit } from './kit.js'
import { addresses, outer } from './basin.js'

const privateDoors = outer.filter((a) => !a.open)
export function doorAt(x, z, y = 0, broken) {
  if (y > 2) return
  function matches(a) {
    if (
      broken?.has(a.id) ||
      Math.abs(a.x - x) > a.r + 15 ||
      Math.abs(a.z - z) > a.r + 15
    )
      return false
    const dx = x - a.x,
      dz = z - a.z,
      s = Math.sin(a.yaw || 0),
      c = Math.cos(a.yaw || 0)
    const depth = dx * s + dz * c - a.r
    return (
      Math.abs(dx * c - dz * s) < (a.open ? 2.6 : 1.78) &&
      depth > 0 &&
      depth < (a.kind <= 1 ? 15 : a.open ? 5 : 3.6)
    )
  }
  return addresses.find(matches) ?? privateDoors.find(matches)
}
const plans = [
  [
    ['Reception', 'Waiting', 'Examination', 'Treatment', 'Pharmacy', 'Staff'],
    [
      'Ward',
      'Private ward',
      'Critical care',
      'Observation',
      'Equipment',
      'Nurses',
    ],
  ],
  [
    [
      'Security',
      'Reception',
      'Administration',
      'Briefing',
      'Records',
      'Meeting',
    ],
    ['Council', 'Archives', 'Kazekage office', 'Advisers', 'Maps', 'Dispatch'],
  ],
]
const uses = [
  '',
  '',
  'Rookery',
  'Nursery',
  'Joint assembly',
  'Training hall',
  'Pumps',
  'Reading room',
  'Armoury',
  'Guest room',
  'Survey office',
  'Stage',
]
const plaster = 0xffe6c2,
  wood = 0x643e32,
  linen = 0xfff7de,
  teal = 0x277871,
  brass = 0xe0a859
export function suite(a, level, emergency) {
  const scene = new T.Scene(),
    k = kit(scene, 243),
    { box, post, part, sign } = k
  const hospital = a.kind === 0,
    hero = a.kind <= 1,
    accent = hospital ? teal : 0x974837
  const names = plans[a.kind]?.[level] ?? [
    uses[a.kind] || ['Home', 'Textiles', 'Pottery', 'Study'][a.family % 4],
  ]
  const width = hero ? 12 : 5,
    depth = hero ? 12 : 5,
    walls = []
  function solid(c, x, y, z, w, h, d) {
    box(c, x, y, z, w, h, d)
    walls.push([x, z, w / 2 + 0.31, d / 2 + 0.31])
  }
  const light = new T.DirectionalLight(0xfff1d5, 1.03)
  light.position.set(6, 9, 3)
  scene.add(light, new T.HemisphereLight(0xfff8ee, 0xe4ae8a, 1.85))
  box(0xd4b797, 0, -0.11, 0, width * 2, 0.22, depth * 2)
  box(linen, 0, 4.65, 0, width * 2, 0.3, depth * 2)
  for (const s of [-1, 1]) {
    box(plaster, s * width, 2.25, 0, 0.24, 4.5, depth * 2)
    box(plaster, 0, 2.25, s * depth, width * 2, 4.5, 0.24)
    for (const y of [0.46, 3.96]) {
      box(wood, s * (width - 0.15), y, 0, 0.14, 0.21, depth * 2)
      box(wood, 0, y, s * (depth - 0.15), width * 2, 0.21, 0.14)
    }
    box(brass, s * 1.47, 0.015, 0, 0.08, 0.025, depth * 2)
  }
  box(accent, 0, 0.006, 0, 2.83, 0.01, depth * 2)
  for (let z = 2 - depth; z < depth; z += 4) {
    box(wood, 0, 4.33, z, width * 2, 0.28, 0.26)
    post(brass, 0, 4.04, z, 0.93, 0.39, 0.93)
    post(linen, 0, 3.82, z, 0.78, 0.14, 0.78)
  }
  function desk(x, z) {
    solid(wood, x, 0.87, z, 3, 0.18, 1.16)
    for (const s of [-1, 1]) box(wood, x + s * 1.21, 0.4, z, 0.32, 0.8, 1)
    for (let i = 0; i < 4; i++)
      box(linen, x + 0.4, 1 + 0.027 * i, z, 0.86, 0.026, 0.61, 0.12 * i)
    post(brass, x - 1, 1.13, z, 0.27, 0.38, 0.27)
  }
  function attendant(x, z) {
    post(accent, x, 0.78, z, 0.6, 1.37, 0.46)
    part('ball', 0xc98664, x, 1.64, z, 0.49, 0.55, 0.46)
    post(wood, x, 1.84, z, 0.52, 0.2, 0.49)
    part('ball', wood, x, 1.89, z - 0.055, 0.55, 0.27, 0.46)
    part('ball', wood, x, 2.05, z - 0.146, 0.24, 0.23, 0.24)
    post(brass, x, 1.804, z, 0.53, 0.043, 0.51)
    post(wood, x, 0.91, z, 0.624, 0.125, 0.49)
    post(linen, x, 1.39, z, 0.62, 0.174, 0.52)
    box(wood, x, 1.545, z + 0.218, 0.11, 0.017, 0.022)
    box(0xe6a377, x, 1.604, z + 0.224, 0.041, 0.065, 0.04)
    for (const s of [-1, 1]) {
      post(linen, x + s * 0.32, 1, z, 0.19, 0.68, 0.22)
      box(
        wood,
        x + s * 0.096,
        1.705,
        z + 0.214,
        0.107,
        0.021,
        0.022,
        0,
        0,
        0.14 * s,
      )
      box(linen, x + s * 0.096, 1.65, z + 0.214, 0.103, 0.047, 0.026)
      box(wood, x + s * 0.096, 1.65, z + 0.231, 0.049, 0.052, 0.012)
      box(linen, x + s * 0.088, 1.66, z + 0.241, 0.012, 0.012, 0.01)
      post(brass, x + s * 0.32, 0.75, z, 0.21, 0.09, 0.239)
      part('ball', 0xc98664, x + s * 0.32, 0.61, z, 0.153, 0.25, 0.189)
      box(
        brass,
        x + s * 0.144,
        1.19,
        z + 0.204,
        0.035,
        0.336,
        0.049,
        0,
        0,
        s * 0.56,
      )
      box(wood, x + s * 0.151, 0.084, z, 0.224, 0.168, 0.49)
    }
  }
  if (hero) {
    attendant(-1, 7)
    if (emergency && hospital) attendant(1, 1)
    for (let i = 0; i < 10; i++)
      box(wood, 0, i * 0.11, -9 - i * 0.28, 3, 0.19, 0.31)
    sign(level ? 'Lower floor' : 'Upper floor', 0, 2.82, -depth + 0.27, 4, 1)
  }
  names.forEach((name, i) => {
    const s = i % 2 ? 1 : -1,
      x = hero ? s * 7 : 0,
      z = hero ? 8 - 8 * Math.floor(i / 2) : 0
    if (hero) {
      for (const d of [-1, 1])
        solid(plaster, s * 2.6, 2.25, z + d * 2.61, 0.32, 4.5, 2.78)
      if (i >= 2) solid(plaster, s * 7.3, 2.25, z + 4, 9.4, 4.5, 0.23)
      box(wood, s * 2.6, 3.92, z, 0.42, 1.16, 2.84)
      sign(
        name,
        s * 2.37,
        3.85,
        z,
        2.72,
        0.74,
        (-s * Math.PI) / 2,
        hospital ? '#195c60' : '#793e30',
      )
    }
    for (let j = -1; j <= 1; j++) {
      box(wood, x + j * 1.21, 2.34, z - 3.77, 1.22, 2.43, 0.17)
      box(0xa2d5de, x + j * 1.21, 2.34, z - 3.66, 1.05, 2.15, 0.09)
      box(brass, x + j * 1.21, 2.11, z - 3.59, 1.1, 0.08, 0.08)
    }
    walls.push([x + s * 3.83, z, 0.63, 2.3])
    for (let j = 0; j < 4; j++) {
      const h = 0.44 + j * 0.53
      box(wood, x + s * 3.83, h, z, 0.68, 0.1, 4)
      for (let m = 0; m < 9; m++) {
        const p = z - 1.7 + 0.42 * m
        post(
          k.pick([brass, teal, linen, 0xae6342]),
          x + s * 3.83,
          h + 0.23,
          p,
          0.27,
          0.37,
          0.27,
        )
        post(wood, x + s * 3.83, h + 0.45, p, 0.18, 0.08, 0.18)
      }
    }
    if (/care|Ward|ward|Treatment|Examination|Home|Guest/.test(name)) {
      solid(wood, x, 0.35, z, 1.64, 0.7, 3.2)
      box(linen, x, 0.78, z, 1.65, 0.19, 3.17)
      box(teal, x, 0.91, z + 0.51, 1.67, 0.1, 2)
      box(linen, x, 1, z - 1.07, 1.2, 0.26, 0.63)
      if (hospital) {
        post(wood, x + 1.18, 1.15, z - 0.64, 0.07, 2.3, 0.07)
        post(0xa9dfdf, x + 1, 2, z - 0.64, 0.28, 0.53, 0.28)
      } else {
        solid(wood, x + 1.53, 0.38, z - 0.74, 0.86, 0.76, 0.95)
        post(brass, x + 1.53, 0.95, z - 0.74, 0.2, 0.4, 0.2)
        post(linen, x + 1.53, 1.23, z - 0.74, 0.52, 0.35, 0.52)
      }
      if (name === 'Critical care') {
        attendant(x - 1.41, z)
        solid(teal, x - 2.55, 0.82, z + 1, 1.34, 0.15, 0.75)
        for (const d of [-1, 1]) {
          post(wood, x - 2.55 + d * 0.5, 0.44, z + 1, 0.06, 0.88, 0.06)
          post(brass, x - 2.55 + d * 0.31, 1.03, z + 1, 0.23, 0.29, 0.23)
        }
        box(wood, x - 1.55, 2.16, z - 1.32, 1.18, 0.93, 0.16)
        box(0x193836, x - 1.55, 2.16, z - 1.22, 1, 0.77, 0.06)
        for (let n = 0; n < 12; n++)
          box(
            0x83ead3,
            x - 2 + n * 0.08,
            2.16,
            z - 1.18,
            0.04,
            n % 5 === 2 ? 0.52 : 0.08,
            0.04,
          )
        post(wood, x - 1.55, 1, z - 1.32, 0.09, 2, 0.09)
      }
    } else if (name === 'Waiting' || name === 'Council') {
      for (const d of [-1, 1])
        solid(accent, x, 0.45, z + d * 1.74, 4, 0.9, 0.66)
      if (name === 'Council') {
        post(wood, x, 0.45, z, 1.18, 0.9, 1.18)
        post(brass, x, 0.88, z, 2.77, 0.13, 2.77)
        post(wood, x, 0.98, z, 2.68, 0.1, 2.68)
        post(accent, x, 1.04, z, 1.23, 0.04, 1.23)
        walls.push([x, z, 1.65, 1.65])
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          box(
            linen,
            x + Math.sin(a),
            1.05,
            z + Math.cos(a),
            0.44,
            0.025,
            0.32,
            a,
          )
        }
        sign('風', x, 2.69, z - 3.44, 1.5, 1.5, 0, '#933429')
      }
    } else {
      if (name === 'Pumps') {
        // Water below the inspection grate, with the centre aisle left clear.
        for (const side of [-1, 1]) {
          const u = side * 2.49
          solid(0xac815d, u, 0.42, -1.56, 1.84, 0.84, 3.5)
          box(0x378990, u, 0.86, -1.56, 1.64, 0.06, 3.26)
          for (let j = -4; j <= 4; j++)
            box(wood, u, 0.94, -1.56 + j * 0.37, 1.82, 0.095, 0.075)
          post(teal, u, 2.45, -2.86, 0.56, 3.22, 0.56)
          for (let j = 0; j < 4; j++)
            post(brass, u, 1.15 + j * 0.85, -2.86, 0.69, 0.14, 0.69)
          for (let i = 0; i < 6; i++)
            box(
              accent,
              u,
              1.89,
              -2.46,
              0.082,
              1.04,
              0.1,
              0,
              0,
              (i * Math.PI) / 6,
            )
          part('post', brass, u, 1.89, -2.39, 0.22, 0.19, 0.22, 0, Math.PI / 2)
        }
        box(teal, 0, 3.8, -2.86, 5, 0.39, 0.39)
        sign('Water Reserve', 0, 2.64, -3.39, 3.15, 0.64)
      } else desk(x, z - 1)
      if (name === 'Stage') {
        solid(wood, 0, 0.32, -3, 5.8, 0.64, 1.28)
        for (const side of [-1, 1])
          for (let j = 0; j < 4; j++)
            post(
              j % 2 ? accent : 0x733634,
              side * (2.76 - 0.24 * j),
              2.35,
              -2.55,
              0.32,
              3.47,
              0.32,
            )
        box(brass, 0, 4, -2.52, 6.06, 0.15, 0.18)
      }
      if (name === 'Kazekage office') {
        solid(wood, x, 0.45, z - 2.36, 1.27, 0.86, 1.15)
        box(accent, x, 1.24, z - 2.9, 1.28, 1.4, 0.19)
        for (const side of [-1, 1]) {
          post(brass, x + side * 2.18, 1.6, z - 2.73, 0.12, 3.2, 0.12)
          box(accent, x + side * 2.18, 2.16, z - 2.73, 0.9, 1.87, 0.08)
          for (let m = 0; m < 5; m++)
            part(
              'post',
              linen,
              x + side * 0.79,
              1.08 + m * 0.13,
              z - 1,
              0.16,
              0.72,
              0.16,
              0,
              Math.PI / 2,
            )
        }
        sign('風', x, 2.89, z - 3.47, 1.09, 1.09, 0, '#933429')
      }
      if (name === 'Rookery') {
        for (let j = -2; j <= 2; j++) {
          const u = j * 1.22
          box(wood, u, 2, -2.94, 1.04, 1.36, 0.8)
          box(0x372932, u, 2, -2.5, 0.81, 1.12, 0.1)
          part('ball', linen, u, 1.83, -2.31, 0.6, 0.61, 0.52)
          part('ball', linen, u + 0.17, 2.14, -2.24, 0.33, 0.35, 0.34)
          part(
            'cone',
            brass,
            u + 0.32,
            2.12,
            -2.21,
            0.19,
            0.28,
            0.18,
            0,
            0,
            -1.42,
          )
        }
      }
      if (name === 'Training hall') {
        for (const side of [-1, 1])
          solid(wood, side * 2, 0.47, 2, 1.84, 0.89, 0.91)
        box(teal, 0, 2, -3.37, 4, 2, 0.17)
        for (let j = -2; j <= 2; j++)
          box(linen, 0, 2 + j * 0.22, -3.26, 2 - j * 0.4, 0.05, 0.04)
      }
      if (name === 'Joint assembly' || name === 'Armoury') {
        for (let i = 0; i < 7; i++) {
          const u = -3 + i * 0.99
          post(wood, u, 2.56, -2.89, 0.21, 2, 0.21)
          for (const d of [-1, 1])
            part('ball', brass, u, 2.56 + d * 0.83, -2.89, 0.4, 0.4, 0.4)
        }
      }
      if (name === 'Reception') attendant(x, z - 2)
      if (name === 'Nursery')
        for (let j = -2; j <= 2; j++)
          part('ball', 0x4b8d52, x + j * 0.53, 1.3, z - 1, 0.61, 1, 0.62)
      if (/Stage|assembly|Training/.test(name))
        for (const j of [-2, 2]) attendant(x + j, z - 2)
    }
  })
  k.finish()
  let x = 0,
    z = depth - 1.5
  const free = (u, v) =>
    Math.abs(u) < width - 0.48 &&
    Math.abs(v) < depth - 0.48 &&
    !walls.some(
      ([cx, cz, w, d]) => Math.abs(cx - u) < w && Math.abs(cz - v) < d,
    )
  return {
    scene,
    hero,
    level,
    a,
    free,
    get middle() {
      return hero && Math.abs(z) < 0.72 && Math.abs(x) < 0.85
    },
    get view() {
      return x < 0 ? 1.39 : -1.39
    },
    get stairs() {
      return hero && Math.abs(x) < 2 && z < -8
    },
    get label() {
      return hero && Math.abs(x) < 2.6
        ? level
          ? 'Upper gallery'
          : 'Main hall'
        : names[hero ? 2 * Math.floor((12 - z) / 8) + Number(x > 0) : 0]
    },
    move(camera, dx, dz) {
      if (free(x + dx, z)) x += dx
      if (free(x, z + dz)) z += dz
      camera.position.set(
        x,
        1.68 + (Math.abs(x) < 1.5 ? Math.max(0, -z - 9) * 0.39 : 0),
        z,
      )
    },
    dispose() {
      release(scene)
    },
  }
}
export function release(scene) {
  const assets = new Set()
  scene.traverse((m) => {
    if (m.isMesh) {
      if (m.isInstancedMesh) m.dispose()
      assets.add(m.geometry)
      assets.add(m.material)
      if (m.material.map) assets.add(m.material.map)
    }
  })
  for (const asset of assets) asset.dispose()
  scene.clear()
}
