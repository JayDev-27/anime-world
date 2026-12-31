import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector3 } from 'three/webgpu'
import { loadCast } from '../src/shared/cast/roster.js'
import { castKits } from '../src/shared/combat/cast-kits.js'
import { stage, bones } from '../src/shared/combat/stage.js'
import { strike, lengthOf } from '../src/shared/combat/poses.js'
import { untilAborted } from '../src/shared/realm-life.js'

test('Denji has separate bare hands and moving blades, and Reze keeps a fixed gallery shell', async () => {
  const { create } = await loadCast('chainsaw')
  const human = create('denji', false, true), hybrid = create('denji', true, true)
  const cafe = create('reze'), bomb = create('reze', true)
  try {
    for (const model of [human, hybrid, cafe, bomb]) assert.ok(model.triangles <= 81000)
    assert.ok(!human.crank && hybrid.crank)
    assert.ok(!human.tip && hybrid.tip)
    assert.ok(!cafe.uncover && !bomb.uncover)
    assert.ok(bomb.bounds.max.z > cafe.bounds.max.z + 0.07)
    assert.ok(hybrid.bounds.max.z > human.bounds.max.z + 0.5)
    for (const move of castKits['denji-human']) {
      assert.ok(!move.rev && !move.sound.includes('chainsaw'))
      assert.ok(!castKits.denji.some((saw) => saw.id === move.id || saw.effect === move.effect))
    }
  } finally {
    for (const model of [human, hybrid, cafe, bomb]) model.dispose()
  }
})

for (const id of ['denji-human', 'reze']) test(id + ' lands each attack and resets a cancelled power', async () => {
  const { create } = await loadCast('chainsaw')
  const model = create(id === 'denji-human' ? 'denji' : id, false, true)
  model.id = id
  const scene = new Scene(), camera = new PerspectiveCamera(), lifetime = new globalThis.AbortController()
  const fx = untilAborted(lifetime.signal, () => stage(scene, false))
  const root = model.actor, body = { root, rig: bones(model.rig) }
  const skin = root.getObjectByName('Costume'), ink = root.getObjectByName('Ink')
  const layer = skin.geometry.userData.layers?.fold
  const aim = { from: new Vector3(), to: new Vector3(0, 0, 4), yaw: 0, floor: () => 0 }
  scene.add(root)
  try {
    const kit = castKits[id]
    assert.equal(kit.length, 5)
    assert.equal(new Set(kit.map((move) => move.symbol)).size, 5)
    for (const attack of kit) for (const [step, key] of [attack.move].flat().entries()) {
      const run = fx.play(attack, { ...aim, step })
      assert.ok(run.pieces.length && lengthOf(key) >= run.hit, key)
      for (const age of [run.wind * 0.51, run.wind, run.hit + 0.03]) {
        model.animate(1 / 60, 0)
        strike(body.rig, key, age)
        root.updateMatrixWorld(true)
        fx.draw(age - run.age, camera, body)
        for (const part of scene.getObjectByName('Combat effects').children) {
          part.updateMatrix()
          assert.ok(part.matrix.elements.every(Number.isFinite), key)
        }
      }
      if (id === 'reze') {
        const expected = Number(attack.slot > 0)
        assert.equal(skin.morphTargetInfluences[layer], expected, key)
        assert.equal(ink.morphTargetInfluences[layer], expected, key)
        const delta = skin.geometry.morphAttributes.position[layer]
        assert.ok(delta.array.some((n) => n > 0.2), 'Bomb nose deploys from inside the skull')
      }
      fx.clear()
      if (id === 'reze') assert.equal(skin.morphTargetInfluences[layer], 0)
      assert.equal(fx.runs.size, 0)
    }
  } finally {
    lifetime.abort()
    model.dispose()
  }
})
