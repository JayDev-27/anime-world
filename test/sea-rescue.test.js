import { loadRig } from '../scripts/headless-models.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { setAlly, activeAlly } from '../src/shared/allies.js'
import { oceanRescue, rescueActor } from '../src/world/one-piece/character/rescue-actor.js'
import { travelerAvatar } from '../src/shared/traveler.js'
import { stride } from '../src/shared/emerge.js'
import { landfalls, approach, inlay } from '../src/world/one-piece/maps/landfalls.js'
import { walkable, streetHeight, aboard } from '../src/world/one-piece/maps/route.js'
import { rescue, passage, inReach, voyageCue } from '../src/world/one-piece/maps/rescue.js'

await Promise.all(['male', 'sailor'].map(loadRig))

test('landings have level, unobstructed approaches clear of train prompts', () => {
  for (const gate of landfalls) {
    const spawn = approach(gate)
    assert.ok(Math.abs(Math.hypot(spawn.x - gate.x, spawn.z - gate.z) - stride) < 1e-9)
    const group = new T.Group()
    inlay(group, gate)
    assert.ok(group.children.length)
    // Three metres to each side of the way out, and as far behind the arch.
    for (let side = -3; side <= 3; side += 0.25)
      for (let out = -3; out <= stride; out += 0.25) {
        const x = gate.x + out * Math.sin(gate.yaw) + side * Math.cos(gate.yaw)
        const z = gate.z + out * Math.cos(gate.yaw) - side * Math.sin(gate.yaw)
        assert.ok(walkable(x, z))
        assert.equal(streetHeight(x, z), gate.y)
        assert.ok(!aboard({ x, z }, Number(gate.id === 'enies')))
      }
  }
})
for (const skip of [false, true])
  test('rescue, boarding and voyage ' + (skip ? 'with skips' : 'in real time'), () => {
    const scene = new T.Scene(),
      clock = { value: 0 },
      p = {},
      poses = new Set()
    const cast = rescueActor()
    const animate = cast.update
    cast.update = (t, mode, walk) => {
      poses.add(mode)
      animate(t, mode, walk)
    }
    const trip = rescue(scene, clock, cast, p)
    const camera = new T.PerspectiveCamera(),
      avatar = travelerAvatar(),
      swimmer = new T.Vector4()
    function step(dt, distance = 0) {
      clock.value += dt
      const result = trip.frame(
        dt,
        camera,
        avatar,
        swimmer,
        new T.Vector2(0, distance),
        0.034,
        false,
      )
      camera.updateMatrixWorld()
      scene.updateMatrixWorld()
      scene.traverse((o) => {
        assert.ok(o.matrixWorld.elements.every(Number.isFinite))
        if (o.isInstancedMesh)
          assert.ok(o.instanceMatrix.array.subarray(0, o.count * 16).every(Number.isFinite))
      })
      if (result.phase === 'voyage' && result.z < 300) {
        const head = new T.Vector3(cast.root.position.x, 4.4, cast.root.position.z).project(camera)
        const player = new T.Vector3(p.x, 4.4, p.z).project(camera)
        if (result.z < 218) assert.ok(Math.abs(head.x - player.x) > 0.1)
      }
      return result.phase
    }
    trip.action()
    assert.equal(step(0.05), 'rescue')
    for (let i = 0; i < 56; i++) step(0.05, 0.26)
    assert.ok(inReach(p))
    trip.action()
    assert.equal(step(0.05), 'boarding')
    if (skip) trip.action()
    else for (let i = 0; i < 119; i++) step(0.05)
    assert.equal(step(0.05), 'voyage')
    if (skip) trip.action()
    else for (let i = 0; i < 319; i++) step(0.05)
    assert.equal(step(0.05), 'ashore')
    assert.equal(passage(22).z, 104)
    assert.deepEqual([...poses], ['struggle', 'rest', 'wave'])
    trip.dispose()
    assert.equal(cast.root.parent, null)
  })

test('dialogue follows the selected traveler and clears before disembarking', () => {
  assert.equal(voyageCue(1, 'female')[0], 'Anya')
  assert.equal(voyageCue(11, 'male')[0], 'Alex')
  assert.equal(voyageCue(6)[0], 'Lookout')
  assert.equal(voyageCue(15)[0], 'Luffy')
  assert.equal(voyageCue(22), null)
})

test('the traveler rescues the only captain even when Luffy is selected for free roam', () => {
  const scene = new T.Scene()
  const p = {}
  const clock = { value: 0 }
  const id = 'monkey-d-luffy'
  assert.equal(setAlly(id), id)
  const trip = oceanRescue(scene, clock, p, 'male')
  const step = () => trip.frame(0.05, new T.PerspectiveCamera(), new T.Vector4(), new T.Vector2(), 0, false)
  try {
    assert.equal(step().phase, 'rescue')
    assert.equal(scene.getObjectsByProperty('name', 'Luffy · castaway').length, 1)
    assert.ok(scene.getObjectByName('Alex · V2'))
    assert.equal(scene.getObjectByName(id), undefined)
    Object.assign(p, { x: -23, z: 381.5 })
    trip.action()
    assert.equal(step().phase, 'boarding')
    trip.action()
    assert.equal(step().phase, 'voyage')
    trip.action()
    assert.equal(step().phase, 'ashore')
    assert.equal(activeAlly(), id)
  } finally {
    trip.dispose()
    setAlly(null)
  }
  assert.equal(scene.getObjectByName('Alex · V2'), undefined)
  assert.equal(scene.getObjectByName('Luffy · castaway'), undefined)
})
