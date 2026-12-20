import test from 'node:test'
import assert from 'node:assert/strict'
import { ground } from '../src/world/naruto/maps/sand/route.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { assignments, shift } from '../src/world/naruto/maps/sand/streetDetail/activity.js'
import { household } from '../src/world/naruto/maps/sand/streetDetail/household.js'

const layout = plan()
const workers = assignments(layout.objects)
const visitors = workers.filter((p) => p.visit)
test('Shoppers and neighbors reuse shifts and avoid blocked routes throughout the day', () => {
  assert.equal(workers.length, 52)
  assert.equal(new Set(workers.map((p) => p.id)).size, 52)
  assert.equal(visitors.filter((p) => p.anchor.type === 'spices').length, 2)
  const pairs = Object.groupBy(
    visitors.filter((p) => p.anchor.type === 'shadeTree'),
    (p) => p.anchor.id,
  )
  assert.equal(Object.keys(pairs).length, 3)
  for (const pair of Object.values(pairs)) {
    assert.equal(pair.length, 2)
    const [a, b] = pair.map((p) => shift(p, 48, 0, 0))
    assert.ok(Math.cos(a.yaw - b.yaw) < -0.9)
  }
  for (const p of visitors) {
    let moving = false
    for (let t = 0; t < 210; t += 0.25) {
      const a = shift(p, t, 0, 0)
      if (a.moving) moving = true
      assert.equal(ground(a.x, a.z), 0)
      assert.ok(!layout.blocked(a.x, a.z))
    }
    assert.ok(moving)
    for (const args of [
      [210, 0, 0],
      [48, 1, 0],
      [48, 0, 2],
    ])
      assert.equal(shift(p, ...args).task, 'resting')
  }
})
test('Market stock and drying cloth come down when closed, with lamplight at home', () => {
  function forms(type, day, lod = 0) {
    const a = layout.objects.find(
      (o) => o.type === type && (type === 'spices' || o.profile === 'home'),
    )
    const parts = []
    household(
      (name, ...values) => {
        assert.ok(values.every(Number.isFinite))
        parts.push(name)
      },
      a,
      lod,
      day,
    )
    return parts
  }
  assert.ok(forms('spices', true).includes('joint'))
  assert.ok(forms('loggia', true).includes('fabric'))
  assert.ok(forms('porch', false).includes('glow'))
  assert.deepEqual(forms('spices', false), [])
  assert.deepEqual(forms('loggia', false), [])
  assert.deepEqual(forms('spices', true, 2), [])
})
