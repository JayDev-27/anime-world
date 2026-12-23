import * as T from 'three/webgpu'
import { petalWind } from '../../demon-slayer/maps/material-nodes.js'
import { random } from './route.js'

// Somei Yoshino in full bloom: a short fluted trunk with banded bark, limbs
// that leave low and spread flat, and umbels of notched five-petalled flowers
// on every twig before the leaves open. docs/sakura-study.md has the sources.
const V = (x, y, z) => new T.Vector3(x, y, z)
const flat = (a, r, h = 0) => V(Math.cos(a) * r, h, Math.sin(a) * r)
const golden = 2.39996
const bark = new T.Color(0x4a3531),
  pale = new T.Color(0x8a7468),
  moss = new T.Color(0x66733c),
  rose = new T.Color(0xd9577f),
  blush = new T.Color(0xf7b3c4),
  cream = new T.Color(0xfff1f1),
  bronze = new T.Color(0x9b5a3a)

// Outlines of one flower. The nearest cuts a notch into every petal tip.
const outlines = [
  { step: 20, reach: [0.3, 0.98, 0.9, 0.98], cup: 0.3 },
  { step: 10, reach: [0.42, 1], cup: 0.32 },
  { step: 5, reach: [0.9], cup: 0.34 },
]

/** One tree about five metres tall. Every level shares branches and hues. */
export function sakura(seed, level = 0) {
  const xyz = [],
    rgb = [],
    bend = [],
    uv = [],
    index = []
  const rng = random(seed)
  const vertex = (p, c, f = -1, u = 0, w = 0) => {
    xyz.push(p.x, p.y, p.z)
    rgb.push(c.r, c.g, c.b)
    bend.push(f)
    uv.push(u, w)
    return bend.length - 1
  }
  // A limb follows a curve, so bends stay round from below.
  function limb(points, r0, r1, sides, steps, flute = 0) {
    const curve = new T.CatmullRomCurve3(points)
    const U = V(0, 0, 1)
    let last = null
    for (let j = 0; j <= steps; j++) {
      const t = j / steps
      const p = curve.getPoint(t),
        w = curve.getTangent(t)
      const u = U.clone().addScaledVector(w, -U.dot(w)).normalize(),
        q = w.clone().cross(u)
      const band = 0.86 + 0.24 * rng()
      const ring = []
      for (let i = 0; i <= sides; i++) {
        const a = ((i % sides) / sides) * Math.PI * 2
        const d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(q, Math.sin(a))
        const r =
          T.MathUtils.lerp(r0, r1, t ** 0.8) *
          (1 + flute * (Math.sin(a * 5 + t * 3) * 0.7 + Math.sin(a * 3 - t * 4) * 0.5))
        const c = bark
          .clone()
          .lerp(pale, 0.34 * Math.max(0, Math.sin(a * 3 + j)) + 0.12 * rng())
          .lerp(moss, Math.max(0, d.y) * 0.42 * (r0 > 0.05 ? 1 : 0.2))
          .multiplyScalar(band)
        ring.push(vertex(p.clone().addScaledVector(d, r), c))
      }
      if (last)
        for (let i = 0; i < sides; i++)
          index.push(last[i], last[i + 1], ring[i], last[i + 1], ring[i + 1], ring[i])
      last = ring
    }
    return curve
  }
  const { step, reach, cup } = outlines[level]
  function flower(p, r, hue, face) {
    const u = V(0, 1, 0.01).cross(face).normalize(),
      w = face.clone().cross(u)
    const spin = rng() * 6.28
    const centre = vertex(p, rose.clone().lerp(hue, 0.25), 0.83)
    for (let j = 0; j < step; j++) {
      const a = (j / step) * Math.PI * 2,
        k = reach[j % reach.length]
      const lift = r * k * (cup + 0.1 * Math.cos(5 * a))
      vertex(
        p
          .clone()
          .addScaledVector(u, r * k * Math.sin(a + spin))
          .addScaledVector(w, r * k * Math.cos(a + spin))
          .addScaledVector(face, lift),
        hue,
        0.86,
        k * Math.sin(a),
        k * Math.cos(a),
      )
      index.push(centre, centre + 1 + j, centre + 1 + ((j + 1) % step))
    }
  }
  function leaf(p, a) {
    const tip = p.clone().add(flat(a, 0.085, 0.05)),
      mid = p.clone().lerp(tip, 0.45),
      side = flat(a + 1.57, 0.02)
    const k = vertex(p, bronze, 0.4)
    vertex(mid.clone().add(side), bronze.clone().lerp(moss, 0.4), 0.55)
    vertex(mid.clone().sub(side), bronze, 0.55)
    vertex(tip, bronze.clone().lerp(moss, 0.6), 0.7)
    index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
  }
  // Blossoms hang in umbels. The heart of the crown is deeper pink.
  function umbel(p, size) {
    const out = V(p.x, (p.y - 2.7) * 1.4, p.z)
    const open = Math.min(1, out.length() / 2.7)
    const lit = T.MathUtils.clamp((p.y - 2.3) / 2.4, 0, 1)
    const count = 5 + Math.floor(rng() * 3)
    const turn = rng() * 6.28
    // Fewer, larger flowers cover the same area far away.
    const shown = [count, 4, 3][level]
    for (let k = 0; k < count; k++) {
      const a = turn + k * golden,
        y = 1 - (2 * k + 1) / count
      const face = flat(a, Math.sqrt(1 - y * y), y * 0.8 + 0.12).normalize()
      const hue = rose
        .clone()
        .lerp(blush, 0.45 + 0.55 * open)
        .lerp(cream, 0.2 + 0.4 * lit * open + 0.28 * rng())
        .multiplyScalar(0.8 + 0.18 * open + 0.1 * rng())
      const r = (0.062 + 0.03 * rng()) * size
      if (k < shown)
        flower(
          p.clone().addScaledVector(face, 0.085 * size),
          level === 2 ? r * 1.62 : level ? r * 1.26 : r,
          hue,
          face,
        )
    }
    if (level === 0 && rng() < 0.3) leaf(p, rng() * 6.28)
  }

  const sides = [18, 12, 8][level]
  // Surface roots grip the ground around a flared foot.
  for (let i = 0; i < 9; i++) {
    const a = i * golden + rng() * 0.3,
      r = 0.62 + 0.42 * rng()
    limb(
      [
        flat(a, 0.1, 0.42),
        flat(a, 0.3, 0.13),
        flat(a + 0.12, r * 0.7, 0.015),
        flat(a + 0.2, r, -0.1),
      ],
      0.15,
      0.035,
      level ? 5 : 8,
      level ? 3 : 7,
    )
  }
  const lean = rng() * 6.28
  const fork = flat(lean, 0.16, 1.32)
  limb(
    [V(0, -0.3, 0), V(0, 0.12, 0), flat(lean + 2, 0.07, 0.62), fork],
    0.36,
    0.19,
    sides,
    [14, 7, 4][level],
    0.075,
  )
  const main = 9
  for (let i = 0; i < main; i++) {
    const a = lean + i * golden
    const rise = i ? 0.55 + 1.5 * ((i * 0.618) % 1) + 0.2 * rng() : 2.25
    const span = i ? 2.35 - 0.52 * rise + 0.45 * rng() : 0.5
    const start = fork.clone().add(flat(a, -0.04, -0.34 - 0.12 * rng()))
    const wide = limb(
      [
        start,
        fork.clone().add(flat(a, span * 0.3, rise * 0.42)),
        fork.clone().add(flat(a + 0.22, span * 0.68, rise * 0.86)),
        fork.clone().add(flat(a + 0.06, span, rise)),
      ],
      0.17 - i * 0.007,
      0.042,
      level ? 6 : 10,
      [11, 6, 4][level],
      0.03,
    )
    for (let j = 0; j < 8; j++) {
      const t = 0.3 + j * 0.1
      const from = wide.getPoint(t),
        b = a + (j % 2 ? 1 : -1) * (0.55 + 0.7 * rng())
      const length = 0.62 + 0.62 * rng()
      const lift = 0.16 + 0.62 * rng()
      const bough = limb(
        [
          from,
          from.clone().add(flat(b, length * 0.5, lift * 0.7)),
          from.clone().add(flat(b + 0.18, length, lift)),
        ],
        0.043,
        0.014,
        level ? 4 : 6,
        level === 0 ? 5 : 2,
      )
      for (let k = 0; k < 6; k++) {
        const bud = bough.getPoint(0.28 + k * 0.144),
          c = b + (k - 2.5) * 0.7 + rng()
        // Outer twigs arch over and weep a little.
        const reachOut = 0.3 + 0.3 * rng(),
          drop = k > 3 ? -0.16 - 0.34 * rng() : 0.2 * rng()
        const twig = limb(
          [
            bud,
            bud.clone().add(flat(c, reachOut * 0.6, 0.12)),
            bud.clone().add(flat(c, reachOut, drop)),
          ],
          0.012,
          0.004,
          3,
          level === 0 ? 3 : 1,
        )
        for (let n = 0; n < 3; n++) {
          const p = twig.getPoint(0.24 + n * 0.37)
          p.add(V((rng() - 0.5) * 0.13, (rng() - 0.35) * 0.14, (rng() - 0.5) * 0.13))
          umbel(p, 0.96 + 0.34 * rng())
        }
      }
    }
  }
  // Fallen petals gather under the crown.
  if (level < 2)
    for (let i = 0; i < (level ? 420 : 1100); i++) {
      const a = i * golden,
        p = flat(a + rng(), 0.3 + 2.7 * rng() ** 0.7, 0.014 + 0.012 * rng())
      const s = 0.019 + 0.012 * rng(),
        turn = rng() * 6.28
      const hue = blush
        .clone()
        .lerp(cream, rng() * 0.7)
        .multiplyScalar(0.92)
      const k = vertex(p.clone().add(flat(turn, s)), hue, 0.85, 1.4, 0)
      vertex(p.clone().add(flat(turn + 1.4, s * 0.62, 0.008)), hue, 0.85, 1.4, 0)
      vertex(p.clone().add(flat(turn + 3.1, s * 0.8)), hue, 0.85, 1.4, 0)
      vertex(p.clone().add(flat(turn - 1.4, s * 0.62, 0.01)), hue, 0.85, 1.4, 0)
      index.push(k, k + 2, k + 1, k, k + 3, k + 2)
    }
  const g = new T.BufferGeometry()
  for (const [name, data, n] of [
    ['position', xyz, 3],
    ['color', rgb, 3],
    ['bend', bend, 1],
    ['bloomUV', uv, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, n))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const seeds = [911, 377]
const near = 24 ** 2,
  middle = 74 ** 2
/**
 * Plant trees and keep the detail where the camera is.
 * @param {{x: number, y?: number, z: number, h: number}[]} sites
 */
export function cherryGrove(scene, sites) {
  const clock = { value: 0 },
    gust = { value: 0 }
  const material = new T.MeshLambertNodeMaterial({ vertexColors: true, side: T.DoubleSide })
  material.name = 'sakura'
  petalWind(material, { clock, gust })
  const used = seeds.slice(0, Math.min(seeds.length, sites.length))
  const levels = used.map((seed) => [0, 1, 2].map((level) => sakura(seed, level)))
  const object = new T.Object3D()
  const trees = sites.map(({ x, y = 0, z, h }, i) => {
    const kind = i % levels.length
    const mesh = new T.InstancedMesh(levels[kind][2], material, 1)
    mesh.name = 'sakura'
    object.position.set(x, y, z)
    object.rotation.y = i * golden + x
    object.scale.setScalar(h / 5)
    object.updateMatrix()
    mesh.setMatrixAt(0, object.matrix)
    mesh.geometry.computeBoundingSphere()
    mesh.computeBoundingSphere()
    mesh.boundingSphere.radius += 0.5
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return { mesh, kind, x, y, z, h }
  })
  // Loose petals ride the breeze below the closest crowns.
  const shape = new T.Shape()
  shape.moveTo(0, -0.5)
  shape.bezierCurveTo(0.42, -0.2, 0.46, 0.32, 0.16, 0.5)
  shape.lineTo(0, 0.36)
  shape.lineTo(-0.16, 0.5)
  shape.bezierCurveTo(-0.46, 0.32, -0.42, -0.2, 0, -0.5)
  const petal = new T.ShapeGeometry(shape, 5)
  const p = petal.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.55 * p.getX(i) ** 2 + 0.2 * p.getY(i) ** 2)
  petal.computeVertexNormals()
  const drift = new T.InstancedMesh(
    petal,
    new T.MeshLambertMaterial({ color: 0xffd3dc, side: T.DoubleSide, emissive: 0x3a1a20 }),
    sites.length ? 210 : 0,
  )
  drift.name = 'sakura-petals'
  drift.frustumCulled = false
  const tint = new T.Color()
  for (let i = 0; i < drift.count; i++)
    drift.setColorAt(i, tint.copy(blush).lerp(cream, (i * 0.37) % 1))
  scene.add(drift)
  const close = []
  return (time, eye, wind = 0.25) => {
    clock.value = time
    gust.value = wind
    close.length = 0
    for (const tree of trees) {
      const d = (eye.x - tree.x) ** 2 + (eye.y - tree.y - tree.h * 0.4) ** 2 + (eye.z - tree.z) ** 2
      const level = d < near ? 0 : d < middle ? 1 : 2
      const g = levels[tree.kind][level]
      if (tree.mesh.geometry !== g) tree.mesh.geometry = g
      if (d < 60 ** 2) close.push([d, tree])
    }
    close.sort((a, b) => a[0] - b[0])
    drift.visible = close.length > 0
    if (!drift.visible) return
    const hosts = Math.min(3, close.length)
    for (let i = 0; i < drift.count; i++) {
      const { x, y, z, h } = close[i % hosts][1]
      const speed = 0.48 + 0.34 * ((i * 0.618) % 1)
      const top = h * (0.5 + 0.34 * ((i * 0.281) % 1))
      const fall = (time * speed + i * 7.13) % (top + 1.2)
      const height = Math.max(0.03, top - fall)
      const age = fall / speed
      const a = i * golden,
        r = h * 0.6 * Math.sqrt((i * 0.753) % 1)
      const swing = height > 0.03 ? time * (1.3 + ((i * 0.41) % 1)) + i : i
      object.position.set(
        x + Math.cos(a) * r + age * (0.16 + 0.5 * wind) + 0.26 * Math.sin(swing),
        y + height,
        z + Math.sin(a) * r + age * 0.12 + 0.24 * Math.cos(swing * 0.8),
      )
      if (height > 0.03) object.rotation.set(swing * 1.2, swing * 0.7, Math.sin(swing) * 1.1)
      else object.rotation.set(-1.5, 0, i)
      object.scale.setScalar(0.085 + 0.03 * ((i * 0.77) % 1))
      object.updateMatrix()
      drift.setMatrixAt(i, object.matrix)
    }
    drift.instanceMatrix.needsUpdate = true
  }
}
