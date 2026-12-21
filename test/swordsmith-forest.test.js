import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Scene } from 'three'
import { buildForest } from '../src/world/demon-slayer/maps/forest.js'
import { clear, ground, stops } from '../src/world/demon-slayer/maps/route.js'

test('Swordsmith trees stay seeded and outside travel points when detail changes', () => {
  const scene = new Scene()
  const camera = new PerspectiveCamera(58, 16 / 9, 0.1, 500)
  const update = buildForest(scene, ground, clear, camera)
  const second = buildForest(new Scene(), ground, clear, camera)
  assert.deepEqual(update.trunks, second.trunks)
  for (const { x, z, r } of update.trunks) {
    assert.ok(clear(x, z, r))
    assert.ok(stops.every(([, , a, b]) => Math.hypot(x - a, z - b) > r + 0.26))
  }
  function visit(id) {
    const [, , x, z] = stops.find(([name]) => id === name)
    camera.position.set(x, ground(x, z) + 2, z)
    update(3, 0.8)
    const count = {}
    for (const mesh of scene.children) {
      assert.ok(mesh.count <= mesh.instanceMatrix.count)
      if (!mesh.visible) continue
      assert.ok(Number.isFinite(mesh.boundingSphere.radius))
      count[mesh.name] = mesh.count
    }
    return count
  }
  const grove = visit('grove')
  assert.ok(grove['wisteria-2'] > 0)
  const summit = visit('summit')
  assert.ok(summit['snow-2'] > 0)
  assert.ok(!summit['wisteria-2'])
  assert.deepEqual(visit('grove'), grove)
})

test('cedar and maple canopies keep growth attributes aligned and distant crowns lightweight', () => {
  const scene = new Scene()
  buildForest(scene, ground, clear)
  for (const species of ['cedar', 'snow', 'maple']) {
    const levels = [0, 1, 2].map((i) => scene.getObjectByName(species + '-' + i).geometry)
    assert.ok(levels[0].index.count < levels[1].index.count)
    assert.ok(levels[1].index.count < levels[2].index.count / 4)
    for (const { attributes } of levels) {
      const { position, growth } = attributes
      assert.equal(growth.count, position.count)
      assert.equal(growth.itemSize, 3)
      assert.ok(growth.array.every(Number.isFinite))
      assert.ok(growth.array.some((amount, i) => i % 3 === 2 && amount > 0.4))
    }
  }
})

test('mountain vegetation streams across negative and positive cells using the same buffers', () => {
  const camera = new PerspectiveCamera(58, 16 / 9, 0.1, 500)
  const scene = new Scene()
  const update = buildForest(scene, ground, clear, camera)
  const buffers = scene.children.map((mesh) => mesh.instanceMatrix)
  const trunks = update.trunks
  function travel(x, z) {
    camera.position.set(x, ground(x, z) + 2, z)
    update(4, 0)
    assert.equal(update.trunks, trunks)
    assert.equal(scene.children.length, buffers.length)
    scene.children.forEach((mesh, i) => {
      assert.equal(mesh.instanceMatrix, buffers[i])
      assert.ok(mesh.count <= buffers[i].count)
    })
    assert.ok(trunks.length > 0)
    for (const tree of trunks) {
      assert.ok(Math.abs(tree.x - x) < 55 && Math.abs(tree.z - z) < 55)
      assert.ok(clear(tree.x, tree.z, tree.r))
      assert.ok(Math.abs(tree.y - ground(tree.x, tree.z)) < 1e-8)
    }
    return trunks.map(({ x, z, r }) => [x, z, r])
  }
  const first = travel(-520, -320)
  assert.ok(scene.getObjectByName('grass-2').count > 0)
  // A two metre step crossing the tile boundary must keep the local stems.
  const nearby = first.filter(([x, z]) => Math.hypot(x + 520, z + 320) < 15)
  assert.ok(nearby.length > 0)
  const next = travel(-518, -320)
  for (const [x, z] of nearby) assert.ok(next.some(([a, b]) => a === x && b === z))
  travel(318, 290)
  assert.ok(scene.getObjectByName('juniper-2').count > 0)
  assert.ok(scene.getObjectByName('snow-2').count > 0)
  assert.deepEqual(travel(-520, -320), first)
})

test('slow frames cannot apply queued growth from an abandoned destination', () => {
  const camera = new PerspectiveCamera(58, 16 / 9, 0.1, 500)
  const scene = new Scene()
  let samples = 0
  const update = buildForest(
    scene,
    (x, z) => {
      samples++
      return ground(x, z)
    },
    clear,
    camera,
  )
  function arrive(x, z) {
    camera.position.set(x, ground(x, z) + 2, z)
    samples = 0
    update(1, 0)
    assert.ok(update.pending() > 0)
    assert.ok(samples <= 3 * (9 * 36 + 196))
    assert.ok(update.trunks.length > 0)
    return update.trunks.map((tree) => [tree.x, tree.z])
  }
  function finish() {
    for (let i = 0; update.pending() > 0; i++) {
      assert.ok(i < 32)
      const count = update.pending()
      samples = 0
      update(2 + i / 60, 0)
      assert.ok(update.pending() < count)
      assert.ok(samples <= 3 * 784)
    }
    return scene.children.map((mesh) => [mesh.name, mesh.count])
  }
  const first = arrive(-520, -320)
  const original = finish()
  arrive(318, 290)
  update(2, 0)
  assert.deepEqual(arrive(-520, -320), first)
  assert.deepEqual(finish(), original)
  for (const mesh of scene.children) {
    for (let i = 0; i < mesh.count; i++) {
      const m = mesh.instanceMatrix.array
      assert.ok(Math.hypot(m[i * 16 + 12] + 520, m[i * 16 + 14] + 320) < 164)
    }
  }
})

test('all named arrivals retain identical instance transforms, colors and collision after cancellation', () => {
  const camera = new PerspectiveCamera(57, 16 / 9, 0.06, 450)
  const scene = new Scene()
  const update = buildForest(scene, ground, clear, camera)
  function arrive([, , x, z, yaw]) {
    camera.position.set(x + Math.sin(yaw) * 5, ground(x, z) + 2, z + Math.cos(yaw) * 5)
    camera.lookAt(x, ground(x, z) + 1, z)
    update(1, 0)
  }
  function snapshot() {
    // Streaming order can differ. Compare the rendered plants as a set.
    return {
      trunks: update.trunks.map(({ x, z, r }) => [x, z, r]),
      layers: scene.children.map((mesh) => {
        const rows = []
        for (let i = 0; i < mesh.count; i++) {
          const m = mesh.instanceMatrix.array.subarray(i * 16, i * 16 + 16)
          const c = mesh.instanceColor.array.subarray(i * 3, i * 3 + 3)
          rows.push(m.join(',') + ':' + c.join(','))
        }
        return rows.sort()
      }),
    }
  }
  const initial = new Map()
  for (const stop of stops) {
    // Even the first selection sees the full detail set.
    arrive(stop)
    assert.equal(update.pending(), 0, stop[0])
    initial.set(stop[0], snapshot())
  }
  update.prepareStops()
  for (const stop of [...stops].reverse()) {
    arrive(['off-route', '', -620, 500, 0])
    assert.ok(update.pending() > 0)
    arrive(stop)
    assert.equal(update.pending(), 0)
    update(3, 1)
    assert.deepEqual(snapshot(), initial.get(stop[0]), stop[0])
  }
})
