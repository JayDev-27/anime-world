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

// A whole tree is a single instance. The split tips of the lower boughs
// hang below the spine while the new growth points up to the light.
export function cypress() {
  const tree = new Faces()
  const rng = random(92831)
  const peak: V = [0, 1.04, 0]
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5,
      b = (tau * (i + 1)) / 5
    tree.triangle(
      [0.052 * Math.cos(a), 0, 0.052 * Math.sin(a)],
      [0.052 * Math.cos(b), 0, 0.052 * Math.sin(b)],
      peak,
      0x835851,
    )
  }
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4 + rng() * 0.44
    const t = i / 46
    const y = 0.26 + 0.73 * t
    const radius = (0.28 + rng() * 0.18) * (1 - t * 0.92) ** 0.83
    const x = radius * Math.cos(a),
      z = radius * Math.sin(a)
    const drop = radius * (0.22 + 0.19 * rng())
    const p = (out: number, across: number, down: number): V => [
      x * out - z * across,
      y - down * drop,
      z * out + x * across,
    ]
    const base = p(0, 0, -0.62),
      spine = p(0.65, 0, 0.19)
    const gain = 0.44 + t * 0.53 + rng() * 0.32
    const tip = p(1.03, 0, 0.68)
    for (const side of [-1, 1]) {
      const inner = p(0.36, 0.39 * side, 0.44)
      const wing = p(0.74, 0.24 * side, 0.84)
      const needles = p(0.86 + 0.1 * rng(), 0.42 * side, 1.36)
      tree.triangle(base, inner, spine, 0xb6e8ed, gain)
      tree.triangle(inner, wing, spine, 0xadd7d2, gain)
      tree.triangle(wing, tip, spine, 0xffe8b7, gain)
      tree.triangle(inner, needles, wing, 0xc3dfcb, gain * 0.82)
      tree.triangle(inner, p(0.51, 0.64 * side, 1.7), p(0.33, 0, 0.24), 0xb8cda6, gain)
    }
  }
  return tree.geometry()
}

// A foreshortened flowering bough frames the view over the pagoda. Each
// cluster, twig and bud belongs to the same buffer so they move together.
export function floweringBough() {
  const tree = new Faces()
  const rng = random(49018)
  const bark = 0x361e2c
  const petals = [0xe28b88, 0xffbdad, 0xffe3c0, 0xf58e8e, 0xd47784]
  const add = (a: V, x: number, y: number, z: number): V => [a[0] + x, a[1] + y, a[2] + z]
  function twig(a: V, b: V, base: number, tip: number) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const dx = -Math.sin(angle),
      dy = Math.cos(angle)
    const edge = (p: V, r: number, i: number) => {
      const c = Math.cos((i * tau) / 5)
      return add(p, dx * c * r, dy * c * r, r * Math.sin((i * tau) / 5))
    }
    for (let i = 0; i < 5; i++)
      tree.quad(
        edge(a, base, i),
        edge(a, base, i + 1),
        edge(b, tip, i + 1),
        edge(b, tip, i),
        bark,
        0.37 + 0.31 * i,
      )
  }
  function flower(p: V, size: number, light: number) {
    const colour = petals[Math.floor(rng() * petals.length)]
    const start = rng() * tau
    const tilt = 0.6 + rng() * 0.38
    for (let i = 0; i < 5; i++) {
      const a = start + (i * tau) / 5
      const x = Math.cos(a) * size,
        y = Math.sin(a) * size
      const at = (r: number, w: number) =>
        add(p, x * r + y * w, (y * r - x * w) * tilt, (x * r + y * w) * (1 - tilt) + w * w * size)
      const left = at(0.63, -0.48),
        right = at(0.63, 0.48)
      const u = at(1.03, -0.21),
        v = at(0.95, 0.21)
      tree.triangle(p, left, right, colour, 0.59 * light)
      tree.quad(left, u, v, right, colour, light * (0.87 + rng() * 0.26))
    }
    tree.triangle(
      add(p, size * 0.18, 0, 0.004),
      add(p, -size * 0.16, size * 0.24, 0.006),
      add(p, -size * 0.18, -size * 0.23, 0.006),
      0xffba58,
      light,
    )
  }
  function spray(b: V, size: number) {
    for (let j = 0; j < 14; j++) {
      const a = rng() * tau,
        r = size * (0.24 + 0.91 * rng())
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r
      const z = (rng() - 0.5) * size * 1.7
      const p = add(b, x, y, z)
      const light = (0.51 - 1.36 * y + z) * (0.42 + rng() * 0.62)
      if (j < 4) {
        const tip = add(b, x * 1.62, y * 1.5, z)
        const side = add(p, -y * 0.33, x * 0.33, 0.011)
        tree.triangle(b, side, tip, 0x453847, light * 1.25)
        tree.triangle(b, add(p, y * 0.28, -x * 0.28, 0), tip, 0x874549, light * 1.12)
      } else {
        flower(p, (0.018 + rng() * 0.031) * (0.6 + size * 3.6), light)
      }
    }
  }
  function fork(p: V, angle: number, length: number, thickness: number, branch: number) {
    const segments = branch ? 4 : 7
    let point = p
    for (let i = 0; i < segments; i++) {
      const t = (i + 1) / segments
      const heading = angle + 0.56 * (rng() - 0.5)
      const segment = length / segments
      const next = add(
        point,
        -Math.cos(heading) * segment,
        Math.sin(heading) * segment,
        segment * (rng() - 0.58) * 0.55,
      )
      const radius = (a: number) => 0.002 + thickness * (1 - 0.86 * a)
      twig(point, next, radius(t - 1 / segments), radius(t))
      if (branch < 2) {
        fork(
          next,
          angle + (i % 2 ? 1 : -1) * (0.44 + 0.95 * rng()),
          (0.66 + rng() * 0.48) * (branch ? 0.25 : 0.57),
          thickness * 0.31,
          branch + 1,
        )
      } else if (i > 0 && (i === 3 || rng() > 0.47)) spray(next, 0.044 + rng() * 0.115)
      point = next
    }
  }
  fork([0.18, -0.34, -0.06], 0.32, 2.17, 0.078, 0)
  return tree.geometry()
}

// Thin stone mouldings and ten brass settings follow the arch's voussoirs.
// The vine roots sit just above the outer rail, leaving the inner rail worn.
export function archInlay() {
  const face = new Faces()
  const rng = random(761)
  const at = (angle: number, radius: number, z: number): V => [
    radius * Math.cos(angle),
    4.5 + radius * Math.sin(angle),
    z,
  ]
  for (let i = 0; i < 21; i++) {
    const from = ((i + 0.041) * Math.PI) / 21
    const to = ((i + 0.959) * Math.PI) / 21
    const shade = 0.65 + rng() * 0.48
    for (const radius of [6.28, 7.35]) {
      const p = (w: number, z: number) => at(from, radius + w, z)
      const q = (w: number, z: number) => at(to, radius + w, z)
      face.quad(p(-0.105, 1.77), q(-0.105, 1.77), q(-0.063, 1.99), p(-0.063, 1.99), 0x352e3c, shade)
      face.quad(p(-0.063, 1.99), q(-0.063, 1.99), q(0.064, 1.99), p(0.064, 1.99), 0x595061, shade)
      face.quad(p(0.064, 1.99), q(0.064, 1.99), q(0.095, 1.79), p(0.095, 1.79), 0x99847b, shade)
      face.quad(p(-0.057, 2), q(-0.057, 2), q(-0.022, 2), p(-0.022, 2), 0xc99c5d, shade)
    }
    const a = (from + to) * 0.5
    const point = (u: number, v: number, z = 2) => at(a + u / 6.8, 6.805 + v, z)
    face.quad(point(-0.112, 0), point(0, -0.199), point(0.112, 0), point(0, 0.199), 0x382d33, shade)
    if (i % 2 === 0) continue
    face.quad(
      point(-0.055, 0, 2.02),
      point(0, -0.101, 2.02),
      point(0.055, 0, 2.02),
      point(0, 0.101, 2.02),
      0xf5b963,
      shade,
    )
    for (let j = 0; j < 22; j++) {
      const ring = (n: number, r: number) =>
        point(r * Math.cos((n * tau) / 22), r * Math.sin((n * tau) / 22))
      face.quad(
        ring(j, 0.226),
        ring(j, 0.26),
        ring(j + 1, 0.26),
        ring(j + 1, 0.226),
        0xba8444,
        shade * (0.91 + 0.32 * Math.cos((tau * j) / 22)),
      )
    }
  }
  return face.mesh(false)
}
