import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { batches, rig } from '../../../shared/traveler.js'
import * as nodes from './material-nodes.js'
import { kit, iron, gold, pi } from './kit.js'
import {
  bulkhead,
  decks,
  deckAt,
  helm,
  lounge,
  mast,
  mizzen,
  outline,
  stairs,
} from './merry-plan.js'

// The Going Merry, after Oda's chapter 99 drawings and the anime colour sheet:
// a tubby brown hull, white scrolled rails, a ram's head over the bow gun, a
// square main sail, a striped lateen, and Nami's grove on the lounge roof.
const white = 0xffffff,
  plank = 0xa87245,
  dark = 0x6d4428,
  steel = 0x4a4f58,
  collar = 0x8f95a0,
  spar = 0xb9854c,
  horn = 0x8d7468,
  cream = 0xf4ead2,
  black = 0x14151a,
  rope = 0x4a382c
const up = new T.Vector3(0, 1, 0)
const V = (x, y, z) => new T.Vector3(x, y, z)
const clamp = T.MathUtils.clamp

// Collects smooth, vertex-coloured parts into a single draw.
function forge() {
  const parts = []
  const tint = new T.Color()
  function add(geometry, color, grain = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const { count } = g.attributes.position
    if (!g.attributes.color) {
      const colors = new Float32Array(count * 3)
      tint.set(color)
      for (let i = 0; i < count; i++) tint.toArray(colors, i * 3)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
    }
    if (!grain) g.attributes.uv.array.fill(0)
    for (const name of Object.keys(g.attributes))
      if (!['position', 'normal', 'uv', 'color'].includes(name)) g.deleteAttribute(name)
    parts.push(g)
  }
  // fn(u, v) places a point. Colour may vary by cell.
  function grid(fn, nu, nv, color, { flat = false, grain = 0 } = {}) {
    const at = [],
      uv = [],
      index = []
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const p = fn(i / nu, j / nv)
        at.push(p.x, p.y, p.z)
        uv.push((i / nu) * grain, (j / nv) * grain)
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i,
          b = a + nu + 1
        index.push(a, b, a + 1, b, b + 1, a + 1)
      }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(index)
    if (flat) g = g.toNonIndexed()
    g.computeVertexNormals()
    add(g, color, grain)
  }
  // A squared timber bent along a path. Normals point away from the hull.
  function band(path, normals, width, thick, color) {
    const n = path.length
    const frame = path.map((p, i) => {
      const t = path[Math.min(n - 1, i + 1)]
        .clone()
        .sub(path[Math.max(0, i - 1)])
        .normalize()
      const out = normals[i].clone().addScaledVector(t, -normals[i].dot(t)).normalize()
      return { p, out, side: t.clone().cross(out).normalize() }
    })
    const w = typeof width === 'function' ? width : () => width
    const corners = [
      [-0.5, -0.3],
      [-0.5, 0.75],
      [-0.36, 1],
      [0.36, 1],
      [0.5, 0.75],
      [0.5, -0.3],
    ]
    const at = (i, k) => {
      const { p, out, side } = frame[i]
      const [a, b] = corners[k % corners.length]
      return p
        .clone()
        .addScaledVector(side, a * w(i / (n - 1)))
        .addScaledVector(out, b * thick)
    }
    for (let k = 0; k < corners.length; k++)
      grid((u, v) => at(Math.round(v * (n - 1)), k + Math.round(u)), 1, n - 1, color)
    for (const i of [0, n - 1]) {
      const g = new T.BufferGeometry()
      const ring = corners.map((_, k) => at(i, k))
      const at3 = []
      for (let k = 1; k < ring.length - 1; k++)
        for (const p of i ? [ring[0], ring[k], ring[k + 1]] : [ring[0], ring[k + 1], ring[k]])
          at3.push(p.x, p.y, p.z)
      g.setAttribute('position', new T.Float32BufferAttribute(at3, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(new Array((at3.length / 3) * 2).fill(0), 2))
      g.computeVertexNormals()
      add(g, color)
    }
  }
  // Round stock whose radius may change along its length.
  function tube(points, radius, color, sides = 12, steps = points.length * 4, squash = 1) {
    const curve = new T.CatmullRomCurve3(points)
    const frames = curve.computeFrenetFrames(steps, false)
    const r = typeof radius === 'function' ? radius : () => radius
    grid(
      (u, v) => {
        const i = Math.round(v * steps),
          a = u * pi * 2
        return curve
          .getPointAt(v)
          .addScaledVector(frames.normals[i], Math.cos(a) * r(v))
          .addScaledVector(frames.binormals[i], Math.sin(a) * r(v) * squash)
      },
      sides,
      steps,
      color,
    )
  }
  function lathe(profile, matrix, color, sides = 28) {
    const g = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      sides,
    )
    add(g.applyMatrix4(matrix), color)
  }
  function ball(at, size, color, turn, detail = 28) {
    const g = new T.SphereGeometry(1, detail, Math.round(detail * 0.7)).scale(...size)
    if (turn) g.applyQuaternion(turn)
    add(g.translate(at.x, at.y, at.z), color)
  }
  function mesh() {
    const m = new T.MeshLambertNodeMaterial({ vertexColors: true, side: T.DoubleSide })
    nodes.hullPlanks(m)
    const o = new T.Mesh(mergeGeometries(parts), m)
    for (const g of parts) g.dispose()
    o.castShadow = o.receiveShadow = true
    return o
  }
  return { add, grid, band, tube, lathe, ball, mesh }
}

const keel = -1.75
const rake = (v, y) => v * (1 - (v < 0 ? 0.2 : 0.1) * (1 - clamp((y - keel) / 4.6, 0, 1)) ** 1.6)
function fullness(y) {
  if (y > decks.main) return 1 - 0.018 * (y - decks.main)
  const h = clamp((y - keel) / (decks.main - keel), 0, 1)
  return Math.max(0.05, (1 - (1 - h) ** 2.4) ** 0.72)
}
// A point on the planking, and the way out of the hull there.
function skin(side, v, y, off = 0) {
  const d = 0.02
  const slope = (outline(Math.min(10, v + d)) - outline(Math.max(-10, v - d))) / (d * 2)
  const out = V(side, 0, clamp(-slope, -6, 6)).normalize()
  const p = V(side * outline(v) * fullness(y), y, rake(v, y)).addScaledVector(out, off)
  return { p, out }
}
const sheer = (v) => 0.42 * (v / 10) ** 2

function planking(f) {
  const rows = 34,
    top = 5.02
  const shades = [0, 0.05, -0.05, 0.025, -0.025, 0.07]
  const c = new T.Color()
  for (const side of [-1, 1])
    for (let j = 0; j < rows; j++) {
      const y0 = keel + ((top - keel) * j) / rows,
        y1 = keel + ((top - keel) * (j + 1)) / rows
      const mid = (y0 + y1) / 2
      const spans =
        mid > 3.38
          ? [
              [-10, bulkhead.fore],
              [bulkhead.aft, 10],
            ]
          : [[-10, 10]]
      for (const [from, to] of spans) {
        // Boards butt at staggered joints. A dark seam lies between courses.
        const n = Math.max(1, Math.round((to - from) / 2.5))
        for (let k = 0; k < n; k++) {
          const a = from + ((to - from) * k) / n,
            b = from + ((to - from) * (k + 1)) / n
          const banded = mid > 1.35 && mid < 2.35
          c.set(banded ? steel : mid < 0.2 ? 0x7d4f2e : plank).offsetHSL(
            0,
            0,
            shades[(k * 5 + j * 7) % 6] * (banded ? 0.25 : 0.55),
          )
          f.grid(
            (u, w) => skin(side, a + (b - a) * u, y0 + (y1 - y0 - 0.022) * w, 0.018).p,
            10,
            1,
            c.getHex(),
            { grain: 0.34 },
          )
        }
        f.grid((u, w) => skin(side, from + (to - from) * u, y0 + (y1 - y0) * w).p, 40, 1, 0x3a2417)
      }
    }
  // Transom
  f.grid(
    (u, w) => {
      const { p } = skin(1, 10, keel + (top - keel) * w)
      return V(p.x * (u * 2 - 1), p.y, p.z - 0.03)
    },
    2,
    rows,
    0x3a2417,
  )
  for (let j = 0; j < rows; j++) {
    const at = (w) => keel + ((top - keel) * (j + w)) / rows
    f.grid(
      (u, w) => {
        const { p } = skin(1, 10, at(w * 0.93))
        return V(p.x * (u * 2 - 1), p.y, p.z)
      },
      4,
      1,
      at(0.5) > 1.35 && at(0.5) < 2.35 ? steel : j % 2 ? plank : 0x9c6a3f,
      { grain: 0.4 },
    )
  }
}

function laidDeck(f, from, to, y, holes = () => false) {
  const width = 0.27
  const tones = [0xcf9f66, 0xc4925a, 0xd6aa72, 0xc89a60]
  const n = Math.max(6, Math.round((to - from) / 0.3))
  const half = (v) => outline(v) * fullness(y) - 0.06
  f.grid(
    (u, w) => {
      const v = from + (to - from) * w
      return V(half(v) * (u * 2 - 1), y - 0.012, rake(v, y))
    },
    2,
    n,
    0x553722,
  )
  for (let i = -15; i < 15; i++) {
    const a = i * width + 0.012,
      b = (i + 1) * width - 0.012
    if (holes(a)) continue
    f.grid(
      (u, w) => {
        const v = from + (to - from) * w,
          h = half(v)
        return V(clamp(u ? b : a, -h, h), y, rake(v, y))
      },
      1,
      n,
      tones[(i + 60) % 4],
      { grain: 0.3 },
    )
  }
}

// The white timber that runs along each raised deck and curls into a scroll
// where the deck steps down to the waist.
function scrolledCap(f, side, fore) {
  const y = (fore ? decks.fore : decks.aft) + 0.2
  const start = fore ? -9.97 : 9.97,
    end = fore ? bulkhead.fore + 0.3 : bulkhead.aft - 0.3
  const path = [],
    normals = []
  for (let i = 0; i <= 44; i++) {
    // Crowd samples toward the round of the bow.
    const t = fore ? 1 - (1 - i / 44) ** 1 : i / 44
    const v = start + (end - start) * (fore ? t ** 1.7 : t)
    const { p, out } = skin(side, v, y, 0.02)
    p.y += sheer(v)
    path.push(p)
    normals.push(out)
  }
  const dir = fore ? 1 : -1
  const { p: tip, out } = skin(side, end, y, 0.02)
  const r0 = 0.86,
    base = tip.y + sheer(end)
  for (let i = 1; i <= 60; i++) {
    const a = (i / 60) * pi * 3.55
    const r = r0 * (1 - i / 60) ** 0.82 + 0.1
    path.push(V(tip.x, base - r0 - 0.1 + Math.cos(a) * r, tip.z + dir * Math.sin(a) * r))
    normals.push(out)
  }
  f.band(path, normals, (t) => 0.46 - (0.2 * Math.max(0, t - 0.42)) / 0.58, 0.17, white)
  f.ball(V(tip.x + side * 0.06, base - r0 - 0.1, tip.z), [0.15, 0.17, 0.17], white, null, 14)
}

function railing(f, side, fore) {
  const y = fore ? decks.fore : decks.aft
  const from = fore ? -9.93 : 9.9,
    to = fore ? bulkhead.fore - 0.25 : bulkhead.aft + 0.65
  const point = (v, h) => {
    const { p, out } = skin(side, v, y + 0.35, -0.09)
    p.y = y + 0.35 + sheer(v) + h
    return { p, out }
  }
  const path = [],
    normals = []
  for (let i = 0; i <= 40; i++) {
    const v = from + (to - from) * (fore ? (i / 40) ** 1.7 : i / 40)
    path.push(point(v, 0.86).p)
    normals.push(up)
  }
  const end = path.at(-1),
    dir = fore ? 1 : -1
  // The handrail also finishes in a small upright curl.
  for (let i = 1; i <= 30; i++) {
    const a = (i / 30) * pi * 2.7,
      r = 0.25 * (1 - i / 30) + 0.05
    path.push(V(end.x, end.y + 0.3 - Math.cos(a) * r, end.z + dir * Math.sin(a) * r))
    normals.push(up)
  }
  const flat = path.map((_, i) => (i > 40 ? V(side, 0, 0) : normals[i]))
  f.band(path.slice(0, 41), flat.slice(0, 41), 0.25, 0.11, white)
  f.tube(path.slice(39), 0.085, white, 10, 60)
  // Even spacing along the curve, not along the keel.
  let last = path[0],
    due = 0.12
  for (let i = 1; i <= 40; i++) {
    const seg = path[i].distanceTo(last)
    due -= seg
    if (due <= 0) {
      const foot = path[i].clone()
      foot.y -= 0.9
      f.lathe(
        [
          [0.075, 0],
          [0.05, 0.12],
          [0.072, 0.42],
          [0.045, 0.78],
          [0.07, 0.9],
        ],
        new T.Matrix4().makeTranslation(foot.x, foot.y, foot.z),
        white,
        8,
      )
      due += 0.46
    }
    last = path[i]
  }
}

function figurehead(f) {
  // The white stem forks round the gun, sweeps back along the wale and rises
  // to the rail, as on the colour sheet.
  for (const side of [-1, 1]) {
    const stations = [
      [-9.985, 5.1],
      [-9.95, 4.6],
      [-9.82, 4.05],
      [-9.6, 3.5],
      [-9.3, 3.0],
      [-8.8, 2.66],
      [-8.1, 2.55],
      [-7.4, 2.66],
      [-6.8, 3.02],
      [-6.35, 3.6],
      [-6.1, 4.25],
      [-6.0, 4.9],
    ]
    const guide = new T.CatmullRomCurve3(stations.map(([v, y]) => V(v, y, 0)))
    const path = [],
      normals = []
    for (let i = 0; i <= 60; i++) {
      const { x, y } = guide.getPoint(i / 60)
      const { p, out } = skin(side, x, y, 0.04)
      path.push(p)
      normals.push(out)
    }
    f.band(path, normals, (t) => 0.62 - 0.22 * t, 0.2, white)
    // Frames below the wale carry the same white timber to the waterline.
    for (const [v, a, b, w] of [
      [-8.9, 2.75, -0.3, 0.6],
      [-3.75, 4.7, 0.2, 0.32],
      [bulkhead.aft + 0.15, 4.9, 0.2, 0.32],
      [6, 4.9, 0.3, 0.27],
      [9.4, 5.1, 0.3, 0.3],
    ]) {
      const line = Array.from({ length: 15 }, (_, i) => skin(side, v, a + ((b - a) * i) / 14, 0.03))
      f.band(
        line.map((q) => q.p),
        line.map((q) => q.out),
        (t) => w * (1 - 0.45 * t),
        0.13,
        white,
      )
    }
    const wale = Array.from({ length: 61 }, (_, i) =>
      skin(side, -9.9 + (19.9 * i) / 60, decks.main - 0.36, 0.03),
    )
    f.band(
      wale.map((q) => q.p),
      wale.map((q) => q.out),
      0.24,
      0.12,
      white,
    )
    // Rivets on the iron belt
    for (let i = 0; i < 22; i++) {
      const { p } = skin(side, -8.4 + i * 0.86, 1.85, 0.04)
      f.ball(p, [0.07, 0.07, 0.07], 0x8b919c, null, 8)
    }
  }
  // Neck
  const spine = [
    V(0, 4.35, -9.92),
    V(0, 5.3, -10.1),
    V(0, 6.2, -10.35),
    V(0, 7.0, -10.75),
    V(0, 7.75, -11.35),
  ]
  f.tube(spine, (t) => 0.78 - 0.3 * Math.sin(Math.min(1, t * 1.35) * pi * 0.5), white, 22, 30)
  f.tube([V(0, 5.55, -10.15), V(0, 5.85, -10.24), V(0, 6.12, -10.33)], 0.605, collar, 22, 8)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * pi * 2
    for (const y of [5.64, 6.05])
      f.ball(
        V(Math.sin(a) * 0.61, y, -10.17 - (y - 5.55) * 0.31 + Math.cos(a) * 0.61),
        [0.045, 0.045, 0.045],
        0xc7ccd4,
        null,
        8,
      )
  }
  // Head: a plain round egg, wider than it is tall, with a soft muzzle.
  const c = V(0, 8.45, -11.85),
    R = V(1.2, 1.08, 1.3)
  const onHead = (x, y, lift = 0) => {
    const nx = x / R.x,
      ny = y / R.y
    const nz = -Math.sqrt(Math.max(0.001, 1 - nx * nx - ny * ny))
    const n = V(nx / R.x, ny / R.y, nz / R.z).normalize()
    return {
      p: V(x, y, nz * R.z)
        .add(c)
        .addScaledVector(n, lift),
      n,
    }
  }
  f.ball(c, [R.x, R.y, R.z], white, null, 48)
  const facing = (n) => new T.Quaternion().setFromUnitVectors(V(0, 0, -1), n)
  for (const side of [-1, 1]) {
    const { p, n } = onHead(side * 0.8, 0.2)
    const q = facing(n)
    f.ball(p, [0.3, 0.35, 0.05], black, q)
    f.ball(p.clone().addScaledVector(n, 0.016), [0.255, 0.305, 0.05], 0xffffff, q)
    f.ball(p.clone().addScaledVector(n, 0.036), [0.13, 0.19, 0.045], black, q)
    f.ball(
      p
        .clone()
        .addScaledVector(n, 0.075)
        .add(V(side * -0.03, 0.09, 0)),
      [0.04, 0.05, 0.02],
      0xffffff,
      q,
      10,
    )
    // Smile, two arcs meeting under the short line of the nose
    const lip = Array.from({ length: 9 }, (_, i) => {
      const t = i / 8
      return onHead(side * 0.47 * t, -0.37 - 0.16 * Math.sin(t * pi * 0.72), 0.004).p
    })
    f.tube(lip, 0.024, 0x37302f, 6, 24)
    const nostril = Array.from(
      { length: 5 },
      (_, i) => onHead(side * (0.03 + 0.045 * i), -0.1 + 0.022 * i, 0.004).p,
    )
    f.tube(nostril, 0.022, 0x37302f, 6, 12)
    // Ribbed horns grow from the crown, curl back, down and forward again.
    const coil = Array.from({ length: 40 }, (_, i) => {
      const t = i / 39,
        a = -0.35 + t * pi * 2.35,
        r = 0.74 - 0.5 * t
      return V(
        side * (0.72 + 0.62 * t ** 0.8),
        c.y + 0.42 + Math.cos(a) * r,
        c.z + 0.72 + Math.sin(a) * r,
      )
    })
    f.tube(coil, (t) => (0.36 - 0.27 * t) * (1 + 0.07 * Math.sin(t * 95)), horn, 14, 150)
    f.ball(coil.at(-1), [0.1, 0.1, 0.1], horn, null, 10)
    // Ears tucked under the horns
    f.ball(
      V(side * 1.24, c.y - 0.12, c.z + 0.42),
      [0.34, 0.13, 0.2],
      white,
      new T.Quaternion().setFromEuler(new T.Euler(0, side * 0.5, side * -0.55)),
      16,
    )
  }
  f.tube(
    Array.from({ length: 5 }, (_, i) => onHead(0, -0.13 - i * 0.06, 0.004).p),
    0.024,
    0x37302f,
    6,
    12,
  )
}

function cannon(f, at, yaw, scale = 1) {
  const m = new T.Matrix4().compose(
    at,
    new T.Quaternion().setFromEuler(new T.Euler(-pi / 2, yaw, 0, 'YXZ')),
    V(scale, scale, scale),
  )
  f.lathe(
    [
      [0, -0.6],
      [0.52, -0.6],
      [0.52, 0.1],
      [0.46, 0.14],
      [0.42, 1.1],
      [0.5, 1.14],
      [0.5, 1.3],
      [0.41, 1.34],
      [0.38, 2.0],
      [0.5, 2.1],
      [0.53, 2.32],
      [0.46, 2.42],
      [0.31, 2.42],
      [0.29, 1.5],
      [0, 1.5],
    ],
    m,
    0x77705e,
  )
  f.lathe(
    [
      [0, 2.0],
      [0.3, 2.0],
      [0.3, 2.43],
    ],
    m,
    black,
  )
}

export const jollyRoger = (ctx, x, y, s) => {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.lineJoin = ctx.lineCap = 'round'
  const shape = (fill, draw, line = 0.045) => {
    ctx.beginPath()
    draw()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.lineWidth = line
    ctx.strokeStyle = '#17161a'
    ctx.stroke()
  }
  // Crossed bones, each a shaft with two knuckles at either end
  for (const a of [0.62, pi - 0.62]) {
    ctx.save()
    ctx.translate(0, 0.12)
    ctx.rotate(a)
    shape('#f8f6ee', () => {
      ctx.moveTo(-1.5, -0.1)
      ctx.arc(-1.62, -0.17, 0.17, 0.5, -2.4, true)
      ctx.arc(-1.62, 0.17, 0.17, 2.4, -0.5, true)
      ctx.lineTo(1.5, 0.1)
      ctx.arc(1.62, 0.17, 0.17, pi + 0.5, pi - 2.4, true)
      ctx.arc(1.62, -0.17, 0.17, pi + 2.4, pi - 0.5, true)
      ctx.closePath()
    })
    ctx.restore()
  }
  shape('#f8f6ee', () => {
    ctx.moveTo(-0.44, 0.55)
    ctx.quadraticCurveTo(-0.52, 1.08, -0.3, 1.16)
    ctx.quadraticCurveTo(0, 1.26, 0.3, 1.16)
    ctx.quadraticCurveTo(0.52, 1.08, 0.44, 0.55)
  })
  shape('#f8f6ee', () => ctx.ellipse(0, 0, 0.82, 0.76, 0, 0, pi * 2))
  ctx.lineWidth = 0.035
  ctx.beginPath()
  for (const u of [-0.27, -0.09, 0.09, 0.27]) {
    ctx.moveTo(u, 0.62)
    ctx.lineTo(u, 0.92)
  }
  ctx.moveTo(-0.44, 0.63)
  ctx.quadraticCurveTo(0, 0.72, 0.44, 0.63)
  ctx.stroke()
  for (const s2 of [-1, 1])
    shape('#17161a', () => ctx.ellipse(s2 * 0.32, 0.13, 0.215, 0.24, s2 * 0.12, 0, pi * 2), 0.01)
  shape('#17161a', () => ctx.ellipse(0, 0.44, 0.09, 0.075, 0, 0, pi * 2), 0.01)
  // The straw hat: brim, crown and red ribbon
  shape('#f2b93b', () => ctx.ellipse(0, -0.24, 1.16, 0.19, 0, 0, pi * 2))
  shape('#f7c64c', () => {
    ctx.moveTo(-0.7, -0.27)
    ctx.bezierCurveTo(-0.72, -1.06, 0.72, -1.06, 0.7, -0.27)
    ctx.quadraticCurveTo(0, -0.12, -0.7, -0.27)
  })
  shape('#c42b25', () => {
    ctx.moveTo(-0.7, -0.3)
    ctx.lineTo(-0.69, -0.5)
    ctx.quadraticCurveTo(0, -0.34, 0.69, -0.5)
    ctx.lineTo(0.7, -0.3)
    ctx.quadraticCurveTo(0, -0.13, -0.7, -0.3)
  })
  ctx.restore()
}

function cloth(width, height, paint, clock, { amount = 0.09, speed = 2.1, pin = 'top' } = {}) {
  const m = new T.MeshLambertNodeMaterial({ side: T.DoubleSide })
  if (globalThis.document?.createElement) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    paint(canvas.getContext('2d'), width, height)
    m.map = new T.CanvasTexture(canvas)
    m.map.colorSpace = T.SRGBColorSpace
    m.map.anisotropy = 8
  }
  const time = N.reference('value', 'float', clock)
  // The head of a sail is laced to its yard, and a flag to its staff.
  const free = pin === 'top' ? N.oneMinus(N.uv().y).mul(N.uv().y).mul(4) : N.uv().x
  m.positionNode = N.positionLocal.add(
    N.normalLocal.mul(
      N.sin(
        time
          .mul(speed)
          .sub(N.uv().x.mul(pin === 'top' ? 5 : 9))
          .add(N.uv().y.mul(6)),
      )
        .mul(amount)
        .mul(free),
    ),
  )
  return m
}
function sheet(fn, nu, nv, material) {
  const at = [],
    uv = [],
    index = []
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const p = fn(i / nu, j / nv)
      at.push(p.x, p.y, p.z)
      uv.push(i / nu, 1 - j / nv)
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i,
        b = a + nu + 1
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const o = new T.Mesh(g, material)
  o.castShadow = o.receiveShadow = true
  return o
}

const yard = { y: 14.1, half: 5.7, v: -1.15 }
const boom = { a: V(0, 9.75, 3.2), b: V(0, 15.1, 12.6), c: V(0, 8.2, 11.9) }

function canvasWork(ship, clock) {
  const open = new T.Group(),
    mainSail = new T.Group(),
    lateen = new T.Group(),
    furled = new T.Group()
  ship.add(open, furled)
  open.add(mainSail, lateen)
  const drop = 7.1
  mainSail.position.set(0, yard.y - 0.12, yard.v)
  const linen = cloth(
    1536,
    1152,
    (ctx, w, h) => {
      ctx.fillStyle = '#efe6cf'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#0000000a' : '#ffffff24'
        ctx.fillRect((i * w) / 12, 0, w / 12, h)
        ctx.fillStyle = '#8d7c5c66'
        ctx.fillRect((i * w) / 12, 0, 3, h)
      }
      ctx.strokeStyle = '#8d7c5c'
      ctx.lineWidth = 12
      ctx.strokeRect(6, 6, w - 12, h - 12)
      jollyRoger(ctx, w / 2, h * 0.48, w * 0.195)
    },
    clock,
    { amount: 0.1, speed: 1.9 },
  )
  // Mirrored in x: the crew's mark reads correctly from ahead.
  mainSail.add(
    sheet(
      (u, w) => {
        const x = (0.5 - u) * 2
        const spread = 5.15 - 0.35 * w + 0.5 * w * w
        const belly = Math.sin(pi * (0.12 + 0.82 * w)) * (1 - 0.55 * x * x)
        const arch = 0.95 * (1 - x * x) * w ** 3
        return V(x * spread, -drop * w + arch, -0.1 - belly * 2.35)
      },
      36,
      24,
      linen,
    ),
  )
  const stripes = cloth(
    900,
    64,
    (ctx, w, h) => {
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 ? '#f6ecd0' : '#c23a2b'
        ctx.fillRect((i * w) / 9, 0, w / 9 + 1, h)
      }
    },
    clock,
    { amount: 0.1, speed: 2.3 },
  )
  const foot = boom.c.clone().sub(boom.a)
  lateen.position.copy(boom.a)
  lateen.add(
    sheet(
      (u, w) => {
        const top = boom.b
          .clone()
          .sub(boom.a)
          .multiplyScalar(0.04 + 0.92 * u)
        const low = foot.clone().multiplyScalar(0.04 + 0.94 * u)
        low.y += 0.55 * Math.sin(pi * u)
        const p = top.lerp(low, w)
        p.x = 0.16 + 1.05 * Math.sin(pi * w * 0.86) * Math.sin(pi * (0.14 + u * 0.76))
        return p
      },
      30,
      18,
      stripes,
    ),
  )
  // Clewed up: loose bundles hang between the gaskets.
  const bundle = forge()
  const swag = (from, to, ties, fat, tone, bars) => {
    for (let k = 0; k < ties; k++) {
      const a = from.clone().lerp(to, k / ties),
        b = from.clone().lerp(to, (k + 1) / ties)
      const mid = 1 - Math.abs((k + 0.5) / ties - 0.5) * 1.1
      const line = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8
        const p = a.clone().lerp(b, t)
        p.y -= 0.18 + fat * mid * Math.sin(pi * t) * 0.95
        return p
      })
      const r = (t) => 0.13 + fat * mid * Math.sin(pi * t) * (0.62 + 0.05 * Math.sin(t * 31))
      if (!bars) bundle.tube(line, r, tone, 14, 26, 0.55)
      else {
        const curve = new T.CatmullRomCurve3(line)
        for (let s = 0; s < 3; s++) {
          const pts = Array.from({ length: 5 }, (_, i) => curve.getPointAt((s + i / 4) / 3))
          bundle.tube(pts, (t) => r((s + t) / 3), (k + s) % 2 ? cream : 0xc23a2b, 14, 9, 0.55)
        }
      }
    }
  }
  swag(V(-5.2, yard.y, yard.v), V(5.2, yard.y, yard.v), 3, 0.95, 0xe6dcc4)
  swag(boom.a.clone().lerp(boom.b, 0.06), boom.a.clone().lerp(boom.b, 0.96), 3, 0.6, 0, true)
  furled.add(bundle.mesh())
  const flag = (staff, size) => {
    const m = cloth(
      384,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#16161b'
        ctx.fillRect(0, 0, w, h)
        jollyRoger(ctx, w * 0.5, h * 0.48, h * 0.24)
      },
      clock,
      { amount: 0.2, speed: 6, pin: 'hoist' },
    )
    const o = sheet((u, w) => V(0, -w * size * 0.68, u * size), 18, 8, m)
    o.position.copy(staff)
    ship.add(o)
  }
  flag(V(0, 18.6, mast.v + 0.1), 2.3)
  flag(V(0, 14.6, mizzen.v + 0.07), 1.35)
  let set = -1
  return (amount) => {
    if (amount === set) return
    set = amount
    const s = Math.max(0.03, amount)
    open.visible = amount > 0.02
    furled.visible = amount < 0.3
    mainSail.scale.set(0.93 + 0.07 * s, s, 0.25 + 0.75 * s)
    lateen.scale.set(s, 1, 1)
    lateen.visible = amount > 0.3
  }
}

function rigging(k, f) {
  const { beam, post, ball } = k
  // Main mast, thick at the foot with the iron repairs she carried to the end
  f.lathe(
    [
      [0.62, 2.7],
      [0.6, 6.6],
      [0.66, 6.62],
      [0.66, 6.8],
      [0.44, 6.86],
      [0.33, 14.9],
      [0.16, 18.9],
      [0, 18.95],
    ],
    new T.Matrix4().makeTranslation(0, 0, mast.v),
    spar,
    20,
  )
  for (const [y, h, r, c] of [
    [3.0, 0.45, 0.66, steel],
    [4.9, 0.95, 0.635, 0x767c8c],
    [6.0, 0.2, 0.64, dark],
    [8.4, 0.18, 0.45, dark],
    [9.9, 0.85, 0.432, 0x767c8c],
    [11.6, 0.18, 0.405, dark],
    [13.2, 0.18, 0.385, dark],
  ])
    post(c, 0, y, mast.v, r * 2, h, r * 2)
  // Crow's nest
  const nest = new T.Matrix4().makeTranslation(0, 15.1, mast.v)
  f.lathe(
    [
      [0.2, -0.35],
      [0.82, 0],
      [1.12, 0.95],
      [1.2, 0.97],
      [1.2, 1.1],
      [1.04, 1.1],
      [0.78, 0.1],
      [0, 0.1],
    ],
    nest,
    0x8a5a33,
    26,
  )
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * pi * 2
    beam(
      0x5b3a22,
      [Math.sin(a) * 0.84, 15.12, mast.v + Math.cos(a) * 0.84],
      [Math.sin(a) * 1.13, 16.05, mast.v + Math.cos(a) * 1.13],
      0.035,
    )
  }
  // Yards
  f.tube(
    [V(-yard.half, yard.y, yard.v), V(0, yard.y + 0.06, yard.v), V(yard.half, yard.y, yard.v)],
    (t) => 0.1 + 0.11 * Math.sin(pi * t),
    spar,
    12,
    30,
  )
  f.tube(
    [boom.a, boom.a.clone().lerp(boom.b, 0.5), boom.b],
    (t) => 0.07 + 0.09 * Math.sin(pi * t),
    spar,
    10,
    30,
  )
  for (let i = -6; i <= 6; i++) post(rope, i * 0.86, yard.y, yard.v, 0.44, 0.09, 0.44, 0, 0, pi / 2)
  f.lathe(
    [
      [0.21, 4.8],
      [0.17, 11.5],
      [0.09, 14.8],
      [0, 14.85],
    ],
    new T.Matrix4().makeTranslation(0, 0, mizzen.v),
    spar,
    14,
  )
  for (const y of [5.6, 7.4, 9.4, 12.1]) post(dark, 0, y, mizzen.v, 0.44, 0.13, 0.44)
  ball(gold, 0, 19.0, mast.v, 0.26, 0.26, 0.26)
  ball(gold, 0, 14.9, mizzen.v, 0.17, 0.17, 0.17)
  // Shrouds with ratlines, forestay and the lateen's lifts
  for (const side of [-1, 1]) {
    for (const [from, to, y] of [
      [-3.5, -2.35, decks.fore + 0.4],
      [2.75, 4.1, decks.aft + 0.4],
    ]) {
      const feet = [0, 1, 2, 3].map((i) => {
        const v = from + ((to - from) * i) / 3
        const base = v > bulkhead.fore && v < bulkhead.aft ? 3.6 : y
        return V(side * (outline(v) * fullness(base) + 0.05), base, v)
      })
      const head = V(side * 0.32, 14.7, mast.v)
      for (const p of feet) {
        beam(rope, p.toArray(), head.toArray(), 0.035)
        ball(0xd9d2c2, p.x, p.y + 0.18, p.z, 0.2, 0.28, 0.14)
      }
      for (let r = 1; r < 13; r++) {
        const t = r / 14
        beam(
          rope,
          feet[0].clone().lerp(head, t).toArray(),
          feet[3].clone().lerp(head, t).toArray(),
          0.024,
        )
      }
    }
    beam(rope, [side * yard.half * 0.96, yard.y, yard.v], [0, 17.4, mast.v], 0.028)
    beam(rope, [side * 0.12, 13.6, mizzen.v], [side * outline(9.3) * 0.94, 6.2, 9.2], 0.028)
  }
  for (const s of [-1, 1]) beam(rope, [s * 0.2, 15, mast.v - 0.3], [s * 1.9, 6.0, -8.75], 0.04)
  beam(rope, [0, 14.4, mizzen.v], boom.b.toArray(), 0.026)
  beam(rope, [0, 14.4, mizzen.v], boom.a.clone().lerp(boom.b, 0.24).toArray(), 0.026)
}

function deckhouse(f, k) {
  const { box, post, ball, part, beam } = k
  const wall = 0x7b4a2b
  // Bulkheads under the raised decks
  for (const [z, top, dir] of [
    [bulkhead.fore, decks.fore, 1],
    [bulkhead.aft, decks.aft, -1],
  ]) {
    const half = outline(z) * 0.985
    const n = 26
    for (let i = 0; i < n; i++) {
      const x = -half + ((i + 0.5) * half * 2) / n
      box(
        i % 3 ? wall : 0x87532f,
        x,
        (decks.main + top) / 2,
        z,
        (half * 2) / n - 0.012,
        top - decks.main,
        0.12,
      )
    }
    box(white, 0, top + 0.03, z, half * 2, 0.14, 0.26)
    // Low doors into the gun room and the store
    box(0x4a2a18, 0, decks.main + 0.82, z + dir * 0.05, 1.12, 1.64, 0.1)
    box(0x9c5f33, 0, decks.main + 0.79, z + dir * 0.09, 0.94, 1.54, 0.09)
    for (const y of [0.42, 1.14]) box(iron, 0, decks.main + y, z + dir * 0.14, 0.95, 0.07, 0.03)
    ball(gold, 0.35, decks.main + 0.8, z + dir * 0.17, 0.1, 0.1, 0.1)
    // Balustrade at the break of the deck, open at each flight of stairs
    for (let i = 0; i <= 15; i++) {
      const x = -half + 0.12 + (i * (half * 2 - 0.24)) / 15
      if (stairs.some(([a, b, , head]) => head === z && x > a - 0.1 && x < b + 0.1)) continue
      post(white, x, top + 0.45, z, 0.095, 0.8, 0.095)
      const next = x + (half * 2 - 0.24) / 15
      if (
        i < 15 &&
        !stairs.some(([a, b, , head]) => head === z && next > a - 0.1 && next < b + 0.1)
      )
        box(white, (x + next) / 2, top + 0.88, z, next - x + 0.12, 0.1, 0.19)
    }
  }
  for (const [a, b, foot, head, top] of stairs) {
    const steps = 8
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps
      box(
        i % 2 ? 0xc4925a : 0xd2a46b,
        (a + b) / 2,
        decks.main + (top - decks.main) * ((i + 1) / steps) - 0.05,
        foot + (head - foot) * t,
        b - a - 0.08,
        0.09,
        Math.abs(head - foot) / steps + 0.06,
      )
    }
    for (const x of [a, b]) {
      beam(white, [x, decks.main + 0.05, foot], [x, top, head], 0.15)
      beam(white, [x, decks.main + 0.95, foot], [x, top + 0.9, head], 0.1)
      post(white, x, decks.main + 0.5, foot, 0.13, 1, 0.13)
      ball(white, x, decks.main + 1.06, foot, 0.22, 0.22, 0.22)
    }
  }
  // Lounge: galley, table and helm behind a red-brown door
  const { front, back, half } = lounge
  const floor = decks.aft,
    top = decks.roof - 0.25
  const boards = (x, z, w, d, i) =>
    box([0x7a4526, 0x86502c, 0x713e22][i % 3], x, (floor + top) / 2, z, w, top - floor, d)
  for (let i = 0; i < 16; i++) {
    const x = -half + (i + 0.5) * ((half * 2) / 16)
    boards(x, front, (half * 2) / 16 - 0.012, 0.12, i)
    boards(x, back, (half * 2) / 16 - 0.012, 0.12, i + 1)
  }
  for (let i = 0; i < 13; i++) {
    const z = front + (i + 0.5) * ((back - front) / 13)
    for (const s of [-1, 1])
      boards(s * half, z, 0.12, (back - front) / 13 - 0.012, i + (s > 0 ? 1 : 0))
  }
  for (const x of [-half, half])
    for (const z of [front, back]) box(0x55301b, x, (floor + top) / 2, z, 0.24, top - floor, 0.24)
  box(0x55301b, 0, top + 0.02, (front + back) / 2, half * 2 + 0.55, 0.2, back - front + 0.55)
  box(0x8f6238, 0, top + 0.17, (front + back) / 2, half * 2 + 0.4, 0.12, back - front + 0.4)
  // Raised soil bed for the grove
  for (const s of [-1, 1]) {
    box(0x6a3d22, s * (half + 0.06), top + 0.42, (front + back) / 2, 0.13, 0.46, back - front + 0.2)
    box(0x6a3d22, 0, top + 0.42, s > 0 ? back + 0.08 : front - 0.08, half * 2 + 0.2, 0.46, 0.13)
  }
  box(0x4c3524, 0, top + 0.36, (front + back) / 2, half * 2, 0.3, back - front)
  box(0x3f2113, 0, floor + 1.02, front - 0.05, 1.16, 2.04, 0.1)
  box(0x9a4b2c, 0, floor + 0.98, front - 0.09, 0.98, 1.92, 0.09)
  part('disk', 0x9a4b2c, 0, floor + 1.94, front - 0.09, 0.98, 0.09, 0.5, 0, pi / 2)
  part('disk', 0xe8d9a8, 0, floor + 1.55, front - 0.13, 0.36, 0.06, 0.36, 0, pi / 2)
  ball(gold, 0.36, floor + 0.95, front - 0.17, 0.11, 0.11, 0.11)
  const porthole = (x, z, yaw) => {
    const n = [Math.sin(yaw), Math.cos(yaw)]
    part(
      'disk',
      gold,
      x + n[0] * 0.08,
      floor + 1.45,
      z + n[1] * 0.08,
      0.62,
      0.08,
      0.62,
      yaw,
      pi / 2,
    )
    part(
      'disk',
      0x7fd0c8,
      x + n[0] * 0.11,
      floor + 1.45,
      z + n[1] * 0.11,
      0.46,
      0.08,
      0.46,
      yaw,
      pi / 2,
    )
    box(gold, x + n[0] * 0.155, floor + 1.45, z + n[1] * 0.155, 0.035, 0.46, 0.02, yaw)
    box(gold, x + n[0] * 0.155, floor + 1.45, z + n[1] * 0.155, 0.46, 0.035, 0.02, yaw)
  }
  for (const s of [-1, 1]) {
    porthole(s * 1.35, front, pi)
    porthole(s * half, 5.75, (s * pi) / 2)
    porthole(s * half, 7.05, (s * pi) / 2)
    porthole(s * 1.1, back, 0)
  }
  // Nami's three tangerine trees, each of several rounded heads
  let seed = 5
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const greens = [0x4f9a38, 0x5fae42, 0x448a33, 0x6bb84a]
  for (const [x, z, s] of [
    [-1.12, 5.75, 0.96],
    [1.15, 5.85, 0.92],
    [0, 6.95, 1],
  ]) {
    post(0x5a3a22, x, top + 0.8, z, 0.2, 0.9, 0.2)
    for (const [dx, dy, dz, r] of [
      [0, 1.5, 0, 1.55],
      [-0.5, 1.15, 0.3, 1.2],
      [0.55, 1.2, 0.18, 1.2],
      [0.1, 1.12, -0.52, 1.18],
      [0.05, 1.92, 0.08, 1.05],
    ])
      part(
        'crown',
        greens[Math.floor(rand() * 4)],
        x + dx * s,
        top + (dy - 0.22) * s,
        z + dz * s,
        r * s,
        r * s * 0.92,
        r * s,
        rand() * 6,
      )
    for (let i = 0; i < 17; i++) {
      const a = rand() * pi * 2,
        h = rand() * 1.7 - 0.55
      const r = Math.sqrt(Math.max(0.1, 1 - (h / 1.35) ** 2)) * 1.2 * s
      ball(
        0xf58a1f,
        x + Math.sin(a) * r,
        top + (1.22 + h * 0.78) * s,
        z + Math.cos(a) * r,
        0.26,
        0.25,
        0.26,
      )
    }
  }
}

function fittings(f, k) {
  const { box, post, ball, beam, part } = k
  // Bow chaser in its arched port
  f.grid(
    (u, w) => {
      const x = (u * 2 - 1) * (1 - 0.25 * w) * 1.02
      const y = 2.86 + w * 1.75
      // Lie on the round of the bow, just outside the planks.
      let v = -10
      while (v < -8 && outline(v) * fullness(y) < Math.abs(x)) v += 0.02
      return V(x, y, rake(v, y) - 0.06)
    },
    16,
    10,
    black,
  )
  cannon(f, V(0, 3.62, -9.4), 0, 1.02)
  for (const side of [-1, 1]) {
    // Gun port and side cannon under the lounge
    const { p, out } = skin(side, 5.0, 3.72, 0.03)
    const yaw = Math.atan2(out.x, out.z)
    box(white, p.x, p.y, p.z, 1.2, 1.12, 0.16, yaw)
    box(black, p.x + side * 0.05, p.y, p.z, 0.86, 0.78, 0.14, yaw)
    cannon(f, p.clone().addScaledVector(out, -0.45), yaw + pi, 0.56)
    // Small square lights aft
    const w = skin(side, 7.8, 3.75, 0.03)
    const y2 = Math.atan2(w.out.x, w.out.z)
    box(white, w.p.x, w.p.y, w.p.z, 0.62, 0.72, 0.14, y2)
    box(0x7fd0c8, w.p.x + side * 0.04, w.p.y, w.p.z, 0.4, 0.5, 0.12, y2)
    // Waist bulwark, opened to starboard for the gangplank
    const spans =
      side > 0
        ? [
            [-2.5, -0.98],
            [0.98, 1.6],
          ]
        : [[-2.5, 1.6]]
    for (const [a, b] of spans) {
      const line = Array.from({ length: 13 }, (_, i) =>
        skin(side, a + ((b - a) * i) / 12, 3.42, -0.02),
      )
      f.band(
        line.map((q) => q.p),
        line.map(() => up),
        0.34,
        0.12,
        white,
      )
      f.grid((u, t) => skin(side, a + (b - a) * u, 2.78 + 0.66 * t, -0.05).p, 8, 1, 0x9a6a3f, {
        grain: 0.3,
      })
    }
    // Hawse and anchor
    const h = skin(side, -7.05, 3.72, 0.06)
    part('disk', iron, h.p.x, h.p.y, h.p.z, 0.52, 0.18, 0.52, Math.atan2(h.out.x, h.out.z), pi / 2)
    if (side > 0) {
      const g = skin(1, -4.9, 3.5, 0.4).p
      beam(rope, [h.p.x, h.p.y, h.p.z], [g.x, g.y + 0.95, g.z], 0.085)
      beam(iron, [g.x, g.y + 0.95, g.z], [g.x, g.y - 1.0, g.z], 0.15)
      beam(dark, [g.x, g.y + 0.62, g.z - 0.62], [g.x, g.y + 0.62, g.z + 0.62], 0.17)
      let prev
      for (let i = -8; i <= 8; i++) {
        const a = (i / 8) * 1.15
        const q = [g.x, g.y + 0.02 - Math.cos(a) * 1.05, g.z + Math.sin(a) * 1.05]
        if (prev) beam(iron, prev, q, 0.15)
        prev = q
      }
      for (const s of [-1, 1])
        part('cone', iron, g.x, g.y - 0.3, g.z + s * 0.98, 0.34, 0.42, 0.16, 0, s * 0.35)
    }
  }
  // Rudder and tiller on the transom
  box(dark, 0, 1.0, 10.05, 0.24, 4.3, 1.15, 0, 0.05)
  for (const y of [-0.4, 1.2, 2.6]) box(iron, 0, y, 9.95, 0.31, 0.16, 1.1, 0, 0.05)
  for (const s of [-1, 1]) {
    box(white, s * 1.25, 3.9, 10.06, 0.92, 0.92, 0.12)
    box(0x7fd0c8, s * 1.25, 3.9, 10.1, 0.68, 0.68, 0.12)
    box(white, s * 1.25, 3.9, 10.17, 0.06, 0.68, 0.03)
    box(white, s * 1.25, 3.9, 10.17, 0.68, 0.06, 0.03)
  }
  f.band(
    Array.from({ length: 15 }, (_, i) =>
      V((i / 14 - 0.5) * 2 * outline(10) * 0.98, decks.aft + 0.62, 9.98),
    ),
    Array.from({ length: 15 }, () => V(0, 0, 1)),
    0.46,
    0.17,
    white,
  )
  f.band(
    Array.from({ length: 15 }, (_, i) => V((i / 14 - 0.5) * 2 * outline(9.9) * 0.93, 6.53, 9.8)),
    Array.from({ length: 15 }, () => up),
    0.25,
    0.11,
    white,
  )
  for (let i = -5; i <= 5; i++) post(white, i * 0.46, 6.1, 9.8, 0.1, 0.9, 0.1)
  // Whipstaff with a small ram's head. She has no wheel.
  beam(spar, [helm.u, decks.aft, helm.v - 0.42], [helm.u, decks.aft + 1.12, helm.v - 0.5], 0.09)
  ball(white, helm.u, decks.aft + 1.2, helm.v - 0.52, 0.26, 0.24, 0.3)
  for (const s of [-1, 1]) {
    ball(horn, helm.u + s * 0.12, decks.aft + 1.27, helm.v - 0.44, 0.13, 0.16, 0.16)
    ball(black, helm.u + s * 0.075, decks.aft + 1.22, helm.v - 0.65, 0.05, 0.06, 0.04)
  }
  // Deck stores: water barrels, a grating hatch, the capstan and crates
  const barrel = (x, y, z, s = 1) => {
    f.lathe(
      [
        [0, 0],
        [0.29, 0],
        [0.36, 0.25],
        [0.38, 0.47],
        [0.36, 0.7],
        [0.29, 0.94],
        [0.25, 0.9],
        [0, 0.9],
      ],
      new T.Matrix4().makeTranslation(x, y, z).scale(V(s, s, s)),
      0xa9713d,
      16,
    )
    for (const h of [0.2, 0.74]) post(iron, x, y + h * s, z, 0.735 * s, 0.07 * s, 0.735 * s)
  }
  for (const [x, y, z, s] of [
    [-3.1, decks.main, 1.55, 1],
    [-2.85, decks.main, -1.2, 0.92],
    [2.75, decks.main, -2.6, 1],
    [1.95, decks.main, -2.85, 0.86],
    [2.4, decks.aft, 8.3, 0.9],
    [-2.35, decks.aft, 8.55, 0.95],
  ])
    barrel(x, y, z, s)
  box(dark, 0.95, decks.main + 0.05, 1.45, 1.1, 0.1, 0.95)
  for (let i = -3; i <= 3; i++) {
    box(0x3a2417, 0.95 + i * 0.145, decks.main + 0.12, 1.45, 0.05, 0.05, 0.86)
    box(0x3a2417, 0.95, decks.main + 0.115, 1.45 + i * 0.125, 1.0, 0.05, 0.05)
  }
  post(dark, 0, decks.fore + 0.36, -6.6, 0.62, 0.72, 0.62)
  post(iron, 0, decks.fore + 0.75, -6.6, 0.74, 0.12, 0.74)
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 4
    beam(
      spar,
      [Math.sin(a) * 0.95, decks.fore + 0.6, -6.6 + Math.cos(a) * 0.95],
      [-Math.sin(a) * 0.95, decks.fore + 0.6, -6.6 - Math.cos(a) * 0.95],
      0.075,
    )
  }
  for (let i = 0; i < 6; i++)
    part(
      'arch',
      0xd9c49a,
      -2.1,
      decks.fore + 0.05 + i * 0.045,
      -5.1,
      0.7 - i * 0.03,
      0.7 - i * 0.03,
      0.9,
      0,
      pi / 2,
    )
}

export function caravel(clock) {
  const ship = new T.Group()
  const f = forge()
  const k = kit(ship, 713, clock)
  planking(f)
  laidDeck(f, -9.85, bulkhead.fore, decks.fore)
  laidDeck(f, bulkhead.fore, bulkhead.aft, decks.main)
  laidDeck(f, bulkhead.aft, 9.95, decks.aft)
  for (const side of [-1, 1])
    for (const fore of [true, false]) {
      scrolledCap(f, side, fore)
      railing(f, side, fore)
    }
  figurehead(f)
  rigging(k, f)
  deckhouse(f, k)
  fittings(f, k)
  k.finish()
  ship.add(f.mesh())
  const sails = canvasWork(ship, clock)
  sails(1)
  const crew = batches(ship, true)
  const hands = [
    [-1.9, 0.5, 1.4, 'sailor'],
    [1.3, -5.2, pi, 'porter'],
    [-2.5, 5.7, -pi / 2, 'merchant'],
  ].map(([x, z, yaw, role], i) => ({
    actor: rig(83 + i, role, true),
    pose: { x, y: deckAt(x, z) ?? decks.main, z, yaw, gait: 0, mood: 'welcome', task: 'rest' },
  }))
  function animate(t) {
    crew.clear()
    for (const { actor, pose } of hands) crew.draw(actor, t, pose)
    crew.flush()
  }
  // Hard shadows are baked for the harbour, so a moving hull casts none.
  function moored(still) {
    ship.traverse((o) => {
      if (o.isMesh && !o.isSkinnedMesh) o.castShadow = still
    })
  }
  return { ship, animate, sails, moored }
}
