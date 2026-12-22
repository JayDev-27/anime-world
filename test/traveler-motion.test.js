import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { rig, strideLength } from '../src/shared/traveler.js'
import { handPose } from '../src/shared/morphora.js'
import { strideDriver } from '../src/world/naruto/character/stride.js'

test('a trekking foot stays planted while the body moves over it', () => {
  for (const run of [0, 1]) {
    const actor = rig(376, 'passenger', true)
    actor.bones.root.scale.setScalar(1)
    const at = new Vector3()
    const tracks = [[], []]
    const steps = 240
    for (let i = 0; i <= steps; i++) {
      const z = (i / steps) * strideLength(run)
      const body = { x: 0, y: 0, z, yaw: 0, gait: 1, run, trek: true, task: 'travel' }
      body.stride = (i / steps) * 2 * Math.PI
      actor.pose(10, body)
      actor.bones.limbs.forEach(({ foot }, k) => {
        foot.getWorldPosition(at)
        tracks[k].push([at.y, at.z])
      })
    }
    for (const track of tracks) {
      const floor = Math.min(...track.map(([y]) => y))
      let slip = 0,
        contacts = 0
      for (let i = 1; i < track.length; i++) {
        if (track[i][0] > floor + 0.004 || track[i - 1][0] > floor + 0.004) continue
        contacts++
        slip = Math.max(slip, Math.abs(track[i][1] - track[i - 1][1]))
      }
      assert.ok(contacts > 20, 'the foot reaches the floor')
      // Moving with the body would show as a full step of travel per sample.
      assert.ok(slip < strideLength(run) / steps, 'planted foot slides ' + slip)
      assert.ok(floor > 0.03 && floor < 0.13, 'sole height ' + floor)
      assert.ok(Math.max(...track.map(([y]) => y)) > floor + 0.06, 'the foot clears the floor')
    }
  }
})

test('fingers curl towards each palm and the traveler swings opposite arms', () => {
  const bones = [1, -1].map((s) => ({ bone: new Group(), s, curl: 1, spread: 0, segment: 0 }))
  handPose(bones, 0.5)
  const [left, right] = bones.map(({ bone }) => new Vector3(0, -1, 0).applyQuaternion(bone.quaternion).x)
  assert.ok(left < -0.2 && right > 0.2)

  const joint = () => new Group()
  const limbs = [-1, 1].map((s) => ({
    s, thigh: joint(), shin: joint(), foot: joint(), arm: joint(), elbow: joint(), tail: [],
  }))
  const animate = strideDriver({ hip: joint(), body: joint(), head: joint(), limbs, pump: true })
  let opposite = 0
  for (let i = 0; i < 120; i++) {
    animate(1 / 60, 7, false)
    if (i > 40 && limbs[0].arm.rotation.x * limbs[1].arm.rotation.x < 0) opposite++
  }
  assert.ok(opposite > 60, 'both arms trail on one side')
})
