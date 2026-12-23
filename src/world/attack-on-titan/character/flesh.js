import * as T from 'three/webgpu'

// Bodies without skin. A smooth base form carries named muscles, each a path
// over that form with a width and a height. A muscle swells between two pale
// tendons, meets its neighbours in a dark crease and lays its own fibres
// along its path, so one description gives shape, colour and grain.
const tones = {
  red: 0x98302b,
  dark: 0x6e1d20,
  flesh: 0xcb7f66,
  skin: 0xe0a88f,
  tendon: 0xe6b99c,
  bone: 0xdcb99c,
}
const palette = Object.fromEntries(Object.entries(tones).map(([k, v]) => [k, new T.Color(v)]))
const deep = new T.Color(0x3f1014)
// How strongly the fibres show in each tone.
const grain = { red: 1, dark: 1, flesh: 0.5, skin: 0.16, tendon: 0.5, bone: 0.12 }
const clamp = (v) => Math.min(1, Math.max(0, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** A cross-section that eases through [height, half width, half depth, z, x]. */
export function section(levels) {
  const spline = [1, 2, 3, 4].map(
    (k) =>
      new T.CubicInterpolant(
        levels.map((l) => l[0]),
        levels.map((l) => l[k] ?? 0),
        1,
      ),
  )
  return (y) => spline.map((s) => s.evaluate(y)[0])
}

/**
 * @param {(a: number, v: number) => T.Vector3} base angle in degrees from the
 *   front and height from 0 to 1, to a point on the resting form.
 */
export function flesh({ cols, rows, base, muscles = [], ground = 'dark', warp = 0, stretch = 1 }) {
  const paths = muscles.map((m) => {
    const curve = new T.CatmullRomCurve3(m.at.map(([a, v]) => new T.Vector3(a / 90, v, 0)))
    const n = 10
    const points = Array.from({ length: n + 1 }, (_, i) => {
      const p = curve.getPoint(i / n)
      return base(p.x * 90, p.y)
    })
    const ball = new T.Sphere().setFromPoints(points)
    // Per step: its start, its direction and one over its squared length.
    const line = new Float64Array(n * 7)
    for (let k = 0; k < n; k++) {
      const way = points[k + 1].clone().sub(points[k])
      line.set([...points[k], ...way, 1 / Math.max(1e-9, way.lengthSq())], k * 7)
    }
    return { ends: 0.13, swell: 0.55, fibres: 9, tone: 'red', ...m, points, ball, line, steps: n }
  })
  const position = [],
    color = [],
    fibre = [],
    index = []
  const along = new T.Vector3(),
    gap = new T.Vector3(),
    side = new T.Vector3()
  const du = new T.Vector3(),
    dv = new T.Vector3(),
    normal = new T.Vector3()
  const under = palette[ground].clone().lerp(deep, ground === 'skin' ? 0 : 0.42)
  const paint = new T.Color(),
    p = new T.Vector3()
  const form = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i < cols; i++) {
      const turn = (i / cols) * Math.PI * 2
      form.push(base(((turn - warp * Math.sin(turn)) * 180) / Math.PI, j / rows))
    }
  const rest = (i, j) => form[Math.min(rows, Math.max(0, j)) * cols + ((i + cols) % cols)]
  for (let j = 0; j <= rows; j++) {
    const row = paths.filter((m) => {
      // Skip muscles that no point of this row can touch.
      for (let i = 0; i < cols; i += 3)
        if (m.ball.center.distanceToSquared(rest(i, j)) < (m.ball.radius + m.w + m.w) ** 2)
          return true
      return false
    })
    for (let i = 0; i <= cols; i++) {
      p.copy(rest(i, j))
      du.subVectors(rest(i + 1, j), rest(i - 1, j))
      dv.subVectors(rest(i, j + 1), rest(i, j - 1))
      normal.crossVectors(du, dv).normalize()
      let best = 0,
        second = 0,
        owner = null,
        rival = null,
        at = 0,
        across = 0
      for (const m of row) {
        if (m.ball.center.distanceToSquared(p) > (m.ball.radius + m.w) ** 2) continue
        // Plain numbers here: this runs a few million times for one body.
        const { line, steps } = m
        let d2 = Infinity,
          t = 0,
          hit = 0
        for (let k = 0; k < steps; k++) {
          const o = k * 7
          const x = p.x - line[o],
            y = p.y - line[o + 1],
            z = p.z - line[o + 2]
          let f = (x * line[o + 3] + y * line[o + 4] + z * line[o + 5]) * line[o + 6]
          f = f < 0 ? 0 : f > 1 ? 1 : f
          const r =
            (x - f * line[o + 3]) ** 2 + (y - f * line[o + 4]) ** 2 + (z - f * line[o + 5]) ** 2
          if (r >= d2) continue
          d2 = r
          t = (k + f) / steps
          hit = k
        }
        const d = Math.sqrt(d2)
        const width = m.w * Math.max(0.2, Math.sin(Math.PI * clamp(t)) ** m.swell)
        if (d >= width) continue
        const lift = m.h * (width / m.w) * (1 - (d / width) ** 2) ** 0.72
        if (lift > best) {
          second = best
          rival = owner
          best = lift
          owner = m
          at = t
          along.fromArray(line, hit * 7 + 3)
          gap.subVectors(p, m.points[hit])
          across = (Math.sign(side.crossVectors(along, normal).dot(gap)) * d) / width
        } else if (lift > second) {
          second = lift
          rival = m
        }
      }
      if (owner) {
        // Tendons pale the ends. Creases stay wet and dark.
        const end = 1 - smooth(0, owner.ends, Math.min(at, 1 - at))
        const crease = smooth(0.72, 1, Math.abs(across)) * 0.62
        const pinch = second ? smooth(0.5, 1, second / best) * 0.34 : 0
        paint
          .copy(palette[owner.tone])
          .lerp(palette.tendon, end * (owner.pale ?? 0.72))
          // Neighbours share the colour of their seam, so it stays smooth.
          .lerp(palette[(rival ?? owner).tone], second ? 0.5 * smooth(0.55, 1, second / best) : 0)
          .lerp(deep, Math.max(second ? crease * 0.6 : crease, pinch))
        // An outer edge melts into the tissue below it.
        if (!second) paint.lerp(under, smooth(0.62, 1, Math.abs(across)))
      } else paint.copy(under)
      p.addScaledVector(normal, best)
      position.push(p.x, p.y / stretch, p.z)
      color.push(paint.r, paint.g, paint.b)
      fibre.push(
        across * (owner?.fibres ?? 0),
        owner
          ? grain[owner.tone] *
              (1 - smooth(0.6, 0.95, Math.max(Math.abs(across), second / (best || 1))))
          : 0,
      )
      if (i && j) {
        const k = position.length / 3 - 1,
          w = cols + 1
        index.push(k - w - 1, k - w, k, k - w - 1, k, k - 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.setAttribute('fibre', new T.Float32BufferAttribute(fibre, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  // The first and last columns are the same place. Share their normals.
  const n = g.attributes.normal
  for (let j = 0; j <= rows; j++) {
    const first = j * (cols + 1),
      last = first + cols
    normal.fromBufferAttribute(n, first).add(du.fromBufferAttribute(n, last)).normalize()
    n.setXYZ(first, ...normal)
    n.setXYZ(last, ...normal)
  }
  return g
}

/** A rounded segment between two points, such as a finger bone. */
export function digit(from, to, ra, rb, { joints = 0.045, ...options } = {}) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to)
  const axis = b.clone().sub(a),
    length = axis.length()
  axis.normalize()
  const x = new T.Vector3(0, 0, 1).cross(axis)
  if (x.lengthSq() < 0.01) x.set(1, 0, 0)
  x.normalize()
  const z = new T.Vector3().crossVectors(x, axis)
  return flesh({
    cols: 20,
    rows: 18,
    ground: 'skin',
    ...options,
    base: (deg, v) => {
      const s = -ra + v * (length + ra + rb)
      const t = clamp(s / length)
      let r = T.MathUtils.lerp(ra, rb, t) * (1 + joints * Math.cos(t * Math.PI * 2))
      if (s < 0) r *= Math.sqrt(Math.max(0, 1 - (s / ra) ** 2))
      if (s > length) r *= Math.sqrt(Math.max(0, 1 - ((s - length) / rb) ** 2))
      const turn = (deg * Math.PI) / 180
      return a
        .clone()
        .addScaledVector(axis, s)
        .addScaledVector(x, Math.sin(turn) * Math.max(0.0005, r))
        .addScaledVector(z, Math.cos(turn) * Math.max(0.0005, r))
    },
  })
}
