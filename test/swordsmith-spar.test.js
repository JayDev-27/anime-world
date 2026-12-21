import test from 'node:test'
import assert from 'node:assert/strict'
import { bout, bladeTrail } from '../src/world/demon-slayer/character/spar.js'
import {
  ground,
  blocked,
  swimming,
  river,
  bridges,
  orchard,
} from '../src/world/demon-slayer/maps/route.js'
import { company } from '../src/world/demon-slayer/character/swordsman.js'
import { Scene, Matrix4, Vector3 } from 'three'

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

test('a blocked opening cut rebounds and the rival alternates striking sides', () => {
  const { s, tick } = bout()
  tick(0.01, 1.4, true)
  for (let i = 0; i < 21; i++) tick(0.01, 1.4)
  assert.equal(s.phase, 'Blocked')
  assert.equal(s.cut, 0)
  for (let i = 0; i < 225; i++) tick(0.01, 2.5)
  assert.equal(s.side, -1)
  assert.equal(s.hits + s.wins, 0)
})

test('blade trail follows the animated tip and clears on pauses and travel', () => {
  const group = new Scene()
  const trail = bladeTrail(group, 0xffffff)
  const mesh = group.children[0]
  const blade = new Matrix4()
  trail(blade, 1, 1)
  assert.equal(mesh.visible, false)
  trail(blade.makeTranslation(2, 1, 0), 1.02, 1)
  assert.ok(mesh.visible)
  const p = mesh.geometry.attributes.position
  assert.equal(p.getX(1), 2)
  assert.ok(Math.abs(p.getZ(1) - 1.03) < 0.001)
  assert.equal(p.getX(3), 0)
  trail(blade, 1.22, 1)
  assert.equal(mesh.visible, false)
  trail(null)
  trail(blade, 1.24, 1)
  assert.equal(mesh.visible, false)
})

test('both hands remain on the moving hilt through alternating cuts and guards', () => {
  for (const variant of [0, 2, 3]) {
    const scene = new Scene()
    const rig = company(scene)
    const pose = rig.recruit(0x333344, variant)
    const flush = rig.seal()
    const matrix = new Matrix4()
    const size = new Vector3(0.111, 0.149, 0.124)
    const hands = []
    for (let i = 0; i < 120; i++) {
      const phase = i % 60
      const combat = {
        side: i < 60 ? -1 : 1,
        ready: phase < 20 ? phase / 19 : 0,
        cut: phase >= 20 && phase < 40 ? 1 : 0,
        guard: phase >= 40 ? 1 : 0,
      }
      const sword = pose({ x: 3, y: 1, z: 6, yaw: i / 60, combat }, i / 60)
      flush()
      if (!i) {
        for (const mesh of scene.children.filter((o) => o.isInstancedMesh)) {
          for (let j = 0; j < mesh.count; j++) {
            mesh.getMatrixAt(j, matrix)
            if (new Vector3().setFromMatrixScale(matrix).distanceTo(size) < 1e-5) {
              hands.push([mesh, j])
            }
          }
        }
        assert.equal(hands.length, 2)
      }
      for (const [index, [mesh, j]] of hands.entries()) {
        mesh.getMatrixAt(j, matrix)
        const expected = new Vector3(0, 0, index ? 0 : -0.134).applyMatrix4(sword)
        const error = expected.distanceTo(new Vector3().setFromMatrixPosition(matrix))
        assert.ok(error < 0.001, `variant ${variant} frame ${i} hand ${index} missed by ${error} m`)
      }
    }
  }
})
