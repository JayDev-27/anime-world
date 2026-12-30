import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { readFigure } from './figures.js'
import { prepareFigure } from '../src/shared/figure.js'
import { createAlly } from '../src/shared/guest.js'
import { bones, stage } from '../src/shared/combat/stage.js'
import { kitFor } from '../src/shared/combat/kits.js'
import { untilAborted } from '../src/shared/realm-life.js'

await prepareFigure('sakura', readFigure)

const offset = (joint, p = new Vector3()) => joint.getWorldPosition(p)
const aim = { from: new Vector3(), to: new Vector3(0, 0, 4), yaw: 0, floor: () => 0 }

for (const id of ['sakura', 'annie']) {
  test(id + ' has fifteen working joints per hand and wraps the thumb over a fist', () => {
    const model = createAlly(id)
    const { actor } = model
    function step(grip) {
      actor.userData.grip = grip
      model.animate(0, 0, false)
      actor.updateMatrixWorld(true)
    }
    for (const { s, hand } of model.rig.limbs) {
      const side = s === 1 ? 'Left' : 'Right'
      const palm = actor.getObjectByName(side + 'Hand')
      const skin = actor.getObjectByName('cloth') ?? palm.parent
      const { skinIndex, skinWeight, position } = skin.geometry.attributes
      assert.ok(skin.isSkinnedMesh)
      assert.equal(hand.parent, palm)
      const digits = new Set()
      for (const name of ['Index', 'Middle', 'Ring', 'Little', 'Thumb'])
        for (let j = 0; j < 3; j++) {
          const joint = palm.getObjectByName(side[0] + name + j)
          assert.ok(joint?.isBone, name)
          digits.add(skin.skeleton.bones.indexOf(joint))
        }
      const bound = new Set()
      let tipIndex = -1
      const tip = skin.skeleton.bones.indexOf(palm.getObjectByName(side[0] + 'Middle2'))
      for (let i = 0; i < position.count; i++) {
        const bone = skinIndex.getX(i)
        if (!digits.has(bone)) continue
        bound.add(bone)
        const weight = skinWeight.getX(i) + skinWeight.getY(i)
        assert.ok(Math.abs(weight - 1) < 1e-5)
        if (bone === tip) tipIndex = i
      }
      assert.deepEqual(bound, digits)
      const sample = () => {
        const v = new Vector3().fromBufferAttribute(position, tipIndex)
        skin.applyBoneTransform(tipIndex, v)
        return palm.worldToLocal(skin.localToWorld(v))
      }
      const thumb = () => palm.worldToLocal(offset(palm.getObjectByName(side[0] + 'Thumb2')))
      step(0)
      const open = sample(), relaxed = thumb()
      step(1)
      const closed = sample()
      assert.ok(closed.y - open.y > 0.044, side + ' fingertips fold towards the palm')
      assert.ok(closed.x * s < -0.009, side + ' hand curls inward')
      assert.ok(thumb().x * s < relaxed.x * s - 0.015)
      step(0)
      assert.ok(sample().distanceTo(open) < 1e-5)
    }
    model.dispose()
  })
  test(id + ' casts from the palm and releases the grip on cancellation', () => {
    const scene = new Scene(), camera = new PerspectiveCamera()
    const scope = new globalThis.AbortController()
    const fx = untilAborted(scope.signal, () => stage(scene, false))
    const model = createAlly(id)
    const { actor, rig } = model
    scene.add(actor)
    const wearer = { root: actor, rig: bones(rig) }
    const kit = kitFor(id)
    const seal = actor.getObjectByName('Strength of a Hundred')
    for (const move of kit) {
      const run = fx.play(move, aim)
      model.animate(1 / 60, 0, false)
      actor.updateMatrixWorld(true)
      fx.draw(move.wind, camera, wearer)
      const closed = id === 'sakura'
        ? ['chakra-fists', 'blossom-impact'].includes(move.id)
        : move.id !== 'crystal-bloom'
      assert.equal(actor.userData.grip, closed ? 1 : 0, move.id)
      if (id === 'sakura') assert.equal(seal.visible, move.id === 'hundred-seal')
      for (const { s, hand } of rig.limbs)
        assert.ok(offset(hand).distanceTo(s < 0 ? run.hand : run.off) < 0.001, move.id)
      fx.clear()
      assert.equal(actor.userData.grip, 0)
      if (seal) assert.ok(!seal.visible)
    }
    if (seal) {
      model.transform(1)
      fx.clear()
      assert.ok(seal.visible)
      model.transform(0)
      assert.ok(!seal.visible)
    }
    scope.abort()
    model.dispose()
  })
}

test('Sakura’s fingertips clear her thigh pouch throughout an idle breath', () => {
  const { actor, animate, dispose } = createAlly('sakura')
  const skin = actor.getObjectByName('cloth')
  const { position, skinIndex } = skin.geometry.attributes
  const tip = [], pouch = [], v = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const bone = skin.skeleton.bones[skinIndex.getX(i)].name
    if (/^R(Index|Middle|Ring|Little)2$/.test(bone)) tip.push(i)
    // Only the outer face and lid project this far beyond the shorts.
    if (bone === 'RightUpperLeg' && position.getX(i) < -0.17)
      pouch.push(i)
  }
  assert.ok(tip.length && pouch.length)
  const height = index => skin.applyBoneTransform(index, v.fromBufferAttribute(position, index)).y
  for (let i = 0; i < 20; i++) {
    animate(0.16, 0, false)
    actor.updateMatrixWorld(true)
    assert.ok(Math.min(...tip.map(height)) > Math.max(...pouch.map(height)) + 0.003)
  }
  dispose()
})
