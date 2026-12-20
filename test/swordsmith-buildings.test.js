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
  const pose = () => scene.children.map(mesh => mesh.instanceMatrix.array.slice())
  const initial = pose()
  tick(2.4)
  assert.notDeepEqual(pose(), initial)
  tick(0)
  assert.deepEqual(pose(), initial)
  assert.ok(scene.children.length <= 5)
})
