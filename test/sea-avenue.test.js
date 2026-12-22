import { rimSpray } from '../src/world/one-piece/maps/spray.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { move, walkable, streetHeight } from '../src/world/one-piece/maps/route.js'
import { courtX, judicialWalk, barracks } from '../src/world/one-piece/maps/precinct.js'
import { dutyRoster, advanceDuty, clearDuty, behindOffice } from '../src/world/one-piece/character/duty.js'
import { gallery } from '../src/world/one-piece/maps/steps.js'

test('both arcades connect the avenue to the promenade and back via either flight', () => {
  for (const s of [-1, 1]) {
    const x = courtX + s * gallery.axis
    const p = { x, z: -143 }
    for (let j = 0; j < 450; j++) {
      const y = streetHeight(x, p.z)
      move(p, 0, -0.2)
      assert.ok(Math.abs(streetHeight(x, p.z) - y) < 0.073)
    }
    assert.ok(Math.abs(p.z + 233) < 0.001)
    move(p, 0, 29)
    assert.ok(Math.abs(streetHeight(x, p.z) - 7.22) < 0.001)
    move(p, 32 * s, 0)
    assert.ok(Math.abs(p.x - courtX - s * gallery.outer) < 0.001)
    move(p, 0, 22)
    assert.ok(Math.abs(p.z + 182) < 0.001)
    assert.equal(streetHeight(p.x, p.z), 2.54)
    for (const z of [-193, -201, -212, -221]) assert.ok(!walkable(courtX + 18 * s, z))
    assert.ok(!walkable(courtX + s * gallery.outer, -210))
    assert.ok(!walkable(courtX + 8 * s, -182))
  }
})

test('the skipped west lot is open through the row and market stalls block only on their crates', () => {
  // The west row's seventh lot was never built: the yard beside
  // Shipwright Street is open pavement, not an invisible wall.
  assert.ok(walkable(-38, 71))
  const p = { x: -30, z: 71 }
  move(p, -20, 0)
  assert.ok(p.x < -42, 'walked through the open lot to ' + p.x)
  // Crates stand at |x| 27.25 (1.08 m wide): blocked on the crate,
  // free a step west of it where the old zone used to stop travelers.
  assert.ok(!walkable(-27.25, 68))
  assert.ok(walkable(-26.6, 67))
  assert.ok(walkable(-28.3, 67))
})

test('each duty route stays on the pavement with unique journal identity and a clear central route', () => {
  const roster = dutyRoster()
  assert.equal(new Set(roster.map((g) => g.profile.id)).size, roster.length)
  assert.ok(new Set(roster.map((g) => g.profile.job)).size >= 7)
  for (const g of roster) {
    for (let i = 0; i <= 360; i++) {
      g.phase = (i * Math.PI) / 180
      advanceDuty(g, 0)
      assert.ok(judicialWalk(g.x, g.z), g.profile.job)
      assert.ok(Math.abs(g.x) > 3)
      assert.equal(g.y, streetHeight(courtX + g.x, g.z))
    }
  }
})

test('the platform inspector alternates ticket checks and a lamp signal off the boarding path', () => {
  const person = dutyRoster().find((p) => p.profile.job === 'platform inspector')
  const actions = new Set()
  for (let i = 0; i < 1800; i++) {
    advanceDuty(person, 1 / 60)
    actions.add(person.task)
    assert.ok(person.x < -4 && person.z > 84 && person.z < 92)
  }
  assert.deepEqual(actions, new Set(['walk', 'stamp', 'lantern']))
})

test('movement, expressions and conversation track the same actor and resume without a stride jump', () => {
  const g = dutyRoster().find((g) => g.profile.job === 'dispatch runner')
  const near = { x: courtX + g.x + 1, z: g.z },
    at = [g.x, g.z, g.stride]
  const startYaw = g.yaw
  advanceDuty(g, 0.08, near)
  assert.equal(g.gait, 0)
  const firstStep = Math.abs(Math.atan2(Math.sin(g.yaw - startYaw), Math.cos(g.yaw - startYaw)))
  const fullTurn = Math.abs(Math.atan2(Math.sin(Math.atan2(1, 0) - startYaw), Math.cos(Math.atan2(1, 0) - startYaw)))
  if (fullTurn > 0.2) assert.ok(firstStep < fullTurn, 'expected gradual turn toward visitor')
  for (let i = 0; i < 100; i++) advanceDuty(g, 0.08, near, { profile: g.profile, mood: 'news' })
  assert.deepEqual([g.x, g.z, g.stride], at)
  assert.equal(g.task, 'talk')
  assert.equal(g.mood, 'news')
  advanceDuty(g, 0.016)
  assert.equal(g.mood, null)
  assert.ok(g.stride > at[2] && g.stride - at[2] < 0.01)
})

test('solid residents stop a sprint, allow sidestepping and let overlapping arrivals escape', () => {
  const g = dutyRoster()[0],
    u = courtX + g.x
  const clear = (x, z, p) => clearDuty([g], x, z, p)
  const p = { x: u, z: g.z + 3 }
  move(p, 0, -5, clear)
  assert.ok(p.z - g.z >= 0.56 && p.z - g.z < 0.77)
  move(p, 1, 0, clear)
  move(p, 0, -3, clear)
  assert.ok(p.z < g.z)
  p.x = u
  p.z = g.z
  move(p, 0, 1, clear)
  assert.ok(p.z - g.z > 0.99)
})

test('covered walks cross eight blocks in both directions, with solid counters and piers', () => {
  const list = dutyRoster()
  const clear = (x, z, p) => clearDuty(list, x, z, p)
  const offices = barracks.filter((b) => b.walk)
  assert.equal(offices.length, 8)
  for (const b of offices) {
    const s = Math.sign(b.x)
    for (const v of b.walk.piers) assert.equal(judicialWalk(s * 11.5, b.z + v), false)
    for (let i = 1; i < b.walk.piers.length; i++) {
      const z = b.z + (b.walk.piers[i - 1] + b.walk.piers[i]) / 2
      const p = { x: courtX + s * 10.7, z }
      move(p, s * 6, 0)
      const u = Math.abs(p.x - courtX)
      assert.ok(u > 14 && u < 14.3)
      assert.ok(!judicialWalk(s * 14.7, z))
    }
  }
  for (const side of [-1, 1]) {
    const p = { x: courtX + side * 13.35, z: -48 }
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 870; i++) {
        for (const g of list) advanceDuty(g, 0.01, p)
        move(p, 0, dir * 0.1, clear)
      }
      assert.ok(Math.abs(p.z - (dir < 0 ? -135 : -48)) < 0.001)
    }
  }
})

test('crest spray repeats from its seed and all animated drops share a single clock and geometry', () => {
  const clock = { value: 0 }
  const a = rimSpray(clock),
    b = rimSpray(clock)
  const seeds = a.geometry.getAttribute('splash')
  assert.equal(seeds.count, a.geometry.instanceCount)
  assert.deepEqual(seeds.array, b.geometry.getAttribute('splash').array)
  assert.equal(a.material.uniforms.time, clock)
  assert.ok(a.geometry.boundingSphere.radius > 151)
  for (const m of [a, b]) {
    m.material.dispose()
    m.geometry.dispose()
  }
})

test('clerks finish their work at both ends of a patrol before heading back', () => {
  const g = dutyRoster().find((g) => g.profile.job === 'dispatch runner')
  g.phase = Math.PI / 2 - 0.001
  advanceDuty(g, 0.08)
  assert.equal(g.task, 'read')
  const z = g.z
  for (let i = 0; i < 50; i++) advanceDuty(g, 0.05)
  assert.equal(g.z, z)
  for (let i = 0; i < 100; i++) advanceDuty(g, 0.05)
  assert.equal(g.task, 'walk')
  assert.ok(g.z < z)
  for (let i = 0; i < 800 && g.task !== 'stamp'; i++) advanceDuty(g, 0.05)
  assert.equal(g.task, 'stamp')
  assert.ok(g.z < g.centreZ)
})
test('a walk along either court wall follows the base of the turret', () => {
  for (const s of [-1, 1]) {
    assert.equal(judicialWalk(s * 44, -149), true)
    assert.equal(judicialWalk(s * 44, -158), false)
    assert.equal(judicialWalk(s * 44, -171), true)
    assert.equal(judicialWalk(s * 47.5, -158), true)
    assert.equal(judicialWalk(s * 42, -171), false)
  }
})

test('only solid office walls can hide residents, keeping the porticos and panorama visible', () => {
  for (const side of [-1, 1]) {
    const eye = { x: courtX, y: 4.23, z: -58 }
    assert.equal(behindOffice(eye, courtX + side * 28.5, -58), true)
    assert.equal(behindOffice(eye, courtX + side * 14.16, -58), false)
    assert.equal(
      behindOffice({ ...eye, x: courtX + side * 13.35 }, courtX + side * 14.16, -121),
      false,
    )
    assert.equal(behindOffice({ ...eye, y: 33 }, courtX + side * 28.5, -58), false)
    assert.equal(behindOffice({ ...eye, z: -69 }, courtX + side * 28.5, -69), false)
  }
})
