import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { castKits } from '../src/shared/combat/cast-kits.js'
import { lengthOf, strike } from '../src/shared/combat/poses.js'
import { bones } from '../src/shared/combat/stage.js'
import { loadCast } from '../src/shared/cast/roster.js'

const { create } = await loadCast('jjk')
const heroes = ['panda', 'yuji-itadori', 'satoru-gojo', 'yuta-okkotsu']

test('both soles settle after sprinting and jumping in Tokyo High combat gear', () => {
  for (const id of heroes) {
    const model = create(id, false, true)
    try {
      const mesh = model.actor.getObjectByName('Costume')
      const { skinIndex } = mesh.geometry.attributes
      const v = new Vector3()
      for (const clip of [0, 2, 3, 0]) {
        for (let i = 0; i < 48; i++) model.animate(1 / 60, 0, false, clip)
        model.actor.updateMatrixWorld(true)
        for (const { foot, hand } of model.rig.limbs) {
          assert.ok(hand.matrixWorld.elements.every(Number.isFinite))
          if (clip !== 0) continue
          let low = Infinity
          const bone = mesh.skeleton.bones.indexOf(foot)
          for (let i = 0; i < skinIndex.count; i++) {
            if (skinIndex.getX(i) === bone)
              low = Math.min(low, mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).y)
          }
          assert.ok(Math.abs(low) < 0.004, id + ' ' + foot.name + ' ' + low)
        }
      }
    } finally {
      model.dispose()
    }
  }
})

test('the gathered blindfold clears the eyes and returns with its outline', () => {
  const model = create('satoru-gojo', false, true)
  try {
    const mesh = model.actor.getObjectByName('Costume')
    const ink = model.actor.getObjectByName('Ink')
    const g = mesh.geometry
    const layer = g.userData.layers.fold
    const before = new Vector3(), after = new Vector3()
    const moved = []
    model.uncover(1)
    assert.equal(ink.morphTargetInfluences[layer], 1)
    for (let i = 0; i < g.attributes.position.count; i++) {
      before.fromBufferAttribute(g.attributes.position, i)
      after.fromBufferAttribute(g.morphAttributes.position[layer], i)
      if (g.morphTargetsRelative) after.add(before)
      if (after.y - before.y > 0.01 && before.z > 0.115 && before.y < 1.59) {
        assert.ok(after.y > 1.62)
        moved.push(i)
      }
    }
    assert.ok(moved.length > 10)
    model.uncover(0)
    assert.equal(mesh.morphTargetInfluences[layer], 0)
    assert.equal(ink.morphTargetInfluences[layer], 0)
  } finally {
    model.dispose()
  }
})

test('Yuta reaches for the case strap at rest and keeps the combat grip separate', () => {
  const idle = create('yuta-okkotsu')
  const armed = create('yuta-okkotsu', false, true)
  try {
    // Body coordinates of the strap adjuster and the centre of the curled hand.
    const adjuster = new Vector3(-0.13, 0.278, 0.095)
    const distance = () => {
      idle.actor.updateMatrixWorld(true)
      const palm = idle.rig.limbs[0].hand.localToWorld(new Vector3(0.014, -0.053, 0.004))
      return idle.rig.body.worldToLocal(palm).distanceTo(adjuster)
    }
    assert.ok(distance() < 0.045)
    for (let i = 0; i < 45; i++) idle.animate(1 / 60, 3, false)
    assert.ok(distance() > 0.2)
    for (let i = 0; i < 45; i++) idle.animate(1 / 60, 0, false)
    assert.ok(distance() < 0.045)
    assert.ok(!idle.grip && armed.grip)
    assert.ok(armed.rig.limbs[0].elbow.rotation.x > -1)
  } finally {
    idle.dispose()
    armed.dispose()
  }
})

test('Panda keeps both sides of each limb joint together through every combat track', () => {
  const model = create('panda', false, true)
  try {
    const mesh = model.actor.getObjectByName('Costume')
    const rig = bones(model.rig)
    const joints = model.rig.limbs.flatMap(({ arm, elbow, hand, thigh, shin, foot }) =>
      [arm, elbow, hand, thigh, shin, foot])
    const { skinIndex } = mesh.geometry.attributes
    const bounds = mesh.skeleton.bones.map(() => new Box3())
    const point = new Vector3()
    const index = (bone) => mesh.skeleton.bones.indexOf(bone)
    for (const move of castKits.panda.flatMap((attack) => attack.move)) {
      const duration = lengthOf(move)
      for (let i = 0; i <= 12; i++) {
        model.animate(duration / 12, 0, false)
        strike(rig, move, duration * i / 12)
        model.actor.updateMatrixWorld(true)
        for (const box of bounds) box.makeEmpty()
        for (let j = 0; j < skinIndex.count; j++)
          bounds[skinIndex.getX(j)].expandByPoint(mesh.getVertexPosition(j, point))
        for (const joint of joints) {
          const overlap = bounds[index(joint)].clone().intersect(bounds[index(joint.parent)])
          overlap.getSize(point)
          assert.ok(Math.min(point.x, point.y, point.z) > 0.015, move + ' ' + joint.name + ' ' + i)
        }
      }
    }
  } finally {
    model.dispose()
  }
})
