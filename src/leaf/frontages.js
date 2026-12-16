import * as T from 'three'
import { geometry } from './build.js'
import { random } from './route.js'

function laundry(b) {
  const p = [],
    uv = [],
    indices = []
  for (let j = 0; j <= 8; j++)
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        v = j / 8,
        n = p.length / 3
      p.push(u - 0.5, -v * (1 + 0.037 * Math.sin(11 * u)), 0.053 * Math.sin(19 * u) + 0.088 * v * v)
      uv.push(u, v)
      if (i && j) indices.push(n - 14, n - 1, n, n - 14, n, n - 13)
    }
  b.shapes.linen = geometry(p, indices, uv)
  const mat = (b.mat.linen = new T.MeshLambertMaterial({ map: b.mat.plaster.map, side: T.DoubleSide }))
  mat.onBeforeCompile = (s) => {
    s.uniforms.breeze = b.mat.breeze
    s.vertexShader =
      'uniform float breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.z+=uv.y*uv.y*.17*sin(uv.x*3.+instanceMatrix[3].x*2.+breeze*2.-uv.y);
    `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      diffuseColor.rgb*=1.-.29*step(.92,vMapUv.y)-.19*step(.965,vMapUv.y);
    `,
    )
  }
}

// Usable paths are defined by the district registry. Keep raised details
// above the street and the small ground-level fixtures flush with the wall.
export function frontages(b, buildings) {
  laundry(b)
  const { box, part, beam } = b
  const beamColor = 0x56352a,
    bronze = 0x646254,
    iron = 0x3c454b,
    wood = 0xa16a3b
  const fabrics = [0xefe6d6, 0x426277, 0xd39761, 0x852e2e, 0x539289, 0xe3d2a3]
  const foliage = [0x637731, 0x729134, 0x385e35, 0x749d54]
  for (const a of buildings) {
    if (!a.height || a.market) continue
    const { x, z, w, d, height: h } = a
    const front = z + d * 0.5
    const rng = random(Math.imul(x, 73856093) ^ Math.imul(z, 19349663))
    const sign = rng() > 0.5 ? 1 : -1
    const fabric = () => fabrics[Math.floor(rng() * fabrics.length)]
    const shade = () => foliage[Math.floor(rng() * foliage.length)]
    const line = (X, Y, Z, D, H) => part('pipe', 'metal', bronze, X, Y, Z, D, H, D)
    const post = x + sign * w * 0.459
    const pipeZ = front - (a.round ? d * 0.245 : 0)
    line(post, 0.49 * h, pipeZ + 0.19, 0.136, h * 0.98)
    for (let k = 0.76; k < h - 0.55; k += 2.42) line(post, k, pipeZ + 0.19, 0.196, 0.121)
    beam(bronze, [post, h - 0.28, pipeZ + 0.18], [post, h - 0.056, pipeZ + 0.55], 0.148, 'metal')
    if (a.round) {
      // Wrap a shallow veranda along a portion of the second course.
      const y = h / (Math.abs(x) < 68 || h > 12 ? 3 : 2) + 1.1
      const r = w * 0.5 + 0.44
      const start = rng() * 1.6 - 1.8
      for (let j = 0; j < 9; j++) {
        const angle = start + j * 0.192,
          dx = Math.sin(angle),
          dz = Math.cos(angle)
        const X = x + dx * r,
          Z = z + dz * r
        box(wood, X, y, Z, r * 0.2, 0.141, 1.32, 'wood', angle)
        box(beamColor, X + dx * 0.57, y + 0.47, Z + dz * 0.57, 0.063, 0.93, 0.063, 'wood', angle)
        for (const height of [0.31, 0.947])
          box(
            beamColor,
            X + dx * 0.57,
            y + height,
            Z + dz * 0.57,
            (r + 0.68) * 0.197,
            0.059,
            0.068,
            'wood',
            angle,
          )
        if (j % 3 === 0) part('bush', 'leaf', shade(), X, y + 0.17, Z, 0.49, 0.47, 0.49, angle)
      }
      continue
    }
    // Two street windows with independent shutters and stone plinths.
    for (const side of [-1, 1]) {
      const X = x + side * w * 0.326
      const windowWidth = w * 0.225
      box(beamColor, X, 1.82, front + 0.085, windowWidth + 0.16, 1.63, 0.174, 'wood')
      box(rng() < 0.5 ? 0x628184 : 0xbb9266, X, 1.82, front + 0.185, windowWidth, 1.39, 0.052, 'window')
      for (let j = -2; j <= 2; j++)
        box(wood, X + (j * windowWidth) / 5, 1.82, front + 0.239, 0.042, 1.49, 0.063, 'wood')
      for (const y of [1.35, 1.98, 2.48])
        box(wood, X, y, front + 0.23, windowWidth, 0.037, 0.077, 'wood')
      box(beamColor, X, 0.92, front + 0.24, windowWidth + 0.22, 0.11, 0.5, 'wood')
      if (side === sign) {
        box(wood, X, 0.75, front + 0.265, windowWidth, 0.296, 0.39, 'wood')
        for (let j = -3; j <= 3; j++) {
          const v = X + j * windowWidth * 0.136
          part(
            'bush',
            'leaf',
            shade(),
            v,
            0.896,
            front + 0.357,
            0.286,
            0.246 + rng() * 0.27,
            0.286,
            rng() * 6,
          )
          if (j % 2) part('ball', 'plain', fabric(), v, 1.116, front + 0.452, 0.112, 0.108, 0.107)
        }
      }
    }
    const y = h - 2.58
    const width = w * (0.36 + rng() * 0.286)
    const X = x - sign * (w - width) * 0.34
    const paint = rng() < 0.5 ? 0x80442e : 0x414a4f
    box(wood, X, y, front + 0.7, width, 0.187, 1.51, 'wood')
    for (const side of [-1, 1]) {
      const u = X + side * (width / 2 - 0.07)
      beam(beamColor, [u, y - 0.92, front + 0.19], [u, y - 0.08, front + 1.34], 0.107, 'wood')
      box(paint, u, y + 0.521, front + 0.81, 0.066, 0.972, 0.064, 'metal')
      box(paint, u, y + 0.99, front + 0.82, 0.065, 0.083, 1.31, 'metal')
    }
    for (let j = 0; j < Math.floor(width * 4); j++) {
      box(
        paint,
        X - width * 0.5 + j * 0.25 + 0.12,
        y + 0.523,
        front + 1.421,
        0.047,
        1.02,
        0.047,
        'metal',
      )
    }
    for (const lift of [0.213, 1.025])
      box(paint, X, y + lift, front + 1.421, width, 0.068, 0.121, 'metal')
    if (rng() > 0.49) {
      const linen = 1 + Math.floor(rng() * 3)
      for (let j = 0; j < linen; j++)
        part(
          'linen',
          'linen',
          fabric(),
          X + (j - (linen - 1) * 0.5) * 0.875,
          y + 1.041,
          front + 1.516,
          0.77,
          0.66 + rng() * 0.45,
          0.85,
        )
    } else {
      const X1 = X + sign * width * 0.31
      part('pipe', 'plaster', 0xac5842, X1, y + 0.302, front + 0.69, 0.52, 0.46, 0.52)
      part('bush', 'leaf', shade(), X1, y + 0.47, front + 0.69, 0.72, 1.35, 0.72)
    }
    // Ventilation ducts tucked under the opposite eave.
    const u = x + sign * w * 0.37
    box(0xc3b599, u, y + 0.05, front + 0.29, 1.01, 0.77, 0.52, 'metal')
    part('pipe', 'metal', iron, u, y + 0.05, front + 0.565, 0.61, 0.072, 0.61, 0, Math.PI / 2)
    for (let j = -3; j <= 3; j++)
      box(0xaaa896, u, y + 0.05 + j * 0.078, front + 0.621, 0.72, 0.034, 0.051, 'metal')
  }
}
