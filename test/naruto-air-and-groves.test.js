import test from 'node:test'
import assert from 'node:assert/strict'
import { airspace } from '../src/world/naruto/maps/sand/airborne.js'
import { traversal } from '../src/world/naruto/maps/sand/collision.js'
import { greenCrown } from '../src/world/naruto/maps/greenery.js'
import { cut } from '../src/world/black-clover/maps/trees.js'
import { world } from '../src/world/naruto/maps/journeys.js'
import { street } from '../src/world/naruto/maps/rain/iron.js'

const route = traversal({ broken: new Set() }, { blocked: () => false })
const sky = airspace(route)

test('Sand does not push the traveler to the old square edge or an infinite ground height', () => {
  const north = sky.move(0, 35, -705, 0, 0, -1, 0, 1/30)
  assert.ok(Math.abs(north.z + 706) < 1e-6)
  for (const [x,z] of [[10,53],[8,100]]) {
    assert.equal(route.sample(x,z,180), Infinity)
    assert.equal(sky.landing(x,z,180), null)
    const body = sky.move(x,180,z,0,0,0,-1,1/30)
    assert.ok(body.y < 180 && body.flying)
    assert.ok(sky.clearance(x,z,180) < body.y)
  }
})

test('Sand blocks lateral tunneling and separates the lane from the beam above', () => {
  const wall = sky.move(0, 3, 53, 0, 16, 0, 0, 1/30)
  assert.ok(wall.x > 3 && wall.x < 5)
  const raised = sky.move(0, 5.4, 52, 22, 0, 0, 1, 1/30)
  assert.equal(raised.y,5.45)
  assert.equal(raised.v,0)
  const top = sky.move(0,8.8,52,-22,0,0,-1,1/30)
  assert.equal(top.y,8.7)
  assert.equal(top.flying,false)
  assert.equal(route.sample(0,52,top.y),top.y)
  assert.equal(route.sample(0,52,0),0)
})

test('Rain tower chin supports landing below the face, leaving room to fly out', () => {
  const chin = street + 23.93
  assert.equal(world.floor(220, 87, chin), chin)
  assert.ok(world.ceiling(220, 87, chin) > chin + 1.78)
  assert.ok(world.obstacle(220, 87, .32, chin - .5) >= chin)
  assert.equal(world.floor(220, 94.5, street + 20), street + 20)
})

test('Leaf and Sand share seeded Clover sprays with a cheaper second level', () => {
  for (const shrub of [true,false]) {
    const near = greenCrown(0,shrub,true), mid = greenCrown(1,shrub,true)
    for (const g of [near,mid]) {
      const {leaf,sway,position,normal} = g.attributes
      assert.ok(leaf.array.some((v,i) => i%3 === 2 && v === cut.broad))
      assert.ok(sway.array.includes(1))
      assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite))
    }
    assert.ok(mid.index.count < near.index.count / 2)
    assert.deepEqual(mid.attributes.position.array,greenCrown(1,shrub,true).attributes.position.array)
  }
})
