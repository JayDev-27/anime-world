import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { strideDriver } from '../../naruto/character/stride.js'

// People of the Clover Kingdom. A person is one skinned mesh: sleeves bend at
// the elbow, capes give way to the arms and skirts follow the legs. The same
// eighteen bones carry everybody, so the whole kingdom shares one pipeline.
const { sin, cos, abs, max, min, sqrt, sign, PI } = Math
const tau = PI * 2
const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const gold = 0xd9b04c
const ink = 0x1c1620

// Bind pose: standing straight, arms down. Every bone is only an offset.
const parents = {
  root: null,
  hips: ['root', 0, 0.957, 0],
  chest: ['hips', 0, 0, 0],
  head: ['chest', 0, 0.557, 0],
  eyeR: ['head', -0.046, 0.113, 0],
  eyeL: ['head', 0.046, 0.113, 0],
  tail: ['head', 0, 0.12, -0.1],
}
for (const [k, s] of [
  ['R', -1],
  ['L', 1],
])
  Object.assign(parents, {
    ['arm' + k]: ['chest', s * 0.2, 0.434, 0],
    ['fore' + k]: ['arm' + k, 0, -0.288, 0],
    ['hand' + k]: ['fore' + k, 0, -0.25, 0],
    ['thigh' + k]: ['hips', s * 0.098, 0, 0],
    ['shin' + k]: ['thigh' + k, 0, -0.443, 0],
    ['foot' + k]: ['shin' + k, 0, -0.444, 0],
  })
const names = Object.keys(parents)
const order = Object.fromEntries(names.map((n, i) => [n, i]))
function offsets(shoulder) {
  const at = {}
  for (const n of names) {
    const p = parents[n]
    if (!p) at[n] = [0, 0, 0]
    else {
      const [a, x, y, z] = p,
        b = at[a]
      at[n] = [b[0] + (n.startsWith('arm') ? sign(x) * shoulder : x), b[1] + y, b[2] + z]
    }
  }
  return at
}

/** Collects one person in the bind pose, with up to four bones per corner. */
export class Body {
  constructor({ fine = true, shoulder = 0.2, limb = 1 } = {}) {
    Object.assign(this, { fine, shoulder, limb })
    this.at = offsets(shoulder)
    this.xyz = []
    this.normal = []
    this.rgb = []
    this.bone = []
    this.weight = []
    this.index = []
  }
  add(bone, tint, g, { shade, weigh } = {}) {
    const start = this.xyz.length / 3
    const c = new T.Color(tint),
      [ox, oy, oz] = this.at[bone]
    if (!g.attributes.normal) g.computeVertexNormals()
    const { position: p, normal: n } = g.attributes
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + ox,
        y = p.getY(i) + oy,
        z = p.getZ(i) + oz
      const k = shade ? shade(p.getX(i), p.getY(i), p.getZ(i), i) : 1
      this.xyz.push(x, y, z)
      this.normal.push(n.getX(i), n.getY(i), n.getZ(i))
      this.rgb.push(c.r * k, c.g * k, c.b * k)
      const w = weigh ? weigh(x, y, z) : [[bone, 1]]
      for (let j = 0; j < 4; j++) {
        this.bone.push(w[j] ? order[w[j][0]] : 0)
        this.weight.push(w[j]?.[1] ?? 0)
      }
    }
    if (g.index) for (const i of g.index.array) this.index.push(start + i)
    else for (let i = 0; i < p.count; i++) this.index.push(start + i)
    g.dispose()
    return this
  }
  ball(bone, tint, x, y, z, w, h = w, d = w, turn = [0, 0, 0], o) {
    const g = new T.SphereGeometry(1, this.fine ? 14 : 7, this.fine ? 10 : 5)
      .scale(w, h, d)
      .applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn)))
      .translate(x, y, z)
    return this.add(bone, tint, g, o)
  }
  box(bone, tint, x, y, z, w, h, d, turn = [0, 0, 0], o) {
    const g = new T.BoxGeometry(w, h, d)
      .applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn)))
      .translate(x, y, z)
    return this.add(bone, tint, g, o)
  }
  seam(bone, tint, points, r = 0.003, closed = false, o) {
    const path = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    )
    const steps = points.length === 2 ? 1 : points.length * (this.fine ? 2 : 1)
    return this.add(bone, tint, new T.TubeGeometry(path, steps, r, this.fine ? 5 : 3, closed), o)
  }
  /** A sheet from a function of u and v. Closed sheets share their edge light. */
  sheet(bone, tint, cols, rows, sample, { loop = false, ...o } = {}) {
    const p = [],
      ids = []
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const k = p.length / 3
        p.push(...sample(i / cols, j / rows, i, j))
        if (i && j) ids.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(ids)
    g.computeVertexNormals()
    if (loop) {
      const n = g.attributes.normal,
        v = new T.Vector3()
      for (let j = 0; j <= rows; j++) {
        const a = j * (cols + 1),
          b = a + cols
        v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize()
        n.setXYZ(a, v.x, v.y, v.z)
        n.setXYZ(b, v.x, v.y, v.z)
      }
    }
    return this.add(bone, tint, g, o)
  }
  /** Stacked ovals: [y, half width, half depth, z, x]. Low levels come first. */
  rings(bone, tint, levels, { fold = 0, square = 1, cols, from = 0, span = tau, ...o } = {}) {
    const n = cols ?? (this.fine ? 26 : 10)
    return this.sheet(
      bone,
      tint,
      n,
      levels.length - 1,
      (u, v, i, j) => {
        const [y, w, d = w, z = 0, x = 0] = levels[j]
        const a = from + span * u,
          s = sin(a),
          c = cos(a)
        const f =
          1 +
          fold *
            (j / (levels.length - 1) < 1 ? 1 : 0.6) *
            (0.7 * cos(a * 9) + 0.4 * sin(a * 14 + 1))
        return [x + w * sign(s) * abs(s) ** square * f, y, z + d * sign(c) * abs(c) ** square * f]
      },
      { loop: span === tau, ...o },
    )
  }
  /** A tapered curved lock of hair or fur. */
  lock(bone, tint, a, b, c, width, depth = width * 0.5, o) {
    const path = new T.QuadraticBezierCurve3(
      new T.Vector3(...a),
      new T.Vector3(...b),
      new T.Vector3(...c),
    )
    const rows = this.fine ? 6 : 2,
      cols = this.fine ? 7 : 3
    const out = new T.Vector3(...b).sub(new T.Vector3(0, 0.14, -0.01))
    const frames = []
    for (let j = 0; j <= rows; j++) {
      const t = j / rows,
        d = path.getTangent(t)
      const x = new T.Vector3().crossVectors(d, out).normalize()
      frames.push([path.getPoint(t), x, new T.Vector3().crossVectors(x, d).normalize()])
    }
    return this.sheet(
      bone,
      tint,
      cols,
      rows,
      (u, t, i, j) => {
        const [p, x, z] = frames[j],
          r = max(0.02, (1 - t ** 1.9) * (0.8 + 0.34 * sin(t * 3)))
        return p
          .clone()
          .addScaledVector(x, r * width * sin(tau * u))
          .addScaledVector(z, r * depth * cos(tau * u))
          .toArray()
      },
      {
        loop: true,
        shade: (x, y, z, i) => {
          const j = Math.floor(i / (cols + 1)) / rows,
            k = i % (cols + 1)
          return (0.7 + 0.42 * j) * (k % 3 === 1 ? 0.84 : 1.06)
        },
        ...o,
      },
    )
  }
  /** A flat cut-out, laid on a surface by `place`. */
  patch(bone, tint, points, place, o) {
    const loop = points.map(([x, y]) => new T.Vector2(x, y))
    if (T.ShapeUtils.isClockWise(loop)) {
      loop.reverse()
      points = [...points].reverse()
    }
    const g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        points.flatMap(([x, y]) => place(x, y)),
        3,
      ),
    )
    g.setIndex(T.ShapeUtils.triangulateShape(loop, []).flat())
    return this.add(bone, tint, g, o)
  }
  /** A foot or a shoe: [z, half width, sole, instep]. */
  loft(bone, tint, list, o) {
    return this.sheet(
      bone,
      tint,
      this.fine ? 12 : 6,
      list.length - 1,
      (u, v, i, j) => {
        const [z, w, low, high] = list[j],
          a = tau * u
        const y = (low + high) / 2 + ((high - low) / 2) * sign(cos(a)) * abs(cos(a)) ** 0.7
        return [-w * sign(sin(a)) * abs(sin(a)) ** 0.7, y, z]
      },
      { loop: true, ...o },
    )
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normal, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.bone, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weight, 4))
    g.setIndex(this.index)
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.6)
    return g
  }

  // ---- Anatomy and clothes ----
  /** One tube down an arm. `list` is [distance below the shoulder, radius]. */
  sleeve(side, tint, list, o = {}) {
    const k = side < 0 ? 'R' : 'L',
      top = this.at['arm' + k][1],
      bend = top - 0.288,
      wrist = bend - 0.25
    const { limb } = this
    return this.rings(
      'arm' + k,
      tint,
      list.map(([y, r, d = r, z = 0]) => [-y, r * limb, d * limb, z]).reverse(),
      {
        cols: this.fine ? 14 : 6,
        ...o,
        weigh: (x, y) => {
          const low = 1 - smooth(y, bend - 0.045, bend + 0.045)
          const hand = 1 - smooth(y, wrist - 0.03, wrist + 0.02)
          const root = 0.5 * smooth(y, top - 0.01, top + 0.05)
          return [
            ['arm' + k, (1 - low) * (1 - root)],
            ['fore' + k, low * (1 - 0.4 * hand)],
            ['hand' + k, 0.4 * hand],
            ['chest', root * (1 - low)],
          ]
        },
      },
    )
  }
  /** One tube down a leg. Distances start at the hip. */
  leg(side, tint, list, o = {}) {
    const k = side < 0 ? 'R' : 'L'
    return this.rings(
      'thigh' + k,
      tint,
      list.map(([y, r, d = r, z = 0, x = 0]) => [-y, r, d, z, x * side]).reverse(),
      {
        cols: this.fine ? 16 : 6,
        ...o,
        weigh: (x, y) => {
          const low = 1 - smooth(y, 0.46, 0.57),
            root = 0.6 * smooth(y, 0.9, 1),
            foot = 1 - smooth(y, 0.05, 0.13)
          return [
            ['thigh' + k, (1 - low) * (1 - root)],
            ['shin' + k, low * (1 - foot)],
            ['foot' + k, foot],
            ['hips', root],
          ]
        },
      },
    )
  }
  /** Cloth that hangs from the hips and is carried by both thighs. */
  skirt(tint, levels, o = {}) {
    // A trim swings with the skirt it is sewn to, not from its own top edge.
    this.waist = max(levels.at(-1)[0] + 0.957, this.waist ?? 0)
    const top = this.waist
    return this.rings('hips', tint, levels, {
      cols: this.fine ? 40 : 14,
      fold: 0.03,
      ...o,
      weigh: (x, y) => {
        const k = 0.86 * smooth(top - y, 0.02, 0.4),
          left = smooth(x, -0.13, 0.13),
          low = 0.5 * smooth(y, 0.5, 0.2)
        return [
          ['hips', 1 - k],
          ['thighL', k * left * (1 - low)],
          ['thighR', k * (1 - left) * (1 - low)],
          [left > 0.5 ? 'shinL' : 'shinR', k * low],
        ]
      },
    })
  }
  /** Weights for cloth over the shoulders: the arms push it, the chest holds it. */
  drape(amount = 0.62) {
    const top = this.at.armL[1]
    return (x, y) => {
      const k = amount * smooth(abs(x), 0.09, 0.24) * smooth(y, top + 0.09, top - 0.12)
      return [
        ['chest', 1 - k],
        [x < 0 ? 'armR' : 'armL', k],
      ]
    }
  }
}

const material = () => {
  const m = new T.MeshLambertNodeMaterial({ side: T.DoubleSide, vertexColors: true })
  m.outputNode = N.Fn(() => {
    const c = N.vec4(N.output).toVar()
    const paint = N.attribute('color', 'vec3')
    const rim = N.float(1)
      .sub(N.abs(N.dot(N.normalView, N.positionViewDirection)))
      .pow(3)
    const key = N.smoothstep(-0.1, 0.35, N.dot(N.normalView, N.normalize(N.vec3(-0.5, 0.62, 0.6))))
    // A soft two-step light keeps faces readable in shade, and a cool edge
    // lifts dark capes off dark walls.
    c.rgb.assign(
      c.rgb
        .mul(key.mul(0.2).add(0.88))
        .add(paint.mul(0.07))
        .add(rim.mul(N.vec3(0.05, 0.065, 0.09))),
    )
    return c
  })()
  return m
}
let shared
export const cloth = () => (shared ??= material())

/** Bones for one person. Geometry is shared between people who dress alike. */
export function person(shape, { height = 1 } = {}) {
  const at = shape.shoulder ?? 0.2
  const bones = {}
  for (const n of names) {
    const b = new T.Bone()
    b.name = n
    const p = parents[n]
    if (p) {
      const [a, x, y, z] = p
      b.position.set(n.startsWith('arm') ? sign(x) * at : x, y, z)
      bones[a].add(b)
    }
    bones[n] = b
  }
  const { root, hips, chest, head } = bones
  root.scale.setScalar(height)
  const list = names.map((n) => bones[n])
  const rest = offsets(at)
  const inverse = names.map((n) => new T.Matrix4().makeTranslation(...rest[n].map((v) => -v)))
  const actor = new T.Group()
  actor.add(root)
  const meshes = [shape.near, shape.far].map((g, i) => {
    const mesh = new T.SkinnedMesh(g, cloth())
    mesh.bind(new T.Skeleton(list, inverse), new T.Matrix4())
    mesh.frustumCulled = false
    mesh.receiveShadow = true
    mesh.castShadow = !i
    mesh.visible = false
    actor.add(mesh)
    return mesh
  })
  const limbs = [
    ['R', -1],
    ['L', 1],
  ].map(([k, s]) => ({
    s,
    arm: bones['arm' + k],
    elbow: bones['fore' + k],
    fore: bones['fore' + k],
    hand: bones['hand' + k],
    thigh: bones['thigh' + k],
    shin: bones['shin' + k],
    knee: bones['shin' + k],
    foot: bones['foot' + k],
    tail: [],
  }))
  const drive = strideDriver({ hip: hips, body: chest, head, limbs, pump: true })
  return {
    actor,
    bones: { root, hips, chest, head, limbs, tail: bones.tail, eyes: [bones.eyeR, bones.eyeL] },
    height,
    drive,
    /** 0 hides the person, 1 is the full model and 2 the light one. */
    show(level) {
      actor.visible = !!level
      meshes[0].visible = level === 1
      meshes[1].visible = level === 2
    },
    dispose() {
      actor.removeFromParent()
      for (const m of meshes) m.skeleton.dispose()
    },
  }
}

// ---- Faces ----
const skull = [
  [0, 0.018, 0.032, 0.062],
  [0.012, 0.045, 0.066, 0.034],
  [0.034, 0.075, 0.093, 0.014],
  [0.062, 0.096, 0.108, 0.005],
  [0.092, 0.108, 0.115],
  [0.122, 0.114, 0.117],
  [0.15, 0.118, 0.12],
  [0.184, 0.12, 0.123],
  [0.216, 0.115, 0.12],
  [0.244, 0.099, 0.105],
  [0.268, 0.066, 0.072],
  [0.281, 0.001, 0.001],
]
/** The face, seen from the front: how far forward the skin is at x and y. */
export function skin(x, y, jaw = 1) {
  const j = max(
    1,
    skull.findIndex((a) => a[0] >= y),
  )
  const a = skull[j - 1],
    b = skull[j] ?? a
  const t = clamp((y - a[0]) / (b[0] - a[0] || 1))
  const mix = (k) => (a[k] ?? 0) * (1 - t) + (b[k] ?? 0) * t
  const w = mix(1) * (y < 0.08 ? jaw : 1)
  return mix(3) + mix(2) * sqrt(max(0, 1 - (x / w) ** 2))
}
export function face(b, look) {
  const {
    tone = 0xf3c9a5,
    iris = 0x5a4634,
    brow = ink,
    soft = false,
    stern = false,
    jaw = 1,
    mouth = 'calm',
    age = 0,
    child = false,
    lips,
    beard,
    lash = 0x241a24,
  } = look
  b.rings(
    'head',
    tone,
    skull.map(([y, w, d, z]) => [y, w * (y < 0.08 ? jaw : 1), d, z]),
    { cols: b.fine ? 26 : 12 },
  )
  for (const s of [-1, 1]) {
    b.ball('head', tone, s * 0.115, 0.1, -0.006, 0.014, 0.032, 0.021, [0, s * 0.4, -s * 0.2])
    if (b.fine)
      b.ball('head', 0xc98a6c, s * 0.121, 0.1, 0.001, 0.007, 0.019, 0.011, [0, s * 0.4, -s * 0.2])
  }
  const w = soft ? 0.0295 : stern ? 0.0275 : 0.028,
    h = child ? 0.03 : soft ? 0.0258 : stern ? 0.0125 : 0.0182
  const put = (s, x, y, lift) => {
    // Paint on the curved cheek, measured from the eye's own bone.
    const X = s * (0.046 + x),
      Y = 0.113 + y
    return [X - s * 0.046, y, skin(X, Y, jaw) + lift]
  }
  const top = (t) => h * (1 - abs(t) ** 2.6) ** 0.62 + (stern ? -0.004 * (1 - t) : 0.0028 * t),
    low = (t) => -h * 0.8 * (1 - abs(t) ** 2.8) ** 0.62 + 0.0024 * t
  for (const s of [-1, 1]) {
    const bone = s < 0 ? 'eyeR' : 'eyeL'
    if (!b.fine) {
      b.patch(
        bone,
        iris,
        Array.from({ length: 8 }, (_, i) => [
          0.017 * cos((i * tau) / 8),
          h * 0.8 * sin((i * tau) / 8),
        ]),
        (x, y) => put(s, x, y, 0.003),
      )
      continue
    }
    b.sheet(bone, 0xfdfaf6, 12, 4, (u, v) => {
      const t = u * 2 - 1
      return put(s, w * t, low(t) + (top(t) - low(t)) * v, 0.0016)
    })
    const disk = (tint, rx, ry, dx, dy, lift, n = 18) =>
      b.patch(
        bone,
        tint,
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * tau,
            x = dx + rx * cos(a),
            t = clamp(x / w, -0.97, 0.97)
          return [x, clamp(dy + ry * sin(a), low(t) + 0.0006, top(t) - 0.0006)]
        }),
        (x, y) => put(s, x, y, lift),
      )
    const r = min(0.0172, h * 1.12),
      dark = new T.Color(iris).multiplyScalar(0.42).getHex(),
      bright = new T.Color(iris).lerp(new T.Color(0xffffff), 0.36).getHex()
    disk(dark, r * 0.98, r * 1.22, -0.002, 0, 0.0024)
    disk(iris, r * 0.84, r * 1.06, -0.002, -0.001, 0.0029)
    disk(bright, r * 0.6, r * 0.5, -0.002, -r * 0.56, 0.0033)
    disk(ink, r * 0.4, r * 0.54, -0.002, 0.0005, 0.0037)
    disk(0xffffff, r * 0.28, r * 0.33, -0.002 + (s > 0 ? -1 : 1) * r * 0.36, r * 0.46, 0.0042, 10)
    // A heavy upper lid with a flick, a thin lower one.
    b.sheet(bone, lash, 14, 1, (u, v) => {
      const t = u * 2 - 1
      const thick = (soft ? 0.0062 : 0.0046) * (0.45 + 0.55 * sin(PI * clamp(u * 0.8 + 0.2)))
      return put(s, w * t * 1.05, top(t) + (v - 0.25) * thick, 0.0044)
    })
    b.seam(
      bone,
      0x8a5648,
      Array.from({ length: 7 }, (_, i) => {
        const t = -0.55 + i * 0.24
        return put(s, w * t, low(t), 0.002)
      }),
      0.0007,
    )
    if (soft)
      for (let i = 0; i < 2; i++)
        b.lock(
          bone,
          lash,
          put(s, w * (0.9 - 0.16 * i), top(0.9 - 0.16 * i), 0.004),
          put(s, w * 1.14, h * (0.55 + 0.3 * i), 0.006),
          put(s, w * (1.36 - 0.1 * i), h * (0.8 + 0.42 * i), 0.006),
          0.0026,
          0.001,
        )
  }
  for (const s of [-1, 1]) {
    const y = 0.113 + h + (soft ? 0.017 : 0.0125),
      tilt = stern ? 0.013 : soft ? -0.002 : 0.005
    b.sheet('head', brow, b.fine ? 8 : 3, 1, (u, v) => {
      const x = s * (0.015 + 0.062 * u),
        Y =
          y -
          tilt * (1 - u) +
          0.007 * sin(u * PI * 0.8) +
          (v - 0.5) * (soft ? 0.0062 : 0.0105) * (1 - 0.72 * u)
      return [x, Y, skin(x, Y) + 0.0035]
    })
  }
  // Nose: a small bridge and a shaded underside.
  b.lock(
    'head',
    tone,
    [0, 0.105, skin(0, 0.105) - 0.003],
    [0, 0.082, skin(0, 0.082) + (soft ? 0.006 : 0.01)],
    [0, 0.071, skin(0, 0.071) + 0.004],
    soft ? 0.006 : 0.0085,
    0.008,
    { shade: () => 1 },
  )
  if (!b.fine) return
  b.ball(
    'head',
    tone,
    0,
    0.076,
    skin(0, 0.076) + (soft ? 0.003 : 0.006),
    soft ? 0.0068 : 0.0095,
    0.0072,
    0.009,
  )
  b.seam(
    'head',
    0xb0705a,
    [-1, 0, 1].map((t) => [t * 0.006, 0.069 + 0.0012 * t * t, skin(t * 0.006, 0.069) + 0.0042]),
    0.0011,
  )
  const smile = (x, y, lift = 0.002) => [x, y, skin(x, y, jaw) + lift]
  const line = (width, curve, y, r, tint) =>
    b.seam(
      'head',
      tint,
      Array.from({ length: 9 }, (_, i) => {
        const t = i / 4 - 1
        return smile(t * width, y + curve * t * t)
      }),
      r,
    )
  if (mouth === 'grin' || mouth === 'open') {
    const wide = mouth === 'grin' ? 0.034 : 0.024,
      deep = mouth === 'grin' ? 0.013 : 0.018
    const shape = (k, n) =>
      Array.from({ length: n }, (_, i) => {
        const t = (i / (n - 1)) * 2 - 1
        return [t * wide, 0.05 + 0.006 * t * t - k * deep * (1 - t * t)]
      })
    b.patch('head', 0x5c1f26, [...shape(0, 9), ...shape(1, 9).reverse()], (x, y) =>
      smile(x, y, 0.0022),
    )
    const cut = mouth === 'grin' ? 0.86 : 0.34
    b.patch(
      'head',
      0xfffaf0,
      [...shape(0.04, 9), ...shape(cut, 9).reverse()].map(([x, y]) => [x * 0.92, y]),
      (x, y) => smile(x, y, 0.0029),
    )
    line(wide, 0.006, 0.05, 0.0012, 0x6d3a34)
  } else {
    line(
      mouth === 'small' ? 0.014 : 0.022,
      { smile: 0.0075, frown: -0.005, smirk: 0.003 }[mouth] ?? 0.0012,
      mouth === 'frown' ? 0.049 : 0.044,
      0.0013,
      0x7c3f38,
    )
    if (lips)
      for (const [y, r] of [
        [0.0475, 0.0026],
        [0.041, 0.0033],
      ])
        b.seam(
          'head',
          lips,
          Array.from({ length: 7 }, (_, i) => {
            const t = i / 3 - 1
            return smile(t * 0.016, y + 0.003 * t * t)
          }),
          r,
        )
  }
  if (age)
    for (const s of [-1, 1])
      for (const [x, y, X, Y] of [
        [0.026, 0.076, 0.041, 0.05],
        [0.03, 0.086, 0.062, 0.079],
      ])
        b.seam(
          'head',
          0xb98468,
          [smile(s * x, y), smile((s * (x + X)) / 2 + s * 0.003, (y + Y) / 2), smile(s * X, Y)],
          0.0011 * age,
        )
  if (soft || child)
    for (const s of [-1, 1])
      b.patch(
        'head',
        new T.Color(tone).lerp(new T.Color(0xf08a7c), 0.34).getHex(),
        Array.from({ length: 12 }, (_, i) => [
          s * 0.067 + 0.015 * cos((i * tau) / 12),
          0.077 + 0.0075 * sin((i * tau) / 12),
        ]),
        (x, y) => smile(x, y, 0.0008),
      )
  if (beard === 'stubble')
    for (const s of [-1, 0, 1])
      b.lock(
        'head',
        look.hair,
        smile(s * 0.012, 0.024, 0),
        smile(s * 0.013, 0.012, 0.008),
        [s * 0.011, -0.006, 0.104],
        0.0085,
        0.005,
      )
  else if (beard) {
    const long = beard === 'long' ? 0.17 : 0.045
    for (let i = 0; i < 13; i++) {
      const a = (i / 12 - 0.5) * 2.3,
        x = 0.094 * sin(a),
        y = 0.052 - 0.034 * cos(a) + 0.022 * abs(a)
      b.lock(
        'head',
        look.hair,
        [x, y + 0.01, skin(x * 0.9, y + 0.01) - 0.004],
        [x * 1.02, y - long * 0.4, skin(x * 0.8, max(0.01, y)) + 0.012],
        [x * 0.5, y - long * (0.75 + 0.35 * cos(a)), 0.1 + 0.02 * cos(a)],
        0.019,
        0.012,
      )
    }
    for (const s of [-1, 1])
      b.lock(
        'head',
        look.hair,
        smile(s * 0.002, 0.061),
        smile(s * 0.022, 0.06, 0.008),
        smile(s * 0.045, 0.045, 0.004),
        0.009,
        0.006,
      )
  }
}
