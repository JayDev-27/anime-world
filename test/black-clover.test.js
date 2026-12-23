import assert from 'node:assert/strict'
import test from 'node:test'
globalThis.self ??= globalThis
const T = await import('three/webgpu')
const { Kit } = await import('../src/world/black-clover/maps/kit.js')
const crown = await import('../src/world/black-clover/maps/crown.js')
const { bulls } = await import('../src/world/black-clover/maps/hideout.js')
const temples = await import('../src/world/black-clover/maps/temples.js')
const { beyond } = await import('../src/world/black-clover/maps/land.js')
const { plantings } = await import('../src/world/black-clover/maps/nature.js')
const town = await import('../src/world/black-clover/character/townsfolk.js')
const { cast, bullsRoster } = await import('../src/world/black-clover/character/cast.js')
const { poseNames } = await import('../src/world/black-clover/character/poses.js')
const { wordsOf } = await import('../src/world/black-clover/character/words.js')
const { bystanders, rules } = await import('../src/shared/combat/bystanders.js')
import * as plan from '../src/world/black-clover/maps/plan.js'

const { barred, blocked, ground, lots, places, roads, stops, way } = plan

test('every stop of the kingdom stands on open ground', () => {
  for (const s of [...stops, plan.gate]) assert.ok(!barred(s.x, s.z, 0.6), s.id ?? 'gate')
})
test('every road can be walked from end to end without a wall or a cliff', () => {
  for (const { name, line } of roads)
    for (let i = 0; i + 1 < line.length; i++)
      for (let t = 0; t < 1; t += 0.1) {
        const x = plan.lerp(line[i][0], line[i + 1][0], t),
          z = plan.lerp(line[i][1], line[i + 1][1], t)
        // The path ends at the door of a landmark, never inside a house.
        assert.ok(!blocked(x, z, 0.4), `${name} at ${x.toFixed(0)}, ${z.toFixed(0)}`)
        assert.ok(plan.grade(x, z) < 1.1, `${name} is a cliff at ${x.toFixed(0)}, ${z.toFixed(0)}`)
      }
})
test('houses keep off the roads and off each other', () => {
  for (const [i, a] of lots.entries()) {
    assert.ok(way(a.x, a.z).d > 2.6, `${a.style} on a road at ${a.x | 0}, ${a.z | 0}`)
    for (const b of lots.slice(i + 1))
      assert.ok(
        Math.hypot(a.x - b.x, a.z - b.z) > 6.4,
        `${a.style} at ${a.x | 0}, ${a.z | 0} meets ${b.style} at ${b.x | 0}, ${b.z | 0}`,
      )
  }
})
test('places keep the map of the kingdom: height falls from the castle to Hage and the sea', () => {
  const at = (id) => ground(places[id].x, places[id].z)
  const city = ground(100, 0)
  assert.ok(at('castle') > city && city > at('kikka') && at('kikka') > at('nean'))
  assert.ok(at('nean') > at('hage'))
  assert.ok(ground(235, 420) < plan.sea)
  assert.ok(lots.length > 450)
})
test('the ground has no holes and matches the grid it is drawn from', () => {
  for (const v of plan.field) assert.ok(Number.isFinite(v))
  for (const [x, z] of [
    [0, 0],
    [30, -300],
    [-300, 90],
  ])
    assert.ok(Math.abs(ground(x, z) - plan.field[(z / 3 + 288) * 577 + x / 3 + 288]) < 0.001)
})

const gapAt = (r, along, across = 0) => {
  const [side, at, , depth] = r.gaps[0]
  const [u, v] = [
    [at + across, r.d / 2 + depth * along],
    [r.w / 2 + depth * along, at + across],
    [at + across, -r.d / 2 - depth * along],
    [-r.w / 2 - depth * along, at + across],
  ][side]
  return plan.placed(r, u, v)
}
test('every building can be walked into through its door', () => {
  assert.ok(plan.rooms.length > 540)
  for (const r of plan.rooms)
    for (let t = -1; t <= 1.3; t += 0.1) {
      const [x, z] = gapAt(r, t)
      const depth = r.gaps[0][3]
      if (t < 0 && -t * depth > 0.9) continue
      assert.ok(!blocked(x, z), `${r.id ?? r.kind} at ${x.toFixed(1)}, ${z.toFixed(1)}`)
      assert.equal(plan.wall(x, z, 0.05) !== null && plan.wall(x, z, 0.05) !== false, false)
    }
})
test('no wall is drawn across the door of a landmark, seen from either side', () => {
  const k = new Kit()
  for (const f of [
    crown.castle,
    crown.halls,
    crown.church,
    crown.school,
    temples.nean,
    temples.dawn,
    bulls,
  ])
    f(k)
  const mesh = new T.Mesh(k.build(), new T.MeshBasicMaterial({ side: T.DoubleSide }))
  mesh.updateMatrixWorld()
  const ray = new T.Raycaster()
  for (const r of plan.rooms) {
    if (
      r.home ||
      ![
        'church',
        'school',
        'cathedral',
        'knights',
        'parliament',
        'kira',
        'silva',
        'vermillion',
        'common',
        'dawn',
      ].includes(r.id)
    )
      continue
    const [ax, az] = gapAt(r, 0.02),
      [bx, bz] = gapAt(r, 1.25)
    for (const up of [0.5, 1.2, 1.9]) {
      const from = new T.Vector3(ax, r.level + up, az),
        to = new T.Vector3(bx, r.level + up, bz)
      ray.set(from, to.clone().sub(from).normalize())
      ray.far = from.distanceTo(to)
      const hit = ray.intersectObject(mesh)[0]
      assert.ok(!hit, `${r.id} is walled up ${hit?.distance.toFixed(1)} m along at ${up} m`)
    }
  }
})
test('trees, grass and strollers stay out of the houses', () => {
  for (const p of plantings())
    assert.ok(!plan.within(p.x, p.z), `${p.kind} at ${p.x | 0}, ${p.z | 0}`)
  for (const w of town.routes())
    for (let t = 0; t <= 1; t += 0.05)
      assert.ok(!plan.within(w.x + (w.u - w.x) * t, w.z + (w.v - w.z) * t), w.id)
})
test('everybody belongs to this kingdom, has a pose, a voice and one name', () => {
  const all = [...town.speakers, ...town.occupants()]
  assert.equal(new Set(all.map((p) => p.id)).size, all.length)
  for (const p of all) {
    assert.ok(cast[p.who], p.who)
    assert.ok(poseNames.includes(p.pose), p.pose)
    assert.ok(wordsOf(p.id, p.who)?.line, p.id)
  }
  for (const w of town.routes()) assert.ok(cast[w.who], w.who)
  // Each member of the Black Bulls is at the base exactly once.
  for (const id of bullsRoster) assert.equal(all.filter((p) => p.who === id).length, 1, id)
})
test('somebody who was knocked down returns upright and on the ground', () => {
  const folk = bystanders(),
    body = new T.Object3D()
  const at = { x: 3, y: 5, z: 2, yaw: 0.7 }
  const tick = () => {
    folk.begin(0.05, { x: 30, y: 5, z: 0 })
    const state = folk.meet('a', at.x, at.y, at.z)
    if (state) town.settle(body, at, state)
    return state
  }
  tick()
  tick()
  for (let i = 0; i < 3; i++) {
    folk.strike({ x: 3, y: 5, z: 2 }, 2, 3, { x: 0, z: 2 })
    tick()
  }
  let fell = 0
  for (let t = 0; t < rules.down - 0.2; t += 0.05) {
    tick()
    fell = Math.max(
      fell,
      new T.Vector3(0, 1, 0).applyQuaternion(body.quaternion).angleTo(new T.Vector3(0, 1, 0)),
    )
  }
  assert.ok(fell > 1.2, 'falls over')
  for (let t = 0; t < rules.away + 3; t += 0.05) tick()
  assert.ok(
    new T.Vector3(0, 1, 0).applyQuaternion(body.quaternion).y > 0.9999,
    'stands up straight',
  )
  assert.deepEqual(body.position.toArray(), [3, 5, 2])
  assert.equal(body.scale.x, 1)
})
test('the land runs on past the border without a gap', () => {
  for (let t = -860; t <= 860; t += 20)
    for (const [x, z] of [
      [t, -864],
      [-864, t],
      [864, t],
      [t, 864],
    ]) {
      const past = beyond(x * 1.002, z * 1.002)
      assert.ok(
        Math.abs(past - ground(x, z)) < 3.5,
        `step of ${(past - ground(x, z)).toFixed(1)} at ${x}, ${z}`,
      )
    }
})

test('the eight mages with a talent have room to walk, words, and a place of their own', async () => {
  const { residents } = await import('../src/world/black-clover/character/residents.js')
  const { shows } = await import('../src/shared/combat/kits.js')
  const { everyone } = await import('../src/shared/allies.js')
  assert.deepEqual(residents.map((r) => r.id).sort(), Object.keys(shows).sort())
  for (const { id, from, to } of residents) {
    assert.ok(!everyone.some((a) => a.id === id), id + ' cannot be played')
    assert.equal(wordsOf(id).topics.length, 2, id)
    for (let k = 0; k <= 1; k += 0.05) {
      const x = from[0] + (to[0] - from[0]) * k,
        z = from[1] + (to[1] - from[1]) * k
      assert.ok(!plan.blocked(x, z, 0.6) && !plan.within(x, z), id + ' is blocked')
    }
  }
})
