import * as T from 'three/webgpu'
import { soulSkins } from './nodes.js'

// Pure-3D Japanese architectural kit for Soul Society.
// Builds curved irimoya roofs, karahafu gables, dougong bracket clusters,
// shōji lattice walls, battered ishigaki plinths, tile-coped compound walls,
// yakuimon gates, tōrō stone lanterns, moon bridges and roofed wells.

const { sin, cos, PI, hypot, max } = Math
const v = () => new T.Vector3()
const tint = new T.Color()

export class SoulKit {
  constructor() {
    this.xyz = []
    this.uv = []
    this.rgb = []
    this.skin = []
    this.normal = []
    this.m = new T.Matrix4()
    this.stack = []
  }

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

  corner(p, n, u, w, skinId, c) {
    this.xyz.push(p.x, p.y, p.z)
    this.normal.push(n.x, n.y, n.z)
    this.uv.push(u, w)
    this.rgb.push(c.r, c.g, c.b)
    this.skin.push(skinId)
  }

  /** Flat convex polygon face listed counter-clockwise. First edge defines UV u-axis. */
  face(skin, color, points, shift = 0, vShift = 0) {
    const c = tint.set(color)
    const skinId = soulSkins[skin] ?? 0
    const p = points.map((q) => v().set(q[0], q[1], q[2]).applyMatrix4(this.m))
    const a = v().subVectors(p[1], p[0])
    const b = v().subVectors(p[p.length - 1], p[0])
    const n = v().crossVectors(a, b)
    if (n.lengthSq() < 1e-8) return this
    n.normalize()
    const along = a.normalize()
    const up = v().crossVectors(n, along)
    const uvAt = p.map((q) => {
      const d = v().subVectors(q, p[0])
      return [d.dot(along) + shift, d.dot(up) + vShift]
    })
    for (let i = 1; i + 1 < p.length; i++)
      for (const k of [0, i, i + 1]) this.corner(p[k], n, uvAt[k][0], uvAt[k][1], skinId, c)
    return this
  }

  /** Oriented quad with explicit smooth normals and metre UVs. */
  quad(skin, color, p0, p1, p2, p3, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    const c = tint.set(color)
    const skinId = soulSkins[skin] ?? 0
    const pts = [p0, p1, p2, p3].map((q) => v().set(q[0], q[1], q[2]).applyMatrix4(this.m))
    const a = v().subVectors(pts[1], pts[0])
    const b = v().subVectors(pts[3], pts[0])
    const n = v().crossVectors(a, b)
    if (n.lengthSq() < 1e-8) return this
    n.normalize()
    const uvs = [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ]
    for (const k of [0, 1, 2, 0, 2, 3]) this.corner(pts[k], n, uvs[k][0], uvs[k][1], skinId, c)
    return this
  }

  /** Box resting on y, centred on (x, z). */
  box(skin, color, x, y, z, w, h, d, { yaw = 0, rx = 0, rz = 0, base = false } = {}) {
    return this.at(
      x,
      y,
      z,
      yaw,
      () => {
        const a = w / 2,
          b = d / 2
        const s = x * 0.73 + z * 0.41
        const vertical = h > w * 1.4 && (skin === 'timber' || skin === 'lacquer')
        const side = (pts) =>
          this.face(skin, color, vertical ? [pts[1], pts[2], pts[3], pts[0]] : pts, s)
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

  /** Tapered frustum / battered masonry block resting on y. */
  frustum(skin, color, x, y, z, w0, d0, w1, d1, h, { yaw = 0, topFace = true, base = false } = {}) {
    return this.at(x, y, z, yaw, () => {
      const a0 = w0 / 2,
        b0 = d0 / 2,
        a1 = w1 / 2,
        b1 = d1 / 2
      this.face(skin, color, [
        [-a0, 0, b0],
        [a0, 0, b0],
        [a1, h, b1],
        [-a1, h, b1],
      ])
      this.face(skin, color, [
        [a0, 0, -b0],
        [-a0, 0, -b0],
        [-a1, h, -b1],
        [a1, h, -b1],
      ])
      this.face(skin, color, [
        [a0, 0, b0],
        [a0, 0, -b0],
        [a1, h, -b1],
        [a1, h, b1],
      ])
      this.face(skin, color, [
        [-a0, 0, -b0],
        [-a0, 0, b0],
        [-a1, h, b1],
        [-a1, h, -b1],
      ])
      if (topFace)
        this.face(skin, color, [
          [-a1, h, b1],
          [a1, h, b1],
          [a1, h, -b1],
          [-a1, h, -b1],
        ])
      if (base)
        this.face(skin, color, [
          [-a0, 0, -b0],
          [a0, 0, -b0],
          [a0, 0, b0],
          [-a0, 0, b0],
        ])
    })
  }

  /** Lathe profile [[r, y], ...] with clean radial metre UVs. */
  lathe(skin, color, x, y, z, profile, n = 28, { from = 0, to = PI * 2, inside = false } = {}) {
    const c = tint.set(color)
    const skinId = soulSkins[skin] ?? 0
    const side = inside ? -1 : 1
    this.at(x, y, z, 0, () => {
      const spin = new T.Matrix3().getNormalMatrix(this.m)
      let rise = 0
      for (let j = 0; j + 1 < profile.length; j++) {
        const [r0, y0] = profile[j],
          [r1, y1] = profile[j + 1]
        const step = hypot(r1 - r0, y1 - y0)
        if (step < 1e-5) continue
        const out = (y1 - y0) / step
        const lift = (r0 - r1) / step
        const wide = max(r0, r1, 0.25)
        for (let i = 0; i < n; i++) {
          const a = from + ((to - from) * i) / n
          const b = from + ((to - from) * (i + 1)) / n
          const list = [
            [a, r0, y0, rise],
            [b, r0, y0, rise],
            [b, r1, y1, rise + step],
            [a, r1, y1, rise + step],
          ]
          for (const k of inside ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
            const [t, r, h, w] = list[k]
            const p = v()
              .set(sin(t) * r, h, cos(t) * r)
              .applyMatrix4(this.m)
            const q = v()
              .set(sin(t) * out * side, lift * side, cos(t) * out * side)
              .applyMatrix3(spin)
              .normalize()
            this.corner(p, q, t * wide, w, skinId, c)
          }
        }
        rise += step
      }
    })
    return this
  }

  /** Arbitrary Three.js BufferGeometry transformed into the kit with world-space UVs. */
  shape(skin, color, geometry, x, y, z, scale = [1, 1, 1], turn = [0, 0, 0]) {
    const c = tint.set(color).clone()
    const skinId = soulSkins[skin] ?? 0
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const m = this.m
      .clone()
      .multiply(
        new T.Matrix4().compose(
          v().set(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler(turn[0], turn[1], turn[2])),
          v().set(scale[0], scale[1], scale[2]),
        ),
      )
    const spin = new T.Matrix3().getNormalMatrix(m)
    const { position, normal, color: own } = g.attributes
    for (let i = 0; i < position.count; i++) {
      const p = v().fromBufferAttribute(position, i).applyMatrix4(m)
      const n = v().fromBufferAttribute(normal, i).applyMatrix3(spin).normalize()
      const flat = Math.abs(n.y) > 0.7
      if (own) c.fromBufferAttribute(own, i)
      this.corner(
        p,
        n,
        flat ? p.x : p.x * Math.abs(n.z) + p.z * Math.abs(n.x),
        flat ? p.z : p.y,
        skinId,
        c,
      )
    }
    if (g !== geometry) g.dispose()
    geometry.dispose()
    return this
  }

  /**
   * Curved upturned Japanese hip-and-gable roof (irimoya-zukuri / curved hip).
   * Features concave slope curve, upturned corner eaves, thick ridge beam,
   * hip ridges, onigawara end tiles, fascia trim, and exposed rafter tails.
   */
  curvedRoof(
    tileSkin,
    tileColor,
    x,
    y,
    z,
    w,
    d,
    h,
    {
      eave = 1.6,
      lift = 0.65,
      curve = 0.28,
      ridge = max(0, w - d * 0.85),
      yaw = 0,
      trim = 0x3b2a20,
      finial = 0xc9a14a,
      rafters = true,
      steps = 5,
      gableEnd = false,
      plaster = 0xf4efe2,
    } = {},
  ) {
    return this.at(x, y, z, yaw, () => {
      const a = w / 2 + eave
      const b = d / 2 + eave
      const rHalf = ridge / 2
      const thick = 0.22
      // Evaluate a roof point at slope fraction t in [0..1] (0 = eave, 1 = ridge)
      // and horizontal fraction s in [-1..1]. Corners curl upward gracefully!
      const evalFrontBack = (s, t, sideZ) => {
        const hw = rHalf * t + a * (1 - t)
        const px = s * hw
        const pz = sideZ * b * (1 - t)
        const edgeCurl = Math.pow(Math.abs(s), 2.4) * (1 - t) * lift
        const concave = h * (Math.pow(t, 1 + curve * 1.15))
        const py = concave + edgeCurl
        return [px, py, pz]
      }
      const evalSide = (s, t, sideX) => {
        const hd = b * (1 - t)
        const pz = s * hd
        const px = sideX * (rHalf * t + a * (1 - t))
        const edgeCurl = Math.pow(Math.abs(s), 2.4) * (1 - t) * lift
        const concave = h * Math.pow(t, 1 + curve * 1.15)
        return [px, concave + edgeCurl, pz]
      }

      const segU = 6
      for (const sideZ of [1, -1]) {
        for (let j = 0; j < steps; j++) {
          const t0 = j / steps,
            t1 = (j + 1) / steps
          for (let i = 0; i < segU; i++) {
            const s0 = -1 + (2 * i) / segU
            const s1 = -1 + (2 * (i + 1)) / segU
            const p00 = evalFrontBack(s0, t0, sideZ)
            const p10 = evalFrontBack(s1, t0, sideZ)
            const p11 = evalFrontBack(s1, t1, sideZ)
            const p01 = evalFrontBack(s0, t1, sideZ)
            const u0 = s0 * a,
              u1 = s1 * a
            const v0 = t0 * hypot(b, h),
              v1 = t1 * hypot(b, h)
            // Top tile surface
            if (sideZ > 0) this.quad(tileSkin, tileColor, p00, p10, p11, p01, u0, v0, u1, v1)
            else this.quad(tileSkin, tileColor, p10, p00, p01, p11, u0, v0, u1, v1)
            // Dark timber underside soffit
            const b00 = [p00[0], p00[1] - thick, p00[2]]
            const b10 = [p10[0], p10[1] - thick, p10[2]]
            const b11 = [p11[0], p11[1] - thick, p11[2]]
            const b01 = [p01[0], p01[1] - thick, p01[2]]
            if (sideZ > 0) this.quad('timber', trim, b10, b00, b01, b11, u0, v0, u1, v1)
            else this.quad('timber', trim, b00, b10, b11, b01, u0, v0, u1, v1)
            // Eave fascia lip
            if (j === 0) {
              if (sideZ > 0) this.quad('timber', trim, b00, b10, p10, p00, u0, 0, u1, thick)
              else this.quad('timber', trim, b10, b00, p00, p10, u0, 0, u1, thick)
            }
          }
        }
      }

      // Hip sides (with optional white-plaster upper gable triangle for irimoya silhouette)
      for (const sideX of [1, -1]) {
        const gFrac = gableEnd ? 0.52 : 1.0
        for (let j = 0; j < steps; j++) {
          const t0 = (j / steps) * gFrac
          const t1 = ((j + 1) / steps) * gFrac
          for (let i = 0; i < 4; i++) {
            const s0 = -1 + (2 * i) / 4
            const s1 = -1 + (2 * (i + 1)) / 4
            const p00 = evalSide(s0, t0, sideX)
            const p10 = evalSide(s1, t0, sideX)
            const p11 = evalSide(s1, t1, sideX)
            const p01 = evalSide(s0, t1, sideX)
            const u0 = s0 * b,
              u1 = s1 * b
            const v0 = t0 * hypot(b, h),
              v1 = t1 * hypot(b, h)
            if (sideX > 0) this.quad(tileSkin, tileColor, p10, p00, p01, p11, u0, v0, u1, v1)
            else this.quad(tileSkin, tileColor, p00, p10, p11, p01, u0, v0, u1, v1)
            const b00 = [p00[0], p00[1] - thick, p00[2]]
            const b10 = [p10[0], p10[1] - thick, p10[2]]
            const b11 = [p11[0], p11[1] - thick, p11[2]]
            const b01 = [p01[0], p01[1] - thick, p01[2]]
            if (sideX > 0) this.quad('timber', trim, b00, b10, b11, b01, u0, v0, u1, v1)
            else this.quad('timber', trim, b10, b00, b01, b11, u0, v0, u1, v1)
            if (j === 0) {
              if (sideX > 0) this.quad('timber', trim, b10, b00, p00, p10, u0, 0, u1, thick)
              else this.quad('timber', trim, b00, b10, p10, p00, u0, 0, u1, thick)
            }
          }
        }
        if (gableEnd) {
          const gl = evalSide(-1, gFrac - 0.04, sideX)
          const gr = evalSide(1, gFrac - 0.04, sideX)
          const top = [sideX * (rHalf + 0.08), h + 0.08, 0]
          const gp = sideX > 0 ? [gr, gl, top] : [gl, gr, top]
          this.face('shikkui', plaster, gp)
          // Solid inner backing ridge wall so sky never leaks through any gable angle
          this.box(
            'shikkui',
            plaster,
            sideX * (rHalf - 0.25),
            gl[1] - 0.2,
            0,
            0.9,
            max(0.5, h - gl[1] + 0.15),
            Math.abs(gr[2] - gl[2]) * 0.82,
          )
          // Triangular bargeboard rafters framing the irimoya gable
          for (const end of [gl, gr]) {
            const dx = top[0] - end[0],
              dy = top[1] - end[1],
              dz = top[2] - end[2]
            const len = hypot(dx, dy, dz)
            this.box(
              'timber',
              trim,
              (top[0] + end[0]) / 2,
              (top[1] + end[1]) / 2,
              (top[2] + end[2]) / 2,
              0.36,
              0.42,
              len + 0.4,
              {
                yaw: Math.atan2(dx, dz),
                rx: -Math.asin(dy / max(0.01, len)),
              },
            )
          }
          // Vertical decorative lattice slat inside gable
          this.box('timber', trim, sideX * (rHalf + 0.12), gl[1] + 0.05, 0, 0.22, h - gl[1], 0.28)
        }
      }

      // Main ridge beam (mune) scaled proportionally to the roof span
      const fs = Math.min(1.0, Math.max(0.28, Math.min(w, d) / 10))
      const rLen = max(0.6, ridge + 0.7 * fs)
      this.box(tileSkin, tileColor, 0, h - 0.1 * fs, 0, rLen, 0.56 * fs, 0.66 * fs)
      this.box('bronze', finial, 0, h + 0.42 * fs, 0, rLen + 0.08, 0.12 * fs, 0.34 * fs)
      for (const sx of [-1, 1]) {
        const ex = sx * (rLen / 2 + 0.06 * fs)
        this.box('bronze', finial, ex, h - 0.04 * fs, 0, 0.48 * fs, 0.88 * fs, 0.74 * fs)
        this.box('bronze', finial, ex + sx * 0.14 * fs, h + 0.76 * fs, 0, 0.26 * fs, 0.42 * fs, 0.26 * fs)
      }

      // Corner hip ridges running along the four upturned diagonals
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          for (let j = 0; j < 4; j++) {
            const t0 = j / 4,
              t1 = (j + 1) / 4
            const p0 = evalFrontBack(sx, t0, sz)
            const p1 = evalFrontBack(sx, t1, sz)
            const dx = p1[0] - p0[0],
              dy = p1[1] - p0[1],
              dz = p1[2] - p0[2]
            const len = hypot(dx, dy, dz)
            this.box(
              tileSkin,
              tileColor,
              (p0[0] + p1[0]) / 2,
              (p0[1] + p1[1]) / 2 - 0.05,
              (p0[2] + p1[2]) / 2,
              0.38,
              0.38,
              len + 0.2,
              {
                yaw: Math.atan2(dx, dz),
                rx: -Math.asin(dy / max(0.01, len)),
              },
            )
          }
          // Corner eave ornament
          const tip = evalFrontBack(sx, 0, sz)
          this.box('bronze', finial, tip[0], tip[1] - 0.04, tip[2], 0.34, 0.34, 0.34)
        }

      // Exposed rafter tails lining front & back eaves
      if (rafters && eave >= 0.7) {
        const count = max(3, Math.min(22, Math.floor((a * 2) / 1.45)))
        for (const sz of [1, -1])
          for (let i = 0; i <= count; i++) {
            const s = -0.94 + (1.88 * i) / count
            const ep = evalFrontBack(s, 0.04, sz)
            this.box('timber', trim, ep[0], ep[1] - 0.32, ep[2] - sz * 0.25, 0.16, 0.18, 0.72)
          }
      }
    })
  }

  /** Stepped traditional timber bracket cluster (tokyō / dougong) under wide eaves. */
  bracketRow(x, y, z, span, yaw = 0, { count = 5, out = 0.8, color = 0x4a3324 } = {}) {
    return this.at(x, y, z, yaw, () => {
      for (let i = 0; i < count; i++) {
        const px = count === 1 ? 0 : ((i / (count - 1)) - 0.5) * span
        this.box('timber', color, px, 0, out * 0.22, 0.34, 0.28, out * 0.7)
        this.box('timber', color, px, 0.26, out * 0.44, 0.58, 0.24, out * 0.95)
        this.box('timber', color, px, 0.48, out * 0.62, 0.82, 0.22, out * 1.15)
      }
    })
  }

  /** Bell-curved Japanese entrance gable porch (karahafu). */
  karahafu(tileSkin, tileColor, x, y, z, w, depth, h, { yaw = 0, trim = 0x3c291d, gold = 0xc9a14a } = {}) {
    return this.at(x, y, z, yaw, () => {
      const segs = 10
      const prof = (s) => h * Math.pow(Math.cos((s * PI) / 2), 1.45) * (1 + 0.18 * sin(s * PI * 2) * s)
      for (let i = 0; i < segs; i++) {
        const s0 = -1 + (2 * i) / segs
        const s1 = -1 + (2 * (i + 1)) / segs
        const x0 = (s0 * w) / 2,
          x1 = (s1 * w) / 2
        const y0 = prof(s0),
          y1 = prof(s1)
        this.quad(tileSkin, tileColor, [x0, y0, depth], [x1, y1, depth], [x1, y1, 0], [x0, y0, 0], x0, 0, x1, depth)
        this.quad('timber', trim, [x1, y1 - 0.16, depth], [x0, y0 - 0.16, depth], [x0, y0 - 0.16, 0], [x1, y1 - 0.16, 0])
        this.quad('timber', trim, [x0, y0 - 0.18, depth], [x1, y1 - 0.18, depth], [x1, y1, depth], [x0, y0, depth])
      }
      // Ornamental gilded ridge pendant (gegyo)
      this.box('bronze', gold, 0, prof(0) - 0.65, depth - 0.08, 0.55, 0.72, 0.24)
      this.box('bronze', gold, 0, prof(0) - 0.02, depth / 2, 0.42, 0.34, depth + 0.2)
    })
  }

  /** Traditional battered Japanese stone plinth (ishigaki) with stepped cap. */
  ishigaki(x, y, z, w, d, h, { yaw = 0, stone = 0xd7d2c6, cap = 0xe8e3d6, batter = 0.75 } = {}) {
    return this.at(x, y, z, yaw, () => {
      this.frustum('mikage', stone, 0, 0, 0, w + batter * 2, d + batter * 2, w, d, h)
      this.box('mikage', cap, 0, h, 0, w + 0.35, 0.28, d + 0.35)
    })
  }

  /** Recessed paneled wall bay featuring timber posts, beams, wainscot & shōji panes. */
  facadeBay(x, y, z, w, h, yaw = 0, {
    plaster = 0xf4efe2,
    wood = 0x4c3424,
    shojiCol = 0xf3ead4,
    posts = 4,
    hasShoji = true,
    wainscot = true,
  } = {}) {
    return this.at(x, y, z, yaw, () => {
      // Base sill beam
      this.box('timber', wood, 0, 0, 0.08, w, 0.26, 0.28)
      // Top tie-beam (nageshi)
      this.box('timber', wood, 0, h - 0.32, 0.08, w, 0.32, 0.3)
      // Mid rail separating wainscot / shōji / transom
      if (wainscot) {
        this.box('yakisugi', 0x3b312a, 0, 0.26, 0.02, w - 0.1, h * 0.28, 0.12)
        this.box('timber', wood, 0, h * 0.28 + 0.24, 0.09, w, 0.2, 0.26)
      }
      const shojiBot = wainscot ? h * 0.28 + 0.44 : 0.26
      const shojiTop = h - 0.85
      if (hasShoji && shojiTop > shojiBot + 0.5) {
        this.box('shoji', shojiCol, 0, shojiBot, -0.02, w - 0.25, shojiTop - shojiBot, 0.1)
        this.box('timber', wood, 0, shojiTop, 0.09, w, 0.18, 0.24)
        this.box('shoji', shojiCol, 0, shojiTop + 0.18, 0.0, w - 0.3, h - 0.32 - (shojiTop + 0.18), 0.08)
      } else {
        this.box('shikkui', plaster, 0, shojiBot, 0.0, w - 0.1, h - 0.32 - shojiBot, 0.12)
      }
      // Vertical structural posts (hashira)
      for (let i = 0; i <= posts; i++) {
        const px = (i / posts - 0.5) * w
        this.box('timber', wood, px, 0, 0.1, 0.28, h, 0.28)
      }
    })
  }

  /** Traditional tile-coped plaster estate wall (tsuijibei). */
  compoundWallRun(x0, z0, x1, z1, h = 3.4, {
    plaster = 0xf0eadc,
    stone = 0xcfc9bc,
    wood = 0x453124,
    tileCol = 0x3b4048,
    wainscot = false,
  } = {}) {
    const dx = x1 - x0,
      dz = z1 - z0
    const len = hypot(dx, dz)
    if (len < 0.5) return this
    const yaw = Math.atan2(dx, dz)
    return this.at((x0 + x1) / 2, 0, (z0 + z1) / 2, yaw, () => {
      // Battered stone foundation plinth
      this.frustum('mikage', stone, 0, 0, 0, 2.35, len + 0.2, 1.85, len + 0.2, 0.9)
      // Optional dark charred cedar lower skirting (Kuchiki manor style)
      if (wainscot) {
        this.box('yakisugi', 0x332b26, 0, 0.9, 0, 1.62, 0.95, len)
        this.box('shikkui', plaster, 0, 1.85, 0, 1.48, h - 1.85, len)
      } else {
        this.box('shikkui', plaster, 0, 0.9, 0, 1.52, h - 0.9, len)
      }
      // Vertical timber pilasters along the wall every ~7m
      const bays = max(1, Math.round(len / 7.5))
      for (let i = 0; i <= bays; i++) {
        const bz = (i / bays - 0.5) * len
        this.box('timber', wood, 0, 0.85, bz, 1.72, h - 0.85, 0.34)
      }
      // Traditional horizontal tie cap & overhanging curved kawara coping roof
      this.box('timber', wood, 0, h - 0.14, 0, 2.15, 0.22, len + 0.3)
      // Sloped tile coping on both faces
      const eave = 1.42,
        peak = 0.62
      this.quad('kawara', tileCol, [-eave, h, -len / 2 - 0.25], [-eave, h, len / 2 + 0.25], [0, h + peak, len / 2 + 0.25], [0, h + peak, -len / 2 - 0.25], 0, 0, len, 1.5)
      this.quad('kawara', tileCol, [eave, h, len / 2 + 0.25], [eave, h, -len / 2 - 0.25], [0, h + peak, -len / 2 - 0.25], [0, h + peak, len / 2 + 0.25], 0, 0, len, 1.5)
      // Ridge beam cap
      this.box('kawara', 0x2c3036, 0, h + peak - 0.08, 0, 0.42, 0.32, len + 0.55)
    })
  }

  /** Ornate traditional estate gatehouse (yakuimon) with open doors & flanking lanterns. */
  compoundGate(x, y, z, yaw, span = 12, {
    wood = 0x4b3322,
    tileSkin = 'kawara',
    tileCol = 0x3b4048,
    gold = 0xc9a14a,
    plaster = 0xf2ece0,
    tall = 6.2,
    emblem = null,
  } = {}) {
    return this.at(x, y, z, yaw, () => {
      const half = span / 2
      // Gate side stone wing piers
      for (const s of [-1, 1]) {
        this.ishigaki(s * (half + 0.4), 0, 0, 2.8, 3.6, 0.8)
        // Heavy front & rear square pillars
        this.box('timber', wood, s * (half - 0.1), 0.8, 1.0, 0.72, tall - 0.8, 0.72)
        this.box('timber', wood, s * (half - 0.1), 0.8, -1.0, 0.72, tall - 0.8, 0.72)
        // Cross tie beams between pair
        this.box('timber', wood, s * (half - 0.1), tall * 0.52, 0, 0.45, 0.4, 2.5)
        this.box('timber', wood, s * (half - 0.1), tall - 0.3, 0, 0.65, 0.55, 3.2)
        // Open heavy wooden studded door leaves swung inward
        this.at(s * (half - 0.65), 0.25, -0.3, s * -1.18, () => {
          this.box('lacquer', 0x3c2b22, s * -2.1, 0, 0, 4.2, tall - 1.6, 0.26)
          // Brass reinforcement bands on doors
          for (const by of [0.6, 2.1, 3.6])
            this.box('bronze', gold, s * -2.1, by, 0.15, 4.0, 0.14, 0.08)
        })
        // Flanking stone tōrō lanterns just outside the gate
        this.stoneLantern(s * (half + 2.4), 0, 3.4, 0.95)
      }
      // Heavy main lintel beam & decorative transom frieze
      this.box('timber', wood, 0, tall - 0.55, 0, span + 2.8, 0.75, 2.8)
      this.box('shikkui', plaster, 0, tall + 0.18, 0, span + 1.4, 1.05, 1.6)
      this.bracketRow(0, tall + 0.85, 0.8, span + 1.0, 0, { count: 7, out: 0.7, color: wood })
      this.bracketRow(0, tall + 0.85, -0.8, span + 1.0, PI, { count: 7, out: 0.7, color: wood })
      // Original geometric signboard plaque centered over gate
      if (emblem !== null) {
        this.box('lacquer', 0x26211e, 0, tall - 0.1, 1.42, 2.6, 1.25, 0.18)
        this.box('bronze', gold, 0, tall + 0.02, 1.52, 0.72, 0.72, 0.08, { rz: PI / 4 })
      }
      // Broad sweeping curved gatehouse roof
      this.curvedRoof(tileSkin, tileCol, 0, tall + 1.38, 0, span + 3.4, 4.2, 2.9, {
        eave: 1.5,
        lift: 0.6,
        ridge: span + 0.6,
        finial: gold,
        gableEnd: true,
        plaster,
      })
    })
  }

  /** Sculpted multi-part traditional stone lantern (tōrō). */
  stoneLantern(x, y, z, scale = 1, { stone = 0xc9c4b8, glow = 0xffcf77 } = {}) {
    return this.at(x, y, z, 0, () => {
      const s = scale
      // Base hexagonal plinth
      this.shape('mikage', stone, new T.CylinderGeometry(0.62 * s, 0.78 * s, 0.34 * s, 6), 0, 0.17 * s, 0)
      // Tapered shaft column
      this.shape('mikage', stone, new T.CylinderGeometry(0.24 * s, 0.32 * s, 1.45 * s, 8), 0, 1.05 * s, 0)
      // Lotus platform (chūdai)
      this.shape('mikage', stone, new T.CylinderGeometry(0.56 * s, 0.32 * s, 0.32 * s, 6), 0, 1.92 * s, 0)
      // Glowing paper firebox core + 4 stone corner mullions
      this.shape('glow', glow, new T.CylinderGeometry(0.28 * s, 0.28 * s, 0.56 * s, 6), 0, 2.36 * s, 0)
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + PI / 4
        this.box('mikage', stone, cos(a) * 0.33 * s, 2.08 * s, sin(a) * 0.33 * s, 0.12 * s, 0.58 * s, 0.12 * s)
      }
      // Upturned flared pagoda cap (kasa)
      this.lathe(
        'mikage',
        stone,
        0,
        2.62 * s,
        0,
        [
          [0.92 * s, -0.05 * s],
          [0.62 * s, 0.16 * s],
          [0.26 * s, 0.44 * s],
          [0.06 * s, 0.54 * s],
        ],
        6,
      )
      // Top lotus bud finial (hōju)
      this.shape('mikage', stone, new T.SphereGeometry(0.14 * s, 8, 6), 0, 3.24 * s, 0, [0.9, 1.35, 0.9])
    })
  }

  /** Ceremonial tripod bronze incense brazier with glowing ember bed. */
  brazier(x, y, z, scale = 1, { metal = 0x3b352e, gold = 0xc9a14a } = {}) {
    return this.at(x, y, z, 0, () => {
      const s = scale
      this.shape('mikage', 0xc8c3b8, new T.CylinderGeometry(0.85 * s, 0.95 * s, 0.32 * s, 8), 0, 0.16 * s, 0)
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * PI) / 3
        this.box('bronze', metal, cos(a) * 0.48 * s, 0.32 * s, sin(a) * 0.48 * s, 0.2 * s, 0.95 * s, 0.2 * s)
      }
      this.lathe(
        'bronze',
        metal,
        0,
        1.1 * s,
        0,
        [
          [0.3 * s, 0],
          [0.72 * s, 0.25 * s],
          [0.82 * s, 0.7 * s],
          [0.68 * s, 0.85 * s],
        ],
        12,
      )
      this.shape('bronze', gold, new T.TorusGeometry(0.75 * s, 0.08 * s, 6, 16), 0, 1.92 * s, 0, [1, 1, 1], [PI / 2, 0, 0])
      this.shape('glow', 0xff9b3d, new T.CylinderGeometry(0.6 * s, 0.55 * s, 0.12 * s, 12), 0, 1.85 * s, 0)
    })
  }

  /** Arched wooden garden moon bridge with balusters and bronze giboshi caps. */
  moonBridge(x, y, z, span, width, archH, yaw = 0, { abutments = true } = {}) {
    return this.at(x, y, z, yaw, () => {
      const segs = 12
      const deckY = (t) => archH * Math.sin(t * PI)
      for (let i = 0; i < segs; i++) {
        const t0 = i / segs,
          t1 = (i + 1) / segs
        const z0 = (t0 - 0.5) * span,
          z1 = (t1 - 0.5) * span
        const y0 = deckY(t0),
          y1 = deckY(t1)
        const ym = (y0 + y1) / 2
        const len = hypot(z1 - z0, y1 - y0)
        const rx = -Math.atan2(y1 - y0, z1 - z0)
        this.box('timber', 0x6b422a, 0, ym - 0.24, (z0 + z1) / 2, width, 0.26, len + 0.12, { rx })
        for (const sx of [-1, 1]) {
          // Side stringer beam
          this.box('lacquer', 0x7a2b20, sx * (width / 2 - 0.1), ym - 0.16, (z0 + z1) / 2, 0.22, 0.34, len + 0.12, { rx })
          // Top handrail
          this.box('lacquer', 0x8d2e22, sx * (width / 2 - 0.1), ym + 0.96, (z0 + z1) / 2, 0.2, 0.16, len + 0.14, { rx })
          // Vertical balustrade post + bronze giboshi finial cap
          if (i % 2 === 0 || i === segs - 1) {
            this.box('lacquer', 0x7a2b20, sx * (width / 2 - 0.1), y0, z0, 0.22, 1.12, 0.22)
            this.shape('bronze', 0xc9a14a, new T.SphereGeometry(0.14, 8, 6), sx * (width / 2 - 0.1), y0 + 1.18, z0, [1, 1.25, 1])
          }
        }
      }
      if (abutments) {
        // Low flush stone threshold steps at both ends
        for (const sz of [-1, 1]) {
          this.box('mikage', 0xd5d0c4, 0, -0.05, sz * (span / 2 + 0.65), width + 0.5, 0.22, 1.5)
        }
      }
    })
  }

  /** Traditional Rukongai roofed wooden well with stone curb, pulley & bucket. */
  roofedWell(x, y, z, yaw = 0, ornate = true) {
    return this.at(x, y, z, yaw, () => {
      // Circular stone well curb
      this.lathe(
        'mikage',
        0xcbc5b8,
        0,
        0,
        0,
        [
          [2.3, 0],
          [2.15, 0.95],
          [2.0, 1.15],
          [1.55, 1.15],
          [1.5, 0.25],
        ],
        14,
      )
      // Dark water sheen inside
      this.shape('lacquer', 0x1a3342, new T.CircleGeometry(1.52, 12), 0, 0.35, 0, [1, 1, 1], [-PI / 2, 0, 0])
      if (ornate) {
        // Two wooden frame posts + crossbeam + pitched gable shelter
        for (const sx of [-1, 1]) {
          this.box('timber', 0x563d2b, sx * 1.95, 0, 0, 0.28, 3.6, 0.28)
        }
        this.box('timber', 0x563d2b, 0, 3.1, 0, 4.4, 0.26, 0.26)
        this.shape('timber', 0x6b4f35, new T.CylinderGeometry(0.18, 0.18, 3.2, 8), 0, 2.35, 0, [1, 1, 1], [0, 0, PI / 2])
        // Hanging rope & wooden bucket
        this.box('banner', 0xaa9671, 0.2, 1.35, 0, 0.06, 1.0, 0.06)
        this.shape('timber', 0x7b5a3c, new T.CylinderGeometry(0.32, 0.26, 0.52, 8), 0.2, 1.1, 0)
        // Curved small tiled roof
        this.curvedRoof('kawara', 0x434850, 0, 3.45, 0, 4.4, 3.2, 1.4, {
          eave: 0.75,
          lift: 0.28,
          ridge: 2.6,
          rafters: false,
          steps: 3,
        })
      } else {
        // Rustic outer-district wooden frame
        for (const sx of [-1, 1]) {
          this.box('timber', 0x5b4432, sx * 1.85, 0, 0, 0.24, 2.4, 0.24)
        }
        this.box('timber', 0x5b4432, 0, 2.25, 0, 4.1, 0.22, 0.22)
        this.shape('timber', 0x6f543d, new T.CylinderGeometry(0.28, 0.24, 0.45, 8), 0.4, 1.25, 0)
      }
    })
  }

  /** Stepped stone ceremonial stair run along +z from y=0 to y=h. */
  stairs(x, y, z, w, depth, h, steps = 10, yaw = 0, { stone = 0xd5d0c4, rails = true } = {}) {
    return this.at(x, y, z, yaw, () => {
      for (let i = 0; i < steps; i++) {
        const sh = ((i + 1) / steps) * h
        const sz = (i / steps - 0.5) * depth + depth / (2 * steps)
        this.box('mikage', stone, 0, 0, sz, w, sh, depth / steps + 0.06)
      }
      if (rails) {
        const len = hypot(depth, h)
        const rx = -Math.atan2(h, depth)
        for (const sx of [-1, 1]) {
          this.box('mikage', 0xc2bcb0, sx * (w / 2 + 0.28), h / 2 + 0.45, 0, 0.48, 0.65, len + 0.3, { rx })
          this.box('mikage', 0xdcd7cb, sx * (w / 2 + 0.28), 0, -depth / 2, 0.68, 1.25, 0.68)
          this.box('mikage', 0xdcd7cb, sx * (w / 2 + 0.28), 0, depth / 2, 0.68, h + 1.25, 0.68)
        }
      }
    })
  }

  /** Build the single merged BufferGeometry with soulMasonry attributes. */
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
