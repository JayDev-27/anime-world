import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { courtX, courtStops } from '../src/world/one-piece/maps/precinct.js'
import { openSea } from '../src/world/one-piece/maps/access.js'
import { walkable, move } from '../src/world/one-piece/maps/route.js'
import {
  climb,
  climbOut,
  waterEntry,
  dive,
  swimView,
  swimmable,
  stroke,
} from '../src/world/one-piece/maps/swim.js'

test('the ocean links Water Seven, the two pier ends and the seaward side of the keep', () => {
  for (let x = -16; x <= 910; x += 0.5) assert.ok(openSea(x, 123), String(x))
  for (let z = 123; z >= -403; z -= 0.5) assert.ok(swimmable(955, z))
  for (let x = 760; x <= 955; x += 0.5) assert.ok(swimmable(x, -403))
  for (const [x, z] of [
    [760, 96],
    [760, 55],
    [760, 84],
    [760, -128],
    [760, -289],
    [760, -345],
    [789, 52],
    [660, 102],
    [510, 102],
    [875, -123],
  ])
    assert.ok(!swimmable(x, z), [x, z].join(','))
  assert.ok(!waterEntry({ x: 880, z: -123 }))
  assert.ok(!waterEntry({ x: 760, z: 92 }))
})
test('both walks connect the station to the gardens, and a running jump preserves its altitude', () => {
  for (const s of [-1, 1]) {
    const p = { x: courtX + s * 29, z: 82, yaw: (-s * Math.PI) / 2 }
    move(p, 0, -59)
    assert.ok(Math.abs(p.z - 23) < 0.01)
    move(p, 0, 33)
    move(p, s * 20, 0)
    const target = waterEntry(p, null, 0.2 * s, 0)
    const state = dive(p, null, target, 1.19, 1.57)
    assert.ok(Math.abs(state.from.y - 5.42) < 0.001)
    assert.ok(swimmable(p.x, p.z))
    const camera = new PerspectiveCamera()
    for (let i = 0; i < 145; i++) {
      const t = stroke(p, state, 0.06 * s, 0, 1 / 60, [])
      const pose = swimView(camera, p, state, t, -0.12, [], i / 60)
      assert.ok(Number.isFinite(pose.y))
    }
    assert.ok(Math.abs(p.x - courtX) > 55)
    assert.ok(!climb(p))
    for (let i = 0; i < 170; i++) stroke(p, state, -s * 0.06, 0, 1 / 60, [])
    const exit = climb(p)
    assert.ok(walkable(exit.x, exit.z))
    const { to, path } = climbOut(p, exit)
    assert.ok(walkable(to.x, to.z))
    let y = -1.27
    for (let t = 0; t < path.duration; t += 1 / 60) {
      const step = path.at(t)
      // The body never crosses the lip before it is level with the ground.
      if (walkable(step.x, step.z)) assert.ok(step.y > 2.54 - 0.6, String(step.y))
      assert.ok(Math.abs(step.y - y) < 0.7)
      y = step.y
    }
    const end = path.at(path.duration + 0.001)
    assert.ok(end.done && Math.abs(end.x - to.x) < 0.001 && Math.abs(end.y - 2.54) < 0.001)
  }
})
test('shore stops have water access and all sampled entries lead back to walkable land', () => {
  for (const name of ['Sunrise Pier', 'Sunset Pier', 'Keep Shore']) {
    const p = courtStops.find((v) => v.name === name)
    assert.ok(waterEntry(p), name)
  }
  let checked = 0
  for (let x = courtX - 52; x <= courtX + 52; x += 0.5)
    for (const [a, b] of [
      [-384, -308],
      [23, 94],
    ])
      for (let z = a; z <= b; z += 0.5) {
        if (!walkable(x, z)) continue
        const entry = waterEntry({ x, z })
        if (!entry) continue
        checked++
        const land = climb(entry)
        assert.ok(swimmable(entry.x, entry.z))
        assert.ok(land && walkable(land.x, land.z), [x, z].join(','))
      }
  assert.ok(checked > 4400)
})
