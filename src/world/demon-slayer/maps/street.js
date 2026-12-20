import * as T from 'three'
import { bridges, floor, ground, posts, river, lamps } from './route.js'

// Static joinery is baked once into a single indexed, vertex-coloured mesh.
// The paper, pools of lantern light and street furniture each cost one draw.
export function buildStreet(scene) {
  const stone = 0x777169,
    nightStone = 0x46413e,
    dark = 0x361f1b,
    bronze = 0x463734
  const gold = 0xd09a44,
    wood = 0x83402a,
    red = 0xba3c1d,
    vermilion = 0xe35829
  const cube = new T.BoxGeometry(),
    pillar = new T.CylinderGeometry(0.5, 0.53, 1, 16)
  const finial = new T.SphereGeometry(0.5, 10, 7)
  const cap = new T.CylinderGeometry(0.17, 0.71, 1, 4, 1, false, Math.PI / 4)
  const arch = new T.BoxGeometry(1, 1, 1, 24, 1, 1)
  const frame = new T.Object3D(),
    c = new T.Color(),
    p = new T.Vector3(),
    n = new T.Vector3()
  function batch(material, shadow) {
    const vertices = [],
      colors = [],
      normals = [],
      indices = []
    function add(shape, tint, x, y, z, w, h, d, rz = 0, ry = 0, curve = null) {
      frame.position.set(x, y, z)
      frame.rotation.set(0, ry, rz)
      frame.scale.set(w, h, d)
      frame.updateMatrix()
      c.set(tint)
      const first = vertices.length / 3
      const { position, normal } = shape.attributes
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i).applyMatrix4(frame.matrix)
        n.fromBufferAttribute(normal, i)
          .divide(frame.scale)
          .normalize()
          .applyQuaternion(frame.quaternion)
        if (curve) p.y += curve(p.x - x, p.z - z)
        vertices.push(p.x, p.y, p.z)
        normals.push(n.x, n.y, n.z)
        colors.push(c.r, c.g, c.b)
      }
      for (const i of shape.index.array) indices.push(first + i)
    }
    function finish() {
      const mesh = new T.Mesh(new T.BufferGeometry(), material)
      mesh.geometry.setIndex(indices)
      for (const [key, data] of Object.entries({
        position: vertices,
        normal: normals,
        color: colors,
      }))
        mesh.geometry.setAttribute(key, new T.Float32BufferAttribute(data, 3))
      mesh.castShadow = mesh.receiveShadow = shadow
      mesh.name = shadow ? 'Valley street joinery' : 'Lantern paper'
      scene.add(mesh)
    }
    return { add, finish }
  }
  const paper = new T.MeshBasicMaterial({ vertexColors: true })
  const stonework = batch(new T.MeshLambertMaterial({ vertexColors: true }), true)
  const light = batch(paper, false)
  const add = stonework.add
  const box = (...v) => add(cube, ...v)

  for (const z of bridges) {
    const x = river(z)
    const deck = (u) => floor(x + Math.max(-6.999, Math.min(6.999, u)), z)
    for (let i = 0; i < 56; i++) {
      const u = -7 + (i + 0.5) * 0.25
      const y = deck(u)
      box(
        [0xa7643d, 0x985734, 0x975032, 0xb77848, 0x98512e][i % 5],
        x + u,
        y - 0.072,
        z,
        0.247,
        0.144,
        4.04,
        Math.atan((-1.24 * u) / 49),
      )
      for (const s of [-1, 1]) add(pillar, bronze, x + u, y, z + s * 1.5, 0.035, 0.008, 0.035)
    }
    for (const s of [-1, 1]) {
      const v = z + s * 1.9
      add(arch, dark, x, -0.35, v, 14, 0.44, 0.25, 0, 0, deck)
      add(arch, wood, x, -0.63, v, 14, 0.16, 0.27, 0, 0, deck)
      for (const [height, width, tint] of [
        [0.21, 0.1, wood],
        [0.78, 0.07, red],
        [1, 0.14, red],
        [1.092, 0.06, dark],
      ])
        add(arch, tint, x, height, v, 14, width, width + 0.02, 0, 0, deck)
      for (let i = -16; i <= 16; i++) {
        const u = i * 0.43,
          y = deck(u),
          a = x + u
        if (i % 4) box(wood, a, y + 0.51, v, 0.05, 0.56, 0.05)
        else {
          box(red, a, y + 0.45, v, 0.17, 1.48, 0.17)
          box(bronze, a, y + 1.18, v, 0.213, 0.09, 0.213)
          add(pillar, gold, a, y + 1.25, v, 0.122, 0.068, 0.122)
          add(finial, bronze, a, y + 1.355, v, 0.195, 0.2, 0.195)
          if (i % 8 === 0) {
            box(nightStone, a, y - 1.1, v, 0.41, 2, 0.41)
            box(stone, a, y - 0.8, v, 0.56, 0.15, 0.56)
          }
        }
      }
    }
  }

  for (let i = 0; i < posts.length; i += 2) {
    const [left, z] = posts[i],
      right = posts[i + 1][0],
      w = right - left
    const y = Math.max(ground(left, z), ground(right, z))
    const flare = (u) => 0.39 * ((2 * u) / (w + 3.7)) ** 4
    for (const x of [left, right]) {
      const base = ground(x, z)
      add(pillar, stone, x, base + 0.03, z, 1.05, 0.61, 1.05)
      add(pillar, nightStone, x, base + 0.45, z, 0.88, 0.45, 0.88)
      add(pillar, red, x, (base + y) / 2 + 2.88, z, 0.64, 4.52 + y - base, 0.64)
      for (const h of [4.84, 5.02]) add(pillar, dark, x, y + h, z, 0.93, 0.17, 0.93)
      for (const h of [0.66, 0.75]) add(pillar, bronze, x, base + h, z, 0.77, 0.082, 0.77)
      add(pillar, gold, x, base + 0.8, z, 0.74, 0.026, 0.74)
    }
    for (const [h, extra, height, depth, tint] of [
      [5.12, 2.8, 0.22, 0.71, red],
      [5.34, 3.15, 0.31, 0.82, vermilion],
      [5.55, 3.7, 0.16, 0.98, dark],
      [5.65, 3.85, 0.055, 1.08, bronze],
    ])
      add(arch, tint, 0, y + h, z, w + extra, height, depth, 0, 0, flare)
    box(red, 0, y + 4, z, w + 2, 0.32, 0.36)
    box(vermilion, 0, y + 4.17, z, w + 2.1, 0.06, 0.4)
    box(dark, 0, y + 4.56, z, 0.92, 1.22, 0.48)
    for (const side of [-1, 1]) {
      box(gold, 0, y + 4.56, z + side * 0.251, 0.79, 1.08, 0.04)
      box(0x173335, 0, y + 4.56, z + side * 0.279, 0.7, 0.99, 0.032)
      box(gold, 0, y + 4.56, z + side * 0.31, 0.365, 0.365, 0.035, 0.785)
      box(dark, 0, y + 4.56, z + side * 0.34, 0.243, 0.243, 0.035, 0.785)
    }
    const sag = (u) => 0.46 * ((2 * u) / w) ** 2
    add(arch, 0xc59555, 0, y + 3.18, z, w, 0.09, 0.09, 0, 0, sag)
    for (let j = -3; j <= 3; j++) {
      const x = (j * w) / 8
      for (let k = 0; k < 4; k++)
        box(
          0xf9e9cb,
          x + 0.057 * (k % 2),
          y + 3.12 + sag(x) - 0.1 * k,
          z,
          0.114,
          0.167,
          0.022,
          k % 2 ? 0.54 : -0.54,
        )
    }
  }

  const positions = [],
    colors = [],
    indices = []
  // Follow the hillside instead of drawing a floating horizontal plane.
  function glow(x, z) {
    const start = positions.length / 3
    for (let i = 0; i <= 12; i++)
      for (let j = 0; j <= 12; j++) {
        const u = (i - 6) / 6,
          v = (j - 6) / 6
        const a = x + 2.35 * u,
          b = z + 2.35 * v
        const f = Math.max(0, 1 - Math.hypot(u, v)) ** 2
        positions.push(a, ground(a, b) + 0.054, b)
        colors.push(f, f * 0.41, f * 0.075)
        const k = start + i * 13 + j
        if (i && j) indices.push(k - 14, k - 13, k, k - 14, k, k - 1)
      }
  }
  function lantern(x, z) {
    const y = ground(x, z)
    glow(x, z)
    box(nightStone, x, y - 0.08, z, 0.63, 0.38, 0.63)
    box(stone, x, y + 0.15, z, 0.52, 0.14, 0.52)
    add(pillar, stone, x, y + 0.55, z, 0.31, 0.7, 0.31)
    for (const h of [0.26, 0.82]) add(pillar, nightStone, x, y + h, z, 0.385, 0.074, 0.385)
    box(stone, x, y + 0.93, z, 0.61, 0.128, 0.61)
    box(dark, x, y + 1.03, z, 0.47, 0.08, 0.47)
    light.add(cube, 0xffbc58, x, y + 1.308, z, 0.39, 0.485, 0.39)
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) box(dark, x + a * 0.206, y + 1.32, z + b * 0.206, 0.055, 0.53, 0.055)
      box(wood, x + a * 0.203, y + 1.31, z, 0.021, 0.49, 0.022)
      box(wood, x, y + 1.31, z + a * 0.203, 0.022, 0.49, 0.021)
    }
    for (const h of [1.135, 1.475]) box(wood, x, y + h, z, 0.423, 0.018, 0.423)
    box(dark, x, y + 1.575, z, 0.57, 0.079, 0.57)
    box(nightStone, x, y + 1.641, z, 0.76, 0.077, 0.76)
    add(cap, stone, x, y + 1.793, z, 0.74, 0.241, 0.74)
    add(finial, nightStone, x, y + 1.98, z, 0.149, 0.203, 0.149)
  }
  for (const [x, z] of lamps) lantern(x, z)
  // The pool path reads as successive stone treads. Keep the walking
  // surface within 4 cm of the route, including the dip at the water's edge.
  const shale = [0x80756c, 0x746a66, 0x615a59, 0x776f6a, 0x85817b]
  for (let i = 0; i < 16; i++) {
    const z = -28.2 - i * 0.37
    const count = i % 2 ? 5 : 4
    let left = 47.42
    for (let j = 0; j < count; j++) {
      const right =
        j === count - 1
          ? 50.58
          : 47.42 + (3.16 * (j + 1)) / count + 0.14 * Math.sin(j * 3.4 + i * 0.73)
      const x = (left + right) / 2,
        w = right - left - 0.018
      const h = ground(x, z) + 0.026 + 0.006 * Math.sin(i * 26 + j * 11)
      add(
        cube,
        shale[(i * 3 + j * 11) % 5],
        x,
        h - 0.074,
        z,
        w,
        0.148,
        0.351,
        0,
        0,
        (_, v) => v * 0.04,
      )
      box(0x998676, x, h + 0.004, z + 0.161, w, 0.009, 0.026)
      left = right
    }
  }

  function pathLight(x, z) {
    const base = ground(x, z)
    const h = base + 1.46
    glow(x, z)
    box(nightStone, x, base + 0.07, z, 0.33, 0.29, 0.33)
    box(dark, x, base + 0.72, z, 0.119, 1.28, 0.119)
    for (const y of [base + 0.26, base + 1.09]) {
      box(bronze, x, y, z, 0.146, 0.091, 0.146)
      box(gold, x, y + 0.045, z, 0.149, 0.012, 0.149)
    }
    box(wood, x, h - 0.235, z, 0.47, 0.065, 0.49)
    light.add(cube, 0xffce7e, x, h, z, 0.362, 0.419, 0.374)
    for (const side of [-1, 1]) {
      for (const edge of [-1, 1])
        box(dark, x + side * 0.189, h, z + edge * 0.189, 0.037, 0.46, 0.037)
      box(dark, x + side * 0.176, h + 0.281, z, 0.425, 0.056, 0.617, -side * 0.54)
      box(wood, x + side * 0.179, h + 0.249, z, 0.401, 0.035, 0.535, -side * 0.54)
      box(dark, x + side * 0.176, h - 0.01, z, 0.025, 0.023, 0.36)
      box(dark, x, h - 0.01, z + side * 0.179, 0.36, 0.023, 0.021)
      for (let j = -1; j <= 1; j++) box(wood, x + 0.09 * j, h, z + side * 0.189, 0.012, 0.43, 0.018)
    }
    box(bronze, x, h + 0.394, z, 0.061, 0.072, 0.661)
  }

  // Alternating cedar slats, horizontal lashings and capped end posts.
  // Break the rear wall in the middle so the bathhouse stays reachable.
  function screen(x, z, length, alongZ) {
    function plank(t, tint, y, w, h, d) {
      box(tint, x + (alongZ ? 0 : t), y, z + (alongZ ? t : 0), alongZ ? d : w, h, alongZ ? w : d)
    }
    const n = length * 6
    for (let i = 0; i < n; i++) {
      const tint = [0x713c26, 0x834e2c, 0x79452c, 0x854e31, 0x774630][i % 5]
      plank((i + 0.5) / 6, tint, 0.82, 0.16, 1.9, 0.071)
    }
    for (const y of [0.18, 1.27, 1.74]) plank(length / 2, dark, y, length + 0.18, 0.091, 0.14)
    for (let i = 0; i <= length; i += 1.5) {
      plank(i, wood, 0.9, 0.127, 1.98, 0.17)
      plank(i, bronze, 1.894, 0.157, 0.081, 0.2)
      for (const y of [0.18, 1.27])
        for (const dy of [-0.025, 0.025]) plank(i, 0xc59561, y + dy, 0.144, 0.022, 0.185)
    }
  }
  const boulder = finial.clone()
  const rockPoints = boulder.attributes.position
  for (let i = 0; i < rockPoints.count; i++) {
    const x = rockPoints.getX(i),
      y = rockPoints.getY(i),
      z = rockPoints.getZ(i)
    const k = 1 + 0.109 * Math.cos(x * 9 + y * 7) * Math.sin(z * 5 + y * 11)
    rockPoints.setXYZ(i, x * k, y * k, z * k)
  }
  boulder.computeVertexNormals()
  for (const side of [-1, 1]) {
    for (const z of [-28.6, -31.27, -33.98]) pathLight(49 + side * 1.82, z)
    screen(49 + side * 8, -43.5, 9, true)
    screen(side < 0 ? 41 : 51, -44, 6, false)
    for (let i = 0; i < 19; i++) {
      const a = 0.35 + 0.153 * i
      const x = 49 + side * 7 * Math.sin(a),
        z = -39 + 4.76 * Math.cos(a)
      const w = 1.55 + 0.41 * Math.cos(i * 53)
      add(
        boulder,
        shale[(i + 2) % 5],
        x,
        -0.13,
        z,
        w,
        1.34 + 0.67 * Math.sin(i * 1.69 + side),
        w * 0.94,
        0.13 * Math.cos(i),
        a,
      )
    }
    for (let i = 0; i < 11; i++) {
      const x = 49 + side * (2.28 + 0.3 * Math.sin(i * 2.52)),
        z = -28.43 - 0.519 * i
      add(
        boulder,
        shale[i % 5],
        x,
        0,
        z,
        0.74,
        0.32 + 0.31 * Math.sin(i) ** 2,
        0.96,
        0.14 * Math.cos(i),
        i,
      )
    }
  }
  boulder.dispose()
  stonework.finish()
  light.finish()
  for (const part of [cube, pillar, finial, cap, arch]) part.dispose()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  const pools = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
    fog: false,
  })
  scene.add(new T.Mesh(geometry, pools))
  return (t, night) => {
    const flicker = 1 + 0.024 * Math.sin(t * 3) + 0.016 * Math.sin(t * 8)
    paper.color.setScalar((0.84 + night * 1.14) * flicker)
    pools.opacity = night * 0.75 * flicker
  }
}
