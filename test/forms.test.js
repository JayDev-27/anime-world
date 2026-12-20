import { File } from 'node:buffer'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3 } from 'three'
import { courier, costumes } from '../src/world/naruto/character/courier.js'
import { loadForm } from '../src/world/naruto/character/forms.js'
import { fixture } from '../scripts/form-fixture.mjs'

test('all five original forms have grounded feet and finite poses, including in flight', () => {
  assert.equal(new Set(costumes).size, 5)
  for (const [i, name] of costumes.entries()) {
    const { actor, animate, dispose, clips } = courier(i)
    const bounds = new Box3().setFromObject(actor, true)
    assert.ok(Math.abs(bounds.min.y) < 0.02, name)
    assert.ok(bounds.max.y > 1.7 && bounds.max.y < 2.25)
    for (const id of [-1, ...clips.keys()]) {
      for (let j = 0; j < 20; j++) animate(1 / 60, 9, id === -1, id)
      actor.updateMatrixWorld(true)
      actor.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite), name + ': ' + id))
    }
    let freed = 0
    actor.traverse((o) => {
      if (o.isMesh) o.geometry.addEventListener('dispose', () => freed++)
    })
    dispose()
    assert.ok(freed > 60)
  }
})
test('local forms use normalized model height and blend real glTF animation channels', async () => {
  const data = fixture('Motion')
  const { actor, animate, clips, dispose } = await loadForm(new File([data.buffer], data.name))
  assert.deepEqual(clips, ['Idle', 'Run'])
  const bounds = new Box3().setFromObject(actor)
  assert.ok(Math.abs(bounds.max.y - 1.78) < 1e-5)
  animate(0.45, 8, false)
  assert.ok(new Box3().setFromObject(actor).min.y > 0.1)
  dispose()
  await assert.rejects(loadForm(new File(['broken'], data.name)), /binary GLB/)
})
