import assert from 'node:assert/strict'
import test from 'node:test'
import * as plan from '../src/world/bleach/maps/plan.js'

const { blocked, barracks, compounds, districts, gates, stops, wall, hill, ground } = plan
const hypot = Math.hypot

test('every stop and every district stands on open ground', () => {
  for (const s of stops) assert.ok(!blocked(s.x, s.z, 0.34), 'stop ' + s.id)
  for (const d of districts) assert.ok(!blocked(d.x, d.z, 0.3), 'district ' + d.id)
})

test('the Rukongai has twenty districts in each quadrant, numbered outward', () => {
  assert.equal(districts.length, 80)
  for (const q of ['NE', 'SE', 'SW', 'NW']) {
    const mine = districts.filter((d) => d.quadrant === q).sort((a, b) => a.number - b.number)
    assert.deepEqual(
      mine.map((d) => d.number),
      Array.from({ length: 20 }, (_, i) => i + 1),
    )
    for (let i = 1; i < mine.length; i++)
      assert.ok(mine[i].r >= mine[i - 1].r, q + ' ' + mine[i].number)
  }
})

test('every gate leads to the centre of the city by a walkable route', () => {
  // Search a 4-metre grid from just inside each gate to the middle of the city.
  const step = 4,
    reach = 470,
    n = Math.round((2 * reach) / step)
  const cell = (i) => -reach + i * step
  for (const g of gates) {
    const from = plan.gate(g.id)
    const si = Math.round((from.x + reach) / step),
      sj = Math.round((from.z + reach) / step)
    assert.ok(!blocked(from.x, from.z, 0.34), 'gate ' + g.id + ' is shut')
    const seen = new Uint8Array(n * n),
      queue = [si + sj * n]
    seen[si + sj * n] = 1
    let found = false
    for (let head = 0; head < queue.length && !found; head++) {
      const i = queue[head] % n,
        j = Math.floor(queue[head] / n),
        x = cell(i),
        z = cell(j)
      if (hypot(x, z) < 150) found = true
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const a = i + di,
          b = j + dj
        if (a < 0 || b < 0 || a >= n || b >= n || seen[a + b * n]) continue
        seen[a + b * n] = 1
        if (!blocked(cell(a), cell(b), 0.34)) queue.push(a + b * n)
      }
    }
    assert.ok(found, 'no walkable route from the ' + g.id + ' gate to the centre')
  }
})

test('the wall is closed everywhere except the four gates', () => {
  const at = (a) => ({ x: wall.r * Math.cos(a), z: wall.r * Math.sin(a) })
  for (let k = 0; k < 720; k++) {
    const a = (k / 720) * 2 * Math.PI,
      p = at(a)
    const near = gates.some(
      (g) => Math.abs(Math.atan2(Math.sin(g.a - a), Math.cos(g.a - a))) * wall.r < 14,
    )
    if (!near)
      assert.ok(
        blocked(p.x, p.z, 0),
        'open wall at ' + Math.round((a * 180) / Math.PI) + ' degrees',
      )
  }
})

test('the barracks and compounds keep apart, inside the wall and clear of the hill', () => {
  const boxes = [
    ...barracks.map((b) => ({ id: 'division ' + b.number, x: b.x, z: b.z, w: b.w, d: b.d })),
    ...compounds.map((c) => ({ id: c.name, x: c.x, z: c.z, w: c.w, d: c.d })),
  ]
  for (const b of boxes) {
    const corners = [
      [b.x - b.w / 2, b.z - b.d / 2],
      [b.x + b.w / 2, b.z - b.d / 2],
      [b.x - b.w / 2, b.z + b.d / 2],
      [b.x + b.w / 2, b.z + b.d / 2],
    ]
    for (const [x, z] of corners) assert.ok(hypot(x, z) < wall.r - 8, b.id + ' reaches the wall')
    assert.ok(
      Math.min(...corners.map(([x, z]) => hypot(x, z))) > hill.r + 8,
      b.id + ' reaches the hill',
    )
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i],
        b = boxes[j]
      const apart =
        Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 4 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2 + 4
      assert.ok(apart, `${a.id} touches ${b.id}`)
    }
})

test('every compound has an open gate on the side facing the centre', () => {
  const all = [
    ...barracks.map((b) => ({ id: 'division ' + b.number, ...b })),
    ...compounds.map((c) => ({ id: c.name, ...c })),
  ]
  for (const c of all) {
    // The side the gate is on points away from the centre of the compound.
    const out = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[c.gate]
    const half = out[0] ? c.w / 2 : c.d / 2
    const at = (k) => [c.x + out[0] * k, c.z + out[1] * k]
    const [ox, oz] = at(half + 3),
      [ix, iz] = at(half - 4)
    assert.ok(!blocked(ox, oz, 0.3), c.id + ' outside its gate')
    assert.ok(!blocked(ix, iz, 0.3), c.id + ' inside its gate')
  }
})

test('the hill, the prison tower and the Senkaimon courtyard stand at their heights', () => {
  assert.equal(ground(0, 0), hill.top)
  assert.equal(ground(plan.prison.x, plan.prison.z), plan.prison.base)
  assert.equal(ground(plan.senkaimon.x, plan.senkaimon.z), plan.senkaimon.top)
  assert.equal(ground(900, 0), 0)
})

test('every Rukongai house has solid walls, an open doorway, and raised interior flooring', () => {
  const { districtHouses, cityResidences, districtWells, footing } = plan
  assert.equal(districtHouses.length, 640)
  assert.ok(cityResidences.length > 40)
  assert.equal(districtWells.length, 80)

  const worldOf = (hs, lx, lz) => [
    hs.x + lx * Math.cos(hs.yaw) + lz * Math.sin(hs.yaw),
    hs.z - lx * Math.sin(hs.yaw) + lz * Math.cos(hs.yaw),
  ]
  for (const hs of districtHouses) {
    // Open doorway straight into the front doma strip
    const [ox, oz] = worldOf(hs, 0, hs.d / 2 + 0.8)
    const [dx, dz] = worldOf(hs, 0, hs.d / 2 - 1.2)
    assert.ok(!blocked(ox, oz, 0.3), hs.id + ' outside door')
    assert.ok(!blocked(dx, dz, 0.3), hs.id + ' inside door')
    assert.ok(footing(dx, dz) > ground(dx, dz), hs.id + ' doma raised')
    // Solid back wall & side walls
    const [bx, bz] = worldOf(hs, 0, -hs.d / 2 + 0.1)
    const [lx, lz] = worldOf(hs, -hs.w / 2 + 0.1, 0)
    const [rx, rz] = worldOf(hs, hs.w / 2 - 0.1, 0)
    assert.ok(blocked(bx, bz, 0.2), hs.id + ' back wall')
    assert.ok(blocked(lx, lz, 0.2), hs.id + ' left wall')
    assert.ok(blocked(rx, rz, 0.2), hs.id + ' right wall')
    // Solid front wall wings outside the doorway
    const [wx, wz] = worldOf(hs, hs.doorW / 2 + 1.2, hs.d / 2 - 0.1)
    assert.ok(blocked(wx, wz, 0.2), hs.id + ' front wing')
  }
  for (const res of cityResidences) {
    assert.ok(blocked(res.x, res.z, 0.2), res.id + ' solid')
  }
  for (const wl of districtWells) {
    assert.ok(blocked(wl.x, wl.z, 0.2), wl.id + ' solid')
  }
})
