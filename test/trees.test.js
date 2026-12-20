import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { treeHabit, bough } from '../src/world/naruto/maps/species.js'
import { roadside, trees, extent } from '../src/world/naruto/maps/exam-ground.js'
import { crown } from '../src/world/naruto/maps/trees.js'
import { workshop } from '../src/world/naruto/maps/build.js'
import { random } from '../src/world/naruto/maps/route.js'
import { ridgePoint } from '../src/world/naruto/maps/highlands.js'
import { wallX, lanes } from '../src/world/naruto/maps/neighborhoods.js'
import { sites, approach, free } from '../src/world/naruto/maps/city.js'

test('different branch envelopes survive backtracking on both sides of the fence', () => {
  for (const group of [trees, roadside]) {
    const kinds = new Set()
    for (const { x, z } of group) {
      const habit = treeHabit(x, z)
      const lower = bough(habit, 3, 4)
      assert.ok(lower.reach > 0 && lower.height < bough(habit, 0, 4).height)
      assert.deepEqual(habit, treeHabit(x, z))
      kinds.add(habit.name)
    }
    assert.equal(kinds.size, 4)
  }
  assert.equal(treeHabit(-44, 0, true).name, 'cherry')
})
test('lod swaps retain opaque lobes and remain inside the original frustum bounds', () => {
  const shapes = {
    near: crown(random(13), 29, 48, true),
    middle: crown(random(14), 25, 27),
    far: crown(random(5), 15, 15),
    sparse: crown(random(51), 9, 7),
  }
  const scene = new T.Scene()
  const b = workshop(scene, { mat: { leaf: new T.MeshBasicMaterial() }, shapes })
  b.part('near', 'leaf', 0x887733, 23, 11, 16, 4, 8, 6, 1.2)
  b.finish()
  const obj = scene.children[0],
    matrix = new T.Matrix4()
  obj.getMatrixAt(0, matrix)
  for (const [d, id] of [
    [0, 'near'],
    [40, 'middle'],
    [87, 'far'],
    [160, 'sparse'],
    [2, 'near'],
  ]) {
    b.refine(new T.Vector3(23 + d, 11, 16))
    assert.equal(obj.geometry, shapes[id])
    const vertices = obj.geometry.attributes.position
    assert.deepEqual(
      vertices.array.slice(0, 900),
      shapes.near.attributes.position.array.slice(0, 900),
    )
    for (let i = 0; i < vertices.count; i++)
      assert.ok(
        obj.boundingSphere.containsPoint(
          new T.Vector3().fromBufferAttribute(vertices, i).applyMatrix4(matrix),
        ),
      )
  }
})
test('outer lanes stay inside the walls and the ridges stay outside the playable rectangle', () => {
  assert.equal(extent.east, wallX)
  assert.equal(extent.west, -wallX)
  for (const lane of lanes) for (const [x, z] of lane) assert.ok(free(x, z))
  const additions = sites.filter((a) => a.id.includes('-lane-'))
  assert.equal(additions.length, 4)
  for (const a of additions) assert.ok(free(...approach(a)))
  for (let i = 0; i < 360; i++) {
    const { x, z } = ridgePoint((i * Math.PI) / 180, 0, 0)
    assert.ok(Math.abs(x) > wallX || z > extent.south || z < -100)
  }
})
