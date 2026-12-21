import { shrineClearing } from './shrine.js'
import * as T from 'three'
import { buildings, ground, lamps, trail } from './route.js'

// Tapered grass ribbons with a darker root and a pale, wind-driven tip.
export function verge(scene) {
  const points = [],
    colors = [],
    bends = [],
    indices = []
  let seed = 59131
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const tint = new T.Color()
  function blade(x, y, z, a, h, width, lean, light) {
    if (shrineClearing(x, z, 0.15)) return
    const dx = Math.sin(a),
      dz = Math.cos(a)
    const start = bends.length
    for (let i = 0; i < 3; i++) {
      const u = i / 2
      for (const side of [-1, 1]) {
        const w = side * width * (1 - 0.94 * u)
        points.push(x + dx * lean * u * u + dz * w, y + h * u, z + dz * lean * u * u - dx * w)
        colors.push(
          tint.r * (0.33 + u * light),
          tint.g * (0.42 + u * light),
          tint.b * (0.37 + u * light),
        )
        bends.push(h * u * u)
      }
    }
    for (let j = start; j < start + 4; j += 2) indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
  }
  function tuft(x, z, h) {
    const y = ground(x, z) - 0.018
    const hue = 0.16 + 0.09 * random()
    for (let i = 0; i < 15; i++) {
      const angle = i * 2.4 + random() * 0.5
      tint.setHSL(hue + 0.018 * random(), 0.46, 0.31 + 0.13 * random())
      blade(
        x + 0.067 * Math.sin(angle),
        y,
        z + 0.067 * Math.cos(angle),
        angle,
        h * (0.48 + 0.58 * random()),
        0.012 + 0.016 * random(),
        0.06 + 0.2 * random(),
        0.67 + 0.68 * random(),
      )
    }
    if (random() < 0.26) {
      tint.set(0xd6aa57)
      const a = random() * 6
      blade(x, y, z, a, h * 1.32, 0.009, 0.09, 1.2)
      tint.set(0xffdfa1)
      blade(
        x + 0.09 * Math.sin(a),
        y + h * 1.32,
        z + 0.09 * Math.cos(a),
        a,
        h * 0.38,
        0.034,
        0.065,
        1.1,
      )
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 148; i++) {
      const z = -44 + random() * 90
      const x = side * (4.16 + random() * 0.65)
      if (side < 0 && Math.abs(z - 43) < 2.15) continue
      if (Math.abs(z) < 2.5 || Math.abs(z + 28) < 2.6) continue
      if (
        buildings.some(
          (b) => Math.sign(b.x) === side && Math.abs(b.x) < 14 && Math.abs(z - b.z) < 1.56,
        )
      )
        continue
      for (let j = 0; j < 4; j++)
        tuft(x + random() * 0.32, z + random() * 0.54, 0.14 + 0.27 * random())
    }
    for (let i = 0; i < 154; i++) {
      const z = 53 + random() * 58
      tuft(trail(z) + side * (1.48 + random() * 1.85), z, 0.21 + 0.44 * random())
    }
  }
  for (const [x, z] of lamps) {
    if (Math.abs(x) !== 3.88) continue
    for (let i = 0; i < 11; i++)
      tuft(x + 0.46 * Math.cos(i * 2.4), z + 0.48 * Math.sin(i * 2.4), 0.12 + 0.12 * random())
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('bend', new T.Float32BufferAttribute(bends, 1))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const wind = { value: new T.Vector2() }
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind
    shader.vertexShader =
      'attribute float bend; uniform vec2 wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float gust=sin(wind.x*2.3+position.z*1.8+position.x*.6);
      transformed.x+=bend*(.08+.18*wind.y)*gust;
      transformed.z+=bend*.053*cos(3.*wind.x-position.x);
    `,
      )
  }
  const mesh = new T.Mesh(geometry, material)
  mesh.receiveShadow = true
  mesh.name = 'Valley verge'
  scene.add(mesh)
  return (t, night, player, storm) => {
    wind.value.set(t, storm)
    mesh.visible = Math.abs(player.x) < 46 && player.z < 143 && player.z > -77
  }
}
