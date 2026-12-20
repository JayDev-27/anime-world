import test from 'node:test'
import assert from 'node:assert/strict'
import { landmarks, plots, districts, addresses } from '../src/world/naruto/maps/sand/basin.js'
import { ground, destinations } from '../src/world/naruto/maps/sand/route.js'
import { wardRoutes, sample } from '../src/world/naruto/maps/sand/routine.js'
import { doorAt } from '../src/world/naruto/maps/sand/interiors.js'
import { seals, sealAt, passage } from '../src/world/naruto/maps/sand/expedition.js'
import { dispatch } from '../src/world/naruto/maps/sand/mission.js'
test('Basin plots and public entrances stay stable and unobstructed', () => {
  assert.deepEqual(plots, districts())
  assert.equal(plots.length, 336)
  assert.equal(landmarks.length, 12)
  assert.equal(new Set(addresses.map((a) => a.id)).size, 60)
  for (const [i, a] of addresses.entries()) {
    const [, z, x] = destinations[47 + i]
    assert.equal(doorAt(x, z), a)
    for (let d = Math.hypot(x - a.x, z - a.z); d > a.r + 0.45; d -= 0.12)
      assert.equal(
        ground(a.x + d * Math.sin(a.yaw || 0), a.z + d * Math.cos(a.yaw || 0)),
        a === landmarks[1]
          ? Math.max(0, Math.min(8, Math.ceil((a.r + 8 - d) / 0.75))) * 0.16
          : 0,
        a.id,
      )
  }
})
test('Road patrols and traders use paths clear of walls', () => {
  const people = wardRoutes()
  assert.equal(people.length, 96)
  for (const person of people)
    for (let t = 0; t < 360; t += 0.5) {
      const { x, z, y = 0 } = sample(person, t)
      assert.equal(ground(x, z, y), person.roof?.a.h ?? 0, person.id)
    }
})
test('Five distinct locks, continuous dungeon and backward compatible persistence', () => {
  let raw = '{"version":1,"stage":3}'
  const storage = {
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v
    },
  }
  const m = dispatch(storage)
  assert.equal(m.data.seals, 0)
  for (const a of seals) {
    assert.equal(passage(0, 0, m.data.seals === 31), false)
    m.data.seals |= sealAt(0, a.z).bit
    m.data.phase = 5
    m.save()
  }
  const loaded = dispatch(storage).data
  assert.equal(loaded.seals, 31)
  assert.equal(loaded.stage, 3)
  assert.equal(loaded.phase, 5)
  for (let z = 43; z >= -155; z -= 0.1) assert.ok(passage(0, z, true))
  assert.ok(!passage(50, -110, true))
})

import { momentum, waystations } from '../src/world/naruto/maps/sand/dunes.js'
import { relief } from '../src/world/naruto/maps/sand/basin.js'
import { defense } from '../src/world/naruto/maps/sand/defense.js'
import { Scene } from 'three'
test('Dune landings, stopping and capped acceleration', () => {
  for (const [, x, z] of waystations)
    assert.equal(ground(x, z + 9), relief(x, z + 9))
  assert.equal(momentum(18, 0.1, 800, 820, 0, false), 0)
  assert.equal(momentum(18, 0.1, 0, -500, 0, true), 0)
  const speeds = Array.from({ length: 120 }, (_, i) =>
    momentum(0, 1, 820, i, 0, true),
  )
  assert.ok(Math.max(...speeds) > 0 && Math.max(...speeds) <= 20)
})
test('Aerial tracking intercepts one falling charge per pass', () => {
  const update = defense(new Scene())
  assert.equal(update(0, 1, 0.1), undefined)
  assert.ok(update(2, 1, 0.1).y < 220)
  assert.equal(update.intercept(1), true)
  assert.equal(update.intercept(1), false)
  assert.ok(update(3, 1.1, 0.1).y > 220)
})

import { suite } from '../src/world/naruto/maps/sand/interiors.js'
import { PerspectiveCamera } from 'three'
test('Hero floor doors, furniture, ascent, return and disposal', () => {
  // Only text rasterization is substituted. The scene, transforms and collision are real.
  const ctx = { fillRect() {}, strokeRect() {}, fillText() {} }
  const original = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    for (const building of landmarks.slice(0, 2))
      for (const level of [0, 1]) {
        const room = suite(building, level, true)
        const camera = new PerspectiveCamera()
        const step = (x, z) => room.move(camera, x, z)
        step(0, 0)
        assert.equal(camera.position.z, 10.5)
        for (let i = 0; i < 42; i++) step(0, -0.25)
        assert.ok(room.middle)
        for (let i = 0; i < 14; i++) step(-0.25, 0)
        assert.equal(
          room.label,
          [
            ['Examination', 'Critical care'],
            ['Administration', 'Kazekage office'],
          ][building.kind][level],
        )
        assert.ok(!room.free(-7, -1))
        for (let i = 0; i < 14; i++) step(0.25, 0)
        for (let i = 0; i < 42; i++) step(0, -0.25)
        assert.ok(room.stairs)
        for (let i = 0; i < 84; i++) step(0, 0.25)
        assert.equal(camera.position.z, 10.5)
        let released = 0
        room.scene.traverse((o) => {
          if (o.isInstancedMesh) o.addEventListener('dispose', () => released++)
        })
        room.dispose()
        assert.ok(released > 0)
        assert.equal(room.scene.children.length, 0)
      }
  } finally {
    if (original) globalThis.document = original
    else delete globalThis.document
  }
})

test('All public basin stops connect to the old town across the two metre walking grid', () => {
  const width = 660,
    seen = new Uint8Array(width * width),
    queue = new Int32Array(seen.length)
  const index = (x, z) =>
    Math.round(x / 2) + 330 + (Math.round(z / 2) + 580) * width
  let n = 1
  queue[0] = index(0, -20)
  seen[queue[0]] = 1
  for (let i = 0; i < n; i++) {
    for (const d of [-1, 1, width, -width]) {
      const j = queue[i] + d
      if (seen[j] !== 0) continue
      const x = 2 * ((j % width) - 330),
        z = 2 * (Math.floor(j / width) - 580)
      if (z > 52 || ground(x, z) !== 0) {
        seen[j] = 2
        continue
      }
      seen[j] = 1
      queue[n++] = j
    }
  }
  for (const [name, z, x] of destinations.slice(47, 107))
    assert.equal(seen[index(x, z)], 1, name)
})

import { plaster } from '../src/world/naruto/maps/sand/finish.js'
import { kit } from '../src/world/naruto/maps/sand/kit.js'
import { roofShapes } from '../src/world/naruto/maps/sand/roofs.js'
import { Group } from 'three'
test('Dome shader does not alias the waterfront tile program', () => {
  const scene = new Scene()
  const ward = new Group()
  scene.add(ward)
  const core = kit(scene),
    city = kit(ward, 22, undefined, null, false, 128, roofShapes())
  core.post(0xffbb88, 0, 1, 0, 2, 2, 2)
  city.part('vault', 0xffbb88, 0, 1, 0, 3, 2, 3)
  city.finish()
  core.finish()
  const vault = ward.children[0]
  const tileProgram = vault.material.customProgramCacheKey()
  plaster(scene)
  assert.notEqual(vault.material.customProgramCacheKey(), tileProgram)
  assert.equal(vault.material, scene.children[1].material)
  assert.equal(vault.receiveShadow, true)
})
