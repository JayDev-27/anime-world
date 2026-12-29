import { setImmediate } from 'node:timers/promises'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three/webgpu'
import { bystanders } from '../src/shared/combat/bystanders.js'
import { crew, crewAt } from '../src/world/one-piece/character/crew.js'
import { activity } from '../src/world/one-piece/character/routine.js'
import { walkable, streetHeight } from '../src/world/one-piece/maps/route.js'
import { loadCast } from '../src/shared/cast/roster.js'

test('all nine crew posts support an approach, a correctly framed conversation and departure', async () => {
  const { cast } = await loadCast('water')
  assert.deepEqual(crew.map(([id]) => id), cast.map(({ id }) => id))
  const scene = new Scene(), folk = bystanders()
  const group = crewAt(scene, folk)
  let t = 0
  function tick(p, hidden) {
    folk.begin(1 / 60, p)
    return group.update(t += 1 / 60, 1 / 60, p, hidden)
  }
  for (const [id, name, call, job, x, z, yaw] of [...crew, crew[0]]) {
    const y = streetHeight(x, z)
    for (let i = 0; i < 32; i++) {
      const u = x + 1.22 * Math.sin(i * Math.PI / 16)
      const v = z + 1.22 * Math.cos(i * Math.PI / 16)
      assert.ok(walkable(u, v), name)
      assert.ok(Math.abs(streetHeight(u, v) - y) < 0.03, name)
    }
    const p = { x: x + Math.sin(yaw), y, z: z + Math.cos(yaw) }
    tick(p)
    await setImmediate()
    const person = tick(p)
    const model = scene.getObjectByName(id)
    assert.ok(model?.visible, name)
    assert.equal(person.profile.name, name)
    assert.equal(person.profile.call, call)
    assert.equal(person.profile.job, job)
    assert.ok(person.profile.story && person.profile.tip)
    for (const hour of [0, 130, 400, 520]) assert.ok(activity(person.profile, hour))
    assert.equal(person.height, model.scale.x)
    assert.equal(person.y, y)
    assert.ok(person.eye > 1.2 * person.height && person.eye < 1.7 * person.height, name)
    assert.ok(person.spacing > 1 && person.spacing >= person.height, name)
    assert.equal(tick(p, true), undefined)
    assert.ok(!model.visible)
    assert.equal(tick({ x: 765, y: 0, z: -150 }), undefined)
    assert.equal(scene.children.length, 0)
  }
  group.dispose()
})
