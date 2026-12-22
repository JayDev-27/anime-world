import * as T from 'three/webgpu'
import { random } from '../shared/math.js'

type V = [number, number, number]
const tau = Math.PI * 2

/** Paint small distant architectural details into a single static mesh. */
class Faces {
  private points: number[] = []
  private colours: number[] = []
  private tint = new T.Color()
  triangle(a: V, b: V, c: V, colour: number, gain = 1) {
    this.points.push(...a, ...b, ...c)
    const { r, g, b: blue } = this.tint.setHex(colour).multiplyScalar(gain)
    for (let i = 0; i < 3; i++) this.colours.push(r, g, blue)
  }
  quad(a: V, b: V, c: V, d: V, colour: number, gain = 1) {
    this.triangle(a, b, c, colour, gain)
    this.triangle(c, d, a, colour, gain)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colours, 3))
    g.computeVertexNormals()
    return g
  }
  mesh(lit = true) {
    const options = { side: T.DoubleSide, vertexColors: true }
    return new T.Mesh(
      this.geometry(),
      lit ? new T.MeshLambertMaterial(options) : new T.MeshBasicMaterial(options),
    )
  }
}

export function watchtower() {
  const root = new T.Group(),
    body = new Faces(),
    gold = new Faces()
  const timber = 0x723a38,
    vermilion = 0xd85331,
    gilt = 0xeeb754,
    plum = 0x412d43
  const point = (x: number, y: number, z: number, a: number): V => [
    x * Math.cos(a) + z * Math.sin(a),
    y,
    z * Math.cos(a) - x * Math.sin(a),
  ]
  // Each hip rises towards its corner. Battens run with the fall of the tiles.
  function beam(
    angle: number,
    x: number,
    z: number,
    w: number,
    h: number,
    y: number,
    colour: number,
  ) {
    const p = (i: number, j: number) => point(x + (i * w) / 2, y + (j * h) / 2, z, angle)
    body.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), colour)
  }
  for (let i = 0; i < 5; i++) {
    const s = 1.01 - i * 0.094,
      y = i * 1.51 - 0.06
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2
      const p = (x: number, h: number, d = 1.02) => point(x * s, y + h, d * s, a)
      body.quad(p(-1.04, -0.91), p(1.04, -0.91), p(1.04, 0.45), p(-1.04, 0.45), timber)
      for (const dx of [-0.65, 0, 0.65]) {
        const w = 0.226
        gold.quad(
          p(dx - w, -0.45, 1.03),
          p(dx + w, -0.45, 1.03),
          p(dx + w, 0.23, 1.03),
          p(dx - w, 0.23, 1.03),
          0xffce79,
          1.32,
        )
        beam(a, dx * s, 1.045 * s, 0.035 * s, 0.74, -0.11 + y, plum)
        beam(a, dx * s, 1.053 * s, 0.48 * s, 0.048, 0.03 + y, vermilion)
      }
      for (let j = -3; j <= 3; j++) {
        beam(a, s * (j / 3), 1.078 * s, 0.095 * s, 1.25, y - 0.2, vermilion)
        beam(a, s * (j / 2.4), 1.268 * s, 0.058 * s, 0.38, y - 0.55, timber)
      }
      for (const [offset, width, height, depth, tint] of [
        [-0.77, 2.74, 0.16, 1.37, plum],
        [-0.68, 2.73, 0.055, 1.37, gilt],
        [-0.41, 2.59, 0.07, 1.29, vermilion],
        [0.28, 2.31, 0.12, 1.16, timber],
        [0.38, 2.55, 0.06, 1.28, gilt],
      ])
        beam(a, 0, s * depth, s * width, height, y + offset, tint)
      const roof = (u: number, v: number, lift = 0) => {
        const d = 0.39 + v * 1.53
        const rise = 0.37 * Math.pow(Math.abs(u), 3) * v * v
        return p(u * d, 0.46 + 0.97 * (1 - v) ** 2 + rise + lift, d)
      }
      const count = 28
      for (let j = 0; j < count; j++) {
        const u = (j * 2) / count - 1,
          b = ((j + 1) * 2) / count - 1
        for (let k = 0; k < 6; k++) {
          const t = k / 6,
            n = (k + 1) / 6
          body.quad(
            roof(u, t),
            roof(b, t),
            roof(b, n),
            roof(u, n),
            j % 2 === 0 ? 0x324769 : 0x243a58,
            0.86 + 0.24 * (k % 2),
          )
          body.quad(
            roof(u, t, 0.008),
            roof(u + 0.012, t, 0.008),
            roof(u + 0.012, n, 0.008),
            roof(u, n, 0.008),
            0x7192ad,
          )
        }
        body.quad(roof(u, 1), roof(b, 1), roof(b, 1, -0.095), roof(u, 1, -0.095), plum)
        body.quad(roof(u, 1, 0.02), roof(b, 1, 0.02), roof(b, 1, -0.024), roof(u, 1, -0.024), gilt)
        body.quad(roof(u, 1, -0.095), roof(b, 1, -0.095), p(b, 0.26), p(u, 0.26), 0x602e31)
      }
      for (const sign of [-1, 1]) {
        const tip = p(sign * 2.12, 1.04, 2.12)
        gold.triangle(roof(sign, 1, 0.015), roof(sign * 0.89, 1, 0.027), tip, gilt)
        beam(a, sign * 1.78 * s, 1.8 * s, 0.026, 0.42, y + 0.48, timber)
        const x = sign * 1.78
        gold.quad(
          p(x, 0.55, 1.81),
          p(x + 0.082, 0.38, 1.81),
          p(x, 0.22, 1.81),
          p(x - 0.082, 0.38, 1.81),
          0xff9742,
          1.5,
        )
      }
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12
    const cone = (r: number, h: number, t = 0) => point(0, h, r, a + (tau * t) / 12)
    gold.triangle(cone(0.29, 7.33), cone(0.29, 7.33, 1), cone(0, 9.25), gilt)
    for (let k = 0; k < 5; k++) {
      const r = 0.33 - k * 0.042,
        h = 7.65 + k * 0.22
      gold.quad(cone(r, h), cone(r, h, 1), cone(0.05, h + 0.13, 1), cone(0.05, h + 0.13), 0xffda72)
    }
  }
  root.add(body.mesh(), gold.mesh(false))
  root.rotation.y = -0.36
  root.scale.setScalar(0.93)
  return root
}

// A curved leaf and two smaller opposing leaflets replace faceted beads on
// the hanging vines. Vertex colour keeps the undersides cool and the tips warm.
export function ivySprig() {
  const sprig = new Faces()
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      x = Math.cos(a),
      z = Math.sin(a)
    const h = i % 2 ? 0.08 : 0.58
    const centre: V = [0.25 * x, h - 0.08, 0.25 * z],
      tip: V = [x, h - 1.14, z]
    const rib: V = [0.61 * x, h - 0.46, 0.61 * z]
    for (const side of [-1, 1]) {
      const wing: V = [0.67 * x + 0.48 * z * side, h - 0.36, 0.67 * z - 0.48 * x * side]
      sprig.triangle(centre, wing, rib, 0xa9ceae)
      sprig.triangle(rib, wing, tip, 0xf6ffc1)
    }
  }
  return sprig.geometry()
}

export function swifts(scene: T.Scene) {
  const rng = random(118),
    wing = new Faces(),
    chest = new Faces()
  wing.triangle([0, 0, 0.05], [0.18, 0.058, 0.015], [0.35, 0, -0.042], 0x2f4270)
  wing.triangle([0.35, 0, -0.042], [0.21, 0.041, 0.07], [0, 0, 0.05], 0xeee6ce)
  wing.triangle([0.22, 0.046, 0.03], [0.35, 0, -0.042], [0.46, -0.07, -0.124], 0x313c6b)
  chest.triangle([0, 0.026, 0.18], [-0.065, -0.018, 0.012], [0, -0.036, -0.18], 0x38466a)
  chest.triangle([0, 0.026, 0.18], [0.065, -0.018, 0.012], [0, -0.036, -0.18], 0x38466a)
  const feather = wing.mesh(false),
    center = chest.mesh(false)
  const birds = Array.from({ length: 11 }, (_, i) => {
    const root = new T.Group(),
      left = feather.clone(),
      right = feather.clone()
    left.scale.x = -1
    root.add(left, right, center.clone())
    root.rotation.y = 0.6
    root.scale.setScalar(0.77 + rng() * 0.54)
    scene.add(root)
    return {
      root,
      left,
      right,
      offset: rng() * 0.9 + i * 0.78,
      drift: rng() * 5,
      side: i % 2 ? 1 : -1,
    }
  })
  return (t: number) => {
    for (const { root, left, right, offset, drift, side } of birds) {
      const phase = t * 0.069 + drift * 0.025
      const a = phase + offset * 0.024
      root.position.set(
        31 * Math.sin(a - 0.81),
        5.24 + drift * 0.41 + Math.sin(phase * 4.5 + drift) * 0.74 + offset * 0.155 * side,
        -44 + Math.cos(a) * 9 + offset * 0.6,
      )
      root.rotation.y = 1.1 + Math.sin(a) * 0.75
      root.rotation.z = Math.sin(t * 0.85 + offset) * 0.23
      const glide = T.MathUtils.smoothstep(Math.sin(t * 1.4 + drift), -0.68, 0.58)
      const flap = 0.19 + 0.76 * Math.sin(t * (8.2 + drift * 0.17) + offset * 9) * glide
      left.rotation.z = -flap
      right.rotation.z = flap
    }
  }
}

// Fold the crowns over a branch ridge. Paired tips break the contour in
// silhouette and darker undergrowth keeps the overlapping tiers distinct.
export function cypress() {
  const crown = new Faces()
  const rng = random(92831)
  for (let i = 0; i < 15; i++) {
    const angle = i * 2.4
    const t = i / 16
    const y = t - 0.5
    const radius = (0.68 + rng() * 0.49) * (1 - t * 0.83)
    const x = radius * Math.cos(angle),
      z = radius * Math.sin(angle)
    const base: V = [0, y + 0.25, 0],
      spine: V = [x * 0.62, y + 0.13, z * 0.62]
    const point: V = [x, y - 0.03 + t * 0.08, z]
    for (const side of [-1, 1]) {
      const wing: V = [0.57 * x - 0.45 * side * z, y + 0.023, 0.57 * z + 0.45 * side * x]
      const tip: V = [0.86 * x - 0.41 * side * z, y - 0.091, 0.86 * z + 0.41 * side * x]
      const gain = 0.67 + t * 0.37 + rng() * 0.21
      crown.triangle(base, wing, spine, 0xbee7da, gain)
      crown.triangle(wing, spine, point, 0xdff4c3, gain)
      crown.triangle(wing, tip, point, 0xe7ffce, gain)
    }
  }
  return crown.geometry()
}
