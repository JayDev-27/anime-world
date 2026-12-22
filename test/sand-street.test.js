import { createHash } from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import { plan, profiles } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { advance, ground, destinations } from '../src/world/naruto/maps/sand/route.js'
import { population, wardRoutes, sample } from '../src/world/naruto/maps/sand/routine.js'
import { Scene, PerspectiveCamera } from 'three'
import { detail, interact } from '../src/world/naruto/maps/sand/streetDetail/index.js'
import { dispatch, duel } from '../src/world/naruto/maps/sand/mission.js'
for (const slice of [true, false]) {
  const p = plan(slice)
  test(
    'Placement, chunk ownership, clearance and anchors. Slice ' + slice,
    () => {
      assert.deepEqual(p.objects, plan(slice).objects)
      assert.equal(p.objects.length, new Set(p.objects.map((a) => a.id)).size)
      for (const a of p.objects) {
        assert.ok(p.tiles.chunks.get(a.chunk).includes(a))
        if (!a.r) continue
        assert.equal(ground(a.x, a.z), a.y)
        assert.ok(profiles[a.profile].includes(a.type))
        for (const b of p.nearby(a.x, a.z, 3))
          if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r)
        if (a.anchor) assert.ok(!p.blocked(a.anchor.x, a.anchor.z), a.id)
      }
      for (const [name, z, x = 0] of destinations)
        assert.ok(!p.blocked(x, z), name)
      for (let z = 362; z >= -37; z -= 0.2) assert.ok(!p.blocked(0, z))
      for (const a of [...population(), ...wardRoutes()])
        for (let t = 0; t < 360; t += 0.6) {
          const b = sample(a, t)
          assert.ok(!p.blocked(b.x, b.z), a.id)
        }
      const pos = advance(0, 362, 0, 31, 0, true, p.blocked)
      assert.ok(pos.x > 30)
    },
  )
}
test('Camera jumps refresh buffers, close markets and restore shared assets', () => {
  const scene = new Scene(),
    camera = new PerspectiveCamera(),
    d = detail(scene)
  const at = (z, time) => {
    camera.position.set(0, 1.65, z)
    d.update(camera, 0, 0, 0, 0, time)
    return d.props.active.map((a) => a.id)
  }
  const ids = at(10, 50)
  const stall = d.props.active.find((a) => a.interaction === 'Buy dates')
  assert.ok(stall)
  assert.equal(d.closest(stall.x, 0, stall.z), stall)
  at(10, 260)
  assert.equal(d.closest(stall.x, 0, stall.z), undefined)
  assert.deepEqual(at(930, 260), [])
  assert.deepEqual(at(10, 50), ids)
  const mission = dispatch(null)
  assert.match(interact(stall, mission, duel()), /dates/)
  assert.equal(mission.data.dates, 1)
  d.props.dispose()
  assert.equal(scene.children.length, 0)
})

import { assignments, shift } from '../src/world/naruto/maps/sand/streetDetail/activity.js'
import { local } from '../src/world/naruto/maps/sand/streetDetail/engine.js'
import { outer } from '../src/world/naruto/maps/sand/basin.js'
test('Street anchors, trading hours, medical response and patrols', () => {
  const p = plan(),
    workers = assignments(p.objects)
  assert.ok(workers.length > 40)
  for (const a of workers) {
    const s = shift(a, 72, 0, 0)
    assert.equal(ground(s.x, s.z), 0)
    assert.ok(!p.blocked(s.x, s.z))
    assert.equal(shift(a, 304, 0, 0).task, a.guard ? 'night patrol' : 'resting')
    if (a.profile === 'medical')
      assert.match(shift(a, 304, 1, 2).task, /emergency/)
  }
  for (const o of p.objects.filter((a) => a.type === 'pipe')) {
    const a = outer.find((b) => b.id === o.building)
    if (a) assert.ok(Math.abs(Math.hypot(a.x - o.x, a.z - o.z) - a.r) < 0.6)
  }
  assert.ok(
    Math.abs(local({ x: 0, z: 0, yaw: Math.PI / 2 }, 0, 3).x - 3) < 1e-9,
  )
})

import { city, addresses } from '../src/world/naruto/maps/sand/basin.js'
import { bridges } from '../src/world/naruto/maps/sand/links.js'
import { serviceWorkers } from '../src/world/naruto/maps/sand/life.js'
test('Current door widths, service lanes, gate and rooftop links stay open', () => {
  const p = plan()
  assert.equal(city.length, 450)
  const original = city.map(({ id, r, h }) => [id, r, h])
  assert.equal(
    createHash('sha256').update(JSON.stringify(original)).digest('hex'),
    '9955a586f75c7138672195b2fde243d7525205c6eb71ab5280591f2b3dadbaa6',
  )
  assert.equal(city.filter((a) => a.venue || a.open).length, 103)
  for (const a of city.filter((a) => a.venue).concat(addresses)) {
    const yaw = a.venue ? (-a.entry * Math.PI) / 2 : a.yaw || 0
    for (let v = a.r; v < a.r + 3; v += 0.15)
      for (const u of [-1, 0, 1]) {
        const { x, z } = local({ ...a, yaw }, u, v)
        assert.ok(!p.blocked(x, z), a.id)
      }
  }
  for (const [, x, z] of serviceWorkers)
    for (let i = -9; i <= 8; i += 0.1) assert.ok(!p.blocked(x, z + i))
  for (const { a, b } of bridges) {
    const at = advance(a.x, a.z, a.h, b.x - a.x, b.z - a.z, false, p.blocked)
    assert.equal(at.y, b.h)
    assert.ok(Math.hypot(at.x - b.x, at.z - b.z) < 0.01)
  }
  assert.deepEqual(
    new Set(p.objects.map((a) => a.profile)),
    new Set(Object.keys(profiles)),
  )
})

test('Real street sales and first training rewards survive reload', () => {
  let raw
  const storage = {
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v
    },
  }
  const p = plan()
  const buy = p.objects.find((a) => a.interaction === 'Buy dates')
  const practice = p.objects.find((a) => a.interaction === 'Practice')
  const first = dispatch(storage)
  interact(buy, first, duel())
  interact(practice, first, duel())
  const next = dispatch(storage)
  assert.equal(next.data.dates, 1)
  assert.equal(next.data.trained, true)
  interact(practice, next, duel())
  assert.equal(next.data.coins, first.data.coins)
})

test('Workers inspect a clear second position and return when the watch changes', () => {
  const layout = plan()
  const workers = assignments(layout.objects).filter((a) => a.anchor.workEnd)
  assert.ok(workers.length > 0)
  for (const a of workers) {
    const start = 72 - a.offset
    for (let i = 0; i <= 24; i += 0.25) {
      const s = shift(a, start + i, 0, 0)
      assert.equal(ground(s.x, s.z), 0)
      assert.ok(!layout.blocked(s.x, s.z))
    }
    assert.ok(shift(a, start + 9, 0, 0).moving)
    const end = shift(a, start + 16, 0, 0)
    assert.equal(end.x, a.home.x)
    assert.equal(end.z, a.home.z)
    const alert = shift(a, start + 9, 0, 2)
    assert.ok(!alert.moving)
    assert.equal(alert.x, a.home.x)
  }
})

test('Market seats and tea terraces reuse shifts and leave the roof approaches free', () => {
  const p = plan()
  const staff = assignments(p.objects)
  const terrace = p.objects.filter(
    (a) => a.type === 'terrace' || a.type === 'roofGarden',
  )
  assert.equal(terrace.length, bridges.length * 2)
  for (const a of terrace) {
    assert.ok(p.blocked(a.x, a.z, a.y))
    const b = city.find((b) => b.id === a.building)
    assert.equal(a.y, b.h)
    assert.ok(!p.blocked(b.x, b.z, b.h))
  }
  const market = staff.filter((a) => shift(a, 48, 0, 0).seated)
  assert.equal(market.length, 2)
  assert.ok(market.every((a) => shift(a, 150, 0, 0).y > 6))
  assert.equal(new Set(staff.map((a) => a.id)).size, staff.length)
  assert.ok(staff.length <= 53)
})

test('Street previews face occupied windows with distinct daytime and closed fittings', async () => {
  const { frontageViews } = await import('../src/world/naruto/maps/sand/drone.js')
  const { laneDetail } = await import('../src/world/naruto/maps/sand/streetDetail/lanes.js')
  const { objects } = plan()
  for (const name of ['home', 'market']) {
    const [x, , z, yaw] = frontageViews[name]
    const a = objects.find(
      (b) =>
        b.type === 'bay' &&
        Math.abs(b.yaw - yaw) < 0.001 &&
        Math.hypot(b.x - x, b.z - z) < 9,
    )
    assert.equal(a.profile, name === 'home' ? 'home' : 'trade')
    const draw = (open) => {
      const parts = []
      laneDetail((...args) => parts.push(args), a, 0, open)
      return parts
    }
    const day = draw(true),
      night = draw(false)
    assert.ok(
      day.filter((p) => p[0] === 'fabric').length >
        night.filter((p) => p[0] === 'fabric').length,
    )
    assert.equal(
      night.some((p) => p[0] === 'light'),
      name === 'market',
    )
    assert.equal(ground(x, z), 0)
  }
})
