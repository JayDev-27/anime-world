import { shopRoute, shopActivity } from '../src/world/one-piece/character/shopLife.js'
import { waterEntry, swimmable, climb, dive, stroke } from '../src/world/one-piece/maps/swim.js'
import { interiors } from '../src/world/one-piece/maps/rooms.js'
import { floorPlan, clearFloor, trades, household } from '../src/world/one-piece/maps/households.js'
import {
  occupation,
  homeProfile,
  shopProfile,
  clockText,
  routeTime,
  streetProfile,
  activity,
  period,
} from '../src/world/one-piece/character/routine.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Scene } from 'three'
import {
  addresses,
  threshold,
  returnToStreet,
  openSea,
  sailing,
  moveInside,
} from '../src/world/one-piece/maps/access.js'
import {
  axis,
  bridgeHeight,
  clearOfBridges,
  crossings,
  jetties,
  mouths,
  points,
  streetHeight,
  walkable,
} from '../src/world/one-piece/maps/route.js'
import { city } from '../src/world/one-piece/maps/city.js'
import { neighbourhood, patrol } from '../src/world/one-piece/character/people.js'

// Flood the connected streets at half-metre spacing from the actual spawn.
// A walkable doorstep alone does not prove it is connected to the street network.
function reachable(directory) {
  const width = 1100
  const index = (x, z) => (Math.round(z * 2) + 1060) * width + Math.round(x * 2) + 550
  const seen = new Uint8Array(1300 * width),
    queue = new Int32Array(seen.length)
  let start = 0,
    end = 1
  queue[0] = index(points[0].x, points[0].z)
  seen[queue[0]] = 2
  while (start < end) {
    const k = queue[start++]
    for (const n of [k - 1, k + 1, k - width, k + width]) {
      if (seen[n]) continue
      const x = ((n % width) - 550) / 2,
        z = (Math.floor(n / width) - 1060) / 2
      seen[n] = 1
      if (!walkable(x, z)) continue
      seen[n] = 2
      queue[end++] = n
    }
  }
  return (door) => {
    for (let a = 0.5; a < 3.5; a += 0.5) {
      const x = Math.round((door.x + a * door.dx) * 2) / 2,
        z = Math.round((door.z + a * door.dz) * 2) / 2
      if (seen[index(x, z)] === 2 && directory.nearest({ x, z }) === door) return true
    }
    return false
  }
}
test('every built front and back door has a reachable threshold and an unambiguous return', () => {
  const directory = addresses()
  const before = globalThis.document
  // Canvas lettering isn't needed for the headless geometry and access test.
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    city(new Scene(), { value: 0 }, directory)
  } finally {
    if (before) globalThis.document = before
    else delete globalThis.document
  }
  assert.equal(directory.doors.length, 588)
  assert.equal(new Set(directory.doors.map((d) => d.id)).size, 525)
  const names = new Set(directory.houses.map((h) => h.owner))
  assert.equal(names.size, 525)
  for (const [i, r] of neighbourhood().entries()) names.add(streetProfile(i, r.role).name)
  assert.equal(names.size, 918)
  assert.equal(new Set(directory.houses.map((h) => h.kind)).size, 16)
  const layouts = new Set(),
    families = new Set()
  for (const home of directory.houses)
    for (const up of [false, true]) {
      const plan = floorPlan(home, up)
      assert.deepEqual(plan, floorPlan(home, up))
      families.add(plan.layout)
      if (plan.keeper) {
        const route = shopRoute(plan)
        const keeper = { ...plan.keeper, profile: homeProfile(home), shift: 0, gait: 0 }
        const customer = {},
          helper = { ...route.helper }
        assert.ok(clearFloor(plan, helper.x, helper.z))
        for (let step = 0; step <= 110; step++) {
          shopActivity(route, customer, helper, keeper, step * 0.2)
          assert.ok(clearFloor(plan, customer.x, customer.z), 'blocked customer ' + home.id)
          assert.ok(
            Math.hypot(customer.x - helper.x, customer.z - helper.z) > 0.68,
            'crowded aisle ' + home.id,
          )
        }
        for (const a of [-0.736, 0, 0.736]) {
          const { x, z, yaw } = plan.keeper
          assert.ok(
            clearFloor(plan, x + a * Math.cos(yaw), z - a * Math.sin(yaw)),
            'blocked worker aisle ' + home.id,
          )
        }
      }
      layouts.add(
        JSON.stringify(
          plan.blocks.map((b) => [b.type, ...[b.x, b.z, b.w, b.d].map((n) => Math.round(n * 10))]),
        ),
      )
      for (const [i, a] of plan.blocks.entries()) {
        assert.ok(!clearFloor(plan, a.x, a.z))
        for (const b of plan.blocks.slice(i + 1)) {
          assert.ok(
            Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 0.001 ||
              Math.abs(a.z - b.z) >= (a.d + b.d) / 2 - 0.001,
            'fixture overlap ' + home.id,
          )
        }
      }
      const room = { plan, x: 0, z: plan.entrance }
      const x = up ? 1.2 : 2.38
      moveInside(room, x, 0)
      moveInside(room, 0, -plan.entrance - 1.06)
      moveInside(room, 2.38 - x, 0)
      assert.ok(
        Math.abs(room.z + 1.06) < 0.001 && Math.abs(room.x - 2.38) < 0.001,
        'blocked stairs ' + home.id,
      )
      if (!up) {
        const counter = plan.blocks.find((b) => b.type === 'counter')
        const side = !!plan.keeper.yaw
        room.x = side ? counter.x + 1.1 : counter.x
        room.z = side ? counter.z + (plan.layout === 'bar' ? 0.585 : 0) : counter.z + 1.1
        assert.ok(clearFloor(plan, room.x, room.z), 'blocked service point ' + home.id)
        moveInside(room, side ? -3 : 0, side ? 0 : -3)
        assert.ok(
          side ? room.x > counter.x + counter.w / 2 : room.z > counter.z + counter.d / 2,
          'walked through counter ' + home.id,
        )
      }
    }
  assert.equal(layouts.size, 1050)
  assert.deepEqual([...families].sort(), [
    'atelier',
    'bakery',
    'bar',
    'bunkhouse',
    'gallery',
    'kiln',
    'library',
    'loft',
    'market',
    'office',
    'parlour',
    'rigging',
    'slipway',
    'study',
  ])
  const connected = reachable(directory)
  for (const door of directory.doors) {
    assert.equal(door.home, directory.houses[door.id])
    assert.ok(connected(door), 'disconnected entrance ' + door.id)
    const outside = threshold(door)
    assert.ok(outside, 'no pavement at ' + door.id)
    assert.equal(directory.nearest(outside), door)
    const p = {}
    returnToStreet(p, { outside, door })
    assert.ok(walkable(p.x, p.z))
    assert.deepEqual([p.x, p.z], [outside.x, outside.z])
  }
})
test('the port clock drives shifts, staggered breaks and continuous stops', () => {
  assert.equal(clockText(480), '08:00')
  assert.deepEqual([0, 80, 160, 260, 440].map(period), [0, 1, 2, 3, 0])
  assert.equal(activity(streetProfile(0, 'carpenter'), 80), 'take a lunch break')
  assert.equal(activity(streetProfile(3, 'porter'), 91), 'collect orders')
  assert.equal(routeTime(28, 0).gait, 0)
  assert.equal(routeTime(28, 0).time, routeTime(32, 0).time)
  for (const [i, r] of neighbourhood().entries()) {
    const t = r.radius ? 32 : r.length / (1.05 + (i % 5) * 0.098) + 2.4
    const turn = t * (2 - 2 * r.phase)
    const a = patrol(r, turn - 0.001, i)
    const b = patrol(r, turn + 0.001, i)
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.004)
  }
})
test('the open sea connects around the rear harbour and keeps vessels off the railway', () => {
  for (let x = -16; x >= -159; x--) assert.ok(openSea(x, 100))
  for (let z = 100; z >= 26; z--) assert.ok(openSea(-159, z))
  for (let i = 30; i <= 330; i++) {
    const a = (i * Math.PI) / 180
    assert.ok(openSea(317 * Math.sin(a), axis + 317 * Math.cos(a)))
  }
  assert.ok(!openSea(43, 96))
  const p = { x: -16, z: 100, yaw: Math.PI }
  sailing({ sea: true }, p, 2, 0)
  assert.equal(p.z, 102)
  assert.ok(!openSea(122, 62))
  assert.ok(!openSea(0, axis))
})
test('residents face into lateral lane turns and keep stepping through them', () => {
  const route = neighbourhood().find((r) => !r.radius && r.dx === 0 && r.dz > 0)
  const index = neighbourhood().indexOf(route)
  const speed = 1.05 + (index % 5) * 0.098
  const span = route.length / speed + 2.4
  const midTurn = span - 0.925 - route.phase * span * 2
  const a = patrol(route, midTurn - 0.05, index)
  const b = patrol(route, midTurn + 0.05, index)
  assert.ok(b.gait > 0.5, 'expected active step gait during lateral turn, got ' + b.gait)
  const vx = b.x - a.x,
    vz = b.z - a.z
  const fx = Math.sin(b.yaw),
    fz = Math.cos(b.yaw)
  assert.ok(vx * fx + vz * fz > 0, 'NPC should face into the direction of the lateral turn')
})

test('shop customers turn smoothly instead of snapping between stops', () => {
  const home = household(0, 0)
  const plan = floorPlan(home)
  const route = shopRoute(plan)
  const keeper = { ...plan.keeper, profile: homeProfile(home), shift: 0, gait: 0 }
  const customer = {},
    helper = { ...route.helper }
  let prev = null
  for (let i = 0; i < 440; i++) {
    shopActivity(route, customer, helper, keeper, i * 0.05)
    if (prev !== null) {
      const jump = Math.abs(
        Math.atan2(Math.sin(customer.yaw - prev), Math.cos(customer.yaw - prev)),
      )
      assert.ok(jump < 0.35, 'customer snapped yaw by ' + jump + ' rad')
    }
    prev = customer.yaw
  }
})

test('residents stay on walkable surfaces throughout their routes', () => {
  const routes = neighbourhood()
  assert.equal(routes.length, 393)
  const out = {}
  for (const [index, r] of routes.entries()) {
    const duration = r.radius
      ? (2 * Math.PI * r.radius) / 1.19
      : 2 * (r.length / (1.05 + (index % 5) * 0.098) + 2.4)
    for (let t = 0; t < duration; t += 0.35) {
      patrol(r, t, index, out)
      if (!walkable(out.x, out.z)) assert.fail('blocked route ' + index + ' at ' + t)
    }
  }
})

test('every trade builds an animated host, survives repeat visits and frees old floors', () => {
  const before = globalThis.document
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const room = interiors(2)
    let evicted = 0
    for (const [id] of trades.entries()) {
      const home = household(id, id)
      const plan = floorPlan(home)
      const inside = room(plan)
      const visitor = shopProfile(home, false),
        apprentice = shopProfile(home, true)
      assert.notEqual(visitor.id, apprentice.id)
      assert.ok(!visitor.story.includes('undefined'))
      const { helper } = shopRoute(plan)
      const person = inside.userData.host({ position: { x: helper.x, z: helper.z + 0.51 } }, 0.2, {
        active: null,
      })
      assert.equal(person.profile.id, apprentice.id)
      const active = { ...person }
      const focus = inside.userData.host({ position: { x: helper.x, z: helper.z + 0.51 } }, 0.36, {
        active,
        speaking: true,
      })
      assert.ok(focus.speech)
      assert.equal(focus.task, 'talk')
      const mesh = inside.children.find((m) => m.isInstancedMesh)
      mesh.addEventListener('dispose', () => evicted++)
      for (const time of [1, 80, 180, 360]) {
        const person = inside.userData.host({}, time, { active: null })
        assert.equal(person.profile.job, home.trade.job)
        assert.equal(person.profile.name, home.owner)
        assert.ok(person.profile.keepsake)
        for (const m of inside.children)
          if (m.isInstancedMesh)
            assert.ok(m.instanceMatrix.array.subarray(0, m.count * 16).every(Number.isFinite))
      }
      const upstairs = room(floorPlan(home, true))
      assert.equal(upstairs.userData.host, null)
      assert.equal(room(floorPlan(home)), inside)
    }
    assert.equal(evicted, trades.length - 1)
  } finally {
    if (before) globalThis.document = before
    else delete globalThis.document
  }
})

test('trade stations change tools and take breaks without overriding a conversation', () => {
  const actions = new Set()
  for (const [kind] of trades.entries()) {
    const p = { profile: homeProfile(household(kind, kind)), gait: 0, station: 0, shift: 0 }
    const first = occupation(p)
    p.station = 1
    const next = occupation(p)
    assert.notEqual(first, next)
    actions.add(first)
    actions.add(next)
    p.gait = 1
    assert.equal(occupation(p), 'walk')
    p.rest = true
    assert.equal(occupation(p), 'drink')
    p.talking = true
    assert.equal(occupation(p), 'talk')
    p.talking = p.rest = false
    p.shift = 3
    assert.equal(occupation(p), 'lantern')
  }
  assert.ok(actions.size >= 15)
})

test('canals, underwater crossings, railway and quay form connected swim routes', () => {
  for (const c of [-60, 0, 60]) {
    for (let i = 1.25; i <= 85; i += 0.25) assert.ok(swimmable(c, i))
    for (let i = c; i <= 60 && i >= 0; i += 0.25) assert.ok(swimmable(i, 85))
    if (c !== 60) for (let z = 85; z <= 110; z += 0.25) assert.ok(swimmable(c, z))
    const bank = { x: c + (c ? 8 : 11), z: 33, yaw: 0 }
    const entry = waterEntry(bank, null)
    assert.ok(swimmable(entry.x, entry.z))
    const land = climb(entry)
    assert.ok(walkable(land.x, land.z))
  }
  assert.ok(!swimmable(0, 0))
  assert.ok(waterEntry(points[3], null).z > 1.07)
  assert.ok(!swimmable(60, 96))
  assert.ok(!swimmable(22, 40))
  assert.ok(!waterEntry(points[1], null))
  const p = { ...points[0] },
    s = dive(p, null, waterEntry(p, null))
  stroke(p, s, 15, 0, 1, [])
  assert.ok(p.x < 10 && p.x > 8)
  assert.ok(climb(p))
})

test('nine walkable jetties have a clear dive and return path', () => {
  for (const a of jetties) {
    for (let r = 242; r < 261.3; r += 0.1)
      assert.ok(walkable(r * Math.sin(a), axis + r * Math.cos(a)))
    const entry = waterEntry({ x: 260 * Math.sin(a), z: axis + 260 * Math.cos(a) }, null)
    assert.ok(swimmable(entry.x, entry.z))
    const dock = climb(entry)
    assert.ok(walkable(dock.x, dock.z))
  }
})

test('yagara bulls build all three anime variants and animate cleanly', async () => {
  const { yagaraBull, yagaraVariants } = await import('../src/world/one-piece/maps/yagara.js')
  const { canalWater } = await import('../src/world/one-piece/maps/access.js')
  assert.deepEqual(yagaraVariants, ['teal', 'sand', 'moss'])
  for (const variant of yagaraVariants) {
    const bull = yagaraBull({ variant, saddle: true })
    assert.equal(bull.root.name, 'Yagara Bull')
    bull.pose(0, 0.2, 0.5)
    bull.pose(1.5, 1, -0.5)
    bull.root.updateMatrixWorld(true)
    bull.root.traverse((o) => {
      if (o.isInstancedMesh) {
        assert.ok(o.instanceMatrix.array.subarray(0, o.count * 16).every(Number.isFinite))
      }
    })
  }
  // Canal Yagara Bull steering follows heading yaw in all directions and links to the harbour.
  const p = { x: 0, z: 40, yaw: Math.PI / 2 }
  sailing({ center: 0 }, p, 2, 0)
  assert.ok(
    p.x < -1.9 && Math.abs(p.z - 40) < 1e-6,
    'expected heading-based west turn inside canal',
  )
  assert.ok(canalWater(0, 85) && canalWater(-60, 85) && canalWater(0, 99))
  // Solid quay to the west, and a passage too low for a rider to the east.
  assert.ok(!canalWater(-45, 85) && !canalWater(45, 85))
})

test('a Yagara Bull swims from both canals out to sea and back, with headroom all the way', async () => {
  const { yagaraBull } = await import('../src/world/one-piece/maps/yagara.js')
  const bull = yagaraBull({ variant: 'teal', saddle: true })
  bull.pose(0, 1, 0)
  bull.root.updateMatrixWorld(true)
  const crest = new Box3().setFromObject(bull.root, true).max.y
  assert.equal(mouths.length, 2)
  for (const { x, half } of mouths) {
    const boat = { center: x }
    const p = { x, z: 73, yaw: Math.PI }
    for (let i = 0; i < 700; i++) {
      sailing(boat, p, 0.25, 0)
      if (p.z > 76.6 && p.z < 93.4)
        // Deck and ribs are 0.62 m deep, and the crest stays near the keel line.
        assert.ok(bridgeHeight(p.x, p.z) + 2.54 - 0.62 > crest, `${p.x},${p.z}`)
    }
    assert.ok(p.z > 240, `${x} stopped at ${p.z}`)
    p.yaw = 0
    for (let i = 0; i < 1000 && p.z > 40; i++) sailing(boat, p, 0.25, 0)
    assert.ok(p.z <= 40)
    // The arch also carries people across, without a step at either end.
    let last = streetHeight(x - 12, 85)
    for (let u = -12; u <= 12; u += 0.25) {
      assert.ok(walkable(x + u, 85))
      const y = streetHeight(x + u, 85)
      assert.ok(Math.abs(y - last) < 0.17)
      last = y
    }
    assert.ok(half > 3.5)
  }
  // Another ship in the way stops the rider, who can still back off.
  const p = { x: 0, z: 120, yaw: Math.PI }
  const hull = [{ x: 0, z: 130 }]
  for (let i = 0; i < 100; i++) sailing({ center: 0 }, p, 0.25, 0, hull)
  assert.ok(p.z < 126.2 && p.z > 125)
  sailing({ center: 0 }, p, -2, 0, hull)
  assert.ok(p.z < 124.3)
})

test('no mooring post stands up through a bridge deck', () => {
  for (const [start, step, count] of [
    [-1.3, 1.21, 65],
    [-1.2, 1.5, 52],
  ])
    for (let j = 0; j < count; j += 6) {
      const z = start + step * j
      if (clearOfBridges(z)) assert.ok(crossings.every((c) => Math.abs(z - c) > 3.2))
    }
  assert.ok(!clearOfBridges(5.96) && !clearOfBridges(71.3) && !clearOfBridges(70.8))
})

test('shipyard planks follow the bending hull and stay inside the collision footprint', async () => {
  const { clinkerHull } = await import('../src/world/one-piece/maps/hull.js')
  const plan = floorPlan(household(523, 1))
  const berth = plan.blocks.find((b) => b.type === 'drydock')
  const hull = clinkerHull(berth.w, berth.d, plan.trim)
  const { position, normal } = hull.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    assert.ok(Math.abs(position.getX(i)) < berth.w / 2)
    assert.ok(Math.abs(position.getZ(i)) < berth.d / 2)
    assert.ok(Number.isFinite(normal.getY(i)))
  }
  hull.geometry.dispose()
  hull.material.dispose()
})
