import test from 'node:test'
import assert from 'node:assert/strict'
import { bout } from '../src/world/demon-slayer/character/spar.js'
import {
  ground,
  blocked,
  swimming,
  river,
  bridges,
  orchard,
} from '../src/world/demon-slayer/maps/route.js'
import { company } from '../src/world/demon-slayer/character/swordsman.js'
import { Scene, Matrix4 } from 'three'

test('timed guards open an immediate counter, early cuts fail and scores stop at three', () => {
  const { s, tick } = bout()
  const advance = (n, d = 1.37) => {
    for (let i = 0; i < n; i++) tick(0.01, d)
  }
  tick(0.01, 1.37, true)
  advance(25)
  assert.equal(s.wins, 0)
  for (let i = 0; i < 3; i++) {
    while (s.age < 1.1) tick(0.01, 1.37)
    tick(0.01, 1.37, false, true)
    advance(24)
    assert.ok(s.stun > 0)
    tick(0.01, 1.37, true)
    advance(25)
    assert.equal(s.wins, i + 1)
  }
  advance(1000)
  assert.equal(s.phase, 'Victory')
  assert.equal(s.hits, 0)
})
test('out of reach strikes cannot score and unguarded contact can lose the bout', () => {
  const { s, tick } = bout()
  for (let i = 0; i < 900; i++) tick(0.01, 2.3, i % 70 === 0)
  assert.equal(s.hits + s.wins, 0)
  for (let i = 0; i < 900; i++) tick(0.01, 1.24)
  assert.equal(s.hits, 3)
  assert.equal(s.phase, 'Round lost')
})
test('river has shallow banks, deep centre and dry crossings, orchard has a clear approach', () => {
  for (const z of bridges) assert.equal(swimming(river(z), z), 0)
  assert.equal(swimming(river(15), 15), 1)
  for (let x = 25; x < 42; x += 0.125) assert.ok(!blocked(x, 15))
  assert.equal(swimming(25, 15) + swimming(41, 15), 0)
  for (let z = -120; z > -190; z -= 0.125) {
    assert.ok(!blocked(48, z))
    assert.ok(Math.abs(ground(48, z) - ground(48, z - 0.125)) < 0.13)
  }
  for (const [x, z] of orchard) assert.ok(blocked(x, z))
})
test('sword, swim, stair and sprint poses emit finite bone transforms', () => {
  const scene = new Scene(),
    rig = company(scene),
    pose = rig.recruit(0x333344),
    flush = rig.seal()
  const m = new Matrix4()
  for (let i = 0; i < 90; i++) {
    pose(
      {
        x: 3,
        y: 0,
        z: 6,
        yaw: 1,
        gait: 1,
        run: i / 90,
        stride: i * 0.25,
        grade: 0.3,
        swim: i < 20 ? 1 : 0,
        tread: i > 70 ? 6 : null,
        direction: 1,
        combat: i === 55 ? { cut: 1 } : null,
      },
      i / 60,
    )
    flush()
    for (const mesh of scene.children.filter((o) => o.isInstancedMesh))
      for (let j = 0; j < mesh.count; j++) {
        mesh.getMatrixAt(j, m)
        assert.ok(m.elements.every(Number.isFinite))
      }
  }
})
