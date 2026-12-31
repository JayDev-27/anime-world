import test from 'node:test'
import assert from 'node:assert/strict'
import { addresses, returnToStreet, threshold } from '../src/world/one-piece/maps/access.js'
import { doorSpec } from '../src/world/one-piece/maps/doors.js'
import { destinations } from '../src/world/one-piece/maps/chart.js'
import { landmarkStops, plots } from '../src/world/one-piece/maps/landmark-plots.js'
import { clearFloor, floorPlan } from '../src/world/one-piece/maps/households.js'
import { move, streetHeight, walkable } from '../src/world/one-piece/maps/route.js'

for (const plot of plots) {
  test(plot.name + ' has a walkable map approach, solid fittings and a return trip', () => {
    const sign = Math.sign(plot.x)
    const destination = destinations.find((d) => d.name === plot.name)
    const outside = { ...destination.landing }
    assert.equal(destination.stop, 0)
    assert.ok(landmarkStops.includes(destination.landing))
    const directory = addresses()
    directory.register({ ...plot, dx: -sign, dz: 0 }, plot.kind, 1, plot.id, 6.33)
    const door = directory.doors[0]
    assert.equal(door.home.title, plot.name)
    for (let i = 0; i < 2; i++) {
      move(outside, sign * 30, 0)
      assert.equal(directory.nearest(outside), door)
      assert.equal(streetHeight(outside.x, outside.z), 2.54)
      assert.ok(Math.abs(outside.x) < 96)
      assert.ok(!walkable(plot.x, plot.z))
      assert.ok(!walkable(95 * sign, plot.z + 5))
      assert.ok(walkable(94 * sign, plot.z + 5))
      const panel = doorSpec(door)
      assert.ok(walkable(panel.x + panel.dx * panel.clear, panel.z + panel.dz * panel.clear))
      const plan = floorPlan(door.home)
      const fixture = plan.blocks.find((b) => b.type === (sign < 0 ? 'globe' : 'engine'))
      assert.ok(!clearFloor(plan, fixture.x, fixture.z))
      const room = { outside: threshold(door), door }
      returnToStreet(outside, room)
      assert.equal(directory.nearest(outside), door)
      assert.equal(outside.yaw, plot.yaw)
    }
  })
}
