import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { loadCast } from '../src/shared/cast/roster.js'
import { locate } from '../src/shared/cast/anchors.js'

const { create } = await loadCast('ghoul')
for (const id of ['ken-kaneki', 'rize-kamishiro']) {
  test(id + ' connects four moving combat sockets to the skinned tips', () => {
    const model = create(id, false, true)
    try {
      const { actor, rig } = model
      const mesh = actor.getObjectByName('Costume')
      const { skinIndex, position } = mesh.geometry.attributes
      assert.equal(rig.attachments.length, 4)
      assert.ok(model.triangles <= 81000)
      const shot = { hand: new Vector3(), off: new Vector3(), heel: new Vector3(),
        toe: new Vector3(), eye: new Vector3(), limbs: rig.attachments.map(() => new Vector3()) }
      const point = new Vector3()
      let previous
      for (const clip of [0, 2, 3, 0]) {
        for (let i = 0; i < 24; i++) model.animate(1 / 60, 0, false, clip)
        actor.updateMatrixWorld(true)
        assert.ok(locate(actor, shot))
        for (const [i, bone] of rig.attachments.entries()) {
          const joint = mesh.skeleton.bones.indexOf(bone)
          let distance = Infinity
          for (let j = 0; j < position.count; j++) {
            if (skinIndex.getX(j) !== joint) continue
            mesh.getVertexPosition(j, point).applyMatrix4(mesh.matrixWorld)
            distance = Math.min(distance, shot.limbs[i].distanceTo(point))
          }
          assert.ok(distance < 0.002, 'detached attack ' + i)
          if (previous) assert.ok(shot.limbs[i].distanceTo(previous[i]) > 0.001)
        }
        previous = shot.limbs.map(v => v.clone())
      }
    } finally {
      model.dispose()
    }
  })
}

test('the student and the café reader keep their unarmed silhouettes', () => {
  for (const model of [create('ken-kaneki', true), create('rize-kamishiro')]) {
    assert.equal(model.rig.attachments.length, 0)
    assert.equal(model.tipsOfArms, undefined)
    model.dispose()
  }
})
