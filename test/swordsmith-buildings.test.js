import { wildlife } from '../src/world/demon-slayer/character/wildlife.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { buildings } from '../src/world/demon-slayer/maps/route.js'
import { buildArchitecture } from '../src/world/demon-slayer/maps/architecture.js'
import { buildArtisans } from '../src/world/demon-slayer/character/artisans.js'

test('Swordsmith buildings glow at dusk without rebuilding the village', () => {
  const scene = new Scene()
  const tick = buildArchitecture(scene, buildings)
  const paper = scene.getObjectByName('Swordsmith buildings / paper')
  tick(0, 0)
  const daylight = paper.material.emissiveIntensity
  tick(60, 1)
  assert.ok(paper.material.emissiveIntensity > daylight)
  assert.ok(scene.children.length <= 12)
  for (const batch of scene.children) {
    assert.ok(batch.instanceMatrix.array.every(Number.isFinite))
  }
})

test('Artisans animate deterministically with no dependence on preceding frames', () => {
  const scene = new Scene()
  const tick = buildArtisans(scene)
  const pose = () => scene.children.map((mesh) => mesh.instanceMatrix.array.slice())
  const initial = pose()
  tick(2.4)
  assert.notDeepEqual(pose(), initial)
  tick(0)
  assert.deepEqual(pose(), initial)
  assert.equal(scene.children.length, 7)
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
  const original = scene.children.map((mesh) => mesh.instanceMatrix)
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
