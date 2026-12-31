import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three/webgpu'
import { Presentation, tickSeconds as dt } from '../src/render/timeline.ts'
import { astride, broom } from '../src/world/black-clover/character/broom.js'
import { clearForBroom, flight, fly, landable } from '../src/world/black-clover/maps/flight.js'
import { ground, roof, rooms, stops } from '../src/world/black-clover/maps/plan.js'

const idle = { forward: 0, right: 0, yaw: Math.PI, tilt: 0.16 }
const south = { ...idle, forward: 1, fast: true }

test('the broom clears every atlas stop and refuses a roof or open sea', () => {
  for (const { name, x, z } of stops) assert.ok(landable(x, z), name)
  const { x, z } = rooms[0]
  assert.equal(clearForBroom(x, z), false)
  assert.equal(landable(x, z), false)
  assert.equal(landable(235, 420), false)
  const top = roof(x, z, 1.65)
  const s = flight(x, top + 1, z, -10)
  for (let i = 0; i < 60; i++) fly(s, dt, { ...idle, descend: true })
  assert.equal(s.y, top + 0.35)
  assert.equal(s.vy, 0)
  fly(s, dt, { ...idle, climb: true })
  assert.ok(s.y > top + 0.35)
})

test('city wall stops the broom below the ramparts and allows a high crossing', () => {
  const low = flight(60, 62, -200)
  const high = flight(60, 145, -200)
  for (let i = 0; i < 150; i++) {
    fly(low, dt, south)
    fly(high, dt, south)
  }
  assert.ok(Math.hypot(low.x, low.z) > 171)
  assert.equal(low.vz, 0)
  assert.ok(Math.hypot(high.x, high.z) < 160)
})

test('diagonal boost respects top speed and releasing the ceiling allows immediate descent', () => {
  const s = flight(0, 209, -386, 10)
  for (let i = 0; i < 180; i++)
    fly(s, dt, { ...south, right: 1, climb: true })
  assert.ok(Math.abs(Math.hypot(s.vx, s.vz) - 34) < 0.02)
  assert.equal(s.y, 210)
  assert.equal(s.vy, 0)
  fly(s, dt, { ...idle, descend: true })
  assert.ok(s.y < 210)
})

test('landing keeps the rider airborne after drifting into water and returns to dry ground', () => {
  const s = flight(225, 5, 378.8)
  assert.ok(landable(s.x, s.z))
  s.vz = 34
  s.landing = true
  assert.equal(fly(s, dt, idle), 'missed')
  assert.equal(s.landing, false)
  assert.ok(ground(s.x, s.z) < 0)
  for (let i = 0; i < 90; i++) fly(s, dt, { ...idle, forward: -1 })
  assert.ok(landable(s.x, s.z))
  s.landing = true
  let result
  for (let i = 0; i < 180 && result !== 'landed'; i++) result = fly(s, dt, idle)
  assert.equal(result, 'landed')
  assert.ok(Math.abs(s.y - ground(s.x, s.z)) < 0.031)
})

test('the broom and moving rider track the camera between fixed ticks and reset on travel', () => {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera()
  const root = new T.Group()
  scene.add(root)
  const hips = new T.Group()
  hips.position.y = 0.875
  root.add(hips)
  const rig = { root, hips, chest: new T.Group(), head: new T.Group(), limbs: [] }
  const ride = broom(scene, new T.MeshBasicMaterial())
  const screen = new Presentation()
  const seat = new T.Vector3()
  const paint = () => {
    seat.copy(hips.position)
    seat.y -= 0.075
    seat.z += 0.02
    root.localToWorld(seat)
    assert.ok(seat.distanceTo(ride.mesh.position) < 0.001)
    assert.ok(Math.abs(camera.position.z - root.position.z + 7) < 0.0001)
  }
  for (let i = 0; i < 120; i++) {
    root.position.set(12, 83 + dt * 10 * i, dt * 34 * i)
    root.rotation.set(0, i * 0.03, 0)
    camera.position.copy(root.position)
    camera.position.z -= 7
    ride.update(dt, true, 1, Math.sin(i * dt * 3), 0.5, rig, i * dt)
    screen.submit(scene, camera, paint, root, ride.mesh)
    for (const fraction of [0, 0.3, 0.75, 1]) screen.draw(fraction)
  }
  ride.leave()
  assert.equal(ride.riding, 0)
  assert.equal(ride.pace, 0)
  assert.equal(ride.mesh.visible, false)
  ride.update(dt, true, 0, 0, 0, rig, 0)
  assert.equal(Math.abs(root.rotation.x) + Math.abs(root.rotation.z), 0)
})

test('both wrists stay on their side within a hand length of the handle at speed and in turns', () => {
  function joint(parent, x = 0, y = 0) {
    const bone = new T.Object3D()
    parent.add(bone)
    bone.position.set(x, y, 0)
    return bone
  }
  const hips = new T.Group()
  const chest = joint(hips, 0, 0.11)
  const head = joint(chest)
  const limbs = [-1, 1].map((s) => {
    const arm = joint(chest, s * 0.219, 0.386)
    const fore = joint(arm, 0, -0.283)
    const hand = joint(fore, 0, -0.26)
    const thigh = joint(hips)
    const knee = joint(thigh)
    return { s, arm, fore, hand, thigh, knee, foot: joint(knee) }
  })
  for (const pace of [0, 0.5, 1]) {
    for (const lean of [-1, 0, 1]) {
      astride({ hips, chest, head, limbs }, 1, pace, lean, 0)
      for (const { hand, s } of limbs) {
        const p = hand.getWorldPosition(new T.Vector3())
        assert.ok(p.x * s > 0.03 && p.z > 0.3 && p.z < 0.8)
        const shaft = -0.075 + 0.1 * p.z
        assert.ok(Math.hypot(p.x, p.y - shaft) < 0.105)
      }
    }
  }
})
