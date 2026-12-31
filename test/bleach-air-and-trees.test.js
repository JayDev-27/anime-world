import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, Texture, Triangle, Vector3 } from 'three/webgpu'
import { cut, pine } from '../src/world/black-clover/maps/trees.js'
import { flightArm, fly } from '../src/world/bleach/maps/flight.js'
import { barracks, compounds, overhead, wall } from '../src/world/bleach/maps/plan.js'
import { landmarks } from '../src/world/bleach/maps/landmarks.js'
import { landingSurfaces } from '../src/world/bleach/maps/surfaces.js'
import { trees } from '../src/world/bleach/maps/trees.js'

test('cherry and bamboo sprays start against real wood at both viewing distances', () => {
  const scene = new Scene()
  const grove = trees(scene, { value: 0 })
  assert.ok(grove.meshes.every((m) => m.geometry.attributes.leaf && m.material.maskNode))
  for (const name of ['Sakura trees', 'Rukongai sakura', 'Bamboo groves']) {
    const { index, attributes: { position, leaf } } = scene.getObjectByName(name).geometry
    const wood = []
    const point = (i) => new Vector3().fromBufferAttribute(position, i)
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      if (leaf.getZ(a) !== cut.broad)
        wood.push(new Triangle(point(a), point(index.getX(i + 1)), point(index.getX(i + 2))))
    }
    const nearest = new Vector3()
    let anchors = 0
    for (let i = 0; i < leaf.count; i++) {
      if (leaf.getZ(i) !== cut.broad || leaf.getX(i) || leaf.getY(i)) continue
      const root = point(i)
      assert.ok(wood.some((tri) => tri.closestPointToPoint(root, nearest).distanceTo(root) < 0.07), name)
      anchors++
    }
    assert.ok(anchors > 40)
  }
  const row = scene.getObjectByName('South road pineHero')
  assert.deepEqual(row.geometry.attributes.position.array, pine(61, 1).attributes.position.array)
  grove.step(1, new Vector3(0, 0, -420))
  assert.deepEqual(row.geometry.attributes.position.array, pine(13, 2).attributes.position.array)
})

test('a climb, reversal and hover travel the same distance at 30, 60 and 120 Hz', () => {
  const run = (rate) => {
    const state = { y: 35, vy: 10, landing: false }
    for (const rise of [1, -1, 0]) {
      for (let i = 0; i < rate / 2; i++) fly(state, 0, 993, 0, 0, rise, 1 / rate)
    }
    return state.y
  }
  for (const rate of [30, 60]) assert.ok(Math.abs(run(rate) - run(120)) < 1e-8)
})

test('the flight arm clears both faces of a roof and eases under the south gate', () => {
  const surface = {
    height: (x, z, ceiling) => (Math.abs(z - wall.r) < 8 && ceiling >= 33 ? 33 : -Infinity),
  }
  const arm = (z, y, pitch) => flightArm(surface, 0, y, z, 0, 1, y + 1.32, 6, pitch)
  const low = arm(440, 15, 1)
  assert.equal(low.cover, overhead(0, 440))
  assert.equal(low.boom, 6)
  let last = low.cover
  for (let z = 440; z < 460; z += 0.5) {
    const { cover } = arm(z, 15, 1)
    assert.ok(cover >= last && cover - last < 0.34)
    last = cover
  }
  assert.ok(last > low.cover + 4)
  assert.ok(arm(429, 20, 0).boom < 3)
  const high = arm(440, 34, -0.7)
  assert.equal(high.boom, 6)
  assert.ok(35.32 + high.incline * high.boom > 33.29)
  for (const [y, expected] of [[14, 0], [35, 33]]) {
    const state = { y, vy: 0, landing: false }
    assert.equal(fly(state, 0, 440, 0, 0, 0, 1 / 60, surface).support, expected)
  }
})

test('all 16 estate passages allow landing beneath the actual gatehouse roof', () => {
  const { mesh } = landmarks(new Scene(), undefined, { value: 0 }, {
    texture: new Texture(), transform: {}, strength: { value: 0 },
  })
  const surface = landingSurfaces(mesh.children)
  const estates = [...barracks, ...compounds]
  assert.equal(estates.length, 16)
  for (const c of estates) {
    const [u, v] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[c.gate]
    const x = c.x + u * c.w / 2, z = c.z + v * c.d / 2
    const roof = surface.height(x, z)
    assert.ok(roof > 8, c.name)
    const state = { y: 2.6, landing: true, vy: 0 }
    let at
    for (let i = 0; i < 320; i++) {
      at = fly(state, x, z, 0, 0, 0, 1 / 30, surface)
      assert.ok(state.y <= 2.6, c.name + ' lifted into roof at ' + state.y)
      if (at.landed) break
    }
    assert.ok(at.landed, c.name)
    assert.equal(state.y, 0)
    assert.equal(at.raised, null)
    assert.equal(overhead(x, z, 2.6), overhead(x, z))
    const above = { y: 55, landing: true, vy: 0 }
    for (let i = 0; i < 160; i++) fly(above, x, z, 0, 0, 0, 1 / 30, surface)
    assert.ok(above.y >= roof && above.y <= roof + 0.4, c.name)
  }
})
