import { scree, screeObstacle } from '../src/world/demon-slayer/maps/scree.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Scene,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  Raycaster,
  Vector3,
} from 'three/webgpu'
import { verge } from '../src/world/demon-slayer/maps/verge.js'
import { ground, stops, trail } from '../src/world/demon-slayer/maps/route.js'
import {
  forestCover,
  registerWoodland,
  coverScale,
  coverOrigin,
} from '../src/world/demon-slayer/maps/woodland.js'

test('root shade follows actual stems, fades outward and stays within its own valley', () => {
  const scene = new Scene()
  registerWoodland(scene, [
    { x: 3, z: 10, r: 0.42 },
    { x: 127, z: 42, r: 0.49 },
  ])
  const map = forestCover(scene)
  const { data, width } = map.image
  const sample = (x, z) =>
    data[
      Math.floor((0.5 + (z - coverOrigin) / coverScale) * width) * width +
        Math.floor((0.5 + x / coverScale) * width)
    ]
  assert.ok(sample(3, 10) < sample(4, 10) && sample(4, 10) < sample(6, 10))
  assert.equal(sample(10, 10), 255)
  for (let i = 0; i < width; i++) assert.equal(data[(i + 1) * width - 1], 255)
  assert.ok(forestCover(new Scene()).image.data.every((x) => x === 255))
})

test('flower borders root on walking triangles and share a wind material on return trips', () => {
  const scene = new Scene()
  const tick = verge(scene)
  const plants = scene.children.filter((m) => m.name.startsWith('Woodland'))
  assert.equal(plants.length, 5)
  for (const mesh of plants) {
    assert.equal(mesh.material, scene.children[0].material)
    const { position, bend, color } = mesh.geometry.attributes
    assert.equal(position.count, bend.count)
    assert.equal(color.count, bend.count)
    assert.ok(position.count > 100)
    assert.ok(position.array.every(Number.isFinite))
    for (let i = 0; i < bend.count; i++)
      if (bend.getX(i) === 0) {
        const x = position.getX(i),
          z = position.getZ(i)
        assert.ok(Math.abs(ground(x, z) - position.getY(i)) < 0.04)
      }
  }
  const here = { x: 0, z: 38 }
  tick(0, 0, here, 0)
  const visible = plants.map((m) => m.visible)
  assert.ok(visible.some(Boolean))
  tick(1, 0, { x: 60, z: -208 }, 1)
  assert.ok(plants.every((m) => !m.visible))
  tick(2, 1, here, 0)
  assert.deepEqual(
    plants.map((m) => m.visible),
    visible,
  )
})

test('ridge beds retain placement across LODs and repeat visits', () => {
  for (const [cx, cz] of [
    [-2, -1],
    [1, 0],
    [-3, -2],
    [0, 1],
  ]) {
    const near = scree(cx, cz, 80, 1)
    const far = scree(cx, cz, 80, 4)
    assert.deepEqual(near, scree(cx, cz, 80, 1))
    assert.ok(near.positions.length > 0)
    for (const k of ['positions', 'colors', 'indices', 'uv']) {
      assert.deepEqual(near[k].slice(0, far[k].length), far[k])
      assert.ok(near[k].every(Number.isFinite))
    }
    assert.ok(near.indices.every((i) => i >= 0 && i < near.positions.length / 3))
    assert.equal(near.colors.length, near.positions.length)
    assert.equal(near.uv.length * 3, near.positions.length * 2)
  }
})

test('fine summit chips follow terrain and leave viewing axes and kiln lane open', () => {
  for (const [cx, cz, sx, sz] of [
    [-2, -1, -112, -26],
    [1, 0, 122, 63],
    [0, 1, 0, 142],
    [-1, 1, 0, 142],
  ]) {
    const { positions } = scree(cx, cz, 80, 1)
    const first = scree(cx, cz, 80, 4).positions.length
    assert.ok(first < positions.length)
    for (let i = first; i < positions.length; i += 3) {
      const [x, y, z] = positions.slice(i, i + 3)
      assert.ok(sx === 0 ? Math.abs(x) > 2 : Math.abs(z - sz) > 1)
      assert.ok(y - ground(x, z) < 0.2)
    }
  }
})

test('shelves clear every map arrival, the marked climbs and both chipped overlooks', () => {
  for (const [id, , x, z] of stops) {
    for (let dx = -1; dx <= 1; dx += 0.25)
      for (let dz = -1; dz <= 1; dz += 0.25) assert.equal(screeObstacle(x + dx, z + dz), false, id)
  }
  for (let z = -222; z <= 154; z += 0.125) {
    for (const side of [-1, 0, 1]) {
      if (z >= -49) assert.equal(screeObstacle(trail(z) + side, z), false)
      if (z <= -120) assert.equal(screeObstacle(48 + side, z), false)
      if (z >= -178 && z <= -49) assert.equal(screeObstacle(-20 + side, z), false)
    }
  }
  for (let x = -38; x <= 0; x += 0.125) assert.equal(screeObstacle(x, 148), false)
  for (const [, , x, z] of stops.filter(([id]) => ['overlook', 'crown'].includes(id)))
    for (let dx = -5; dx <= 5; dx += 0.125)
      for (let dz = -4; dz <= 4; dz += 0.5) assert.equal(screeObstacle(x + dx, z + dz), false)
})

test('a shelf anchored on the negative tile boundary stops approaches from all four sides', () => {
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const limits = [0, 0.16, 0.27].map((radius) => {
      let d = 0
      while (d < 3 && screeObstacle(-160 + dx * d, -56 + dz * d, radius)) d += 0.025
      assert.ok(d > 0.5 && d < 3)
      for (let s = d - 0.025; s >= 0; s -= 0.05)
        assert.ok(screeObstacle(-160 + dx * s, -56 + dz * s, radius))
      return d
    })
    assert.ok(limits[0] < limits[1] && limits[1] < limits[2])
  }
  const samples = () => Array.from({ length: 161 }, (_, i) => screeObstacle(-164 + i * 0.05, -56))
  const before = samples()
  for (let i = 0; i < 256; i++) screeObstacle(96 + i * 4, -184)
  assert.deepEqual(samples(), before)
})

test('zero-radius clearance matches vertical rays against rendered shelf caps on a climb', () => {
  const data = scree(-40, -14, 4, 4)
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(data.positions, 3))
  g.setIndex(data.indices)
  const mesh = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide }))
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  let blocked = 0,
    buried = 0
  for (let i = -18; i <= 18; i++)
    for (let j = -18; j <= 18; j++) {
      const x = -160 + i * 0.11,
        z = -56 + j * 0.11
      ray.ray.origin.set(x, 180, z)
      const [hit] = ray.intersectObject(mesh)
      if (!hit) continue
      const above = hit.point.y - ground(x, z) >= 0.22
      if (above) blocked++
      else buried++
      assert.equal(screeObstacle(x, z, 0), above, [x, z].join())
    }
  assert.ok(blocked > 0 && buried > 0)
})
