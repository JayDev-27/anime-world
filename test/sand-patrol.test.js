import { stream } from '../src/world/naruto/maps/sand/streetDetail/render.js'
import { compose } from '../src/world/naruto/maps/sand/streetDetail/assets.js'
import { summons } from '../src/world/naruto/maps/sand/summons.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  city,
  outer,
  gap,
  rim,
  center,
} from '../src/world/naruto/maps/sand/basin.js'
import { doorAt } from '../src/world/naruto/maps/sand/interiors.js'
import { houses, advance } from '../src/world/naruto/maps/sand/route.js'
import { archive } from '../src/world/naruto/maps/sand/precincts.js'
import { plan } from '../src/world/naruto/maps/sand/streetDetail/plan.js'
import { traversal, cliff } from '../src/world/naruto/maps/sand/collision.js'
import { structures, vulnerable } from '../src/world/naruto/maps/sand/damage.js'
import { collapses } from '../src/world/naruto/maps/sand/collapse.js'
import {
  patrols,
  techniques,
  patrolStep,
  impact,
  aim,
  powers,
} from '../src/world/naruto/maps/sand/raid.js'
import { build } from '../src/world/naruto/maps/sand/world.js'
const layout = plan(),
  world = traversal(structures(), layout)
test('Every address has a clear approach, all walk-in houses admit the body only through the door', () => {
  assert.equal(houses.length + outer.length + 1, city.length)
  for (const a of outer) {
    for (const d of [1.2, 1.6, 2, 2.4]) {
      const x = a.x + (a.r + d) * Math.sin(a.yaw || 0),
        z = a.z + (a.r + d) * Math.cos(a.yaw || 0)
      assert.equal(world.blocked(x, z), false, a.id)
      assert.ok(world.sample(x, z) < 1.5, a.id)
      assert.equal(doorAt(x, z), a, a.id)
    }
    assert.ok(world.blocked(a.x, a.z, 2.4), a.id)
  }
  for (const a of houses) {
    const x = a.x - a.entry * (a.r + 2.4)
    const p = advance(
      x,
      a.z,
      0,
      a.entry * 4,
      0,
      false,
      world.blocked,
      world.sample,
    )
    assert.equal(world.room(p.x, p.y, p.z), a.venue, a.id)
    for (const y of [0, 2.45]) {
      const side = advance(
        a.x,
        a.z + a.r + 2,
        y,
        0,
        -5,
        false,
        world.blocked,
        world.sample,
      )
      assert.ok(side.z > a.z + a.r, a.id)
    }
  }
  const p = advance(
    archive.x,
    archive.z + 15,
    0,
    0,
    -6,
    false,
    world.blocked,
    world.sample,
  )
  assert.ok(p.z < archive.z + 11)
})
test('Canyon axis remains open, neither jumping nor long steps cross the rim', () => {
  for (let z = 53; z <= 313; z += 0.5) {
    assert.equal(cliff(0, z), false)
    for (const s of [-1, 1]) assert.ok(cliff(s * gap(z), z))
  }
  for (let i = 1; i < 360; i++) {
    const t = (i * Math.PI) / 180,
      x = Math.sin(t) * rim(t),
      z = center + Math.cos(t) * rim(t)
    if (z > 52 && Math.abs(x) < gap(z)) continue
    assert.ok(cliff(x, z))
  }
  const p = advance(0, 152, 2.5, 45, 0, false, world.blocked, world.sample)
  assert.ok(p.x < gap(152))
})
test('Roaming patrols spawn clear, telegraph, damage, respect guard and can be dodged', () => {
  const units = patrols()
  assert.equal(units.length, 52)
  for (const e of units) {
    assert.ok(!world.blocked(e.x, e.z) && world.sample(e.x, e.z) < 1, e.id)
    patrolStep(e, 0.05, { x: 0, z: 360, open: false }, world)
    assert.ok(e.move, e.id)
  }
  for (const [guard, dodge, hit] of [
    [false, false, 16],
    [true, false, 2],
    [false, true, 0],
  ]) {
    const e = patrols()[0],
      p = { x: e.x, z: e.z + 2, guard, open: true, y: 0 }
    assert.equal(patrolStep(e, 0.05, p, world), 0)
    assert.ok(e.wind)
    if (dodge) p.x += 3
    let total = 0
    for (let i = 0; i < 19; i++) total += patrolStep(e, 0.05, p, world)
    assert.equal(total, hit)
  }
})
test('Real instanced shells break and recover, only when clear of the traveler', () => {
  const scene = new T.Scene(),
    damage = structures(),
    w = traversal(damage, layout)
  const saved = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ fillRect() {}, strokeRect() {}, fillText() {} }),
    }),
  }
  scene.fog = new T.Fog(0xffffff, 1, 300)
  try {
    build(scene, damage)
  } finally {
    globalThis.document = saved
  }
  for (const a of city) {
    assert.equal(damage.toggle(a.id, true), vulnerable(a), a.id)
    if (vulnerable(a)) assert.ok(damage.toggle(a.id, false))
  }
  const collapse = collapses(scene, damage)
  const a = outer.find((a) => !a.open && vulnerable(a))
  const yaw = a.yaw || 0,
    x = a.x + Math.sin(yaw) * (a.r + 3),
    z = a.z + Math.cos(yaw) * (a.r + 3)
  const e = { x: a.x, z: a.z, y: 0, hp: 100 }
  const shot = aim(x, 0, z, yaw, 55, [e], damage.broken)
  assert.equal(shot.building, a)
  const result = impact({ ...shot, power: powers[3] }, [e], damage, collapse, {
    x,
    z,
  })
  assert.equal(result.kills, 1)
  assert.ok(result.walls > 0)
  assert.equal(w.sample(a.x, a.z), 0)
  assert.equal(w.blocked(a.x, a.z), false)
  assert.equal(doorAt(x, z, 0, damage.broken), undefined)
  collapse.update(0.53, x, z)
  collapse.update(33, a.x, a.z)
  assert.ok(damage.broken.has(a.id))
  collapse.update(0.1, 0, 360)
  assert.equal(damage.broken.size, 0)
  assert.equal(w.blocked(a.x, a.z), true)
})

test('The pass intercepts ranged attacks before the rim', () => {
  const hit = aim(0, 0, 155, -Math.PI / 2, 55, [], new Set())
  assert.equal(hit.rock, true)
  assert.ok(Math.abs(hit.d - gap(155)) < 0.51)
})
test('The hawk stays above the ground and the titan rises outside the struck building', () => {
  const root = new T.Group(),
    animate = summons(root)
  const [hawk, titan] = root.children
  const shot = {
    from: new T.Vector3(0, 1, 0),
    end: new T.Vector3(0, 1, -3),
    x: 0,
    z: -3,
    d: 3,
    yaw: 0,
    building: true,
  }
  for (let i = 0; i < 100; i++) {
    animate({ ...shot, age: i * 0.02, index: 2, power: powers[2] })
    assert.ok(hawk.visible && hawk.position.y >= 2)
  }
  animate({ ...shot, age: 1, index: 3, power: powers[3] })
  assert.ok(titan.visible && titan.position.z > shot.z)
  animate(null)
  assert.ok(!titan.visible && !hawk.visible)
})

test('The complete posed hawk clears the streamed sail and moving flags in both directions', () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const rendered = stream(scene, layout, compose)
  camera.position.set(0, 2.4, 12)
  rendered.update(camera, 1, 1, 0, 0, true)
  const root = new T.Group(),
    animate = summons(root, rendered.ceiling),
    bounds = new T.Box3()
  const hawk = root.children[0]
  for (const sign of [-1, 1]) {
    const shot = {
      from: new T.Vector3(0, 1.2, 6 - sign * 5),
      end: new T.Vector3(0, 1.15, 6 + sign * 5),
      d: 10,
      index: 2,
      power: powers[2],
      yaw: sign === 1 ? Math.PI : 0,
    }
    let width = 0
    for (let i = 1; i <= 126; i++) {
      shot.age = i / 60
      animate(shot)
      hawk.updateMatrixWorld(true)
      bounds.setFromObject(hawk)
      assert.ok(hawk.visible)
      assert.ok(
        bounds.min.y >= 1.969,
        JSON.stringify({
          i,
          sign,
          bounds,
          pos: hawk.position,
          scale: hawk.scale,
        }),
      )
      const r = Math.max(
        bounds.max.x - hawk.position.x,
        hawk.position.x - bounds.min.x,
        bounds.max.z - hawk.position.z,
        hawk.position.z - bounds.min.z,
      )
      assert.ok(
        bounds.max.y <=
          rendered.ceiling(hawk.position.x, hawk.position.z, r) - 0.13,
      )
      width = Math.max(width, bounds.max.x - bounds.min.x)
    }
    assert.ok(width > 5)
  }
  rendered.dispose()
})
test('All three hostile techniques lock a position, respect cover and can be interrupted', () => {
  for (let id = 0; id < 3; id++) {
    for (const action of ['hit', 'guard', 'escape', 'cover', 'interrupt']) {
      const e = patrols()[0]
      e.id = id
      const player = { x: 1, z: 4, y: 0, open: true, guard: action === 'guard' }
      patrolStep(e, 0.016, player, world)
      const cast = e.cast
      assert.equal(cast, techniques[id])
      if (action === 'escape') player.x += 4
      if (action === 'interrupt')
        impact(
          { x: e.x, z: e.z, power: powers[0] },
          [e],
          structures(),
          {},
          player,
        )
      const field =
        action === 'cover'
          ? { ...world, blocked: (x, z) => Math.abs(z) < 0.35 }
          : world
      let harm = 0
      for (let i = 0; i < Math.ceil(cast.duration * 60) + 1; i++)
        harm += patrolStep(e, 1 / 60, player, field)
      assert.equal(
        harm,
        action === 'hit'
          ? cast.damage
          : action === 'guard'
            ? Math.ceil(cast.damage / 8)
            : 0,
        cast.name + action,
      )
    }
  }
})

test('Impact stones face the hit, the delayed shock clears and all buffers empty after restoration', () => {
  const scene = new T.Scene(),
    damage = structures(),
    collapse = collapses(scene, damage)
  const a = outer.find((a) => vulnerable(a))
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    2,
  )
  const m = new T.Matrix4()
  for (let i = 0; i < 2; i++) {
    mesh.setMatrixAt(i, m.makeTranslation(a.x + (i ? 1 : -1) * a.r, 1, a.z))
    damage.bind(a, mesh, i)
  }
  assert.ok(collapse.breakWall(a, a.x, a.z + 20, a.x + a.r, a.z))
  collapse.update(0.2, 0, 0)
  mesh.getMatrixAt(0, m)
  assert.ok(Math.abs(m.elements[12] - a.x + a.r) < 0.001)
  mesh.getMatrixAt(1, m)
  assert.ok(m.elements[12] > a.x + a.r)
  const ring = scene.children.find((o) => o.geometry.type === 'RingGeometry')
  assert.equal(ring.count, 0)
  collapse.update(0.92, 0, 0)
  assert.equal(ring.count, 1)
  collapse.update(1, 0, 0)
  assert.equal(ring.count, 0)
  collapse.update(32, a.x + 200, a.z)
  assert.ok(scene.children.every((o) => o.count === 0))
  mesh.getMatrixAt(1, m)
  assert.ok(Math.abs(m.elements[12] - a.x - a.r) < 0.001)
})
