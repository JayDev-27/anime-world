import * as T from 'three/webgpu'

// The Keep's carpentry. Wood goes into a Kit; every sheet of lit paper goes
// into one list, so a thousand screens and lanterns are a single draw.
const { PI, sin, cos, hypot, max, round, abs } = Math
export const lacquer = 0x241410,
  wood = 0x4a2b1a,
  timber = 0x6a4228,
  red = 0x8c2a1b,
  brass = 0xc99a55,
  tile = 0x1c2032
export const warm = 0xff9636,
  cool = 0x4fd8ff

const color = new T.Color()
/** A list of paper sheets. `yaw` 0 faces south. */
export function sheets() {
  const list = []
  const add = (x, y, z, w, h, yaw = 0, tone = warm, power = 1) =>
    list.push({ x, y, z, w, h, yaw, tone, power })
  return { list, add }
}
export function paper(name, list, material) {
  const geometry = new T.PlaneGeometry(1, 1)
  const dim = new Float32Array(list.length * 2)
  const mesh = new T.InstancedMesh(geometry, material, list.length)
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    at = new T.Vector3(),
    size = new T.Vector3()
  for (const [i, s] of list.entries()) {
    mesh.setMatrixAt(
      i,
      m.compose(at.set(s.x, s.y, s.z), s.q ?? q.setFromAxisAngle(up, s.yaw), size.set(s.w, s.h, 1)),
    )
    mesh.setColorAt(i, color.set(s.tone).multiplyScalar(s.power))
    dim.set([s.w, s.h], i * 2)
  }
  geometry.setAttribute('dim', new T.InstancedBufferAttribute(dim, 2))
  mesh.name = name
  mesh.computeBoundingSphere()
  return mesh
}

/** A square paper lantern: four sheets in a dark frame with a small roof. */
export function andon(k, p, x, y, z, s = 1, power = 1.7, tone = warm) {
  const w = 0.42 * s,
    h = 0.56 * s
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    p.add(x + (sin(a) * w) / 2, y + h / 2, z + (cos(a) * w) / 2, w, h, a, tone, power)
  }
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      k.box(
        'timber',
        lacquer,
        x + (u * w) / 2,
        y - 0.06 * s,
        z + (v * w) / 2,
        0.05 * s,
        h + 0.12 * s,
        0.05 * s,
      )
  k.box('timber', lacquer, x, y - 0.1 * s, z, w + 0.1 * s, 0.07 * s, w + 0.1 * s)
  k.box('timber', lacquer, x, y + h + 0.02 * s, z, w + 0.2 * s, 0.07 * s, w + 0.2 * s)
  k.box('timber', wood, x, y + h + 0.09 * s, z, w * 0.5, 0.08 * s, w * 0.5)
}
/** A lantern standing on a post, as on a bridge. Returns where the light is. */
export function postLantern(k, p, x, y, z, height = 1.5) {
  k.box('timber', wood, x, y, z, 0.24, height, 0.24)
  k.box('timber', lacquer, x, y, z, 0.42, 0.18, 0.42)
  andon(k, p, x, y + height + 0.1, z, 1.15, 2.1)
  return [x, y + height + 0.45, z]
}
/** A lantern on a cord. */
export function hanging(k, p, x, y, z, cord = 2, s = 0.8) {
  andon(k, p, x, y, z, s, 2)
  k.box('timber', lacquer, x, y + 0.6 * s, z, 0.025, cord, 0.025)
  return [x, y + 0.3 * s, z]
}

/**
 * A wall of sliding screens between posts, from `a` to `b` at floor height `y`.
 * Both faces get paper.
 */
export function screens(
  k,
  p,
  ax,
  az,
  bx,
  bz,
  y,
  h,
  { power = 0.45, bay = 2.2, dark = 0, tone = warm } = {},
) {
  const len = hypot(bx - ax, bz - az),
    n = max(1, round(len / bay)),
    yaw = Math.atan2(-(bz - az), bx - ax)
  const nx = sin(yaw),
    nz = cos(yaw)
  k.box('timber', lacquer, (ax + bx) / 2, y, (az + bz) / 2, len, 0.22, 0.26, { yaw })
  for (const v of [h * 0.68, h - 0.2])
    k.box('timber', lacquer, (ax + bx) / 2, y + v, (az + bz) / 2, len, 0.2, 0.28, { yaw })
  for (let i = 0; i <= n; i++) {
    const t = i / n
    k.box('timber', wood, ax + (bx - ax) * t, y, az + (bz - az) * t, 0.24, h, 0.3, { yaw })
  }
  k.box('timber', wood, (ax + bx) / 2, y, (az + bz) / 2, len, h - 0.1, 0.08, { yaw })
  const w = len / n - 0.3
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      x = ax + (bx - ax) * t,
      z = az + (bz - az) * t
    const lit = dark && (i * 7 + round(abs(ax))) % dark === 0 ? 0.18 : power
    for (const side of [-1, 1]) {
      p.add(
        x + nx * 0.06 * side,
        y + h * 0.35,
        z + nz * 0.06 * side,
        w,
        h * 0.62,
        side > 0 ? yaw : yaw + PI,
        tone,
        lit,
      )
      p.add(
        x + nx * 0.06 * side,
        y + h * 0.84,
        z + nz * 0.06 * side,
        w,
        h * 0.22,
        side > 0 ? yaw : yaw + PI,
        tone,
        lit * 0.55,
      )
    }
  }
}

/** A tall open lattice fence: thin uprights under two long rails. */
export function lattice(k, ax, az, bx, bz, y, h = 3.6) {
  const len = hypot(bx - ax, bz - az),
    n = max(1, round(len / 0.34)),
    yaw = Math.atan2(-(bz - az), bx - ax)
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      post = i % 8 === 0
    k.box(
      'timber',
      post ? wood : lacquer,
      ax + (bx - ax) * t,
      y,
      az + (bz - az) * t,
      post ? 0.16 : 0.055,
      post ? h + 0.3 : h,
      post ? 0.16 : 0.055,
      { yaw },
    )
  }
  for (const v of [0.9, h * 0.72, h - 0.06])
    k.box('timber', wood, (ax + bx) / 2, y + v, (az + bz) / 2, len, 0.09, 0.12, { yaw })
}

/**
 * A tiled roof whose eaves sweep up at the corners. The ridge runs along x for
 * a wide building. `lift` is the sweep, `rise` the height of the ridge.
 */
export function eaves(w, d, rise, lift = 0.9, rows = 8, cols = 20) {
  const at = (t, side, u) => {
    // t runs from eave to ridge; u along the side from -1 to 1.
    const s = 1 - t * 0.82,
      ridge = max(0, w - d) / 2
    const hw = ridge * t + (w / 2 - ridge * t) * s,
      hd = (d / 2) * s
    const y = rise * t ** 1.55 + lift * abs(u) ** 3.2 * (1 - t) ** 2
    const out = 1 + 0.06 * abs(u) ** 3 * (1 - t)
    return side < 2
      ? [u * hw * out, y, (side ? -1 : 1) * hd * out]
      : [(side === 2 ? 1 : -1) * hw * out, y, u * hd * out]
  }
  const position = []
  for (let side = 0; side < 4; side++) {
    const flip = side === 1 || side === 2
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const u = (i / cols) * 2 - 1,
          v = ((i + 1) / cols) * 2 - 1
        const a = at(j / rows, side, u),
          b = at(j / rows, side, v),
          c = at((j + 1) / rows, side, v),
          e = at((j + 1) / rows, side, u)
        const quad = flip ? [a, c, b, a, e, c] : [a, b, c, a, c, e]
        for (const point of quad) position.push(...point)
        // The underside, so the roof reads from below.
        for (const point of [...quad].reverse()) position.push(point[0], point[1] - 0.14, point[2])
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.computeVertexNormals()
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2))
  return g
}
export function roof(k, x, y, z, w, d, rise, lift, tone = tile, trim = red, ridgeCol = brass) {
  k.shape('slate', tone, eaves(w, d, rise, lift), x, y, z)
  // Underside eave board and gilded ridge beam.
  k.box('timber', trim, x, y - 0.3, z, w - 0.5, 0.22, d - 0.5, { base: true })
  k.box('metal', ridgeCol, x, y + rise * 0.93, z, max(1, w - d), 0.28, 0.32)
}
