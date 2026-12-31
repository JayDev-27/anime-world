import test from 'node:test'
import assert from 'node:assert/strict'
import { glideBoom } from '../src/render/boom.ts'
import { free, lensClear } from '../src/world/naruto/maps/city.js'

for (const hz of [30, 60, 120]) {
  test('sliding along either side of a street keeps the full camera arm at ' + hz + ' Hz', () => {
    // A row of stalls separated by lanes right beside the player.
    const stalls = (x, z) => Math.abs(x) > 0.31 && Math.cos(z) < 0.8
    for (const heading of [-1, 1]) {
      const arm = {}
      for (let i = 0; i <= 3 * hz; i++) {
        const z = (i / hz - 1.5) * 6
        const reach = glideBoom(arm, 0, z, 0, heading, 4.2, 0.15, stalls, 1 / hz)
        assert.equal(reach, 4.2, 'invisible wall at ' + z)
      }
    }
  })

  test('an orbit around a solid corner eases clear and returns at ' + hz + ' Hz', () => {
    const wall = (x, z) => x < -0.8 && z > 0
    const arm = {}
    let last = 4.2, closest = last
    for (let i = 0; i <= 3 * hz; i++) {
      const yaw = -1.8 * Math.max(0, 1 - Math.abs(i / hz - 1))
      const dx = Math.sin(yaw), dz = Math.cos(yaw)
      const length = glideBoom(arm, 0, -1, dx, dz, 4.2, 0.1, wall, 1 / hz)
      assert.ok(Math.abs(length - last) <= 15 / hz + 1e-6)
      assert.ok(!wall(dx * length, -1 + dz * length), 'lens inside wall')
      last = length
      closest = Math.min(closest, length)
    }
    assert.ok(closest < 1.6)
    assert.ok(last > 4.19)
    assert.equal(glideBoom(arm, 0, 0, 0, 1, 5, .15, () => false, 1 / hz, true), 5)
  })
}

test('Leaf camera does not pay the walker collision padding twice', () => {
  assert.ok(free(3.85, 0))
  assert.ok(!free(4.04, 0))
  assert.ok(lensClear(4.04, 0))
  assert.ok(!lensClear(4.41, 0))
})
