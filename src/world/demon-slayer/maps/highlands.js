import { scree } from './scree.js'
import * as T from 'three'
import { buildings, lamps, bath, channel, ease, elevation, path, plateau, stops } from './route.js'

const cell = 80,
  radius = 3
const snow = new T.Color(0xf2f7ff),
  dirt = new T.Color(0xae8864),
  rim = new T.Color(0x686157)
const slate = new T.Color(0x6b6259),
  ochre = new T.Color(0xa78666)
function paint(c, x, y, z, slope) {
  const n =
    Math.sin(x * 0.95 + z * 0.7) * 0.4 +
    Math.cos(x * 2.3 - z * 0.5) * 0.22 +
    Math.sin(z * 4 + x * 3) * 0.15
  c.set(0x738637)
    .lerp(dirt, ease(1, -0.4, path(x, z) + n))
    .lerp(rim, Math.max(ease(6.8, 4, channel(x, z)), ease(1.23, 1, bath(x, z))))
  const upper = ease(4, 21, y - plateau(z))
  c.lerp(slate, upper * 0.46)
  const crag = ease(0.26, 0.9, slope + 0.1 * n)
  c.lerp(ochre, crag).lerp(slate, crag * (0.45 + 0.32 * Math.sin(y * 0.72 + x * 0.13 + z * 0.22)))
  // Offset bedding along the fold. A dark seam and a pale shoulder read
  // across the haze, even where distant cells resolve only broad bands.
  if (upper > 0) {
    const fold = y * 0.58 + x * 0.12 + z * 0.075 + 0.55 * Math.sin(x * 0.087 + z * 0.105)
    const lip = Math.sin(fold)
    const rib = ease(-0.5, 0.82, lip) * (0.56 + 0.44 * Math.cos(0.21 * x - 0.06 * z))
    c.lerp(slate, upper * (0.34 + 0.29 * crag)).lerp(ochre, rib * 0.42 * upper)
    c.multiplyScalar(1 + upper * (0.22 * lip - 0.24 * ease(-0.27, -0.92, lip) + 0.05 * n))
  }
  const frost = Math.max(ease(108, 128, z + n * 5), ease(70, 80, y + n * 3))
  c.lerp(snow, frost * (1 - 0.88 * crag)).multiplyScalar(0.94 + n * 0.14)
  if (z < 161 && z > -192 && Math.abs(x) < 68) {
    let shade = 1
    for (const b of buildings) {
      const gap = Math.max(Math.abs(x - b.x) - b.rx, Math.abs(z - b.z) - b.rz)
      if (gap < 2) shade = Math.min(shade, 0.47 + 0.53 * ease(-0.3, 2, gap))
    }
    for (const [a, b] of lamps) {
      const distance = (a - x) ** 2 + (b - z) ** 2
      if (distance < 1.6) shade *= 0.56 + 0.44 * ease(0, 1.6, distance)
    }
    c.multiplyScalar(shade)
  }
}

// Outer cells use coarser triangles but each exterior edge retains all 81
// samples. Split only the outer row, so replacing either neighbor cannot
// create a hole. Shared edge normals are computed from the same height field.
export function mountainCell(cx, cz, step = 1) {
  const geometry = new T.BufferGeometry()
  const positions = [],
    uv = [],
    triangles = [],
    edges = []
  const count = cell / step,
    row = count + 1
  function vertex(i, j) {
    const x = cx * cell + i,
      z = cz * cell + j
    const id = positions.length / 3
    positions.push(x, elevation(x, z), z)
    uv.push(x / 6, z / 6)
    if (i === 0 || j === 0 || i === cell || j === cell) edges.push(id)
    return id
  }
  for (let j = 0; j <= cell; j += step) for (let i = 0; i <= cell; i += step) vertex(i, j)
  for (let j = 0; j < count; j++)
    for (let i = 0; i < count; i++) {
      const a = i + j * row,
        b = a + row,
        c = b + 1,
        d = a + 1
      if (step === 1 || (i > 0 && j > 0 && i < count - 1 && j < count - 1)) {
        triangles.push(a, b, d, b, c, d)
        continue
      }
      const x = i * step,
        z = j * step,
        center = vertex(x + step / 2, z + step / 2)
      function fan(start, end, outer, sx, sz, dx, dz) {
        let prev = start
        if (outer)
          for (let k = 1; k < step; k++) {
            const v = vertex(sx + dx * k, sz + dz * k)
            triangles.push(center, prev, v)
            prev = v
          }
        triangles.push(center, prev, end)
      }
      fan(a, b, i === 0, x, z, 0, 1)
      fan(b, c, j === count - 1, x, z + step, 1, 0)
      fan(c, d, i === count - 1, x + step, z + step, 0, -1)
      fan(d, a, j === 0, x + step, z, -1, 0)
    }
  const rock = scree(cx, cz, cell, step)
  const start = positions.length / 3
  for (const value of rock.positions) positions.push(value)
  for (const value of rock.uv) uv.push(value)
  for (const index of rock.indices) triangles.push(start + index)
  geometry.setIndex(triangles)
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  const normal = geometry.attributes.normal,
    v = new T.Vector3()
  for (const i of edges) {
    const x = positions[i * 3],
      z = positions[i * 3 + 2]
    v.set(
      elevation(x - 1, z) - elevation(x + 1, z),
      2,
      elevation(x, z - 1) - elevation(x, z + 1),
    ).normalize()
    normal.setXYZ(i, v.x, v.y, v.z)
  }
  const color = new T.Color(),
    colors = new Float32Array(positions.length)
  for (let i = 0; i < start; i++) {
    const slope = 1 - normal.getY(i) ** 2
    paint(color, positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2], slope)
    color.toArray(colors, i * 3)
  }
  colors.set(rock.colors, start * 3)
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  return geometry
}

function footprint(a, b) {
  const cells = []
  for (let r = 0; r <= radius; r++)
    for (let i = a - r; i <= a + r; i++)
      for (let j = b - r; j <= b + r; j++) {
        if (Math.max(Math.abs(i - a), Math.abs(j - b)) !== r) continue
        const key = i + ',' + j,
          step = r < 2 ? 1 : 4
        cells.push({ key, i, j, step, variant: key + '/' + step })
      }
  return cells
}

// Pay the CPU cost of the finite set of destination views only once. Their
// footprints overlap. Cache each required coordinate and detail level once.
// Outside this small atlas, ordinary streaming retains only the current ring.
export function highlands(scene, material) {
  const live = new Map(),
    destinations = new Map()
  for (const [, , x, z] of stops) {
    for (const cellSpec of footprint(Math.floor(x / cell), Math.floor(z / cell))) {
      destinations.set(cellSpec.variant, cellSpec)
    }
  }
  function make({ i, j, step, key }) {
    const geometry = mountainCell(i, j, step)
    geometry.computeBoundingSphere()
    const mesh = new T.Mesh(geometry, material)
    mesh.name = 'Highlands ' + key
    mesh.receiveShadow = true
    return { mesh, step }
  }
  for (const [key, spec] of destinations) destinations.set(key, make(spec))
  let cx, cz, lastX, lastZ
  const queue = []
  function remove(key, release) {
    const previous = live.get(key)
    if (!previous) return
    scene.remove(previous.mesh)
    if (release || !destinations.has(key + '/' + previous.step)) previous.mesh.geometry.dispose()
    live.delete(key)
  }
  function show(spec) {
    const { key } = spec
    remove(key, false)
    const entry = destinations.get(spec.variant) ?? make(spec)
    scene.add(entry.mesh)
    live.set(key, entry)
  }
  // Let walkers turn back near a seam without repeatedly evicting the same
  // row of terrain. A teleport binds the exact destination footprint.
  function cellAt(value, previous, jump) {
    if (!jump && Math.abs(value - cell * (previous + 0.5)) <= cell / 2 + 12) return previous
    return Math.floor(value / cell)
  }
  return ({ x = 0, z = 0 } = {}) => {
    const jump = cx === undefined || Math.abs(x - lastX) > 20 || Math.abs(z - lastZ) > 20
    lastX = x
    lastZ = z
    const a = cellAt(x, cx, jump),
      b = cellAt(z, cz, jump)
    if (cx !== a || cz !== b) {
      cx = a
      cz = b
      queue.length = 0
      const wanted = new Set()
      for (const spec of footprint(a, b)) {
        const { key, step } = spec
        wanted.add(key)
        const entry = live.get(key)
        if (entry?.step === step) continue
        if (destinations.has(spec.variant) || jump || !entry) show(spec)
        else queue.push(spec)
      }
      // Release WebGL buffers on a trip beyond town. Cached typed arrays
      // can be rebound when the player returns from a long expedition.
      const distant = !destinations.has(a + ',' + b + '/1')
      for (const key of live.keys()) if (!wanted.has(key)) remove(key, distant)
    }
    if (queue.length) show(queue.shift())
  }
}
