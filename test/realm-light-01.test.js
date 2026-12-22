import test from 'node:test'
import assert from 'node:assert/strict'
import { Float32BufferAttribute } from 'three/webgpu'
import { shadeRoots, tileHeight } from '../src/world/naruto/maps/forest-duff.js'
import { gateCourt } from '../src/world/naruto/maps/gate-court.js'
import { leafGate } from '../src/world/naruto/maps/crossroads.js'
import { buildings, free } from '../src/world/naruto/maps/city.js'
import {
  forestGrade,
  isPath,
  pathDistance,
  radius,
  stream,
} from '../src/world/naruto/maps/exam-ground.js'
import {
  pathGardens,
  rosette,
  wildflowers,
  windowGardens,
} from '../src/world/naruto/maps/ground-flora.js'

function instances(plant) {
  const rows = []
  plant({ part: (...row) => rows.push(row) }, buildings)
  return rows
}

test('foliage preserves a continuous fold, finite unit normals and the leaf wind attributes', () => {
  for (const make of [rosette, wildflowers]) {
    const mesh = make()
    const { position, normal, color, blade } = mesh.attributes
    assert.deepEqual(position.array, make().attributes.position.array)
    assert.equal(position.count, color.count)
    assert.ok(mesh.index.count / 3 <= 160)
    assert.ok(mesh.index.array.every((i) => i < position.count))
    for (const a of [position, normal, color]) assert.ok(a.array.every(Number.isFinite))
    for (let i = 0; i < normal.count; i++)
      assert.ok(Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1) < 1e-5)
    if (make === rosette) {
      assert.equal(blade.count, position.count)
      for (let i = 0; i < blade.count; i += 3) {
        assert.equal(blade.getZ(i), 1)
        assert.equal(blade.getX(i + 1), 0)
        assert.ok(blade.getX(i) < 0 && blade.getX(i + 2) > 0)
        assert.equal(blade.getY(i), blade.getY(i + 2))
      }
    }
    mesh.computeBoundingBox()
    assert.ok(mesh.boundingBox.min.y < 0 && mesh.boundingBox.max.y > 0.6)
  }
})

test('seeded root fans and flower drifts leave forest tracks, gate and stream open', () => {
  const rows = instances(pathGardens)
  assert.deepEqual(rows, instances(pathGardens))
  const zones = new Set()
  for (const [shape, material, , x, y, z] of rows) {
    assert.equal(material, 'leaf')
    assert.ok(['fern', 'bloom'].includes(shape))
    const depth = forestGrade(x, z) - y
    assert.ok(depth > 0 && depth < 0.06)
    if (radius(x, z) < 102) {
      assert.ok(!isPath(x, z))
      assert.ok(Math.abs(z - stream(x)) >= 4.55)
      zones.add('interior')
    } else {
      assert.ok(pathDistance(x, z) > 2.5)
      zones.add('road')
    }
  }
  assert.equal(zones.size, 2)
})

test('every market planter is rooted in its soil and occupies only the existing shop frontage', () => {
  const rows = instances(windowGardens)
  const boxes = new Set()
  for (const [shape, , , x, y, z] of rows) {
    if (y !== 0.559) continue
    const store = Math.round(z / 9)
    assert.ok(![-2, 1].includes(store))
    assert.equal(Math.abs(x), 4.65)
    const offset = z - 9 * store
    assert.ok(Math.abs(offset - (offset < 0 ? -3.52 : 3.47)) < 0.43)
    boxes.add([shape, x, store, Math.sign(offset)].join(','))
  }
  assert.equal(boxes.size, 7 * 2 * 2 * 2)
})

test('the root colour is continuous on a tile seam and fades into unshaded soil', () => {
  function tile(x) {
    const points = []
    for (let z = 0; z <= 4; z++) for (let i = 0; i <= 4; i++) points.push(x + i, 0, z)
    const attrs = {
      position: new Float32BufferAttribute(points, 3),
      color: new Float32BufferAttribute(
        points.map(() => 1),
        3,
      ),
    }
    shadeRoots(attrs, [{ x: 4.28, z: 2.2, r: 0.78 }])
    return attrs.color
  }
  const left = tile(0),
    right = tile(4)
  assert.equal(left.getX(0), 1)
  assert.ok(left.getX(14) < left.getZ(14) && left.getZ(14) < 1)
  for (let i = 0; i < 5; i++) {
    for (const component of ['getX', 'getY', 'getZ'])
      assert.equal(left[component](i * 5 + 4), right[component](i * 5))
  }
})

test('fallen leaves sample the rendered triangles on either side of the diagonal', () => {
  const grid = new Float32BufferAttribute([0, 0, 0, 1, 2, 0, 0, 6, 1, 1, 12, 1], 3)
  assert.equal(tileHeight(grid, 0.5, 0.5), 6)
  assert.equal(tileHeight(grid, 0.75, 0.25), 4)
  assert.equal(tileHeight(grid, 0.25, 0.75), 6)
  assert.equal(tileHeight(grid, 0, 0), 0)
})

function courtyard() {
  const surfaces = [],
    parts = [],
    lamps = []
  const b = {
    mat: { rock: { map: null } },
    mesh(geometry, material, cast) {
      const mesh = { geometry, material, cast }
      surfaces.push(mesh)
      return mesh
    },
    part(shape, mat, tint, x, y, z, w, h, d) {
      parts.push({ shape, x, y, z, w, h, d })
    },
    box(tint, x, y, z, w, h, d) {
      parts.push({ shape: 'box', x, y, z, w, h, d })
    },
    beam(tint, from, to, w) {
      for (const [x, y, z] of [from, to]) parts.push({ shape: 'beam', x, y, z, w, h: w, d: w })
    },
  }
  gateCourt(b, (x, y, z, s) => lamps.push({ x, y, z, s }))
  return { surfaces, parts, lamps }
}

test('court stone and copper have upward faces and stay below the traveler contact shadow', () => {
  const { surfaces } = courtyard()
  assert.deepEqual(
    surfaces.map((m) => m.name),
    ['Court flags', 'Court copper'],
  )
  const copy = courtyard()
  for (const [i, m] of surfaces.entries()) {
    assert.equal(m.cast, false)
    assert.ok(m.material.isNodeMaterial)
    const { position, normal, color } = m.geometry.attributes
    assert.equal(position.count, color.count)
    assert.deepEqual(position.array, copy.surfaces[i].geometry.attributes.position.array)
    assert.ok(m.geometry.index.count < 30000)
    for (let k = 0; k < position.count; k++) {
      assert.ok(position.getY(k) < 0.022)
      assert.ok(normal.getY(k) > 0)
      assert.ok(Math.hypot(position.getX(k) - leafGate.x, position.getZ(k) - leafGate.z) < 4.781)
    }
    m.geometry.dispose()
    m.material.dispose()
  }
})

test('court shoes support both pillars while the crossing, side passage and resident lanes remain open', () => {
  const { parts, lamps } = courtyard()
  assert.equal(lamps.length, 4)
  for (const { y, s } of lamps) assert.ok(y - 0.48 * s > 2.25)
  for (const sign of [-1, 1]) {
    const z = leafGate.z + sign * 2.32
    assert.ok(
      parts.some(
        (p) =>
          p.shape === 'box' &&
          p.x === leafGate.x &&
          Math.abs(z - p.z) < p.d / 2 &&
          p.y - p.h / 2 < 0 &&
          p.y + p.h / 2 >= 0.055,
      ),
    )
  }
  for (const { x, z, d, w, y, h } of parts) {
    assert.ok(x + w / 2 < -4)
    if (y + h / 2 < 0.025 || y - h / 2 > 2.25) continue
    assert.ok(Math.abs(z - leafGate.z) - d / 2 > 1.65)
  }
  for (let x = -14.6; x <= -6.5; x += 0.1) {
    assert.ok(free(x, 46))
    assert.ok(free(x, 49.8))
  }
})
