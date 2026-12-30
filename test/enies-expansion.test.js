import { support } from '../src/world/one-piece/maps/enies/surfaces.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { daylightWeight, soffit } from '../src/world/one-piece/maps/enies/layout.js'
import { streetHeight, points, trainX, rideSeconds, move } from '../src/world/one-piece/maps/route.js'
import { swimView, passable } from '../src/world/one-piece/maps/swim.js'

test('the railway crosses a continuous daylight boundary in both directions', () => {
  for (const {x,z} of points) assert.equal(daylightWeight(x,z), Number(x > 600))
  assert.equal(daylightWeight(760, 900), 0)
  for (const stop of [0,1]) {
    let last = stop
    for (let frame = 0; frame <= rideSeconds * 60; frame++) {
      const weight = daylightWeight(trainX(stop, frame / 60), 96)
      assert.ok(Math.abs(weight - last) < 0.01)
      assert.ok(stop ? weight <= last : weight >= last)
      last = weight
    }
    assert.equal(last, 1 - stop)
  }
})

test('a walker crosses above the swimmer while the boom clears the deck in both directions', () => {
  const walker = { x:760, z:-261 }
  move(walker,0,-56)
  assert.ok(Math.abs(walker.z + 317) < 0.01)
  for (const yaw of [0, Math.PI, Math.PI/2]) {
    const p = {x:760,z:-295,yaw}
    assert.ok(passable(p.x,p.z))
    const state = {from:{...p,y:2.54},heading:yaw}
    let level
    const camera = {position:{set(x,y){level=y}},rotation:{set(){}}}
    for(let frame=0;frame<600;frame++){
      swimView(camera,p,state,1,-1,[],frame/60)
      assert.ok(level < soffit - 0.13 && level > 0)
    }
  }
})


test('stacked slabs resolve at the feet, reject a low ceiling and track a moving landing', () => {
  let lift = 7
  const slabs = [-4, 0, 4, 8, 12, 16, 20].map(y => ({
    id: 'floor-' + y, contains: () => true, height: () => y, thickness: 0.3,
  }))
  slabs.push({ id: 'lift', contains: x => x > 0, height: () => lift, thickness: 0.2 })
  assert.equal(support(slabs, 0, 0, -4).ground, -4)
  assert.equal(support(slabs, 0, 0, 20).ground, 20)
  assert.equal(support(slabs, 1, 0, 7), null)
  lift = 5.5
  assert.equal(support(slabs, 1, 0, 4), null)
  assert.equal(support(slabs, 1, 0, 5.5).id, 'lift')
  assert.equal(support(slabs, 0, 0, -8), null)
})

test('swept traversal follows both gallery flights, rejects the void and returns', () => {
  for (const side of [-1, 1]) {
    const p = { x:760 + side * 22.75, z:-185 }
    move(p, 0, -19)
    assert.ok(Math.abs(streetHeight(p.x,p.z) - 7.22) < 0.001)
    move(p, -side * 25, 0)
    assert.ok(Math.abs(p.x - 760) > 19)
    p.x = 760 + side * 22.75
    move(p, 0, -23)
    assert.ok(Math.abs(p.z + 227) < 0.001)
    move(p, 0, 42)
    assert.ok(Math.abs(p.z + 185) < 0.001)
  }
})
