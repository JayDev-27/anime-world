import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three/webgpu'
import { bystanders, rules } from '../src/shared/combat/bystanders.js'
import { loadCast } from '../src/shared/cast/roster.js'
import { visitors } from '../src/shared/cast/visitors.js'

const pair = [
  ['Denji', 3, 0, 'Hungry?', undefined, 'denji'],
  ['Pochita', 1, 0, 'Wag.', 0, 'pochita'],
]
const player = { x: 0, y: 0, z: 0 }

test('a realm switch cancels a pending cast, even if the library arrives late', async () => {
  let resolve, loads = 0, created = 0
  const scene = new Scene()
  const actors = visitors(scene, bystanders(), 'chainsaw', pair, () => 0, () => {
    loads++
    return new Promise((ready) => { resolve = ready })
  })
  actors.update(0, 0, { x: 999, y: 0, z: 0 })
  assert.equal(loads, 0)
  actors.update(0, 0, player)
  actors.update(0, 0, player)
  actors.dispose()
  resolve({ create() { created++ } })
  await Promise.resolve()
  assert.equal(actors.update(0, 0, player), undefined)
  assert.equal(loads, 1)
  assert.equal(created, 0)
  assert.equal(scene.children.length, 0)
})

test('named residents arrive nearest first, retain size, recover from attacks and release on return trips', async () => {
  const scene = new Scene(), folk = bystanders()
  const library = await loadCast('chainsaw')
  const actors = visitors(scene, folk, 'chainsaw', pair, () => 0, async () => library)
  let t = 0
  function frame(p = player, step = 1 / 60, hidden = false) {
    t += step
    folk.begin(step, p)
    return actors.update(t, step, p, hidden)
  }
  frame()
  await Promise.resolve()
  assert.equal(frame().name, 'Pochita')
  assert.equal(scene.children.length, 1)
  const first = scene.children[0]
  assert.equal(first.scale.x, 43 / 172)
  assert.equal(frame().name, 'Pochita')
  assert.equal(scene.children.length, 2)
  assert.equal(frame({ x: 3.5, y: 0, z: 0 }).name, 'Denji')
  assert.equal(frame(player, 0.01, true), undefined)
  assert.ok(scene.children.every((c) => !c.visible))
  frame()
  frame()
  folk.strike({ x: 1, y: 0, z: 0 }, 0.5, 2, player)
  assert.equal(frame().name, 'Denji')
  frame(player, rules.down + 0.1)
  assert.equal(first.visible, false)
  frame({ x: 12, y: 0, z: 0 }, rules.away + 0.1)
  frame(player, 0.6)
  assert.equal(actors.near.name, 'Pochita')
  assert.equal(first.scale.x, 43 / 172)
  let freed = 0
  first.getObjectByName('Costume').geometry.addEventListener('dispose', () => freed++)
  frame({ x: 125, y: 0, z: 0 })
  assert.equal(freed, 1)
  assert.equal(scene.children.length, 0)
  frame()
  assert.equal(scene.children.length, 1)
  assert.notEqual(scene.children[0], first)
  actors.dispose()
  actors.dispose()
  assert.equal(scene.children.length, 0)
})
