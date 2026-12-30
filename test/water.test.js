import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { gateMotion } from '../src/world/naruto/maps/gates.js'
import { free, groundLevel, sites, approach } from '../src/world/naruto/maps/city.js'
import { stream } from '../src/world/naruto/maps/exam-ground.js'
import { floatDepth, immersion, levelAt, travelSpeed, naka } from '../src/world/naruto/maps/waterline.js'
import { eye } from '../src/world/naruto/maps/route.js'
import { locomotion } from '../src/world/naruto/character/locomotion.js'
import { meetings } from '../src/world/naruto/character/visitors.js'
import { cast, shinobi } from '../src/world/naruto/character/shinobi.js'
import { wardrobe } from './figures.js'
import { closeResidents } from '../src/world/naruto/character/resident.js'

test('both portals clear the sprint route in both directions and shut behind the player', () => {
  for (const [x, z] of [
    [0, 54],
    [133, 79],
  ])
    for (const s of [-1, 1]) {
      const gates = gateMotion()
      assert.ok(!gates.clear(x, z))
      const motor = locomotion((x, z) => free(x, z) && gates.clear(x, z))
      const p = new T.Vector3(x, eye, z + 12 * s)
      for (let i = 0; i < 58; i++) {
        gates.advance(0.05, p)
        motor.step(p, 0.05, 0, s, 0, true)
      }
      assert.ok((p.z - z) * s < -10, p.z)
      gates.advance(3, p)
      assert.ok(gates.clear(x, z))
      gates.advance(4, null)
      assert.ok(!gates.clear(x, z))
    }
  const g = gateMotion()
  g.advance(0.725, { x: 0, z: 65 })
  assert.ok(!g.clear(6 - Math.sqrt(8), 54 + Math.sqrt(8)))
  assert.ok(g.clear(0, 54))
})

test('both riverbanks can be reached at walking and sprint speed across refresh rates', () => {
  const [x, z] = approach(sites.find((s) => s.id === 'river'))
  for (const hz of [20, 60, 120])
    for (const sprint of [false, true]) {
      const p = new T.Vector3(x, eye, z)
      const motor = locomotion()
      const sample = immersion()
      const states = new Set()
      let height = 0
      for (let i = 0; i < 10 * hz && p.x < 107; i++) {
        motor.step(p, 1 / hz, -Math.atan2(11.3, 7.5), 1, 0, sprint)
        const w = sample(1 / hz, p.x, p.y - eye, p.z, true)
        states.add(w.mode)
        height = Math.max(height, w.depth)
      }
      assert.deepEqual([...states], ['dry', 'wading', 'swimming', 'wet'])
      assert.ok(Math.abs(height - floatDepth) < 1e-6)
      assert.ok(p.x > 106 && free(p.x, p.z))
      assert.ok(travelSpeed(100, 14, sprint) < travelSpeed(90, 14, sprint))
    }
})

test('creek wading, dry bridge decks, landing spray and indoor drying', () => {
  const sample = immersion()
  const z = stream(120)
  assert.ok(free(120, z))
  assert.equal(sample(0.1, 120, groundLevel(120, z), z, true).mode, 'wading')
  for (const [x, z] of [
    [133, 220],
    [100, -1],
  ]) {
    assert.equal(levelAt(x, z), null)
    assert.equal(sample(0.1, x, groundLevel(x, z), z, true).depth, 0)
  }
  assert.ok(!sample(0.1, 100, naka + 0.02, 14, true).entry)
  const deep = sample(0.1, 100, naka - floatDepth, 14, true)
  assert.ok(deep.entry)
  const line = deep.line
  assert.ok(!sample(0.1, 100, naka - 0.34, 14, true).entry)
  assert.equal(deep.line, line)
  assert.equal(sample(11, 100, -1, 14, false).mode, 'wet')
  assert.ok(Math.abs(deep.damp - 0.5) < 1e-6)
  assert.equal(sample(12, 100, -1, 14, false).mode, 'dry')
  assert.equal(deep.line, 0)
})
test('all five playable rigs keep their eyes above the waves during a stroke and dry on land', async () => {
  await wardrobe()
  for (const hero of cast) {
    const rig = shinobi(hero)
    const water = immersion()(0.1, 100, naka - floatDepth, 14, true)
    rig.actor.position.set(100, naka - floatDepth, 14)
    const eyes = rig.actor.getObjectByName('LeftEye') ?? rig.actor.getObjectByName('eye')
    const hip = rig.actor.getObjectByName('hip')
    const [wet] = rig.damp
    for (let i = 0; i < 110; i++) {
      rig.animate(0.025, 3.2, false, -1, { water })
      rig.actor.updateMatrixWorld(true)
      assert.ok(eyes.getWorldPosition(new T.Vector3()).y > naka + 0.045, hero.id)
    }
    assert.ok(hip.rotation.x > 0.83)
    assert.equal(wet.value.y, 1)
    for (let i = 0; i < 25; i++) rig.animate(0.025, 0, false)
    assert.ok(hip.rotation.x < 0.001)
    assert.equal(wet.value.y, 0)
    rig.dispose()
  }
  assert.deepEqual(
    meetings.map((a) => a.id).sort(),
    [...cast.map((a) => a.id), 'sasuke'].sort(),
  )
  assert.equal(meetings.find((a) => a.id === 'sasuke')?.design, 'sasuke-uchiha')
  assert.ok(meetings.every((a) => free(a.x, a.z)))
})
test('returning to a busy lane reuses its animated close-up residents', () => {
  const scene = new T.Scene()
  const detail = closeResidents(scene)
  const at = { x: 0, z: 0, yaw: 0 }
  const colors = { coat: 0x652318, skin: 0xff9977, hair: 0x222222, belt: 0xeeddaa }
  for (let i = 0; i < 4; i++) {
    detail.reset()
    assert.ok(scene.children.every((o) => !o.visible))
    detail.draw(at, 1, i + 1, 1, 1, colors)
    detail.draw(at, 10, i + 1, 1, 1, colors)
    assert.equal(scene.children.length, 2)
    assert.ok(scene.children.every((o) => o.visible && o.getObjectByName('eye')))
  }
})

import { hall, foyer, inOffice, passage } from '../src/world/naruto/maps/residence.js'
import {
  portals,
  roadside,
  southTrack,
  extent,
  exam,
  forestGrade,
} from '../src/world/naruto/maps/exam-ground.js'

test('the six steps lead through the animated doors to the actual office and back', () => {
  assert.ok(foyer(1, -45))
  const pos = new T.Vector3(0, eye, -43)
  const gate = gateMotion()
  assert.ok(!gate.clear(0, -50.38))
  for (const exiting of [false, true]) {
    const walk = passage(pos)
    assert.equal(walk.exit, exiting)
    let done = false
    for (let i = 0; i < 150 && !done; i++) {
      gate.advance(1 / 45, pos)
      const old = groundLevel(pos.x, pos.z)
      done = walk.step(1 / 45)
      assert.ok(free(pos.x, pos.z))
      assert.ok(gate.clear(pos.x, pos.z))
      assert.ok(Math.abs(old - groundLevel(pos.x, pos.z)) < 0.05)
    }
    assert.ok(done)
    assert.equal(inOffice(pos.x, pos.z), !exiting)
    assert.equal(groundLevel(pos.x, pos.z), exiting ? 0 : hall.floor)
  }
  assert.ok(!free(4.45, -49))
  assert.ok(!free(0, -66))
})

test('the southern track has no invisible boundary or disconnected ground', () => {
  let y = 0
  for (let z = 55; z <= extent.south; z += 0.25) {
    const x = southTrack(z)
    assert.ok(free(x, z), 'track blocked at ' + z)
    assert.equal(groundLevel(x, z), forestGrade(x, z))
    assert.ok(Math.abs(y - groundLevel(x, z)) < 0.12)
    y = groundLevel(x, z)
  }
  assert.ok(!free(0, extent.south + 1))
  assert.ok(roadside.length > 800)
  for (const { x, z, y } of roadside) {
    assert.equal(forestGrade(x, z), y)
    assert.ok(!free(x, z))
  }
})

test('all forty-four exam entrances open, clear their approaches and close without exposing the wire', () => {
  const gate = gateMotion()
  assert.equal(portals.length, 44)
  for (const { x, z, dx, dz, i } of portals) {
    gate.advance(3, null)
    assert.ok(!gate.clear(x, z), 'closed gate ' + i)
    gate.advance(2, { x: x + dx * 5, z: z + dz * 5 })
    for (let d = -5; d < 5; d += 0.2) {
      assert.ok(free(x + d * dx, z + d * dz), 'blocked approach ' + i)
      assert.ok(gate.clear(x + d * dx, z + d * dz), 'open gate ' + i)
    }
    const a = ((i + 0.5) * 2 * Math.PI) / exam.gates
    assert.ok(!free(exam.x + exam.r * Math.sin(a), exam.z - exam.r * Math.cos(a)))
  }
})

test('wharf decks and hulls are solid without obstructing either ford or the channel', async () => {
  const { berths, bridges, bridgeDeck } = await import('../src/world/naruto/maps/waterline.js')
  for (const { side, z } of berths) {
    assert.equal(free(100 + side * 2.8, z), false)
    assert.equal(free(100 + side * 5, z), false)
    assert.equal(free(100, z), true)
    assert.ok(bridges.every((v) => Math.abs(z - v) > 6))
  }
  for (const z of bridges) {
    for (let i = 0; i <= 42; i++) {
      const x = 93 + i / 3
      assert.ok(Math.abs(groundLevel(x, z) - bridgeDeck(x)) < 0.06)
      assert.ok(Math.abs(bridgeDeck(x) - bridgeDeck(200 - x)) < 1e-6)
    }
  }
})
