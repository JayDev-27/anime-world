import { MeshStandardNodeMaterial } from 'three/webgpu'
import { color, geometry, tau } from './build.js'
import { leafGate } from './crossroads.js'
import { random } from './route.js'

const { x: cx, z: cz } = leafGate
const iron = 0x423939,
  cedar = 0x763e28,
  brass = 0xe1a453

// Radial courses share one indexed bed. The three perimeter samples form
// a worn chamfer on all four edges, down into the underlying street.
function paving(b) {
  const rng = random(7041)
  const p = [],
    idx = [],
    uv = [],
    rgb = []
  function course(inner, outer, count, phase, tone, metal = false) {
    const step = tau / count
    for (let i = 0; i < count; i++) {
      const a = step * (i + phase)
      const edge = metal ? 0.002 : 0.009 + rng() * 0.007
      const gap = edge / outer
      const h = metal ? 0.018 : 0.011 + rng() * 0.005
      const tint = color(tone, metal ? 1 : 0.78 + rng() * 0.36)
      const lip = outer === 4.78 ? outer - 0.13 * rng() ** 2 : outer
      const radii = metal ? [inner, outer] : [inner, inner + edge, lip - edge, lip]
      const n = Math.max(3, Math.ceil(step * outer * 5))
      for (let j = 0; j <= n + 2; j++) {
        const end = j === 0 || j === n + 2
        const theta =
          a + (end ? (j ? step - gap : gap) : 2 * gap + ((step - 4 * gap) * (j - 1)) / n)
        for (const [k, r] of radii.entries()) {
          const x = Math.cos(theta) * r,
            z = Math.sin(theta) * r
          const rim = !metal && (end || k === 0 || k === radii.length - 1)
          const foot = Math.hypot(x * 1.5, Math.abs(z) - 2.39)
          const shade =
            (rim ? 0.48 : 1) * (0.57 + 0.43 * Math.min(1, foot)) * (metal ? 1 : 0.92 + 0.16 * rng())
          const v = p.length / 3
          p.push(cx + x, rim ? -0.012 : h, cz + z)
          uv.push(x / 2, z / 2)
          rgb.push(tint.r * shade, tint.g * shade, tint.b * shade)
          if (j && k) {
            const prev = v - radii.length
            idx.push(prev - 1, v - 1, v, prev - 1, v, prev)
          }
        }
      }
    }
  }
  course(0.055, 0.86, 7, 0, 0x988877)
  course(0.86, 1.56, 13, 0.5, 0xbbaa94)
  course(1.56, 1.76, 24, 0, 0x625958)
  course(1.76, 2.48, 21, 0.5, 0xc9b698)
  course(2.48, 3.12, 28, 0, 0xada08a)
  course(3.12, 3.46, 36, 0.5, 0x595965)
  course(3.46, 4.1, 34, 0, 0xb9a991)
  course(4.1, 4.54, 43, 0.5, 0x918471)
  course(4.54, 4.78, 60, 0, 0x6c6660)
  const stone = new MeshStandardNodeMaterial({
    vertexColors: true,
    map: b.mat.rock.map,
    roughness: 0.93,
  })
  b.mesh(geometry(p, idx, uv, rgb), stone, false).name = 'Court flags'
  p.length = idx.length = uv.length = rgb.length = 0
  for (const r of [1.64, 3.16, 3.38]) {
    course(r, r + 0.036, 36, 0.5, 0xffb262, true)
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36,
      v = p.length / 3
    for (const [r, t] of [
      [3.206, 0],
      [3.288, 0.023],
      [3.37, 0],
      [3.288, -0.023],
    ]) {
      p.push(cx + r * Math.cos(a + t), 0.018, cz + r * Math.sin(a + t))
      rgb.push(1, 0.52, 0.18)
    }
    idx.push(v, v + 1, v + 2, v, v + 2, v + 3)
  }
  const copper = new MeshStandardNodeMaterial({
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.23,
    emissive: 0x482410,
  })
  b.mesh(geometry(p, idx, null, rgb), copper, false).name = 'Court copper'
}

export function gateCourt(b, lantern) {
  paving(b)
  const { box, beam, part } = b
  const rng = random(3139)
  function trailing(x, y, z) {
    for (let j = 0; j < 5; j++) {
      const X = x + j * 0.146,
        h = 0.28 + rng() * 0.78
      beam(0x435234, [X, y, z], [X + 0.132, y - h, z - 0.174], 0.016)
      part('runner', 'leaf', j % 2 ? 0x97b955 : 0x618b48, X, y, z, 0.6, h, 0.6)
    }
  }
  // The metal portal feet start 55 mm above the road. Sink the shoe
  // below grade and seat both the pillars and the projecting outer posts.
  for (const side of [-1, 1]) {
    const z = cz + side * 2.42
    box(0x514746, cx, 0.008, z, 1.43, 0.14, 1.49, 'rock')
    box(0x938674, cx, 0.084, z, 1.32, 0.064, 1.41, 'rock')
    for (const face of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const X = cx + face * (0.61 + rng() * 0.18),
          Z = z + side * (j * 0.16 - 0.34)
        const r = 0.11 + rng() * 0.22
        part('rock', 'rock', j % 2 ? 0x877460 : 0x554d45, X, 0.032, Z, r, r * 0.75, r * 1.21, j)
        if (j > 1)
          part('fern', 'leaf', j % 2 ? 0x799842 : 0x478252, X, 0.014, Z, r * 2, r * 1.7, r * 2, j)
        if (j === 5) part('bloom', 'leaf', 0xffcc89, X, 0.026, Z, 0.51, 0.53, 0.51, j)
      }
    }
  }
  // Small stones gather outside the worn perimeter in discontinuous arcs.
  // They sit below the sole shadow and share the existing pebble batch.
  for (let i = 0; i < 22; i++) {
    const a = rng() * tau
    for (let k = 0; k < 9; k++) {
      const theta = a + rng() * 0.17
      const r = 4.81 + 0.42 * rng() ** 2
      const d = 0.035 + 0.085 * rng()
      part(
        'rock',
        'rock',
        k % 3 ? 0x947961 : 0x594842,
        cx + r * Math.cos(theta),
        -0.004,
        cz + r * Math.sin(theta),
        d,
        0.047,
        d * 1.55,
        -theta,
      )
    }
  }
  // South wall. Recessed plaster bays behind a slatted timber dado.
  for (let i = 0; i < 6; i++) {
    const x = -9.2 - 2.54 * i
    box(cedar, x, 2.36, 53.39, 0.22, 4.72, 0.29, 'wood')
    box(iron, x, 0.44, 53.27, 0.37, 0.9, 0.42, 'rock')
    for (const y of [0.9, 3.89]) box(brass, x, y, 53.33, 0.26, 0.076, 0.36, 'metal')
    beam(cedar, [x, 3.45, 53.36], [x, 4.25, 52.58], 0.16, 'wood')
    box(cedar, x, 4.23, 52.98, 0.28, 0.22, 1.26, 'wood')
    if (i === 5) break
    const mid = x - 1.27
    box(0xefd1a0, mid, 2.94, 53.49, 2.36, 2.7, 0.105, 'plaster')
    box(iron, mid, 1.03, 53.45, 2.43, 1.42, 0.15, 'wood')
    for (let j = 0; j < 12; j++)
      box(
        j % 3 ? 0x835038 : 0x73412b,
        x - 0.225 - j * 0.19,
        1.04,
        53.36,
        0.175,
        1.24,
        0.092,
        'wood',
      )
    for (const y of [0.49, 1.66, 3.76, 4.13]) box(cedar, mid, y, 53.32, 2.45, 0.125, 0.18, 'wood')
    for (let j = 0; j < 3; j++)
      box(j % 2 ? 0x847566 : 0x71685f, x - 0.43 - j * 0.84, 0.2, 53.31, 0.83, 0.45, 0.39, 'rock')
    box(0x37565a, mid, 4.55, 52.92, 2.55, 0.18, 1.57, 'tile', 0, -0.28)
    box(iron, mid, 4.3, 52.2, 2.56, 0.16, 0.18, 'wood')
    for (let j = 0; j < 10; j++) {
      const X = x - j * 0.254
      beam(0x547376, [X, 4.43, 52.17], [X, 4.85, 53.64], 0.098)
      box(0xb78251, X, 4.22, 52.38, 0.088, 0.15, 0.4, 'wood')
    }
    if (i % 2 === 1) trailing(mid, 4.37, 52.15)
    for (let k = 0; k < 8; k++) {
      if (k === (i + 3) % 8 || (i % 2 && k < 2)) continue
      const X = x - 0.28 - k * 0.28
      part('fern', 'leaf', 0x76a44c, X, -0.026, 52.93, 0.74, 0.64 + rng(), 0.74, k)
      if (k % 3 === 0) part('bloom', 'leaf', 0xffce9b, X, -0.02, 52.85, 0.7, 0.87, 0.7, k)
    }
  }
  // North shop. Continue the existing tiled overhang and timber screens.
  for (let i = 0; i < 4; i++) {
    const x = -7.225 - i * 2.05
    box(cedar, x, 1.96, 40.49, 0.14, 3.32, 0.23, 'wood')
    box(iron, x, 0.41, 40.49, 0.23, 0.84, 0.29, 'rock')
    beam(cedar, [x, 3.03, 40.48], [x, 3.69, 41.11], 0.108, 'wood')
    if (i === 3) break
    const mid = x - 1.025
    for (let k = 0; k < 7; k++)
      box(0x9a5836, mid + (k - 3) * 0.238, 1.52, 40.535, 0.041, 1.56, 0.053, 'wood')
    box(cedar, mid, 2.18, 40.56, 1.8, 0.11, 0.12, 'wood')
    box(0x794830, mid, 0.78, 40.61, 1.75, 0.33, 0.4, 'wood')
    for (let k = -2; k <= 2; k++) {
      part('fern', 'leaf', 0x75a652, mid + k * 0.31, 0.93, 40.68, 0.49, 0.69, 0.46, k)
      if (k % 2) part('bloom', 'leaf', 0xffac98, mid + k * 0.31, 0.93, 40.71, 0.62, 0.81, 0.6, k)
    }
    if (i !== 1) trailing(mid - 0.22, 3.77, 41.21)
  }
  for (const [x, y, z, top] of [
    [-12.12, 3.02, 52.43, 4.43],
    [-16.82, 3.22, 52.43, 4.43],
    [-9.275, 2.93, 40.98, 3.72],
    [-13.375, 2.93, 40.98, 3.72],
  ]) {
    beam(iron, [x, top, z], [x, y + 0.38, z], 0.036)
    lantern(x, y, z, 1.23)
  }
}
