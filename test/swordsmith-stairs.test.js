import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { rig } from '../src/shared/traveler.js'
import { climbing } from '../src/world/demon-slayer/character/climbing.js'
import { doors, openHouse } from '../src/world/demon-slayer/maps/interiors.js'
import { stairwell, roomCamera } from '../src/world/demon-slayer/maps/stairs.js'

test('planted soles stay fixed and swinging feet clear all sixteen nosings', () => {
  const traveler = rig(376, 'passenger', true)
  const sample = new Vector3()
  for (const scale of [traveler.height, 0.906, 1.049]) {
    for (const direction of [1, -1]) {
      let soles, supportX
      const body = {
        task: 'travel',
        gait: 1,
        run: 0,
        air: 0,
        z: 0,
        direction,
        yaw: (direction * Math.PI) / 2,
        terrainPose(joints, state) {
          joints.hips.parent.scale.setScalar(scale)
          climbing(joints, state)
          soles ??= joints.limbs.map(({ s, foot }) => ({
            s,
            piece: traveler.pieces.find((part) => part.parent === foot && part.geometry === 'box'),
          }))
        },
      }
      for (let frame = 0; frame < 1600; frame++) {
        const tread = frame / 100
        const at = direction === 1 ? tread : 16 - tread
        Object.assign(body, { tread, stride: tread * Math.PI, x: (at - 8) * 0.27, y: at * 0.2 })
        traveler.pose(tread / 3.2, body)
        for (const { s, piece } of soles) {
          const planted = (Math.floor(tread) % 2 === 0) === s > 0
          for (let k = 0; k <= 10; k++) {
            // Sample the actual shoe mesh from heel to toe after animation.
            sample
              .set(0, -0.5, k / 10 - 0.5)
              .applyMatrix4(piece.m)
              .applyMatrix4(piece.parent.matrixWorld)
            const step = Math.ceil((sample.x + 2.16 + 0.026) / 0.27)
            const clearance = sample.y - 0.2 * Math.max(0, Math.min(16, step))
            assert.ok(clearance > -1e-6)
            if (planted && k === 5) {
              if (frame % 100 === 0) supportX = sample.x
              assert.ok(Math.abs(sample.x - supportX) < 1e-6)
              assert.ok(clearance < 1e-6)
            }
          }
        }
      }
    }
  }
})

test('all 28 flights support continuous travel, reversals and guard collision', () => {
  let count = 0
  for (const door of doors.filter((d) => d.building.floors > 1)) {
    const house = openHouse(door)
    const { depth } = house.rooms[0]
    const z = depth + 1.1
    for (let level = 0; level < house.rooms.length; level++) {
      const y = level * 3.2
      assert.equal(house.surface(0, depth, y), null)
      assert.equal(house.surface(-2.12, z, y) === null, level === house.rooms.length - 1)
      assert.equal(house.surface(2.12, z, y) === null, level === 0)
      for (let x = -3; x <= 3; x += 0.1)
        assert.equal(house.surface(x, depth - 0.58, y)?.level, level)
      for (let v = depth - 0.58; v <= z; v += 0.05) {
        for (const sign of [-1, 1]) assert.equal(house.surface(sign * 3, v, y)?.level, level)
      }
      if (level === house.rooms.length - 1) continue
      count++
      let height = y
      for (const direction of [1, -1]) {
        for (let j = 0; j <= 300; j++) {
          const x = direction * (j / 50 - 3)
          const next = house.surface(x, z, height)
          assert.ok(next && Math.abs(next.y - height) < 0.016)
          if (next.at != null) {
            assert.equal(house.surface(x, depth + 0.35, next.y), null)
            assert.equal(house.surface(x, z, next.y).y, next.y)
          }
          height = next.y
        }
        assert.equal(height, (level + (direction > 0 ? 1 : 0)) * 3.2)
      }
    }
    house.dispose()
  }
  assert.equal(count, 28)
})

test('flight uses one instance batch and releases all three render resources', () => {
  const flight = stairwell()
  const meshes = flight.scene.children.filter((m) => m.isInstancedMesh)
  assert.equal(meshes.length, 1)
  const [mesh] = meshes
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  const released = new Set()
  for (const resource of [mesh, mesh.geometry, mesh.material])
    resource.addEventListener('dispose', () => released.add(resource))
  flight.dispose()
  assert.equal(released.size, 3)
})

test('orbit keeps a usable third-person distance on both sides of the stair', () => {
  const house = openHouse(doors[0])
  const room = house.rooms[0]
  const camera = new Vector3(),
    target = new Vector3()
  for (const offset of [0.461, 1.1, 1.719]) {
    for (let i = 0; i <= 160; i++) {
      const x = i * 0.027 - 2.16
      const surface = house.surface(x, room.depth + offset, i * 0.02)
      target.set(x, surface.y + 1.13, room.depth + offset)
      for (let a = 0; a < 360; a += 5) {
        const angle = (a * Math.PI) / 180
        roomCamera(
          camera,
          target,
          house.rooms[surface.level],
          surface,
          Math.sin(angle),
          Math.cos(angle),
          3.05,
          0.17,
        )
        assert.ok(camera.distanceTo(target) > 1.7)
      }
    }
  }
  house.dispose()
})
