import * as T from 'three/webgpu'
import { skins } from './surface-nodes.js'

// Collects walls, roofs and carvings into one mesh. Surface coordinates are
// metres along each face, which the materials turn into stones and slates.
const v = () => new T.Vector3()
const tint = new T.Color()
export class Kit {
  constructor() {
    this.xyz = []
    this.uv = []
    this.rgb = []
    this.skin = []
    this.normal = []
    this.m = new T.Matrix4()
    this.stack = []
  }
  /** Work inside a turned and moved frame. */
  at(x, y, z, yaw, draw, rx = 0, rz = 0) {
    this.stack.push(this.m)
    this.m = this.m
      .clone()
      .multiply(
        new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, yaw, rz, 'YXZ')).setPosition(x, y, z),
      )
    draw(this)
    this.m = this.stack.pop()
    return this
  }
  corner(p, n, u, w, skin, c) {
    this.xyz.push(p.x, p.y, p.z)
    this.normal.push(n.x, n.y, n.z)
    this.uv.push(u, w)
    this.rgb.push(c.r, c.g, c.b)
    this.skin.push(skin)
  }
  /** A flat face, listed counter-clockwise. The first edge is its base. */
  face(skin, color, points, shift = 0) {
    const c = tint.set(color)
    const p = points.map((q) =>
      v()
        .set(...q)
        .applyMatrix4(this.m),
    )
    const a = v().subVectors(p[1], p[0]),
      b = v().subVectors(p.at(-1), p[0])
    const n = v().crossVectors(a, b).normalize()
    const along = a.clone().normalize(),
      up = v().crossVectors(n, along)
    const at = p.map((q) => {
      const d = v().subVectors(q, p[0])
      return [d.dot(along) + shift, d.dot(up)]
    })
    for (let i = 1; i + 1 < p.length; i++)
      for (const k of [0, i, i + 1]) this.corner(p[k], n, ...at[k], skins[skin], c)
    return this
  }
  box(skin, color, x, y, z, w, h, d, { yaw = 0, rx = 0, rz = 0, base = false } = {}) {
    // Boxes stand on y, centred over x and z.
    return this.at(
      x,
      y,
      z,
      yaw,
      () => {
        const a = w / 2,
          b = d / 2
        const s = x * 1.7 + z * 0.9
        const up = h > w * 1.6 && skin === 'timber'
        const side = (p) => this.face(skin, color, up ? [p[1], p[2], p[3], p[0]] : p, s)
        side([
          [-a, 0, b],
          [a, 0, b],
          [a, h, b],
          [-a, h, b],
        ])
        side([
          [a, 0, -b],
          [-a, 0, -b],
          [-a, h, -b],
          [a, h, -b],
        ])
        side([
          [a, 0, b],
          [a, 0, -b],
          [a, h, -b],
          [a, h, b],
        ])
        side([
          [-a, 0, -b],
          [-a, 0, b],
          [-a, h, b],
          [-a, h, -b],
        ])
        this.face(
          skin,
          color,
          [
            [-a, h, b],
            [a, h, b],
            [a, h, -b],
            [-a, h, -b],
          ],
          s,
        )
        if (base)
          this.face(
            skin,
            color,
            [
              [-a, 0, -b],
              [a, 0, -b],
              [a, 0, b],
              [-a, 0, b],
            ],
            s,
          )
      },
      rx,
      rz,
    )
  }
  /** Round walls, columns, cones and rims from a side profile [[radius, y]]. */
  lathe(
    skin,
    color,
    x,
    y,
    z,
    profile,
    n = 24,
    { from = 0, to = Math.PI * 2, inside = false } = {},
  ) {
    const c = tint.set(color)
    const side = inside ? -1 : 1
    this.at(x, y, z, 0, () => {
      const spin = new T.Matrix3().getNormalMatrix(this.m)
      let rise = 0
      for (let j = 0; j + 1 < profile.length; j++) {
        const [r0, y0] = profile[j],
          [r1, y1] = profile[j + 1]
        const step = Math.hypot(r1 - r0, y1 - y0)
        if (step < 1e-5) continue
        const out = (y1 - y0) / step,
          lift = (r0 - r1) / step
        const wide = Math.max(r0, r1)
        for (let i = 0; i < n; i++) {
          const a = from + ((to - from) * i) / n,
            b = from + ((to - from) * (i + 1)) / n
          const list = [
            [a, r0, y0, rise],
            [b, r0, y0, rise],
            [b, r1, y1, rise + step],
            [a, r1, y1, rise + step],
          ]
          for (const k of inside ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
            const [t, r, h, w] = list[k]
            const p = v()
              .set(Math.sin(t) * r, h, Math.cos(t) * r)
              .applyMatrix4(this.m)
            const q = v()
              .set(Math.sin(t) * out * side, lift * side, Math.cos(t) * out * side)
              .applyMatrix3(spin)
              .normalize()
            this.corner(p, q, t * wide, w, skins[skin], c)
          }
        }
        rise += step
      }
    })
    return this
  }
  /** Any ready shape. Surface coordinates come from its own position. */
  shape(skin, color, geometry, x, y, z, scale = [1, 1, 1], turn = [0, 0, 0]) {
    const c = tint.set(color).clone()
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const m = this.m
      .clone()
      .multiply(
        new T.Matrix4().compose(
          v().set(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler(...turn)),
          v().set(...scale),
        ),
      )
    const spin = new T.Matrix3().getNormalMatrix(m)
    const { position, normal, color: own } = g.attributes
    for (let i = 0; i < position.count; i++) {
      const p = v().fromBufferAttribute(position, i).applyMatrix4(m),
        n = v().fromBufferAttribute(normal, i).applyMatrix3(spin).normalize()
      const flat = Math.abs(n.y) > 0.7
      if (own) c.fromBufferAttribute(own, i)
      this.corner(
        p,
        n,
        flat ? p.x : p.x * Math.abs(n.z) + p.z * Math.abs(n.x),
        flat ? p.z : p.y,
        skins[skin],
        c,
      )
    }
    if (g !== geometry) g.dispose()
    geometry.dispose()
    return this
  }
  /** A gabled roof along x. `eave` hangs over the walls below. */
  gable(
    skin,
    color,
    x,
    y,
    z,
    w,
    d,
    h,
    { eave = 0.45, end = 0.35, thick = 0.14, wall, wallSkin = 'plaster', yaw = 0, trim } = {},
  ) {
    return this.at(x, y, z, yaw, () => {
      const a = w / 2 + end,
        b = d / 2,
        drop = (eave * h) / b
      for (const s of [-1, 1]) {
        const low = [b + eave, -drop],
          top = [0, h]
        const q = (u, [o, i], lift) => [u * s, i + lift, o * s]
        this.face(skin, color, [
          q(-a, low, thick),
          q(a, low, thick),
          q(a, top, thick),
          q(-a, top, thick),
        ])
        this.face('timber', trim ?? 0x3c2a20, [
          q(a, low, 0),
          q(-a, low, 0),
          q(-a, top, 0),
          q(a, top, 0),
        ])
        this.face('timber', trim ?? 0x3c2a20, [
          q(-a, low, 0),
          q(a, low, 0),
          q(a, low, thick),
          q(-a, low, thick),
        ])
        for (const e of [-1, 1]) {
          const list = [
            q(a * e, low, 0),
            q(a * e, top, 0),
            q(a * e, top, thick),
            q(a * e, low, thick),
          ]
          this.face('timber', trim ?? 0x3c2a20, e > 0 ? list : list.reverse())
        }
        if (wall !== undefined) {
          const g = w / 2
          this.face(wallSkin, wall, [
            [s * g, 0, s * b],
            [s * g, 0, -s * b],
            [s * g, h, 0],
          ])
        }
      }
      this.box(skin, color, 0, h + thick - 0.05, 0, a * 2, 0.13, 0.26)
    })
  }
  /** Four slopes meeting in a ridge or a point. */
  hip(skin, color, x, y, z, w, d, h, { eave = 0.4, ridge = Math.max(0, w - d) } = {}) {
    return this.at(x, y, z, 0, () => {
      const a = w / 2 + eave,
        b = d / 2 + eave,
        r = ridge / 2
      this.face(skin, color, [
        [-a, 0, b],
        [a, 0, b],
        [r, h, 0],
        [-r, h, 0],
      ])
      this.face(skin, color, [
        [a, 0, -b],
        [-a, 0, -b],
        [-r, h, 0],
        [r, h, 0],
      ])
      this.face(skin, color, [
        [a, 0, b],
        [a, 0, -b],
        [r, h, 0],
      ])
      this.face(skin, color, [
        [-a, 0, -b],
        [-a, 0, b],
        [-r, h, 0],
      ])
      this.face('timber', 0x3c2a20, [
        [-a, 0, -b],
        [a, 0, -b],
        [a, 0, b],
        [-a, 0, b],
      ])
    })
  }
  /** Battlements along x, from -w/2 to w/2. */
  crenels(skin, color, x, y, z, w, d, { yaw = 0, tooth = 0.9, h = 0.95 } = {}) {
    return this.at(x, y, z, yaw, () => {
      const n = Math.max(1, Math.round(w / (tooth * 1.75)))
      for (let i = 0; i < n; i++)
        this.box(skin, color, ((i + 0.5) / n - 0.5) * w, 0, 0, tooth, h, d)
    })
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normal, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('skin', new T.Float32BufferAttribute(this.skin, 1))
    g.computeBoundingSphere()
    return g
  }
}
