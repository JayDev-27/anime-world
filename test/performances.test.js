import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { heldView, holdView } from '../src/leaf/held-view.js'
import { entranceAt, articulation } from '../src/story/acting.js'
import { performer, perform } from '../src/story/ensemble.js'

test('diagonal entrance covers its measured path, then comes to rest', () => {
  for (const rate of [24, 60, 120]) {
    let d = 0
    for (let i = 0; i < rate * 1.1; i++) d += entranceAt((i + 0.5) / rate).speed / rate
    assert.ok(Math.abs(d - Math.hypot(1.42, 0.74)) < 0.002)
  }
  assert.deepEqual(entranceAt(2), { remaining: 0, speed: 0 })
})

test('speech distinguishes closed lips, open vowels, round vowels and punctuation', () => {
  const sample = (c) => articulation(c, 1 / 30)
  assert.ok(sample('p').open < sample('a').open)
  assert.ok(sample('o').round > sample('a').round)
  assert.equal(sample('!').open, 0)
  assert.equal(articulation('hello', 6).open, 0)
})

test('performance poses stay finite across frame rates and retain distinct reactions', () => {
  for (const [name, id] of [
    ['Annie', 'titan-3'],
    ['Hinata', 'witness'],
    ['Tsunade', 'request-0'],
  ]) {
    const heads = []
    for (const hz of [24, 60, 120]) {
      const actor = performer(name)
      for (let i = 0; i < hz * 2; i++) {
        const dt = 1 / hz,
          t = (i + 1) * dt
        actor.animate(dt)
        perform(actor, t, { age: t, dt, speaker: name, beat: { id }, line: 'A moment, please.' })
      }
      heads.push(actor.rig.head.rotation.x)
      actor.actor.updateMatrixWorld()
      actor.actor.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
      const lips = actor.actor.getObjectByName('lips')
      assert.ok(lips.children[0].geometry.attributes.position.array.every(Number.isFinite))
      actor.dispose()
    }
    assert.ok(Math.max(...heads) - Math.min(...heads) < 0.025)
  }
})

test('fixed views cache only scenery, invalidate on camera changes and restore visibility after a draw error', () => {
  const world = new T.Scene(),
    group = new T.Group(),
    actor = new T.Mesh(),
    wall = new T.Mesh(),
    hidden = new T.Mesh(),
    lamp = new T.PointLight()
  group.add(actor, lamp)
  hidden.visible = false
  world.add(group, wall, hidden)
  const release = holdView(world, group)
  const camera = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(16, 16)
  let fail = false
  const renders = []
  const renderer = {
    shadowMap: { needsUpdate: false },
    setRenderTarget() {},
    render(scene) {
      if (scene !== world) return
      assert.ok(lamp.visible)
      renders.push([wall.visible, actor.visible])
      if (fail) throw Error('simulated lost context')
    },
  }
  const cache = heldView(renderer)
  const draw = () => cache.draw(world, camera, target)
  for (let i = 0; i < 5; i++) draw()
  assert.deepEqual(renders, [
    [true, false],
    [false, true],
    [false, true],
  ])
  camera.position.z += 0.1
  assert.equal(draw(), false)
  camera.fov = 66
  camera.updateProjectionMatrix()
  assert.equal(draw(), false)
  draw()
  draw()
  fail = true
  assert.throws(draw, /simulated/)
  assert.ok(actor.visible && wall.visible && !hidden.visible)
  assert.equal(world.children.length, 3)
  release()
  assert.equal(draw(), false)
  target.dispose()
})
