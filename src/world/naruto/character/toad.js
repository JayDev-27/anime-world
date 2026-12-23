import * as T from 'three/webgpu'
import * as N from 'three/tsl'
import { limb, lump, solid } from '../../../shared/solid.js'
import { random } from '../maps/route.js'

// The great toad of the summoning. docs/toad-study.md has the sources.
// Units are a toad three metres tall, facing +z. The realm scales it up.
const V = (x, y, z) => new T.Vector3(x, y, z)
const { lerp, smoothstep: smooth, clamp } = T.MathUtils
const coarse = () => !!globalThis.matchMedia?.('(pointer: coarse)').matches

const hues = Object.fromEntries(
  Object.entries({
    rust: 0x9c4a2b,
    bright: 0xcb6a35,
    dark: 0x5b2a1b,
    belly: 0xe2b98a,
    cream: 0xf0d3a6,
    wart: 0xb9663f,
    lip: 0xd0603a,
  }).map(([k, v]) => [k, new T.Color(v)]),
)

const torso = [
  lump([0, 1.36, -0.42], [1.42, 1.12, 1.62], { turn: [0.36, 0, 0] }),
  lump([0, 1.02, 0.34], [1.3, 0.94, 1.12], { soft: 0.5 }),
]
const head = [
  lump([0, 2.12, 0.82], [1.24, 0.72, 0.98], { soft: 0.4 }),
  lump([0, 2.1, 1.38], [0.98, 0.42, 0.66], { soft: 0.35 }),
  lump([0, 1.66, 1.12], [1.04, 0.5, 0.82], { soft: 0.3 }),
]
function sides(make) {
  return [-1, 1].flatMap((s) => make(s))
}
const knee = (s) => [s * 2.02, 1.02, 0.3],
  heel = (s) => [s * 1.62, 0.3, -0.98],
  sole = (s) => [s * 2.02, 0.17, 0.3],
  elbow = (s) => [s * 1.72, 0.92, 0.72],
  wrist = (s) => [s * 1.34, 0.24, 1.3]
const hindToes = [
  [-0.5, 0.52],
  [-0.2, 0.82],
  [0.14, 1.02],
  [0.5, 0.86],
  [0.92, 0.6],
]
const frontToes = [
  [-0.75, 0.5],
  [-0.24, 0.66],
  [0.24, 0.68],
  [0.8, 0.54],
]
const toeEnd = (s, [x, , z], [a, l]) => [x + s * Math.sin(a) * l, 0.075, z + Math.cos(a) * l]
const toes = (s, root, list, r) =>
  list.flatMap((t) => {
    const end = toeEnd(s, root, t)
    const mid = [lerp(root[0], end[0], 0.52), 0.17, lerp(root[2], end[2], 0.52)]
    return [
      limb([root[0], 0.17, root[2]], mid, r * 1.15, r * 0.82, { soft: 0.09 }),
      limb(mid, end, r * 0.86, r * 0.66, { soft: 0.05 }),
      lump(mid, [r * 1.02, r * 0.98, r * 1.02], { soft: 0.05 }),
      lump(end, [r * 1.05, r * 0.72, r * 1.15], { soft: 0.05 }),
    ]
  })
const body = solid([
  ...torso,
  ...head,
  ...sides((s) => [
    // Brow, orbit and the long poison gland behind it.
    lump([s * 0.74, 2.6, 0.86], [0.46, 0.4, 0.5], { soft: 0.22 }),
    lump([s * 0.8, 2.67, 1.12], [0.4, 0.385, 0.4], { soft: 0.1 }),
    lump([s * 0.93, 2.63, 1.42], [0.31, 0.19, 0.36], {
      turn: [0, s * 0.42, -s * 0.16],
      soft: 0.03,
      cut: true,
    }),
    lump([s * 0.56, 2.42, 1.42], [0.16, 0.12, 0.42], { turn: [0.3, s * 0.16, 0], soft: 0.16 }),
    lump([s * 1.02, 2.2, -0.02], [0.3, 0.27, 0.62], { turn: [0.2, -s * 0.2, 0], soft: 0.12 }),
    // Folded hind leg: thigh, calf, long ankle.
    limb([s * 1.0, 0.92, -1.02], knee(s), 0.6, 0.4, { soft: 0.3 }),
    lump([s * 1.52, 1.06, -0.32], [0.46, 0.5, 0.74], { turn: [0, s * 0.62, 0], soft: 0.2 }),
    limb(knee(s), heel(s), 0.38, 0.23, { soft: 0.1 }),
    lump([s * 1.96, 0.72, -0.2], [0.3, 0.32, 0.5], { turn: [0.3, s * 0.25, 0], soft: 0.14 }),
    limb(heel(s), sole(s), 0.24, 0.19, { soft: 0.08 }),
    lump(heel(s), [0.27, 0.25, 0.28], { soft: 0.1 }),
    ...toes(s, sole(s), hindToes, 0.115),
    // Bowed arm with a heavy forearm.
    limb([s * 1.12, 1.5, 0.66], elbow(s), 0.46, 0.32, { soft: 0.26 }),
    limb(elbow(s), wrist(s), 0.33, 0.21, { soft: 0.12 }),
    lump([s * 1.6, 0.68, 0.94], [0.31, 0.38, 0.31], { turn: [-0.7, 0, s * 0.4], soft: 0.14 }),
    lump([s * 1.34, 0.17, 1.36], [0.27, 0.16, 0.25], { soft: 0.12 }),
    ...toes(s, wrist(s), frontToes, 0.105),
  ]),
])
const trunk = solid(torso.concat(head[2]))
// What the coat lies on: the body with its shoulders and hips.
const mount = solid([
  ...torso,
  lump([0, 2.04, 0.5], [1.12, 0.6, 0.8], { soft: 0.4 }),
  ...sides((s) => [
    lump([s * 1.02, 2.2, -0.02], [0.34, 0.3, 0.66], { turn: [0.2, -s * 0.2, 0], soft: 0.45 }),
    limb([s * 1.05, 1.55, 0.62], [s * 1.4, 1.28, 0.66], 0.48, 0.42, { soft: 0.3 }),
    limb([s * 1.0, 0.92, -1.02], [s * 1.5, 1.0, -0.5], 0.6, 0.52, { soft: 0.3 }),
  ]),
])

// Height of the lips over the face.
const mouth = (x) => 1.86 + 0.2 * Math.abs(x / 1.15) ** 2.4 + 0.035 * Math.cos(x * 5)
const lips = () =>
  Array.from({ length: 41 }, (_, i) => {
    const x = lerp(-1.15, 1.15, i / 40)
    const p = V(x * 1.05, mouth(x), 0.7 + 1.75 * Math.sqrt(Math.max(0, 1 - (x / 1.3) ** 2)))
    // Walk in along the ray from the head's axis, so the height stays.
    const way = V(x, 0, p.z - 0.4).normalize()
    for (let k = 0; k < 24; k++) p.addScaledVector(way, -body.distance(p.x, p.y, p.z) * 0.7)
    return p
  })

function hide() {
  const g = body.mesh([-3.1, -0.1, -2.5], [3.1, 3.2, 2.7], coarse() ? 0.062 : 0.043)
  const { position, normal } = g.attributes
  const { count } = position
  const rng = random(604)
  const p = V(0, 0, 0),
    n = V(0, 0, 0)
  const at = new Float32Array(position.array),
    out = new Float32Array(count * 3),
    rise = new Float32Array(count),
    rough = new Float32Array(count)
  // How bare the skin is: 0 on the back, 1 on the belly, throat and palms.
  const bare = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    p.fromBufferAttribute(position, i)
    n.fromBufferAttribute(normal, i)
    at.set([p.x, p.y, p.z], i * 3)
    out.set([n.x, n.y, n.z], i * 3)
    const front = smooth(p.z, 0.2, 0.9) * (1 - smooth(Math.abs(p.x), 0.85, 1.2))
    const chin = p.z > 0.3 && Math.abs(p.x) < 1.4 ? smooth(mouth(p.x) - p.y, 0, 0.16) : 0
    bare[i] = clamp(Math.max(front * chin, smooth(-n.y, 0.35, 0.8) * 0.8), 0, 1)
  }
  // Warts stand in loose rows, largest along the back and the glands.
  const list = []
  for (let k = 0; k < 2600 && list.length < 460; k++) {
    const i = Math.floor(rng() * count) * 3
    const [x, y, z, up] = [at[i], at[i + 1], at[i + 2], out[i + 1]]
    if (bare[i / 3] > 0.25 || y < 0.3 || up < -0.35) continue
    if (z > 0.95 && y > 1.9 && rng() < 0.62) continue
    const gland = Math.hypot(Math.abs(x) - 1.02, y - 2.3, (z + 0.02) * 0.5) < 0.42
    const r = gland ? 0.06 + 0.035 * rng() : 0.055 + 0.13 * rng() ** 2.4
    if (list.some((w) => Math.hypot(w.x - x, w.y - y, w.z - z) < (w.r + r) * 0.85)) continue
    list.push({ x, y, z, r })
  }
  for (const w of list)
    for (let i = 0; i < count; i++) {
      const dx = at[i * 3] - w.x
      if (dx > w.r || dx < -w.r) continue
      const d = Math.hypot(dx, at[i * 3 + 1] - w.y, at[i * 3 + 2] - w.z) / w.r
      if (d >= 1) continue
      const dome = (1 - d * d) ** 1.4
      rise[i] = Math.max(rise[i], dome * w.r * 0.52)
      rough[i] = Math.max(rough[i], dome)
    }
  const seam = lips()
  const c = new T.Color()
  const rgb = new Float32Array(count * 3)
  const grain = (x, y, z) =>
    Math.sin(x * 3.1 + 1.7 * Math.sin(z * 2.3)) * Math.sin(z * 2.9 + 1.3 * Math.sin(y * 3.7)) +
    0.45 * Math.sin(x * 7.3 + z * 5.1 + 2 * Math.sin(y * 4.4))
  for (let i = 0; i < count; i++) {
    const [x, y, z] = [at[i * 3], at[i * 3 + 1], at[i * 3 + 2]]
    let lift = rise[i]
    // Mouth: a crease between two full lips.
    let lip = 0
    if (z > 0.5 && y > 1.6 && y < 2.4) {
      let near = 9
      for (const q of seam) near = Math.min(near, Math.hypot(q.x - x, q.y - y, q.z - z))
      lift +=
        0.055 * Math.exp(-(((near - 0.1) / 0.055) ** 2)) - 0.1 * Math.exp(-((near / 0.045) ** 2))
      lip = Math.exp(-((near / 0.13) ** 2))
    }
    // Skin folds where the legs, neck and flank bunch up.
    const flank = smooth(Math.abs(x), 0.9, 1.3) * smooth(1.7 - y, 0, 0.5) * (y > 0.45 ? 1 : 0)
    lift += 0.014 * flank * Math.sin(y * 34 + 3 * Math.sin(z * 3))
    lift += 0.012 * bare[i] * Math.sin(y * 26 + 1.4 * Math.sin(x * 4))
    // An old cut runs down across his left eye.
    let scar = 0
    if (z > 0.75 && x > 0.4 && y > 2.05) {
      const t = clamp((3.06 - y) / 0.94, 0, 1)
      const off = Math.abs(x - 0.66 - 0.36 * t - 0.02 * Math.sin(t * 9))
      scar = Math.exp(-((off / 0.042) ** 2)) * smooth(t, 0, 0.08) * (1 - smooth(t, 0.9, 1))
      lift = lift * (1 - scar) + 0.02 * Math.exp(-(((off - 0.06) / 0.02) ** 2)) - 0.02 * scar
    }
    for (let k = 0; k < 3; k++) position.array[i * 3 + k] = at[i * 3 + k] + out[i * 3 + k] * lift
    const patch = smooth(grain(x, y, z), 0.1, 0.62)
    const back = smooth(out[i * 3 + 1], -0.1, 0.9)
    c.copy(hues.rust)
      .lerp(hues.bright, 0.5 * (1 - back) + 0.12 * Math.sin(x * 9 + z * 7))
      .lerp(hues.dark, patch * 0.72)
      .lerp(hues.wart, rough[i] * 0.62)
      .lerp(hues.belly, smooth(bare[i], 0.1, 0.75))
      .lerp(hues.cream, bare[i] * 0.4 * smooth(y, 0.8, 1.7))
      .lerp(hues.lip, lip * 0.8)
    // Bars across the folded legs, and a bright ring around each eye.
    const legs = smooth(Math.abs(x), 1.35, 1.6) * (1 - bare[i])
    c.lerp(hues.dark, 0.5 * legs * smooth(Math.sin(z * 8 + y * 3), 0.3, 0.8))
    const eye = Math.hypot(Math.abs(x) - 0.78, y - 2.64, z - 1.1)
    c.lerp(hues.bright, 0.75 * smooth(0.56 - eye, 0, 0.14))
    c.lerp(hues.cream, scar * 0.8)
    // Lids darken towards the eye.
    c.multiplyScalar(
      1 - 0.55 * smooth(0.37 - Math.hypot(Math.abs(x) - 0.8, y - 2.66, z - 1.12), 0, 0.03),
    )
    // Creases and the ground side hold less light.
    c.multiplyScalar(0.62 + 0.38 * smooth(y, 0, 0.8))
    rgb.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new T.BufferAttribute(rgb, 3))
  g.setAttribute('bare', new T.BufferAttribute(bare, 1))
  g.computeVertexNormals()
  return { geometry: g, seam }
}

// Wet, granular skin. Small bumps bend the light, so a close look finds more.
function skin() {
  const m = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.42 })
  m.name = 'toad skin'
  const bare = N.attribute('bare', 'float')
  const p = N.positionGeometry
  const cells = N.mx_worley_noise_float(p.mul(15)).toVar()
  const fine = N.mx_noise_float(p.mul(46))
  const height = N.oneMinus(N.smoothstep(0, 0.62, cells))
    .mul(N.mix(1, 0.32, bare))
    .add(fine.mul(0.16))
    .mul(0.016)
  m.normalNode = N.Fn(() => {
    const n = N.normalize(N.normalView).toVar()
    const px = N.dFdx(N.positionView).toVar(),
      py = N.dFdy(N.positionView).toVar()
    const h = height.toVar()
    const r1 = N.cross(py, n).toVar(),
      r2 = N.cross(n, px).toVar()
    const det = N.dot(px, r1).toVar()
    const slope = r1
      .mul(N.dFdx(h))
      .add(r2.mul(N.dFdy(h)))
      .mul(N.sign(det))
    return N.normalize(n.mul(N.abs(det).add(1e-9)).sub(slope))
  })()
  m.colorNode = N.attribute('color', 'vec3').mul(
    N.mix(1.12, 0.8, N.smoothstep(0.12, 0.6, cells)).add(fine.mul(0.1)),
  )
  m.roughnessNode = N.mix(0.42, 0.7, N.smoothstep(0.1, 0.55, cells))
  // Light passes a little through thin skin at the edges.
  const rim = N.oneMinus(N.abs(N.dot(N.normalize(N.normalView), N.normalize(N.positionView)))).pow(
    3,
  )
  m.emissiveNode = N.vec3(0.32, 0.07, 0.03).mul(rim).mul(0.3)
  return m
}

function eyeball(side) {
  const g = new T.SphereGeometry(0.31, 144, 96).rotateX(Math.PI / 2)
  const p = g.attributes.position
  const rgb = []
  const c = new T.Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 0.31,
      y = p.getY(i) / 0.31,
      z = p.getZ(i)
    const a = Math.atan2(y, x),
      r = Math.hypot(x, y)
    // A toad's pupil is a level bar with soft ends.
    const bar = (Math.abs(x) / 0.44) ** 2.6 + (Math.abs(y) / 0.15) ** 2.2
    const fleck = Math.sin(a * 23 + r * 31) * Math.sin(a * 41 - r * 17)
    c.set(0xe8a531)
      .lerp(new T.Color(0x7a2f12), clamp(0.28 + 0.34 * fleck + 0.4 * smooth(r, 0.5, 0.8), 0, 1))
      .lerp(new T.Color(0xffe08a), 0.7 * smooth(bar, 1, 1.25) * (1 - smooth(bar, 1.5, 2.6)))
      .lerp(new T.Color(0x0a0605), 1 - smooth(bar, 0.9, 1.05))
      .lerp(new T.Color(0x1c0c08), smooth(r, 0.78, 0.86))
    if (z < 0) c.set(0x1c0c08)
    rgb.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const m = new T.Mesh(
    g,
    new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.05, clearcoat: 1 }),
  )
  m.name = 'toad eye'
  m.position.set(side * 0.8, 2.66, 1.12)
  m.rotation.set(-0.08, side * 0.42, 0)
  return m
}
// Webs between the toes, thin and a little sunken.
function webs() {
  const xyz = [],
    index = []
  for (const s of [-1, 1])
    for (const [root, list, reach] of [
      [sole(s), hindToes, 0.82],
      [wrist(s), frontToes, 0.42],
    ])
      for (let i = 0; i + 1 < list.length; i++) {
        const a = V(...toeEnd(s, root, list[i])),
          b = V(...toeEnd(s, root, list[i + 1])),
          o = V(root[0], 0.15, root[2])
        const start = xyz.length / 3
        const n = 8
        for (let v = 0; v <= n; v++)
          for (let u = 0; u <= n; u++) {
            const side = u / n
            // The rim hangs in a curve from toe to toe.
            const out = (v / n) * reach * (1 - 0.95 * side * (1 - side))
            const q = a.clone().lerp(b, side).sub(o).multiplyScalar(out).add(o)
            q.y = 0.12 - 0.05 * Math.sin(Math.PI * side) * (v / n)
            xyz.push(...q)
            if (u && v) {
              const k = start + v * (n + 1) + u
              index.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
            }
          }
      }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const tube = (points, r, sides = 10, closed = false) =>
  new T.TubeGeometry(
    new T.CatmullRomCurve3(points, closed),
    Math.max(12, points.length * 3),
    r,
    sides,
    closed,
  )

// A happi coat thrown over the back. `u` runs over the spine from his left
// side to his right, `v` from the rump up to the neck.
function coat() {
  const cols = 120,
    rows = 72
  const spot = (u, v, lift) => {
    const wide = lerp(1.28, 1.42, v) + 0.05 * Math.sin(v * 9)
    const a = lerp(wide, -wide, u)
    const tilt = lerp(1.95, -0.12, v)
    const flat = Math.cos(a)
    const way = V(Math.sin(a), flat * Math.cos(tilt), -flat * Math.sin(tilt)).normalize()
    const p = V(0, lerp(1.05, 1.5, v), lerp(-0.7, 0.2, v)).addScaledVector(way, 3.4)
    for (let k = 0; k < 30; k++) p.addScaledVector(way, -mount.distance(p.x, p.y, p.z) * 0.8)
    // Loose cloth folds between the shoulders and flares at its edges.
    const edge = smooth(Math.abs(u - 0.5) * 2, 0.6, 1),
      hem = 1 - smooth(v, 0, 0.35)
    const loose = Math.max(edge, hem)
    const fold =
      0.03 * Math.sin(a * 11 + 2 * Math.sin(v * 5)) * hem +
      0.028 * Math.sin(v * 24 + 1.5 * Math.sin(a * 3)) * edge +
      0.008 * Math.sin(a * 17 + v * 13)
    return p.addScaledVector(way, 0.12 + lift + fold + 0.07 * loose ** 2)
  }
  const xyz = [],
    uv = [],
    index = []
  for (const [k, lift] of [0, -0.035].entries()) {
    const start = xyz.length / 3
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        xyz.push(...spot(i / cols, j / rows, lift))
        uv.push(i / cols, j / rows)
        if (i && j) {
          const q = start + j * (cols + 1) + i,
            w = cols + 1
          const [a, b, c, d] = [q - w - 1, q - w, q, q - 1]
          if (k) index.push(a, b, c, a, c, d)
          else index.push(a, c, b, a, d, c)
        }
      }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const edge = (from, to) =>
    Array.from({ length: 49 }, (_, i) =>
      spot(lerp(from[0], to[0], i / 48), lerp(from[1], to[1], i / 48), 0.01),
    )
  const trim = [
    edge([0, 0], [0, 1]),
    edge([1, 0], [1, 1]),
    edge([0, 1], [1, 1]),
    edge([0, 0], [1, 0]),
  ].map((line, i) => tube(line, i < 3 ? 0.045 : 0.026, 10))
  return { geometry: g, trim }
}
// Woven indigo, white bands at the hem and the kanji for shrimp on the back.
function weave() {
  if (!globalThis.document) return null
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const c = canvas.getContext('2d')
  c.fillStyle = '#1f3f74'
  c.fillRect(0, 0, 2048, 1024)
  for (let i = 0; i < 2048; i += 4) {
    c.fillStyle = i % 8 ? '#ffffff0b' : '#00000016'
    c.fillRect(i, 0, 2, 1024)
    if (i < 1024) c.fillRect(0, i, 2048, 2)
  }
  const fade = c.createLinearGradient(0, 0, 0, 1024)
  fade.addColorStop(0, '#ffffff14')
  fade.addColorStop(1, '#0a132a66')
  c.fillStyle = fade
  c.fillRect(0, 0, 2048, 1024)
  c.fillStyle = '#e9e2cf'
  c.fillRect(0, 866, 2048, 20)
  for (let x = 0; x < 2048; x += 64) {
    c.beginPath()
    c.moveTo(x, 960)
    c.lineTo(x + 32, 906)
    c.lineTo(x + 64, 960)
    c.fill()
  }
  // The back is longer than it is wide, so the crest is drawn wide.
  c.setTransform(1.5, 0, 0, 1, -512, 0)
  c.beginPath()
  c.arc(1024, 440, 262, 0, 7)
  c.fill()
  c.fillStyle = '#17305c'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '900 390px "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif'
  c.fillText('蝦', 1024, 452)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function greatToad() {
  const root = new T.Group()
  const { geometry, seam } = hide()
  const wet = skin()
  const add = (g, material, name) => {
    const m = new T.Mesh(g, material)
    m.name = name
    m.castShadow = m.receiveShadow = true
    root.add(m)
    return m
  }
  const matte = (color, more) => new T.MeshStandardMaterial({ color, roughness: 0.7, ...more })
  add(geometry, wet, 'toad body')
  add(
    tube(
      seam.map((p) => p.clone()),
      0.022,
      8,
    ),
    matte(0x2a0c0a),
    'toad mouth',
  )
  add(webs(), matte(0xb4583c, { side: T.DoubleSide, roughness: 0.4 }), 'toad webs')
  const eyes = [-1, 1].map((s) => {
    const eye = eyeball(s)
    root.add(eye)
    return eye
  })
  for (const s of [-1, 1]) {
    const p = body.settle(V(s * 0.27, 2.26, 2.0), 0.022)
    add(
      new T.SphereGeometry(0.05, 14, 10).scale(1, 0.62, 0.5).translate(p.x, p.y, p.z),
      matte(0x210807),
      'toad nostril',
    )
    // The eardrum is a smooth disc behind the eye.
    const ear = body.settle(V(s * 1.3, 2.18, 0.62), 0.004)
    const disc = add(
      new T.SphereGeometry(0.13, 20, 12).scale(1, 1, 0.28),
      matte(0x7a3020, { roughness: 0.3 }),
      'toad ear',
    )
    disc.position.copy(ear)
    disc.lookAt(body.normal(ear).add(ear))
  }
  const cloth = coat()
  const map = weave()
  add(
    cloth.geometry,
    matte(map ? 0xffffff : 0x1f3f74, { map, roughness: 0.86, side: T.DoubleSide }),
    'toad coat',
  )
  for (const t of cloth.trim) add(t, matte(0xe6dcc4, { roughness: 0.85 }), 'toad coat trim')

  // Sash and the short sword.
  const sash = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2
    const way = V(Math.sin(a), 0, Math.cos(a))
    const p = V(0, 0.98 + 0.05 * Math.cos(a), -0.1).addScaledVector(way, 3)
    for (let k = 0; k < 26; k++) p.addScaledVector(way, -trunk.distance(p.x, p.y, p.z) * 0.8)
    return p.addScaledVector(way, 0.045)
  })
  for (const [i, tone] of [0xd9cba6, 0xc7b68c, 0xd9cba6].entries())
    add(
      tube(
        sash.map((p) => p.clone().setY(p.y + (i - 1) * 0.085)),
        0.06,
        8,
        true,
      ),
      matte(tone, { roughness: 0.9 }),
      'toad sash',
    )
  const knot = sash[0].clone()
  for (const [x, y, w, h, turn] of [
    [0, 0, 0.13, 0.15, 0],
    [-0.2, 0.07, 0.2, 0.09, 0.35],
    [0.2, 0.07, 0.2, 0.09, -0.35],
    [-0.13, -0.24, 0.07, 0.24, -0.3],
    [0.13, -0.26, 0.07, 0.26, 0.3],
  ]) {
    const m = add(
      new T.SphereGeometry(1, 20, 14).scale(w, h, 0.075).rotateZ(turn),
      matte(0xd2c197, { roughness: 0.9 }),
      'toad sash',
    )
    m.position.set(knot.x + x, knot.y + y, knot.z + 0.07 - 0.05 * Math.abs(y))
  }
  const sword = new T.Group()
  sword.position.set(-1.62, 1.28, 0.12)
  sword.rotation.set(0.42, 0.16, 0)
  root.add(sword)
  const lacquer = matte(0x15110f, { roughness: 0.16 }),
    brass = matte(0xc79a4a, { metalness: 0.75, roughness: 0.3 }),
    wrap = matte(0xb23a2c, { roughness: 0.8 })
  const piece = (g, material) => {
    const m = new T.Mesh(g, material)
    m.castShadow = true
    sword.add(m)
  }
  const oval = (r, l, z) =>
    new T.CylinderGeometry(r, r, l, 28)
      .rotateX(Math.PI / 2)
      .scale(0.62, 1, 1)
      .translate(0, 0, z)
  piece(oval(0.13, 1.95, -0.95), lacquer)
  for (const z of [-1.92, -1.2, -0.02]) piece(oval(0.142, 0.07, z), brass)
  piece(oval(0.2, 0.05, 0.06), brass)
  piece(oval(0.1, 0.78, 0.47), wrap)
  for (let i = 0; i < 7; i++)
    piece(
      new T.OctahedronGeometry(0.045).scale(1.5, 1, 1.3).translate(0, 0.095, 0.16 + i * 0.1),
      matte(0xf0e4c8),
    )
  piece(oval(0.115, 0.08, 0.89), brass)

  // The pipe sits in the corner of his mouth.
  const pipe = new T.Group()
  pipe.position.copy(seam[31])
  pipe.rotation.set(-0.12, 0.52, 0)
  root.add(pipe)
  const stem = (g, material) => {
    const m = new T.Mesh(g, material)
    m.castShadow = true
    pipe.add(m)
  }
  const rod = (ra, rb, l, z) =>
    new T.CylinderGeometry(rb, ra, l, 20).rotateX(Math.PI / 2).translate(0, 0, z)
  stem(rod(0.03, 0.045, 0.42, 0.12), brass)
  stem(rod(0.045, 0.045, 0.85, 0.75), matte(0x5a2417, { roughness: 0.3 }))
  stem(rod(0.048, 0.055, 0.3, 1.32), brass)
  const bowl = [0.05, 0.09, 0.135, 0.15, 0.14, 0.115].map((r, i) => new T.Vector2(r, i * 0.05))
  stem(new T.LatheGeometry(bowl, 28).translate(0, 0.02, 1.47), brass)
  stem(
    new T.CircleGeometry(0.115, 20).rotateX(-Math.PI / 2).translate(0, 0.25, 1.47),
    new T.MeshStandardMaterial({ color: 0x2a0d06, emissive: 0xff5a1a, emissiveIntensity: 1.6 }),
  )
  // A blink and a glance, driven by the summoning.
  root.userData.eyes = eyes
  return root
}
