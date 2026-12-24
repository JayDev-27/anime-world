import assert from 'node:assert/strict'
import test from 'node:test'
import * as plan from '../src/world/demon-slayer/maps/infinity-castle/plan.js'

const { blocked, decks, ferries, ferryAt, open, rails, ramps, stops, stride, surface } = plan
// Walk a grid from one stop, stepping only where a body could step.
const cell = 0.5
function reach(from) {
  const start = [Math.round(from.x / cell), Math.round(from.z / cell)]
  const seen = new Map([[start.join(), surface(from.x, from.z)]])
  const queue = [start]
  while (queue.length) {
    const [i, j] = queue.pop()
    const y = seen.get([i, j].join())
    for (const [a, b] of [
      [i + 1, j],
      [i - 1, j],
      [i, j + 1],
      [i, j - 1],
    ]) {
      const k = a + ',' + b
      if (seen.has(k) || !open(a * cell, b * cell, y)) continue
      seen.set(k, surface(a * cell, b * cell, y))
      queue.push([a, b])
    }
  }
  return seen
}

test('every stop of the Infinity Castle stands on a clear deck', () => {
  for (const s of stops) {
    const y = surface(s.x, s.z)
    assert.notEqual(y, null, s.id)
    assert.ok(!blocked(s.x, s.z, y, 0.6), s.id)
  }
})
test('every stop can be reached on foot, there and back, without a shuttle', () => {
  const near = (seen, s) =>
    [-1, 0, 1].some((a) =>
      [-1, 0, 1].some((b) =>
        seen.has(Math.round(s.x / cell) + a + ',' + (Math.round(s.z / cell) + b)),
      ),
    )
  const out = reach(stops[0])
  for (const s of stops) {
    assert.ok(near(out, s), 'cannot reach ' + s.id)
    assert.ok(near(reach(s), stops[0]), 'cannot return from ' + s.id)
  }
})
test('ramps are gentle and meet their decks', () => {
  for (const r of ramps) {
    const run = r.axis === 'x' ? r.x1 - r.x0 : r.z1 - r.z0
    assert.ok(Math.abs((r.y1 - r.y0) / run) < 0.45, r.id)
    const ends =
      r.axis === 'x'
        ? [
            [r.x0, r.z, r.y0],
            [r.x1, r.z, r.y1],
          ]
        : [
            [r.x, r.z0, r.y0],
            [r.x, r.z1, r.y1],
          ]
    for (const [x, z, y] of ends)
      assert.ok(
        decks.some(
          (d) =>
            d.y === y &&
            (d.r
              ? Math.hypot(x - d.x, z - d.z) <= d.r + 0.01
              : Math.abs(x - d.x) <= d.w / 2 + 0.01 && Math.abs(z - d.z) <= d.d / 2 + 0.01),
        ),
        `${r.id} ends in the air at ${x}, ${z}`,
      )
  }
})
test('open edges have rails and ways through do not', () => {
  assert.ok(rails.length > 300)
  for (const { ax, az, bx, bz, y } of rails) {
    const x = (ax + bx) / 2,
      z = (az + bz) / 2
    for (const r of ramps)
      assert.ok(
        r.axis === 'x'
          ? !(Math.abs(z - r.z) < r.w / 2 - 0.8 && x > r.x1 + 0.5 && x < r.x0 - 0.5 && y < r.y1)
          : !(Math.abs(x - r.x) < r.w / 2 - 0.8 && z > r.z1 + 0.5 && z < r.z0 - 0.5 && y < r.y1),
        `rail across ${r.id} at ${x}, ${z}`,
      )
  }
})
test('shuttles touch both docks, and each dock can be stepped on and off', () => {
  for (const f of ferries) {
    for (const t of [0, f.wait + f.cross]) {
      const c = { ...ferryAt(f, t - f.at + 0.1), r: f.r }
      assert.ok(c.docked, f.id)
      let touches = false
      for (let a = 0; a < 6.3; a += 0.1) {
        const x = c.x + (c.r + 0.25) * Math.sin(a),
          z = c.z + (c.r + 0.25) * Math.cos(a)
        const h = surface(x, z, c.y)
        if (h !== null && Math.abs(h - c.y) < stride && !blocked(x, z, h)) touches = true
      }
      assert.ok(touches, `${f.id} misses its dock at ${c.x}, ${c.z}`)
    }
    // It never jumps between two frames.
    let last = ferryAt(f, 0)
    for (let t = 0; t < 60; t += 1 / 60) {
      const now = ferryAt(f, t)
      assert.ok(Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z) < 0.2, f.id)
      last = now
    }
  }
})

test('the lens is stopped by screens that feet never reach', () => {
  const { screened, lattices } = plan
  for (const [ax, az, bx, bz, y] of lattices) {
    const x = (ax + bx) / 2,
      z = (az + bz) / 2
    assert.ok(screened(x, z, y), `lens passes the lattice at ${x}, ${z}`)
  }
  assert.ok(screened(4.2, -200, 30), 'lens passes the corridor wall')
  for (const s of stops) assert.ok(!screened(s.x, s.z, surface(s.x, s.z)), s.id)
})
test('no floating lantern hangs where a traveler walks or rides', () => {
  const { cubes, ferries, ferryAt, surface } = plan
  assert.ok(cubes.length > 300, `only ${cubes.length} lanterns`)
  // Would a body standing with its feet at x, y, z touch this cube?
  const touches = (c, x, y, z) => {
    const half = c.s / 2 + 0.4
    return (
      Math.abs(x - c.x) < half &&
      Math.abs(z - c.z) < half &&
      y < c.y + c.s / 2 &&
      y + 2.2 > c.y - c.s / 2
    )
  }
  for (const c of cubes) {
    for (let x = c.x - 2; x <= c.x + 2; x += 0.4)
      for (let z = c.z - 2; z <= c.z + 2; z += 0.4) {
        const floor = surface(x, z, c.y + c.s / 2)
        if (floor !== null)
          assert.ok(!touches(c, x, floor, z), `lantern at ${c.x}, ${c.y}, ${c.z} blocks a floor`)
      }
    for (const f of ferries)
      for (let t = 0; t < 2 * (f.wait + f.cross); t += 0.25) {
        const at = ferryAt(f, t)
        const reach = f.r + c.s / 2
        const near = Math.hypot(at.x - c.x, at.z - c.z) < reach
        assert.ok(
          !(near && at.y < c.y + c.s / 2 && at.y + 2.2 > c.y - c.s / 2),
          `lantern at ${c.x}, ${c.y}, ${c.z} is in the way of ${f.name}`,
        )
      }
  }
})
test('no carrier passes through the lotus pond', () => {
  const { ferries, ferryAt } = plan
  for (const f of ferries)
    for (let t = 0; t < 2 * (f.wait + f.cross); t += 0.1) {
      const at = ferryAt(f, t)
      const overWater = at.x - f.r < -56 && at.z - f.r < 60 && at.z + f.r > -90
      if (overWater) assert.ok(at.y > 6.6, `${f.name} dips into the pond at ${at.x}, ${at.y}`)
    }
})
test('the Endless Gallery sets the traveler back whole bays, onto solid floor', () => {
  const { endless, gallery, surface: floor } = plan
  assert.equal(gallery.back % gallery.bay, 0)
  assert.ok(gallery.turn + gallery.back < gallery.z - gallery.bay * 4, 'the mouth stays far behind')
  for (const x of [-3, 0, 3]) {
    const z = gallery.turn - 0.1
    assert.equal(endless(x, z, 30), gallery.back)
    assert.equal(floor(x, z + gallery.back, 30), 30)
    assert.equal(endless(x, z + gallery.back, 30), 0)
  }
  // Nothing outside the gallery is ever moved.
  for (const s of stops) assert.equal(endless(s.x, s.z, surface(s.x, s.z)), 0)
})

test('a traveler cannot walk into the base of a pillar, even at its corners', () => {
  for (const [list, y, half] of [
    [plan.columns, 0, 1],
    [plan.redPosts, 8, 0.7],
    [plan.pillars, 18, 0.6],
  ])
    for (const [x, z] of list)
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          assert.ok(blocked(x + a * (half + 0.2), z + b * (half + 0.2), y), `${x}, ${z}`)
})

test('a room is named after itself, even in its far corners', () => {
  const { chamber, roomAt } = plan
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      assert.equal(
        roomAt(chamber.x + a * (chamber.w / 2 - 1), chamber.z + b * (chamber.d / 2 - 1)).id,
        'attic',
      )
})

test('lamps, screens and gate posts cannot be walked through', () => {
  const { chamber, corridorLamps, threshold } = plan
  for (const [x, , z] of corridorLamps) assert.ok(blocked(x, z, 30), `lamp ${x}, ${z}`)
  for (const u of [-2.8, 0, 2.8])
    for (const v of [5.6, 6.4])
      assert.ok(blocked(chamber.x + u, chamber.z - v, chamber.y), 'the screen behind the biwa')
  for (const s of [-1, 1])
    assert.ok(blocked(s * 3.55, threshold.z + 0.9, 0), 'the corner of a gate post')
  assert.ok(!blocked(0, threshold.z, 0), 'the way out stays open')
})
