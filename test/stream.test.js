import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { createStream, radius } from '../src/stream.js'
import { stations, heightAt } from '../src/valley.js'
import { trailPose, trailStops, trailDuration, sprintSpeed, updateTrail } from '../src/trail.js'

const windowSize = (2 * radius + 1) ** 2

test('the trail hits the map coordinates and crosses slopes at the prescribed sprint speed', () => {
  trailStops.forEach(({ time }, i) => {
    const p = trailPose(time)
    assert.equal(p.station, i)
    assert.ok(Math.abs(p.x - stations[i].x) < 1e-6)
    assert.ok(Math.abs(-p.z - stations[i].north) < 1e-6)
  })
  assert.deepEqual(trailPose(0), trailPose(trailDuration))
  for (let t = 0; t < trailDuration; t += 1 / 30) {
    const p = trailPose(t)
    const q = trailPose(t + 1 / 30)
    assert.ok(p.y - heightAt(p.x, p.z) > 1.8)
    assert.ok(Math.abs(q.metres - p.metres) <= sprintSpeed / 30 + 1e-6)
  }
})

test('a round trip uses prepared tiles at every crossing, including the diagonal pass', () => {
  const scene = new Scene()
  const stream = createStream(scene)
  for (let frame = 0; frame < trailDuration * 30; frame++) {
    updateTrail(stream, frame / 30)
    assert.equal(scene.children.length, windowSize)
    assert.ok(stream.snapshot().ready <= windowSize)
  }
  const { built, hits, released, misses } = stream.snapshot()
  assert.ok(hits > 0)
  assert.equal(misses, 0)
  assert.equal(built - released, windowSize)
  stream.dispose()
  assert.equal(scene.children.length, 0)
})

test('reversal drops stale work, fast travel fills negative cells and teardown releases shared assets once', () => {
  const scene = new Scene()
  const stream = createStream(scene)
  const origin = { x: 0, z: 0 }
  stream.update(origin, { x: 33, z: 0 })
  assert.equal(stream.snapshot().ready, 2)
  assert.ok(stream.snapshot().pending > 0)
  const first = scene.children.find(group => group.name === '0,0/0').children[0]
  const tree = scene.children.flatMap(g => g.children).find(m => m.isInstancedMesh)
  const events = []
  for (const resource of [first.geometry, first.material, tree, tree.geometry, tree.material]) {
    resource.addEventListener('dispose', () => events.push(resource.uuid))
  }
  stream.update(origin)
  assert.equal(stream.snapshot().ready, 0)
  assert.equal(stream.snapshot().pending, 0)
  stream.update({ x: -501, z: -975 })
  assert.equal(scene.children.length, windowSize)
  assert.ok(scene.children.some(group => group.name === '-16,-31/0'))
  assert.deepEqual(events.sort(), [first.geometry.uuid, tree.uuid].sort())
  stream.update(origin)
  const returned = scene.children.find(group => group.name === '0,0/0').children[0]
  assert.deepEqual(returned.geometry.attributes.position.array, first.geometry.attributes.position.array)
  stream.dispose()
  stream.dispose()
  assert.equal(events.length, 5)
  assert.equal(new Set(events).size, 5)
  assert.equal(stream.snapshot().built, stream.snapshot().released)
  assert.throws(() => stream.update(origin), /disposed/)
})
