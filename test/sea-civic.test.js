import test from 'node:test'
import assert from 'node:assert/strict'
import {
  lookout,
  rim,
  courtX,
  civicDoors,
  civicEntry,
  civicPlan,
  courtStops,
  departments,
} from '../src/sea/precinct.js'
import { threshold, moveInside, returnToStreet } from '../src/sea/access.js'
import { clearFloor } from '../src/sea/households.js'
import { walkable } from '../src/sea/route.js'

test('each of the 84 civic entrances has a safe exterior, open aisle and reversible exit', () => {
  assert.equal(civicDoors.length, 84)
  assert.equal(new Set(civicDoors.map((d) => d.id)).size, 44)
  for (const door of civicDoors) {
    const outside = threshold(door)
    assert.ok(outside, door.name)
    assert.equal(civicEntry(outside), door)
    const plan = civicPlan(door)
    assert.ok(clearFloor(plan, 0, plan.entrance))
    const room = { plan, door, x: 0, z: plan.entrance, outside }
    moveInside(room, 0, -plan.depth * 2)
    assert.ok(room.z <= -plan.depth + 3.29, door.name)
    assert.ok(clearFloor(plan, room.x, room.z))
    const p = {}
    returnToStreet(p, room)
    assert.equal(civicEntry(p), door)
    assert.ok(walkable(p.x, p.z))
  }
})
test('every department is served by a destination on the correct side of the doorway', () => {
  for (const [dept, [name]] of departments.entries()) {
    const p = courtStops.find((s) => s.name === name)
    assert.ok(walkable(p.x, p.z))
    const door = civicEntry(p)
    assert.equal(door.dept, dept)
    assert.ok(Math.abs(Math.cos(p.yaw) - door.dz) < 0.001)
    assert.ok(Math.abs(Math.sin(p.yaw) - door.dx) < 0.001)
    assert.equal(civicEntry({ x: door.x - door.dx, z: door.z - door.dz }), undefined)
  }
})
test('plans keep their furniture, aisle and attendant across both street entrances', () => {
  const plans = new Map()
  for (const door of civicDoors) {
    const plan = civicPlan(door)
    if (plans.has(door.id)) assert.deepEqual(plan.blocks, plans.get(door.id))
    plans.set(door.id, plan.blocks)
    assert.ok(clearFloor(plan, plan.station, -plan.depth + 1.17))
    for (const b of plan.blocks) {
      assert.ok(Math.abs(b.x) + b.w / 2 < plan.width)
      assert.ok(Math.abs(b.z) + b.d / 2 < plan.depth)
    }
  }
  assert.equal(new Set([...plans.values()].map((v) => JSON.stringify(v))).size, 44)
})
test('the bridge connects both ways to the tower and stops at the iron chain', () => {
  for (let z = -245; z >= -317.5; z -= 0.25)
    for (const x of [756, 760, 764]) assert.ok(walkable(x, z))
  for (let z = -257; z >= -317; z--) for (const x of [753, 767]) assert.ok(!walkable(x, z))
  assert.ok(!walkable(760, -318))
})

test('all civic doors and the far guard line are reachable by walking from Judicial Pier', () => {
  const step = 0.5,
    stride = 480,
    base = 640
  const encode = (x, z) => Math.round((x - base) / step) + stride * Math.round((z + 320) / step)
  const queue = [encode(762, 86)],
    seen = new Set(queue)
  for (let i = 0; i < queue.length; i++) {
    for (const offset of [-1, 1, -stride, stride]) {
      const next = queue[i] + offset
      if (seen.has(next)) continue
      const x = (next % stride) * step + base,
        z = Math.floor(next / stride) * step - 320
      if (!walkable(x, z)) continue
      seen.add(next)
      queue.push(next)
    }
  }
  for (const d of civicDoors) {
    const spot = { x: d.x + 1.5 * d.dx, z: d.z + 1.5 * d.dz }
    assert.ok(seen.has(encode(spot.x, spot.z)), d.name)
    assert.equal(civicEntry(spot), d)
  }
  assert.ok(seen.has(encode(760, -317)))
})

test('the planted side streets use the same cliff line as the paving', () => {
  for (const side of [-1, 1])
    for (const { edge, z } of rim) {
      assert.ok(walkable(courtX + side * (edge - 1.12), z), String(z))
      const projection = side === 1 && z === lookout.z ? lookout.length : 0
      assert.ok(!walkable(courtX + side * (edge + projection - 0.1), z))
    }
  for (const stop of courtStops) assert.ok(walkable(stop.x, stop.z), stop.name)
})

test('east viewing platform has a clear approach, two rails and a closed end', () => {
  const start = courtX + lookout.x
  for (let i = -2; i <= lookout.length - 1; i += 0.25) assert.ok(walkable(start + i, lookout.z))
  for (const s of [-1, 1]) assert.ok(!walkable(start + 4, lookout.z + (s * lookout.width) / 2))
  assert.ok(!walkable(start + lookout.length, lookout.z))
})
