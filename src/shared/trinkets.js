import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { accessoryFit } from './accessory-fit.js'
import { scalps } from './hair.js'

// Small worn pieces in head bone space. The look's accessory colour tints the
// metal or cloth while glass, stitching and petals keep their own shade.
const pi = Math.PI
export function trinket(slot, kind, tint, fit = accessoryFit(scalps[slot], kind)) {
  if (kind === 'none') return null
  const s = scalps[slot]
  const main = new T.Color(tint)
  const parts = []
  function add(g, color, x = 0, y = 0, z = 0) {
    const p = (g.index ? g.toNonIndexed() : g).translate(x, y, z)
    for (const name of Object.keys(p.attributes))
      if (!['position', 'normal'].includes(name)) p.deleteAttribute(name)
    const c = color.isColor ? color : new T.Color(color)
    const a = new Float32Array(p.attributes.position.count * 3)
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
    p.setAttribute('color', new T.BufferAttribute(a, 3))
    parts.push(p)
  }
  const wire = (points, r, color = main, closed = false) =>
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          points.map((p) => new T.Vector3(...p)),
          closed,
        ),
        36,
        r,
        6,
        closed,
      ),
      color,
    )
  const eye = s.brow - (slot === 'male' ? 0.028 : 0.024),
    face = s.z + s.r[2] + 0.009
  if (kind === 'round' || kind === 'square') {
    for (const k of [-1, 1]) {
      const n = kind === 'round' ? 20 : 12
      wire(
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * 2 * pi,
            c = Math.cos(a),
            q = Math.sin(a)
          const box = kind === 'square' ? 0.62 : 1
          const u = 0.0252 * Math.sign(c) * Math.abs(c) ** box,
            v = (kind === 'square' ? 0.0174 : 0.0241) * Math.sign(q) * Math.abs(q) ** box
          const x = k * 0.0364 + u
          return [x, eye + v, face + 0.005 - x * x * 5]
        }),
        0.00125,
        main,
        true,
      )
      wire(
        [
          [k * 0.0615, eye, face - 0.014],
          [k * (s.r[0] + 0.009), eye + 0.006, s.z + 0.042],
          [k * (s.r[0] + 0.01), eye + 0.002, s.z + 0.002],
          [k * (s.r[0] + 0.007), eye - 0.014, s.z - 0.012],
        ],
        0.0013,
      )
    }
    wire(
      [
        [-0.011, eye + 0.003, face + 0.0045],
        [0, eye + 0.008, face + 0.009],
        [0.011, eye + 0.003, face + 0.0045],
      ],
      0.0012,
    )
  } else if (kind === 'headband') {
    const y = s.brow + 0.031
    const band = new T.CylinderGeometry(1, 1, 0.023, 48, 1, true)
    band.scale(fit.width, 1, fit.depth)
    const rim = band.clone().scale(0.985, 1.12, 0.985)
    add(band, main, 0, y, s.z)
    add(rim, main.clone().multiplyScalar(0.55), 0, y, s.z)
    for (const k of [-1, 1])
      wire(
        [
          [0, y, s.z - fit.depth],
          [k * 0.02, y - 0.03, s.z - fit.depth - 0.014],
          [k * 0.034, y - 0.085, s.z - fit.depth - 0.027],
        ],
        0.0055,
      )
    add(new T.SphereGeometry(0.0095, 12, 8), main, 0, y, s.z - fit.depth)
  } else if (kind === 'earrings') {
    for (const k of [-1, 1]) {
      const x = k * (s.r[0] + 0.006),
        y = eye - 0.027,
        z = s.z - 0.014
      wire([[k * 0.072, y, z], [x, y, z]], 0.0014)
      add(new T.SphereGeometry(0.0034, 12, 8), main, x, y, z)
      add(new T.TorusGeometry(0.0085, 0.0013, 8, 24).rotateY(pi / 2), main, x, y - 0.0105, z)
      add(new T.OctahedronGeometry(0.0046).scale(0.7, 1.35, 0.7), '#a8f3ec', x, y - 0.025, z)
    }
  } else if (kind === 'flower') {
    const at = [fit.temple - 0.012, s.brow + 0.034, s.z + 0.05]
    wire([[0.055, at[1], at[2]], [fit.temple, at[1], at[2]]], 0.003)
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3
      add(
        new T.SphereGeometry(0.0125, 12, 8)
          .scale(0.3, 1.05, 0.68)
          .translate(0, 0.0125, 0)
          .rotateZ(-0.36)
          .rotateX(a),
        main.clone().multiplyScalar(i % 2 ? 1 : 0.86),
        at[0] + 0.012,
        at[1],
        at[2],
      )
    }
    add(new T.SphereGeometry(0.0055, 12, 8), '#ffe08a', at[0] + 0.018, at[1], at[2])
    for (const r of [-0.8, 0.6])
      add(
        new T.SphereGeometry(0.012, 10, 6).scale(0.25, 0.45, 1.3).rotateX(r),
        '#4f8a55',
        at[0] + 0.007,
        at[1] - 0.012,
        at[2] - 0.012 * Math.sign(r),
      )
  } else if (kind === 'patch') {
    const x = 0.0364
    const pad = new T.SphereGeometry(1, 20, 12).scale(0.0286, 0.0252, 0.007)
    pad.rotateY(0.35)
    add(pad, main, x, eye, face + 0.001)
    wire(
      Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * 2 * pi
        return [
          s.r[0] * 1.1 * Math.sin(a),
          eye + 0.012 - 0.034 * Math.sin(a - 0.36),
          s.z + s.r[2] * 1.075 * Math.cos(a),
        ]
      }),
      0.0017,
      main,
      true,
    )
  } else if (kind === 'ears') {
    for (const k of [-1, 1])
      for (const inner of [0, 1]) {
        const g = new T.ConeGeometry(inner ? 0.0175 : 0.0265, inner ? 0.046 : 0.064, 18, 5)
        g.scale(1, 1, inner ? 0.3 : 0.48)
        g.rotateZ(-k * 0.34)
        add(
          g,
          inner ? '#f2b8b4' : main,
          k * 0.06,
          fit.ears[k < 0 ? 0 : 1] + 0.014 - inner * 0.005,
          s.z + 0.012 + inner * 0.0088,
        )
      }
  } else if (kind === 'halo') {
    const y = Math.max(0.259, fit.top + 0.037)
    add(new T.TorusGeometry(0.068, 0.0026, 8, 56).rotateX(pi / 2 - 0.14), main, 0, y, s.z)
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3
      add(
        new T.OctahedronGeometry(0.0085).scale(0.6, 1.35, 0.6),
        '#fff2bf',
        0.068 * Math.sin(a),
        y - 0.0095 * Math.cos(a),
        s.z + 0.068 * Math.cos(a),
      )
    }
  }
  const mesh = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: ['headband', 'patch', 'ears', 'flower'].includes(kind) ? 0.86 : 0.34,
      metalness: 0.05,
      side: T.DoubleSide,
    }),
  )
  for (const p of parts) p.dispose()
  mesh.name = 'Accessory'
  mesh.frustumCulled = false
  return mesh
}
