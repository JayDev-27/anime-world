import { Float32BufferAttribute } from 'three/webgpu'
import { geometry, tau } from './build.js'
import { random } from './route.js'
import {
  forestGrade,
  isPath,
  pathDistance,
  radius,
  roadside,
  southTrack,
  stream,
  trail,
  trees,
} from './exam-ground.js'

// A folded leaf has a highlighted spine and two independently shaded faces.
// The local Y coordinate also drives the shared leafWind material.
export function rosette() {
  const p = [],
    c = [],
    index = []
  const blades = []
  const rng = random(9823)
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4 + rng() * 0.27
    const dx = Math.cos(a),
      dz = Math.sin(a)
    const layer = j / 12
    const span = (0.79 - layer * 0.56) * (0.77 + 0.39 * rng())
    const height = (0.33 + layer * 0.4) * (0.7 + 0.4 * rng())
    const curl = 0.12 + rng() * 0.17
    const width = (0.091 + 0.059 * rng()) * (1 - 0.56 * layer)
    for (const t of [0, 0.35, 0.69, 1]) {
      const u = span * t,
        bend = Math.sin(Math.PI * t)
      const y = -0.04 + t * height + bend * curl
      const w = width * (0.024 + bend)
      const start = p.length / 3
      for (const side of [-1, 0, 1]) {
        const v = w * side + t * t * 0.09
        p.push(dx * u - dz * v, y - (side ? w * 0.29 : 0) + side * t * w * 0.21, dz * u + dx * v)
        // Feed the same serrated edge, midrib and vein TSL as the canopy.
        blades.push(side * (0.13 + 0.93 * bend), t, 1)
        const gain = (side === 0 ? 1.18 : side > 0 ? 0.86 : 0.69) * (0.14 + t * 0.86)
        c.push((0.24 + t * 0.57) * gain, gain, (0.62 - 0.26 * t) * gain)
      }
      if (t) for (const i of [start, start + 1]) index.push(i - 3, i - 2, i, i, i - 2, i + 1)
    }
  }
  return geometry(p, index, null, c).setAttribute('blade', new Float32BufferAttribute(blades, 3))
}

// Each flower and its two leaves share their stem's centreline. The head
// tilts outward, so the petals can be read from a low follow camera.
export function wildflowers() {
  const p = [],
    c = [],
    index = []
  const rng = random(9582)
  function point(x, y, z, r, g, b) {
    p.push(x, y, z)
    c.push(r, g, b)
    return p.length / 3 - 1
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a)
    const h = 0.41 + rng() * 0.31,
      reach = 0.1 + rng() * 0.19
    const x = dx * reach,
      z = dz * reach
    const at = (t, w, offset = 0) =>
      point(
        x * t - dz * w + dx * offset,
        h * t,
        z * t + dx * w + dz * offset,
        0.11 + 0.08 * t,
        0.36 + 0.22 * t,
        0.09,
      )
    const base = at(-0.07, -0.009)
    at(-0.07, 0.009)
    at(1, -0.005)
    at(1, 0.005)
    index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
    for (const side of [-1, 1]) {
      const t = 0.3 + side * 0.115
      const v = at(t, 0)
      at(t + 0.2, side * 0.076, -0.039)
      at(t + 0.29, side * 0.17, 0.023)
      at(t + 0.17, side * 0.081, 0.049)
      index.push(v, v + 1, v + 2, v, v + 2, v + 3)
    }
    const r = 0.065 + rng() * 0.043
    const tilt = 0.34 + rng() * 0.89
    const center = point(x, h, z, 1.35, 0.49, 0.035)
    for (let j = 0; j < 5; j++) {
      const angle = a + (j * tau) / 5
      const petal = (u, v, lift) => {
        const s = (Math.cos(angle) * u - Math.sin(angle) * v) * r
        const along = (Math.sin(angle) * u + Math.cos(angle) * v) * r
        const t = along * Math.cos(tilt) + lift * r * Math.sin(tilt)
        return point(
          x + dx * t - dz * s,
          h - along * Math.sin(tilt) + lift * r * Math.cos(tilt),
          z + dz * t + dx * s,
          1.14,
          0.52 + u * 0.62,
          0.32 + u * 0.78,
        )
      }
      const k = petal(0.68, -0.43, 0.24)
      petal(1, 0, 0.13)
      petal(0.68, 0.43, 0.24)
      index.push(center, k, k + 1, center, k + 1, k + 2)
    }
  }
  return geometry(p, index, null, c)
}

// Reuse the street's existing boxes. All coordinates refer to soil surfaces,
// not the ground. Keep each centre behind the lip and out of door clearances.
export function windowGardens(b, buildings) {
  const palette = [0xff8b8f, 0xffe1a1, 0xffbacb, 0xecdeff]
  function box(x, y, z, angle, length, seed) {
    const rng = random(seed)
    const tint = palette[Math.floor(rng() * palette.length)]
    const count = Math.ceil(length / 0.32)
    for (let i = 0; i < count; i++) {
      const t = ((i + 0.5) / count - 0.5) * length
      const X = x + Math.cos(angle) * t,
        Z = z + Math.sin(angle) * t
      b.part('fern', 'leaf', 0x94c877, X, y, Z, 0.46, 0.65 + rng() * 0.42, 0.47, rng() * tau)
      b.part(
        'bloom',
        'leaf',
        i === 0 ? 0xffefca : tint,
        X,
        y,
        Z,
        0.74,
        0.87 + rng() * 0.36,
        0.74,
        rng() * tau,
      )
    }
  }
  for (let i = -4; i <= 4; i++) {
    if (i === -2 || i === 1) continue
    for (const side of [-1, 1])
      for (const dz of [-3.52, 3.47])
        box(
          side * 4.65,
          0.559,
          9 * i + dz,
          Math.PI / 2,
          0.85,
          6403 + i * 71 + side + Math.round(dz),
        )
  }
  // Same side selection as frontages.js. The rounded verandas have no sill.
  for (const { x, z, w, d, market, round, height } of buildings) {
    if (!height || market || round || Math.abs(x + 55) > 50 || Math.abs(z - 35) > 34) continue
    const seed = Math.imul(x, 73856093) ^ Math.imul(z, 19349663)
    const side = random(seed)() > 0.5 ? 1 : -1
    box(x + side * w * 0.326, 0.885, z + d * 0.5 + 0.265, 0, w * 0.21, seed)
  }
  for (let i = 0; i < 13; i++) box(-61 - i * 0.67, 0.59, 38.14, 0, 0.62, 712 + i)
}

export function pathGardens(b) {
  const rng = random(8214)
  // Alternate drifts with open turf. Sample each rosette separately on
  // slopes so a patch does not float at its downhill edge.
  function patch(x, z, inner) {
    const tint = [0xffe0a4, 0xd7cbff, 0xffb3a1, 0xfff3d2][Math.floor(rng() * 4)]
    const angle = rng() * tau
    const count = 3 + Math.floor(rng() * 5)
    const inFlower = rng() < 0.78
    for (let i = 0; i < count; i++) {
      const a = angle + i * 2.4,
        r = 0.45 * Math.sqrt(i)
      const X = x + r * Math.cos(a),
        Z = z + r * Math.sin(a)
      if (inner ? isPath(X, Z) : pathDistance(X, Z) < 2.56 || radius(X, Z) < 105) continue
      const y = forestGrade(X, Z) - 0.041
      const size = 0.63 + rng() * 0.6
      b.part('fern', 'leaf', i % 2 ? 0x8dc064 : 0x64a775, X, y, Z, size, size, size, a)
      if (inFlower && i % 2 === 0)
        b.part(
          'bloom',
          'leaf',
          tint,
          X,
          y,
          Z,
          size * 0.84,
          size * (0.86 + 0.29 * rng()),
          size * 0.84,
          a,
        )
    }
  }
  for (const side of [-1, 1]) {
    for (let x = -280; x < 281; x += 5 + rng() * 6)
      patch(x, 69.5 + side * (2.81 + rng() * 2.31), false)
    for (let z = 58; z < 300; z += 6 + rng() * 6)
      patch(southTrack(z) + side * (2.76 + rng() * 2.43), z, false)
    for (let z = 87; z < 156; z += 5 + rng() * 5) patch(trail(z) + side * (5.36 + rng()), z, true)
  }
  for (const group of [roadside, trees])
    for (const { x, z, r } of group) {
      if (group === roadside && pathDistance(x, z) > 15) continue
      const azimuth = rng() * tau
      for (let k = 0; k < 3; k++) {
        const a = azimuth + 2.4 * k
        const X = x + Math.sin(a) * r * 1.72,
          Z = z + Math.cos(a) * r * 1.72
        if (
          group === roadside
            ? pathDistance(X, Z) < 2.9
            : isPath(X, Z) || Math.abs(Z - stream(X)) < 4.55
        )
          continue
        const size = 1.05 + rng() * 0.85
        b.part('fern', 'leaf', 0x639964, X, forestGrade(X, Z) - 0.056, Z, size, size, size, a)
      }
    }
}
