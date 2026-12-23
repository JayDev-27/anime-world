import { wildlife } from '../src/world/demon-slayer/character/wildlife.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, PerspectiveCamera } from 'three'
import { buildings } from '../src/world/demon-slayer/maps/route.js'
import { buildArchitecture } from '../src/world/demon-slayer/maps/architecture.js'
import { buildArtisans } from '../src/world/demon-slayer/character/artisans.js'
import { readFigure } from './figures.js'
import { prepareFigure } from '../src/shared/figure.js'

test('Swordsmith buildings glow at dusk without rebuilding the village', () => {
  const scene = new Scene()
  const tick = buildArchitecture(scene, buildings)
  const paper = scene.getObjectByName('Swordsmith buildings / paper')
  tick(0, 0)
  const daylight = paper.material.emissiveIntensity
  tick(60, 1)
  assert.ok(paper.material.emissiveIntensity > daylight)
  const blocks = scene.children.filter((m) => m.name.endsWith('/ wood'))
  assert.ok(blocks.length > 1 && blocks.length <= 20)
  assert.ok(scene.children.length <= blocks.length * 11)
  assert.ok(blocks.every((m) => m.boundingSphere.radius < 65))
  for (const batch of scene.children) {
    assert.ok(batch.instanceMatrix.array.every(Number.isFinite))
  }
})

test('Artisans animate deterministically with no dependence on preceding frames', () => {
  const scene = new Scene()
  const tick = buildArtisans(scene)
  const pose = () =>
    scene.children.filter((m) => m.isInstancedMesh).map((mesh) => mesh.instanceMatrix.array.slice())
  const initial = pose()
  tick(2.4)
  assert.notDeepEqual(pose(), initial)
  tick(0)
  assert.deepEqual(pose(), initial)
  assert.equal(scene.children.filter((m) => m.isInstancedMesh).length, 7)
  assert.equal(scene.getObjectByName('Training cast').children.length, 13)
  const shade = scene.getObjectByName('Artisans / shade')
  const dry = shade.instanceMatrix.array.slice()
  tick(0, 0, undefined, null, 1)
  assert.notDeepEqual(shade.instanceMatrix.array, dry)
  assert.ok(shade.instanceMatrix.array.every(Number.isFinite))
})

test('porch cats watch the lane and sparrows take off, perch, and return in the same buffers', () => {
  const scene = new Scene()
  const tick = wildlife(scene)
  const birdBodies = () => {
    const mesh = scene.children[0]
    const points = []
    for (let i = 0; i < mesh.count; i++) {
      const m = mesh.instanceMatrix.array.subarray(i * 16, i * 16 + 16)
      if (Math.abs(Math.hypot(m[0], m[1], m[2]) - 0.118) < 0.0001) points.push(m[13])
    }
    return points
  }
  const position = { x: 0, z: 19 }
  tick(0, 0, position, 0)
  assert.equal(scene.children.length, 3)
  const original = scene.children
    .filter((m) => m.isInstancedMesh)
    .map((mesh) => mesh.instanceMatrix)
  const first = birdBodies()
  assert.ok(first.length >= 10 && first.every((y) => y < 0.16))
  for (let i = 1; i <= 60; i++) tick(i / 60, 0, position, 1)
  assert.ok(birdBodies().every((y) => y > 2))
  for (let i = 61; i <= 240; i++) tick(i / 60, 0, position, 0)
  assert.ok(birdBodies().every((y) => y < 0.16))
  tick(5, 1, { x: 200, z: 100 }, 0)
  assert.ok(scene.children.every((m) => !m.visible))
  tick(6, 1, position, 0)
  scene.children.forEach((m, i) => {
    assert.equal(m.instanceMatrix, original[i])
    assert.ok(m.instanceMatrix.array.every(Number.isFinite))
  })
})

test('offscreen patrols keep time and recover all original colors and poses on return', () => {
  const camera = new PerspectiveCamera(57, 16 / 9, 0.06, 450)
  const scene = new Scene()
  const tick = buildArtisans(scene, camera)
  const snapshot = () =>
    scene.children
      .filter((m) => m.isInstancedMesh)
      .map((m) => [
        m.count,
        m.instanceMatrix.array.slice(0, 16 * m.count),
        m.instanceColor?.array.slice(0, 3 * m.count),
      ])
  camera.position.set(0, 2, 42)
  tick(6)
  const original = snapshot()
  camera.position.set(48, 26, -270)
  tick(7)
  assert.ok(scene.children.filter((m) => m.isInstancedMesh).every((m) => m.count === 0))
  camera.position.set(-8, 2, -108)
  tick(8)
  assert.ok(scene.children.at(-1).count > 0 && scene.children.at(-1).count < original.at(-1)[0])
  camera.position.set(0, 2, 42)
  tick(6)
  assert.deepEqual(snapshot(), original)
})

test('each door moves only its own pair of paper panels and returns flush', () => {
  const scene = new Scene()
  const tick = buildArchitecture(scene, buildings)
  const paper = scene.children.filter((m) => m.name.endsWith('/ paper'))
  const closed = paper.map((m) => m.instanceMatrix.array.slice())
  const seen = new Set()
  for (const building of buildings) {
    tick(0, 0, { building, open: 1 })
    const moving = []
    for (const [i, m] of paper.entries()) {
      const a = m.instanceMatrix.array
      for (let j = 12; j < a.length; j += 16) {
        if (a[j] !== closed[i][j] || a[j + 2] !== closed[i][j + 2]) moving.push([i, j])
      }
    }
    assert.equal(moving.length, 2)
    assert.equal(moving[0][0], moving[1][0])
    seen.add(JSON.stringify(moving))
  }
  assert.equal(seen.size, buildings.length)
  tick(0)
  assert.deepEqual(
    paper.map((m) => m.instanceMatrix.array),
    closed,
  )
})

test('all thirteen training portraits move with their speakers and have viable approach points', async () => {
  const { corps, guests } = await import('../src/world/demon-slayer/character/corps.js')
  const { dialogue } = await import('../src/world/demon-slayer/character/conversation.js')
  const { blocked, stops } = await import('../src/world/demon-slayer/maps/route.js')
  const scene = new Scene()
  const tick = buildArtisans(scene)
  assert.equal(Object.keys(corps).length, 13)
  for (const [id, [name]] of Object.entries(corps)) {
    const guest = guests.find(([key]) => key === id)
    const [, , x, z] = guest
      ? [id, name, guest[1] + (guest[1] < -20 ? 1.7 : -1.7), guest[2] + 0.3]
      : stops.find(([key]) => key === id)
    assert.ok(!blocked(x, z))
    assert.equal(tick.nearest(x, z), id)
    assert.ok(dialogue(id).name.startsWith(name))
    const root = scene.getObjectByName(name)
    assert.ok(root.position.distanceTo(tick.speaker(id)) < 1e-6)
    const face = root.getObjectByName('head')
    assert.ok(root.getObjectByName('foot-l'))
    const initial = face.matrixWorld.clone()
    tick(1, 0, { x, z }, id)
    assert.ok(!face.matrixWorld.equals(initial))
    root.traverse((o) => {
      assert.ok(o.matrixWorld.elements.every(Number.isFinite))
      if (o.isMesh) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    })
    tick(0)
  }
})

test('the valley fighters wear their real bodies and hold their weapons', async () => {
  const { Group, Vector3 } = await import('three')
  const { corps, makeCorps } = await import('../src/world/demon-slayer/character/corps.js')
  for (const id of Object.keys(corps)) {
    await prepareFigure(id, readFigure)
    const root = new Group()
    const fighter = makeCorps(root, id)
    const { pose, body } = fighter
    assert.equal(fighter.dressed, false)
    fighter.dress()
    assert.equal(fighter.dressed, true)
    const skins = []
    root.traverse((node) => node.isSkinnedMesh && skins.push(node))
    assert.equal(skins[0].skeleton.bones.length, 62, id)
    assert.ok(skins.some((node) => node.name.endsWith('-far')), id)
    const at = (name) => root.getObjectByName(name).getWorldPosition(new Vector3())
    pose(0)
    const still = at('LeftHand')
    const weapon = root.getObjectByName('Weapon')
    assert.equal(weapon.visible, false)
    // Through a whole exchange both fists stay on the handle.
    for (const action of [{ guard: 1 }, { ready: 1 }, { cut: 1 }, { cut: 1, side: -1 }, { flinch: 1 }]) {
      pose(1, 0, 0, 0, 1, 0, action)
      assert.ok(weapon.visible)
      if (action.ready) assert.ok(at('LeftHand').distanceTo(still) > 0.1, id)
      assert.ok(at('RightHand').distanceTo(at('Weapon')) < 0.2, id + ' ' + Object.keys(action))
      for (const foot of ['LeftFoot', 'RightFoot']) {
        const { y } = at(foot)
        assert.ok(y > 0.02 && y < 0.17, `${id} ${foot} ${y}`)
      }
    }
    // Hands stay beside the body when nothing happens.
    pose(0)
    assert.ok(at('LeftHand').distanceTo(still) < 1e-6)
    body.distance(true)
    assert.ok(skins.every((node) => node.visible === node.name.endsWith('-far')))
  }
})
