import { broadleaf, cut, pine } from '../../black-clover/maps/trees.js'
import { foliage } from '../../black-clover/maps/surface-nodes.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as N from 'three/tsl'
import { registerWoodland } from './woodland.js'
import * as nodes from './material-nodes.js'
import { shrineClearing, cedars } from './shrine.js'
import * as T from 'three/webgpu'
import { stops } from './route.js'

const tau = Math.PI * 2
const v = (x, y, z) => new T.Vector3(x, y, z)
const offset = (p, a, r, h) => v(p.x + r * Math.cos(a), p.y + h, p.z + r * Math.sin(a))
function sequence(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

// Use the same twigs and needle fans through the three valley distance bands.
// Only the number and width of the sprays change. Scale to the existing paths.
function canopy(species, detail) {
  const level = [3, 1, 0][detail]
  const bloom = species === 'wisteria'
  const wide = species === 'maple' || bloom
  const tree = wide
    ? broadleaf('oak', 22, level, bloom ? [0x372d60, 0x705399, 0xb691df] : [0x22532b, 0x568c32, 0xa3c94c])
    : pine(61, Math.min(2, level), species === 'snow')
  if (wide) tree.scale(0.69, 0.515, 0.59)
  else tree.scale(0.77, 1, 0.77)

  const { position, leaf, sway } = tree.attributes
  const growth = new T.BufferAttribute(new Float32Array(position.count * 3), 3)
  for (let i = 0; i < position.count; i++) {
    // Bury the trunk on steep ground without lowering the crown.
    const y = position.getY(i)
    if (y < 0) position.setY(i, y * (wide ? 3 : 1.7))
    growth.setXYZ(i, sway.getX(i), 0, leaf.getZ(i) === cut.bark ? -1 : sway.getX(i))
  }
  tree.setAttribute('growth', growth)
  if (!bloom) return tree

  // Hang real flower clusters from the lower twigs. Anchor to the same dense
  // scaffold in all bands so that the curtains stay put when crossing a ring.
  const flowers = understory(species, detail)
  const motion = flowers.attributes.growth
  flowers.deleteAttribute('uv')
  const cards = [], bends = []
  for (let i = 0; i < motion.count; i++) {
    cards.push(0, 0, cut.solid)
    bends.push(motion.getX(i))
  }
  flowers.setAttribute('leaf', new T.Float32BufferAttribute(cards, 3))
  flowers.setAttribute('sway', new T.Float32BufferAttribute(bends, 1))
  return mergeGeometries([tree, flowers])
}

function understory(species, detail) {
  const plan = sequence(893),
    rand = sequence(741)
  const points = [],
    colors = [],
    normals = [],
    motion = [],
    texCoords = [],
    faces = []
  const up = v(0, 1, 0)
  const snow = species === 'snow' || species === 'juniper'
  const bloom = species === 'wisteria'
  const fine = detail === 2
  const bark = new T.Color(snow ? 0x584748 : 0x684733)
  const wood = new T.Color(0x49382c)
  const lilac = new T.Color(0xb586fe)
  const pale = new T.Color(0xfff1ff)
  const frost = new T.Color(0xe0f3ff)

  function vertex(p, n, color, value, bend = 0, flower = 0, fringe = 0) {
    points.push(p.x, p.y, p.z)
    normals.push(n.x, n.y, n.z)
    const timber = color === bark || color === wood
    const u = timber ? (p.x + p.z * 0.84) * 1.65 : p.x * 0.42 + p.y * 0.32
    const w = timber ? p.y * 0.073 + p.z * 0.12 : p.z * 0.38 - p.y * 0.35
    texCoords.push(u, w)
    const gain = value * 1.6
    colors.push(color.r * gain, color.g * gain, color.b * gain)
    motion.push(bend, flower, timber ? -1 : fringe)
    return points.length / 3 - 1
  }

  function stem(base, end, r, tip, sides = fine ? 7 : 4) {
    const axis = end.clone().sub(base).normalize()
    const left = v(0, 0, 1).cross(axis).normalize()
    const forward = axis.clone().cross(left)
    const start = points.length / 3
    for (let i = 0; i < sides; i++) {
      const a = (tau * i) / sides
      const n = left.clone().multiplyScalar(Math.cos(a)).addScaledVector(forward, Math.sin(a))
      const shade = 0.6 + rand() * 0.62
      vertex(base.clone().addScaledVector(n, r), n, wood, shade)
      vertex(end.clone().addScaledVector(n, tip), n, bark, shade)
      const j = start + i * 2,
        k = start + ((i + 1) % sides) * 2
      faces.push(j, k, j + 1, j + 1, k, k + 1)
    }
  }

  // A pointed rosette. Narrow folded blades trace the serrated outer silhouettes.
  function spray(p, a, length, width, rise, color, light, bend, count) {
    const start = vertex(p, up, color, light * 0.54)
    for (let k = 0; k < count; k++) {
      const angle = a + (k - count * 0.5) * 0.64
      const tip = offset(p, angle, length * (rand() + 0.7), rise * (0.65 + rand()))
      const mid = p.clone().lerp(tip, 0.54)
      mid.y += width * 0.55
      const right = vertex(
        offset(mid, angle + Math.PI / 2, width, 0),
        up,
        color,
        light * 0.91,
        bend * 0.6,
      )
      const left = vertex(
        offset(mid, angle - Math.PI / 2, width, 0),
        up,
        color,
        light * 0.71,
        bend * 0.6,
      )
      const end = vertex(tip, up, color, light * 1.41, bend)
      faces.push(start, right, left, left, right, end)
    }
  }

  // Sakura-grade sculpted 3D leaf cluster: slender, asymmetrical arching blades
  // with a raised midrib fold, shaded inner petioles, and sunlit drooping tips.
  function leafCluster(p, radius, dir, darkCol, midCol, tipCol, blades = 6, bend = 0.7, flower = 0) {
    const axis = dir.clone().normalize()
    const u = Math.abs(axis.y) > 0.92 ? v(1, 0, 0).cross(axis).normalize() : v(0, 1, 0).cross(axis).normalize()
    const w = axis.clone().cross(u)
    const rootIdx = vertex(p, axis, darkCol, 0.44, bend * 0.5, flower, 0)
    for (let k = 0; k < blades; k++) {
      const a = (tau * k) / blades + (rand() - 0.5) * 0.62
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const radial = u.clone().multiplyScalar(ca).addScaledVector(w, sa)
      const side = u.clone().multiplyScalar(-sa).addScaledVector(w, ca)
      const len = radius * (0.58 + rand() * 0.62)
      const wid = len * (0.17 + rand() * 0.09)
      const lift = len * (0.24 + rand() * 0.24)
      const midP = p.clone().addScaledVector(radial, len * 0.5).addScaledVector(axis, lift)
      const tipP = p.clone().addScaledVector(radial, len).addScaledVector(axis, lift * 0.12 - len * 0.24)
      const ridgeP = midP.clone().addScaledVector(axis, wid * 0.36)
      const shade = 0.74 + rand() * 0.5
      const bladeN = axis.clone().addScaledVector(radial, 0.48).normalize()
      const leftId = vertex(midP.clone().addScaledVector(side, wid), bladeN, midCol, 0.74 * shade, bend * 0.75, flower, 0)
      const ridgeId = vertex(ridgeP, bladeN, midCol, 1.08 * shade, bend * 0.8, flower, 0)
      const rightId = vertex(midP.clone().addScaledVector(side, -wid), bladeN, midCol, 0.66 * shade, bend * 0.75, flower, 0)
      const tipId = vertex(tipP, bladeN, tipCol, 1.26 * shade, bend, flower, 0.48)
      faces.push(
        rootIdx,
        ridgeId,
        leftId,
        rootIdx,
        rightId,
        ridgeId,
        leftId,
        ridgeId,
        tipId,
        ridgeId,
        rightId,
        tipId,
      )
    }
  }

  // Tiny delicate 5-petal woodland wildflower floret for shrub shoot tips.
  function tinyBlossom(p, r, hue, bend = 0.85) {
    const n = v(rand() * 2 - 1, 0.8 + rand() * 0.9, rand() * 2 - 1).normalize()
    const u = v(0, 1, 0).cross(n).normalize(),
      w = n.clone().cross(u)
    const centerCol = new T.Color(0xffc84a)
    const cId = vertex(p, n, centerCol, 1.15, bend, 0.9, 0)
    const sides = 5
    for (let j = 0; j < sides; j++) {
      const a = (tau * j) / sides
      const ca = Math.cos(a),
        sa = Math.sin(a)
      const rad = u.clone().multiplyScalar(ca).addScaledVector(w, sa)
      const tipP = p.clone().addScaledVector(rad, r).addScaledVector(n, r * 0.28)
      vertex(tipP, n, hue, 1.18, bend, 0.95, 0)
    }
    for (let j = 0; j < sides; j++) faces.push(cId, cId + 1 + j, cId + 1 + ((j + 1) % sides))
  }

  // Feathered evergreen needle spray fanning gently from a drooping twig.
  function needleSpray(p, heading, len, wid, drop, darkCol, midCol, tipCol, bend = 0.72) {
    const count = 4
    for (let k = 0; k < count; k++) {
      const t = (k + 0.3) / count
      const a = heading + (k % 2 ? -0.62 : 0.62) * (1 - 0.35 * t)
      const origin = offset(p, heading, len * t * 0.72, drop * t)
      const l = len * (0.48 + 0.3 * (1 - t))
      const dir = v(Math.cos(a), -0.18 + 0.14 * (1 - t), Math.sin(a))
      leafCluster(origin, l * 0.72, dir, darkCol, midCol, tipCol, 3, bend, 0)
    }
    const end = offset(p, heading, len * 0.85, drop * 0.9)
    leafCluster(end, wid * 1.15, v(Math.cos(heading), -0.05, Math.sin(heading)), darkCol, midCol, tipCol, 4, bend * 1.1, 0)
  }

  function raceme(p, length, width) {
    const n = fine ? Math.ceil(length * 5) : 3
    const tilt = rand() * tau
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / n
      const r = width * (1.46 - t)
      const base = offset(p, tilt, t * t * 0.19, (-length * i) / n)
      const middle = offset(base, tilt, 0.022, (-length * 0.66) / n)
      const neck = vertex(base, up, lilac, 0.45 + t * 0.32, t, 0.65)
      const end = vertex(offset(middle, tilt, 0, (-length * 0.71) / n), up, pale, 0.71, t, 1)
      for (let j = 0; j < 3; j++) {
        const a = tilt + i * 2.4 + (j * tau) / 3
        const rim = vertex(offset(middle, a, r, -0.045), up, lilac, 0.63 + rand() * 0.77, t, 0.87)
        vertex(offset(middle, a + 1.98, r, 0.024), up, lilac, 1.36 + t * 0.17, t, 0.87)
        faces.push(neck, rim, rim + 1, end, rim + 1, rim)
        if (fine) {
          vertex(offset(middle, a + 0.8, r * 1.44, -0.082), up, pale, 0.51 + rand() * 0.21, t, 1)
          faces.push(rim, rim + 1, rim + 2)
        }
      }
    }
  }

  if (species === 'grass') {
    for (let i = 0; i < 10; i++) {
      const a = 2.4 * i
      const p = offset(v(0, -0.08, 0), a, rand() * 0.48, 0)
      spray(
        p,
        a,
        0.14,
        0.029,
        0.16 + rand() * 0.32,
        new T.Color(0x94b849),
        0.72 + 0.37 * rand(),
        0.82,
        3,
      )
    }
  } else if (species === 'shrub' || species === 'juniper') {
    const deep = new T.Color(snow ? 0x1e3f3b : 0x1c522c)
    const mid = new T.Color(snow ? 0x365b55 : 0x3f8d3e)
    const tipCol = new T.Color(snow ? 0xd9efff : 0x8cc642)
    const wildHues = [new T.Color(0xfff4e0), new T.Color(0xffc0d0), new T.Color(0xd2c4ff)]
    if (detail === 2) {
      // Real multi-stem woody branching shrub clothed in cupped 3D leaf rosettes & wild buds.
      const stems = snow ? 7 : 8
      for (let i = 0; i < stems; i++) {
        const a = i * 2.4 + plan() * 0.35
        const reach = (snow ? 0.85 : 0.72) + plan() * 0.42
        const rise = (snow ? 0.48 : 0.62) + plan() * 0.48
        const root = offset(v(0, -0.04, 0), a, 0.08 + plan() * 0.14, 0)
        const elbow = offset(root, a, reach * 0.5, rise * 0.62)
        const end = offset(root, a, reach, rise)
        stem(root, elbow, 0.042, 0.024, 4)
        stem(elbow, end, 0.024, 0.009, 3)
        for (let k = 0; k < (snow ? 5 : 7); k++) {
          const t = 0.2 + k * 0.13
          const p = root.clone().lerp(elbow, Math.min(1, t * 1.4)).lerp(end, Math.max(0, t * 1.2 - 0.35))
          const dir = v(Math.cos(a + (k % 2 ? -0.62 : 0.62)), 0.48 + k * 0.14, Math.sin(a + (k % 2 ? -0.62 : 0.62)))
          const rad = (0.21 + 0.08 * (1 - t * 0.35)) * (snow ? 1.08 : 1)
          if (snow) {
            needleSpray(p, a + (k % 2 ? -0.4 : 0.4), rad * 1.35, rad * 0.75, -0.06, deep, mid, k > 3 ? frost : tipCol, 0.62)
          } else {
            leafCluster(p, rad, dir, deep, k % 2 ? mid : new T.Color(0x5ea33a), k > 3 ? tipCol : mid, 6, 0.68 + k * 0.06)
          }
        }
        if (!snow && i % 3 !== 0) {
          for (let f = 0; f < 3; f++) {
            const fp = offset(end, a + f * 2.1, 0.06 + rand() * 0.14, 0.04 + rand() * 0.1)
            tinyBlossom(fp, 0.036 + rand() * 0.022, wildHues[(i + f) % 3], 0.9)
          }
        }
      }
      // Dense shaded interior leaf heart so shrubs look lush from every angle.
      for (let i = 0; i < 6; i++) {
        const p = offset(v(0, 0.24 + rand() * 0.24, 0), i * 1.05, 0.16 + rand() * 0.22, 0)
        leafCluster(p, 0.34 + rand() * 0.14, v(Math.cos(i), 0.75, Math.sin(i)), deep, mid, snow ? frost : tipCol, 5, 0.45)
      }
    } else {
      // Mid-distance feathery multi-rosette shrub (zero blobby polygon pillows!).
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4
        const p = offset(v(0, 0.2 + plan() * 0.28, 0), a, 0.22 + plan() * 0.45, 0)
        const dir = v(Math.cos(a) * 0.6, 0.85, Math.sin(a) * 0.6)
        leafCluster(p, 0.42 + plan() * 0.22, dir, deep, i % 2 ? new T.Color(0x6da638) : mid, tipCol, 5, 0.55)
      }
    }
  } else if (bloom) {
    const anchors = broadleaf('oak', 22, 2).scale(0.69, 0.515, 0.59)
    const { position, leaf } = anchors.attributes
    let count = 0
    for (let i = 0; i < leaf.count; i++) {
      if (leaf.getZ(i) !== cut.clump || leaf.getY(i) !== 0 || leaf.getX(i) !== -1) continue
      const p = v().fromBufferAttribute(position, i).lerp(v().fromBufferAttribute(position, i + 2), 0.5)
      if (p.y > 5.5 || Math.hypot(p.x, p.z) < 0.95) continue
      const length = Math.min(p.y - 1.8, 0.78 + plan() * 1.63)
      if (count++ % [4, 2, 1][detail] === 0) raceme(p, length, fine ? 0.145 : 0.22)
    }
  }

  const geometry = new T.BufferGeometry()
  for (const [name, values] of Object.entries({
    position: points,
    normal: normals,
    color: colors,
    growth: motion,
    uv: texCoords,
  })) {
    geometry.setAttribute(name, new T.Float32BufferAttribute(values, name === 'uv' ? 2 : 3))
  }
  geometry.setIndex(faces)
  return geometry
}

function leafMaterial(time, dusk) {
  // A tile of irregular overlapping stipples. On limbs the same marks stretch
  // vertically to give streaks of weathered bark. Use mipmaps for distant woods.
  const rand = sequence(8176),
    size = 256
  const data = new Uint8Array(size * size)
  data.fill(155)
  for (let i = 0; i < 7500; i++) {
    const x = Math.floor(rand() * size),
      y = Math.floor(rand() * size)
    const radius = Math.floor(i < 1000 ? rand() * 9 + 2 : rand() * 4 + 1)
    const shade = 42 + rand() * 213
    for (let dx = -radius; dx <= radius; dx++)
      for (let dy = -radius; dy <= radius; dy++) {
        if (dx * dx + dy * dy > radius * radius) continue
        const index = ((x + dx) & 255) + size * ((y + dy) & 255)
        data[index] = data[index] * 0.38 + shade * 0.62
      }
  }
  const map = new T.DataTexture(data, size, size, T.RedFormat)
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const material = new T.MeshLambertNodeMaterial({ map, vertexColors: true, side: T.DoubleSide })
  material.shadowSide = T.FrontSide
  nodes.canopyWind(material, { forestTime: time, forestDusk: dusk })
  return material
}

export function buildForest(scene, ground, clear, camera) {
  const rand = sequence(39603)
  const time = { value: 0 },
    dusk = { value: 0 }
  const groundCover = leafMaterial(time, dusk)
  const trees = foliage(time)
  trees.shadowSide = T.FrontSide
  // Wisteria keeps its luminous flower tips after sunset.
  trees.emissiveNode = trees.emissiveNode.mul(N.reference('value', 'float', dusk).oneMinus())
    .add(N.attribute('color', 'vec3').mul(N.attribute('growth', 'vec3').y).mul(0.24))
  const trunks = [],
    villageTrunks = [],
    batches = new Map(
      ['cedar', 'maple', 'snow', 'shrub', 'grass', 'wisteria', 'juniper'].map((key) => [key, []]),
    )
  const axis = v(0, 1, 0)
  function growth(x, y, z, size, rng) {
    const rotation = new T.Quaternion().setFromAxisAngle(axis, rng() * tau)
    const scale = v(size, size * (0.78 + rng() * 0.48), size * (0.82 + rng() * 0.38))
    const matrix = new T.Matrix4().compose(v(x, y, z), rotation, scale)
    const color = new T.Color().setHSL(0.12 + 0.21 * rng(), rng() * 0.33, 0.71 + rng() * 0.28)
    return { x, z, y, matrix, color, level: -1 }
  }
  function plant(species, x, z, size) {
    const item = growth(x, ground(x, z), z, size, rand)
    if (shrineClearing(x, z, size)) return false
    batches.get(species).push(item)
    return true
  }

  // Jittered cells keep the skyline broken up while preserving a clear path
  // between mature stems, including around the grove travel marker.
  for (let iz = -24; iz < 39; iz++)
    for (let ix = -24; ix <= 24; ix++) {
      const x = (ix + rand() * 0.75) * 4.55,
        z = (iz + rand() * 0.75) * 4.55
      const grove = Math.hypot(x + 51, z - 10) < 15
      if (
        !clear(x, z, 1.3) ||
        (x + 49) ** 2 + (z - 7) ** 2 < 12 ||
        (Math.abs(z - 48) < 2 && Math.abs(x) < 7)
      )
        continue
      const inner = Math.abs(x) < 58 && Math.abs(z) < 55
      if (inner && !grove && rand() < 0.53) continue
      const snowy = z > 119
      const species = grove
        ? 'wisteria'
        : snowy
          ? 'snow'
          : rand() < (inner ? 0.69 : 0.13)
            ? 'maple'
            : 'cedar'
      const size = 0.77 + rand() * 0.55
      if (!plant(species, x, z, size)) continue
      villageTrunks.push({ x, z, r: size * (species === 'cedar' || snowy ? 0.31 : 0.4) })
    }

  for (let i = 0; i < 10400; i++) {
    const x = (rand() - 0.5) * 151,
      z = rand() * 200 - 82
    const bush = i % 6 === 0
    if (!clear(x, z, bush ? 0.85 : 0.15)) continue
    plant(bush ? 'shrub' : 'grass', x, z, 0.6 + rand() * 0.76)
  }

  const ridgeRandom = sequence(5903)
  for (const { x, z, size } of cedars) {
    batches.get('snow').push(growth(x, ground(x, z), z, size, ridgeRandom))
    villageTrunks.push({ x, z, r: size * 0.31 })
  }
  registerWoodland(scene, villageTrunks)
  // Extend the valley grid with coordinate-seeded cells. Generation order and
  // the direction of approach never change which plants occupy the border.
  const cells = 6,
    tileWidth = 4.55 * cells,
    treeRadius = 6,
    coverRadius = 3
  const treeRange = treeRadius * tileWidth
  const grid = new Map()
  // Cache only the finite union of named arrival views. A hike beyond them
  // still releases old rows. Keep cover on a smaller footprint than trees.
  const destinations = new Map()
  const arrivals = new Set()
  if (camera) {
    for (const [, , x, z, yaw] of stops) {
      const cx = Math.floor((x + Math.sin(yaw) * 5) / tileWidth)
      const cz = Math.floor((z + Math.cos(yaw) * 5) / tileWidth)
      arrivals.add(cx + ',' + cz)
      for (let dx = -treeRadius; dx <= treeRadius; dx++)
        for (let dz = -treeRadius; dz <= treeRadius; dz++) {
          const key = cx + dx + ',' + (cz + dz)
          const tile = destinations.get(key) ?? { x: cx + dx, z: cz + dz }
          if (Math.max(Math.abs(dx), Math.abs(dz)) <= coverRadius) tile.keepCover = true
          destinations.set(key, tile)
        }
    }
  }
  // Warm up to four small tiles per stable frame. Never append background work to
  // visible batches or change collision until recenter selects that tile.
  const waiting = [...destinations.values()].reverse()
  function prepare() {
    while (waiting.length) {
      const tile = waiting[waiting.length - 1]
      if (!tile.trees) {
        tile.trees = growTile(tile.x, tile.z, false)
        return
      }
      waiting.pop()
      if (tile.keepCover && !tile.cover) {
        tile.cover = growTile(tile.x, tile.z, true)
        return
      }
    }
  }
  const fixed = new Map([...batches].map(([species, plants]) => [species, plants.length]))
  function growTile(tx, tz, cover) {
    const seed = Math.imul(tx, 0x7feb352d) ^ Math.imul(tz, 0x846ca68b) ^ (cover ? 0xa721 : 0xcde9)
    const rng = sequence(seed)
    const plants = []
    const n = cover ? 14 : cells
    for (let row = 0; row < n; row++)
      for (let col = 0; col < n; col++) {
        const ix = tx * n + col,
          iz = tz * n + row
        if (!cover && ix >= -24 && ix <= 24 && iz >= -24 && iz < 39) continue
        const x = ((ix + rng() * 0.75) * tileWidth) / n,
          z = ((iz + rng() * 0.75) * tileWidth) / n
        if (cover && Math.abs(x) < 75.5 && z >= -82 && z < 118) continue
        if (!cover && rng() < 0.38) continue
        const bush = cover && rng() < 0.21
        const r = cover ? (bush ? 0.85 : 0.15) : 1.3
        if (cover && z > 119 && !bush) continue
        if (!clear(x, z, r)) continue
        // Sample the near terrain triangle once. Its three corner heights
        // give both root contact and slope without two extra interpolations.
        const a = Math.floor(x),
          b = Math.floor(z),
          u = x - a,
          v = z - b
        const south = u + v > 1
        const base = south ? ground(a + 1, b + 1) : ground(a, b)
        const east = ground(a + 1, b) - base,
          north = ground(a, b + 1) - base
        const slope = Math.max(Math.abs(east), Math.abs(north))
        if (slope > (cover ? 0.66 : 1.12)) continue
        const y = south ? base + (1 - v) * east + (1 - u) * north : base + u * east + v * north
        const snowy = z > 119 || y > 74
        if (snowy && cover && !bush) continue
        const species = cover
          ? bush
            ? snowy
              ? 'juniper'
              : 'shrub'
            : 'grass'
          : snowy
            ? 'snow'
            : rng() < 0.19
              ? 'maple'
              : 'cedar'
        const size = cover ? 0.64 + rng() * 0.66 : 0.73 + rng() * 0.62
        const plant = growth(x, y, z, size, rng)
        plant.species = species
        plant.r = size * (species === 'maple' ? 0.4 : 0.31)
        plants.push(plant)
      }
    return plants
  }

  const queue = []
  function drain(budget) {
    while (queue.length && budget >= queue[0].cost) {
      const { tile, cover, cost } = queue.shift()
      const plants = growTile(tile.x, tile.z, cover)
      tile[cover ? 'cover' : 'trees'] = plants
      for (const plant of plants) batches.get(plant.species).push(plant)
      budget -= cost
    }
  }
  // Pre-index the finite arrival footprints once. These are shallow lists of
  // shared plant references; selection never copies matrices or grows tiles.
  const footprints = new Map()
  let active
  function indexArrival(key) {
    const [cx, cz] = key.split(',').map(Number)
    const rows = new Map(
      [...batches].map(([species, plants]) => [species, plants.slice(0, fixed.get(species))]),
    )
    const nearby = []
    for (let dx = -treeRadius; dx <= treeRadius; dx++)
      for (let dz = -treeRadius; dz <= treeRadius; dz++) {
        const tile = destinations.get(cx + dx + ',' + (cz + dz))
        const ring = Math.max(Math.abs(dx), Math.abs(dz))
        for (const tree of tile.trees) {
          rows.get(tree.species).push(tree)
          if (ring <= 1) nearby.push(tree)
        }
        if (ring <= coverRadius) for (const plant of tile.cover) rows.get(plant.species).push(plant)
      }
    footprints.set(key, { rows, nearby })
  }
  let tileX, tileZ
  function recenter(x, z) {
    const cx = Math.floor(x / tileWidth),
      cz = Math.floor(z / tileWidth)
    if (cx === tileX && cz === tileZ) return false
    queue.length = 0
    tileX = cx
    tileZ = cz
    for (const [species, plants] of batches) plants.length = fixed.get(species)
    trunks.length = 0
    for (const stem of villageTrunks) {
      if (
        !camera ||
        (Math.abs(Math.floor(stem.x / tileWidth) - cx) <= 1 &&
          Math.abs(Math.floor(stem.z / tileWidth) - cz) <= 1)
      )
        trunks.push(stem)
    }
    for (const [key, tile] of grid) {
      if (Math.max(Math.abs(tile.x - cx), Math.abs(tile.z - cz)) > treeRadius) {
        if (!tile.keepCover) tile.cover = null
        grid.delete(key)
      }
    }
    active = footprints.get(cx + ',' + cz)
    if (active) {
      for (const tree of active.nearby) trunks.push(tree)
      return true
    }
    for (let dx = -treeRadius; dx <= treeRadius; dx++)
      for (let dz = -treeRadius; dz <= treeRadius; dz++) {
        const tx = cx + dx,
          tz = cz + dz,
          key = tx + ',' + tz
        let tile = grid.get(key)
        if (!tile) {
          tile = destinations.get(key) ?? { x: tx, z: tz }
          grid.set(key, tile)
        }
        const ring = Math.max(Math.abs(dx), Math.abs(dz))
        if (ring <= 1 || !camera) tile.trees ??= growTile(tx, tz, false)
        if (tile.trees)
          for (const tree of tile.trees) {
            batches.get(tree.species).push(tree)
            if (ring <= 1 || !camera) trunks.push(tree)
          }
        else queue.push({ tile, cover: false, cost: 36, ring })
        if (ring <= coverRadius) {
          if (tile.cover) for (const plant of tile.cover) batches.get(plant.species).push(plant)
          else queue.push({ tile, cover: true, cost: 196, ring })
        } else if (!tile.keepCover) tile.cover = null
      }
    queue.sort((a, b) => a.ring - b.ring)
    // Bind a complete arrival view on the selection frame. A free hike still
    // streams small rings and may cancel them on the very next frame.
    drain(!camera || arrivals.has(cx + ',' + cz) ? Infinity : 196)
    return true
  }

  const layers = []
  for (const [species, plants] of batches) {
    const low = ['grass', 'shrub', 'juniper'].includes(species)
    const material = low ? groundCover : trees
    const bands =
      species === 'grass'
        ? [[2, 42]]
        : species === 'shrub' || species === 'juniper'
          ? [
              [2, 20],
              [1, 67],
            ]
          : [
              [2, 30],
              [1, 75],
              [0, treeRange],
            ]
    const meshes = bands.map(([detail, range]) => {
      // One contiguous, bounded instance buffer per level. A square of
      // ceil(diameter / spacing) + 2 cells bounds every circular range.
      const step =
        species === 'grass' || species === 'shrub' || species === 'juniper' ? tileWidth / 14 : 4.55
      const capacity =
        species === 'wisteria'
          ? plants.length
          : plants.length + (Math.ceil((2 * range) / step) + 2) ** 2
      const geometry = low ? understory(species, detail) : canopy(species, detail)
      const mesh = new T.InstancedMesh(geometry, material, capacity)
      mesh.name = species + '-' + detail
      mesh.count = 0
      mesh.castShadow = detail > 0 && species !== 'grass'
      mesh.receiveShadow = true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
      mesh.geometry.computeBoundingSphere()
      mesh.boundingSphere = new T.Sphere()
      // Plant transforms are partitioned, never duplicated. The light and
      // water lens see both lists. The main camera sees just the first.
      let shade
      if (mesh.castShadow && camera?.isPerspectiveCamera) {
        const near = plants.length + (Math.ceil(80 / step) + 2) ** 2
        shade = new T.InstancedMesh(mesh.geometry, material, Math.min(capacity, near))
        shade.layers.set(2)
        shade.name = mesh.name + ' shadows'
        shade.count = 0
        shade.castShadow = shade.receiveShadow = true
        shade.instanceMatrix.setUsage(T.DynamicDrawUsage)
        shade.boundingSphere = new T.Sphere()
        scene.add(shade)
      }
      return { mesh, shade, limit: range * range }
    })
    const lists = meshes.flatMap(({ mesh, shade }) => shade ? [mesh, shade] : [mesh])
    layers.push({ species, plants, meshes, lists })
  }
  // Cull distant instances individually. Keep a generous margin at the edges
  // and retain nearby shadow casters behind the player while the camera orbits.
  let lastX = Infinity,
    lastZ = Infinity,
    lastY = Infinity
  const frustum = new T.Frustum(),
    projection = new T.Matrix4()
  const lastRotation = new T.Quaternion(),
    lastLens = new T.Matrix4()
  const probe = new T.Sphere()
  const boundsBox = new T.Box3(),
    extent = new T.Vector3()
  function update(t, night) {
    const elapsed = t - time.value
    time.value = t
    dusk.value = Number(night)
    const { x, y, z } = camera?.position ?? { x: 0, y: 0, z: 0 }
    const cull = camera?.isPerspectiveCamera
    const sameView =
      !cull ||
      (lastRotation.angleTo(camera.quaternion) < 0.065 && lastLens.equals(camera.projectionMatrix))
    if (
      !queue.length &&
      sameView &&
      (x - lastX) ** 2 + (z - lastZ) ** 2 + (y - lastY) ** 2 < 2.25
    ) {
      for (let i = 0; i < 4 && waiting.length; i++) prepare()
      return
    }
    if (cull) {
      camera.updateWorldMatrix(true, false)
      lastRotation.copy(camera.quaternion)
      lastLens.copy(camera.projectionMatrix)
      frustum.setFromProjectionMatrix(
        projection.multiplyMatrices(lastLens, camera.matrixWorldInverse),
        camera.coordinateSystem,
      )
    }
    lastX = x
    lastY = y
    lastZ = z
    let streamed = recenter(x, z)
    if (!streamed && queue.length) {
      // Use spare frames at cached arrivals to finish distant rows sooner.
      // Retain the smaller budget on slow frames and off the travel grid.
      const cached = destinations.has(tileX + ',' + tileZ)
      drain(cached && elapsed > 0 && elapsed < 0.0185 ? 1372 : 784)
      streamed = true
    }
    for (const layer of layers) {
      const { meshes } = layer
      const plants = active?.rows.get(layer.species) ?? layer.plants
      let changed = streamed
      for (const plant of plants) {
        const distance = (plant.x - x) ** 2 + (plant.z - z) ** 2
        let level = 0
        while (level < meshes.length && distance > meshes[level].limit) level++
        let hidden = false
        if (cull && level < meshes.length) {
          const bounds = meshes[level].mesh.geometry.boundingSphere
          probe.copy(bounds).applyMatrix4(plant.matrix)
          // Allow for wind, crown spread and the full cached camera motion.
          probe.radius = 1.25 * probe.radius + 3 + 0.07 * probe.center.distanceTo(camera.position)
          if (!frustum.intersectsSphere(probe)) {
            if (meshes[level].shade && distance <= 40 * 40) hidden = true
            else level = meshes.length
          }
        }
        if (level !== plant.level || hidden !== plant.hidden) changed = true
        plant.level = level
        plant.hidden = hidden
      }
      if (!changed) continue
      for (const mesh of layer.lists) {
        mesh.count = 0
        mesh.boundingBox ??= new T.Box3()
        mesh.boundingBox.makeEmpty()
      }
      for (const { level, matrix, color, hidden } of plants) {
        if (level >= meshes.length) continue
        const mesh = hidden ? meshes[level].shade : meshes[level].mesh
        // Accumulate exact instance extents while packing. Avoid reading
        // every uploaded matrix back to build a second bounding sphere.
        probe.copy(mesh.geometry.boundingSphere).applyMatrix4(matrix)
        boundsBox.setFromCenterAndSize(probe.center, extent.setScalar(probe.radius * 2))
        mesh.boundingBox.union(boundsBox)
        mesh.setMatrixAt(mesh.count, matrix)
        mesh.setColorAt(mesh.count++, color)
      }
      for (const mesh of layer.lists) {
        mesh.visible = mesh.count > 0
        if (!mesh.visible) continue
        for (const buffer of [mesh.instanceMatrix, mesh.instanceColor]) {
          buffer.clearUpdateRanges()
          buffer.addUpdateRange(0, mesh.count * buffer.itemSize)
          buffer.needsUpdate = true
        }
        mesh.boundingBox.getBoundingSphere(mesh.boundingSphere)
        mesh.boundingSphere.radius += 2
      }
    }
  }
  // Reuse terrain samples after the atlas has been built and before the
  // first render. No generation work remains on named travel clicks.
  update.prepareStops = () => {
    while (waiting.length) prepare()
    for (const key of arrivals) if (!footprints.has(key)) indexArrival(key)
  }
  update.pending = () => queue.length
  update.trunks = trunks
  update(0, 0)
  return update
}
