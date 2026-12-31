import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, PerspectiveCamera, Vector3 } from 'three'
import { prepareFigure } from '../src/shared/figure.js'
import { untilAborted } from '../src/shared/realm-life.js'
import { kitFor } from '../src/shared/combat/kits.js'
import { stage } from '../src/shared/combat/stage.js'
import { cast } from '../src/world/naruto/character/shinobi.js'
import { readFigure } from './figures.js'

test('Naruto and both clones share one aim and never strike back toward the caster', async () => {
  await prepareFigure('naruto', readFigure)
  const scope = new globalThis.AbortController()
  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const size = cast.find(h => h.id === 'naruto').size
  const [barrage, rasengan] = kitFor('naruto')
  const fx = untilAborted(scope.signal, () => stage(scene, false))
  const root = scene.getObjectByName('Combat effects')
  const copies = () => root.children.filter(child => child.userData.cloneOf)
  try {
    untilAborted(scope.signal, () => fx.warm(['naruto']))
    for (const yaw of [0, -Math.PI / 2, Math.PI - 0.04, -1.27]) {
      const dir = new Vector3(Math.sin(yaw), 0, Math.cos(yaw))
      const from = new Vector3(12, 2.35, 6)
      const to = from.clone().addScaledVector(dir, 1.1)
      for (const [attack, step, count] of [[barrage, 2, 2], [barrage, 0, 1], [barrage, 1, 1], [rasengan, 0, 1]]) {
        const run = fx.play(attack, { from, to, yaw, step, floor: () => from.y })
        for (let i = 0; i < 11; i++) fx.draw(1 / 60, camera)
        assert.equal(copies().length, count)
        const sides = new Set()
        for (const ally of copies()) {
          const forward = new Vector3(0, 0, 1).applyQuaternion(ally.quaternion)
          const toward = to.clone().sub(ally.position).setY(0).normalize()
          assert.ok(ally.visible && Math.abs(ally.scale.x - size) < 1e-6)
          assert.ok(forward.dot(toward) > 0.995)
          assert.ok(forward.dot(dir) > 0.5)
          const offset = ally.position.clone().sub(from)
          const across = offset.x * dir.z - offset.z * dir.x
          assert.ok(Math.abs(across) > 0.95)
          sides.add(Math.sign(across))
        }
        assert.equal(sides.size, count)
        run.stop()
        assert.equal(copies().length, 0)
      }
      const a = fx.play(barrage, { from, to, yaw, step: 0 })
      fx.draw(.12, camera)
      fx.play(barrage, { from, to, yaw, step: 1 })
      fx.draw(.08, camera)
      a.stop()
      assert.equal(copies().length, 1, 'the first strike removed the next strike’s copy')
      fx.clear()
      assert.equal(copies().length, 0)
    }
  } finally {
    scope.abort()
  }
})
