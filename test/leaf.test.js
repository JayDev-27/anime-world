import { roofSeam } from '../src/leaf/architecture.js'
import {buildings,sites,free,slide,nearest,bridges,groundLevel} from '../src/leaf/city.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { eye, move, random, travel, views } from '../src/leaf/route.js'
import { noise } from '../src/leaf/surfaces.js'

test('viewpoints are unique and all walking starts are inside the route', () => {
  assert.equal(new Set(views.map((v) => v.id)).size, views.length)
  for (const {
    at: [x, y, z],
  } of views)
    if (y === eye) assert.deepEqual(move(x, z, 0, 0, 0, 1), [x, z])
})

test('a long move cannot cross the entrance, stalls or tower steps', () => {
  assert.ok(move(0,0,0,1,0,200)[1]>-45)
  assert.ok(move(0,0,0,0,1,200)[0]<4)
  assert.ok(move(0,0,0,-1,0,200)[1]<=77)
  assert.ok(move(0,9,0,0,1,20)[0]>17)
  assert.deepEqual(move(0, 0, Math.PI, 0, 0, 200), [0, 0])
})

test('motion respects heading, diagonal speed and frame time', () => {
  const [x, z] = move(0, 0, Math.PI / 2, 1, 0, 3)
  assert.ok(Math.abs(x + 3) < 1e-6 && Math.abs(z) < 1e-6)
  for (const hz of [30, 60, 144]) {
    let pos = [0, 0]
    for (let i = 0; i < hz; i++) pos = move(...pos, 0, 1, 1, 4 / hz)
    assert.ok(Math.abs(Math.hypot(...pos) - 4) < 1e-6)
  }
})

test('camera path at four metres per second reverses and repeats continuously', () => {
  for (let i = 0; i < 10; i++) {
    assert.equal(travel(39 * i), 43)
    assert.equal(travel(39 * i + 19.5), -35)
    assert.equal(travel(39 * i + 20), -33)
    assert.ok(Math.abs(travel(39 * i + 38.99) - 43) < 0.041)
  }
})

test('seeded placements and wrapping noise reproduce across reloads', () => {
  const a = random(48),
    b = random(48)
  for (let i = 0; i < 80; i++) assert.equal(a(), b())
  assert.equal(noise(-0.375, 1, 8), noise(7.625, 1, 8))
})

test('hip ribs follow each bend of the eave and meet the raised cap', () => {
  const segments = []
  roofSeam((_, a, b) => segments.push([a, b]), 0, 0, 6, 0, 5, -5, 2, 0.1)
  assert.equal(segments.length, 3)
  assert.deepEqual(segments[0][0], [5, 6.022, -5])
  assert.deepEqual(segments[0][1], segments[1][0])
  assert.deepEqual(segments[1][1], segments[2][0])
  assert.ok(segments[0][1][1] < 6.3)
  assert.deepEqual(segments[2][1], [3, 8.022, -3])
})

test('walk from the main gate to every building door and map destination',()=>{
  const seen=new Set(), queue=[[0,75]]
  const key=(x,z)=>x*1024+z
  seen.add(key(0,75))
  for(const [x,z] of queue){
    for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const X=x+i,Z=z+j,k=key(X,Z)
      if(seen.has(k)||!free(X,Z)||!free(x+i*.5,z+j*.5))continue
      queue.push([X,Z]);seen.add(k)
    }
  }
  assert.ok(seen.size>40000)
  assert.ok(buildings.length>=92)
  assert.equal(new Set(buildings.map(a=>a.id)).size,buildings.length)
  for(const a of [...buildings,...sites]){
    const [x,z]=a.door
    assert.ok(free(x,z),a.id+' blocked')
    assert.ok(seen.has(key(Math.round(x),Math.round(z))),a.id+' isolated')
    if(a.kind!=='open'){
      assert.equal(nearest(x,z),a)
      assert.equal(free(a.x,a.z),false,a.id)
    }
  }
})
test('river banks contain the player between the three arched crossings',()=>{
  assert.ok(slide(90,4,20,0)[0]<94)
  for(const z of bridges){
    assert.ok(slide(90,z,20,0)[0]>109)
    assert.ok(groundLevel(100,z)>.8)
  }
})
